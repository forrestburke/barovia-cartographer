// ============================================================================
// Barovia Live Cloud Sync (Firebase Cloud Firestore)
// Keeps DM and Cartographer synced in real time on the clean GitHub Pages URL.
// Strictly adheres to the 14-field schema enforced in firestore.rules.
// ============================================================================

window.BaroviaCloudSync = (() => {
  const FIREBASE_CONFIG = {
    projectId: 'barovia-cartographer-fb',
    appId: '1:273514918321:web:141c66f2970138796bcd90',
    storageBucket: 'barovia-cartographer-fb.firebasestorage.app',
    apiKey: 'AIzaSyCdn_YboGjRGjcs6LyjYUBTv4lsPWDmoFs',
    authDomain: 'barovia-cartographer-fb.firebaseapp.com',
    messagingSenderId: '273514918321'
  };

  const VALID_MOODS = ['moonlit', 'dusk', 'heavyfog', 'rain', 'storm', 'snow', 'bloodmoon'];
  let db = null;
  let docRef = null;
  let saveTimer = null;
  let lastLocalWriteMs = 0;
  let onStatusCb = null;

  function setStatus(status, label) {
    if (onStatusCb) onStatusCb(status, label);
  }

  // Strictly sanitize to the exact 14 fields enforced by firestore.rules
  function toFirestorePayload(st) {
    const mood = VALID_MOODS.includes(st.weatherMood) ? st.weatherMood : 'moonlit';
    const scrub = Math.max(1, Math.min(365, Math.floor(Number(st.scrubDay) || 1)));
    const opacity = Math.max(0, Math.min(1, Number(st.dmFogOpacity ?? 0.35)));
    return {
      version: 5,
      dmFogOpacity: opacity,
      weatherMood: mood,
      unlockedMilestones: (Array.isArray(st.unlockedMilestones) ? st.unlockedMilestones : ['arc-a']).slice(0, 40),
      unlockedSubStops: (Array.isArray(st.unlockedSubStops) ? st.unlockedSubStops : []).slice(0, 80),
      rumoredLocations: (Array.isArray(st.rumoredLocations) ? st.rumoredLocations : []).slice(0, 40),
      milestoneDays: st.milestoneDays && typeof st.milestoneDays === 'object' ? st.milestoneDays : {},
      scrubDay: scrub,
      customReveals: (Array.isArray(st.customReveals) ? st.customReveals : []).slice(0, 60),
      pins: (Array.isArray(st.pins) ? st.pins : []).slice(0, 80),
      tarokka: st.tarokka && typeof st.tarokka === 'object' ? st.tarokka : {},
      notesByLocation: st.notesByLocation && typeof st.notesByLocation === 'object' ? st.notesByLocation : {},
      notesByEvent: st.notesByEvent && typeof st.notesByEvent === 'object' ? st.notesByEvent : {},
      updatedAt: Date.now()
    };
  }

  function init({ onRemoteState, onStatus, getInitialState }) {
    onStatusCb = onStatus || null;
    if (typeof window.firebase === 'undefined' || !window.firebase.firestore) {
      setStatus('offline', 'Local Only');
      return false;
    }

    try {
      if (!firebase.apps.length) {
        firebase.initializeApp(FIREBASE_CONFIG);
      }
      db = firebase.firestore();
      docRef = db.collection('campaigns').doc('barovia-main');
      setStatus('connecting', 'Syncing...');

      docRef.onSnapshot(
        (snap) => {
          if (!snap.exists) {
            // First-ever load: seed cloud document with our initial campaign state
            if (getInitialState) {
              pushState(getInitialState(), true);
            }
            setStatus('synced', 'Cloud Synced');
            return;
          }
          const data = snap.data();
          // Ignore echo of our own write within 900ms to prevent cursor jump while typing notes
          if (data && typeof data.updatedAt === 'number' && Math.abs(data.updatedAt - lastLocalWriteMs) < 900) {
            setStatus('synced', 'Cloud Synced');
            return;
          }
          setStatus('synced', 'Cloud Synced');
          if (onRemoteState && data) {
            onRemoteState(data);
          }
        },
        (err) => {
          console.warn('Firestore sync warning:', err && err.message ? err.message : err);
          setStatus('offline', 'Offline (Local Save)');
        }
      );
      return true;
    } catch (err) {
      console.warn('Firebase init error:', err);
      setStatus('offline', 'Offline (Local Save)');
      return false;
    }
  }

  function pushState(st, immediate = false) {
    if (!docRef) return;
    const doWrite = () => {
      const payload = toFirestorePayload(st);
      lastLocalWriteMs = payload.updatedAt;
      setStatus('saving', 'Saving...');
      docRef.set(payload)
        .then(() => setStatus('synced', 'Cloud Synced'))
        .catch((err) => {
          console.warn('Firestore write failed:', err && err.message ? err.message : err);
          setStatus('offline', 'Sync Error');
        });
    };

    if (saveTimer) clearTimeout(saveTimer);
    if (immediate) {
      doWrite();
    } else {
      saveTimer = setTimeout(doWrite, 380);
    }
  }

  return { init, pushState };
})();
