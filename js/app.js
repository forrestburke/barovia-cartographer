// ============================================================================
// Barovia 3D Macro Diorama Atlas — Minimal Intuitive Controller
// ============================================================================

(() => {
  const STORAGE_KEY = 'barovia_diorama_reloaded_v5';
  const DM_PASSCODE = '328432';
  const DATA = window.BAROVIA_DATA;
  const TIMELINE = window.RELOADED_TIMELINE;

  // Custom gothic woodcut SVG emblems for each of Madam Eva's 5 Tarokka cards
  const TAROKKA_EMBLEMS = {
    'card-1': '<svg class="tarokka-woodcut" viewBox="0 0 64 64"><path d="M16 46 L48 14 M42 14 L48 14 L48 20"/><path d="M22 24 L26 16 L32 22 L38 16 L42 24 Z"/><path d="M20 42 L26 48 M44 48 L22 26"/><circle cx="32" cy="32" r="24" stroke-dasharray="2,3" opacity="0.45"/></svg>', // The Traitor (Dagger & Crown)
    'card-2': '<svg class="tarokka-woodcut" viewBox="0 0 64 64"><path d="M32 10 L48 18 V34 C48 45 40 52 32 56 C24 52 16 45 16 34 V18 Z"/><path d="M32 16 V48 M22 28 H42"/><circle cx="32" cy="28" r="4"/></svg>', // The Myrmidon (Shield & Sword)
    'card-3': '<svg class="tarokka-woodcut" viewBox="0 0 64 64"><path d="M32 10 C42 18 46 28 42 42 H22 C18 28 22 18 32 10 Z"/><path d="M32 18 V38 M25 27 H39"/><path d="M20 46 H44 M24 52 H40"/></svg>', // The Bishop (Miter & Cross)
    'card-4': '<svg class="tarokka-woodcut" viewBox="0 0 64 64"><path d="M38 16 A16 16 0 1 0 38 46 A12 12 0 1 1 38 16 Z"/><path d="M12 38 Q22 33 32 38 T52 38"/><path d="M16 46 Q26 42 36 46 T50 46"/></svg>', // The Mists (Crescent & Swirling Fog)
    'card-5': '<svg class="tarokka-woodcut" viewBox="0 0 64 64"><path d="M16 14 H48 M32 10 V20"/><path d="M20 14 L24 38 M44 14 L40 38 M32 14 V30"/><circle cx="32" cy="33" r="4"/><path d="M24 39 L32 37 L40 39 L36 52 H28 Z"/></svg>' // The Marionette (Crossbar & Strings)
  };
  const flippedTarokka = new Set();

  // Spoiler-free Madam Eva Tarokka Reading slots tailored to this campaign
  const TAROKKA_SLOTS = [
    {
      id: 'card-1',
      suit: 'Nine of Glyphs',
      cardName: 'I. The Traitor',
      flameColor: '#56a8e8',
      vision: 'Cerulean candlelight dances across a smirking guardsman looking up at a haughty priest, readying a wickedly curved dagger behind his back.',
      reading: 'This card tells of history. Knowledge of the ancient will help you better understand your enemy. I see the ancient foe of an old and noble house. The lost soul will lead you to him.'
    },
    {
      id: 'card-2',
      suit: 'Five of Swords',
      cardName: 'II. The Myrmidon',
      flameColor: '#f0c44d',
      vision: 'The candlelight bursts into fierce yellow, revealing an armored warrior clutching a cracked iron sword and wooden shield, face hidden beneath a heavy iron helm.',
      reading: 'This card tells of a powerful force for good and protection, a holy symbol of great hope. A stalwart champion or guardian holds the key to reclaiming this sacred relic.'
    },
    {
      id: 'card-3',
      suit: 'Eight of Glyphs',
      cardName: 'III. The Bishop',
      flameColor: '#eef4ff',
      vision: 'The flame vanishes for a heartbeat, then erupts in blinding, burning white—revealing a solemn-faced man in holy vestments clutching a smoking bronze censer.',
      reading: 'This is a card of power and strength. It tells of a weapon of vengeance: a sword of sunlight. What you seek lies in an amber prison, where the devil fears to tread. This weapon is long hidden. The house of the fallen dragon can lead you there.'
    },
    {
      id: 'card-4',
      suit: 'High Deck',
      cardName: 'IV. The Mists',
      flameColor: '#a878e6',
      vision: 'Swirling violet embers leap from the wicks, illuminating a quiet graveyard choked with fog, its entrance sealed behind a sharp iron fence.',
      reading: 'This card sheds light on one who will help you greatly in the battle against darkness—an unpredictable ally shrouded in mystery and wandering paths, whose fate is deeply tangled with the shifting mists of Barovia.'
    },
    {
      id: 'card-5',
      suit: 'High Deck',
      cardName: 'V. The Marionette',
      flameColor: '#a83632',
      vision: 'Creeping shadows nearly swallow the candlelight, barely revealing a crowned, grinning emperor reaching for a goblet—his wooden puppet limbs lashed to strings disappearing into the dark overhead.',
      reading: 'Your enemy is a creature of darkness, whose powers are beyond mortality. When the hour of judgment arrives, this card will lead you to him—waiting in a place of strings, illusions, and hollow mimicry.'
    }
  ];

  function createDefaultState() {
    const milestoneDays = {};
    for (const m of TIMELINE.MILESTONES) {
      milestoneDays[m.id] = m.defaultDay;
    }
    const tarokka = {};
    for (const s of TAROKKA_SLOTS) {
      tarokka[s.id] = { notes: '', locationId: '', identified: false, found: false };
    }
    return {
      version: 5,
      mode: 'player', // 'player' | 'dm'
      dmFogOpacity: 0.35,
      weatherMood: 'moonlit',
      unlockedMilestones: ['arc-a', 'arc-b', 'arc-c', 'arc-d'],
      unlockedSubStops: [],
      rumoredLocations: [],
      milestoneDays,
      scrubDay: 4,
      customReveals: [],
      pins: [],
      tarokka,
      notesByLocation: {
        'eastern-gates': 'Survived the werewolf ambush on Octyavr 27, found the skeletal rider with Kolyan’s plea, and passed through the rusted Old Svalich Gates.',
        'tser-pool': 'Madam Eva read the five Tarokka cards beside the bonfire: The Traitor, The Myrmidon, The Bishop, The Mists, and The Marionette.',
        'vallaki': 'Reached the palisades of Vallaki on Day 4.'
      },
      notesByEvent: {
        'evt-tarokka': 'Madam Eva drew The Traitor, The Myrmidon, The Bishop, The Mists, and The Marionette. Open the Tarokka drawer to track theories and discoveries.'
      }
    };
  }

  let state = loadState();
  let activeChronicle = null; // { kind: 'story' | 'location', id }
  let activeTool = 'pan'; // 'pan' | 'pin' | 'ruler' | 'dm-reveal'
  let gestureFaded = false;

  // Decode Player Sync snapshot from URL hash (#s=...) if present
  function decodeHashSnapshot() {
    try {
      const h = window.location.hash || '';
      if (!h.startsWith('#s=')) return null;
      const b64 = h.slice(3);
      const json = decodeURIComponent(escape(atob(b64)));
      return JSON.parse(json);
    } catch (_) {
      return null;
    }
  }

  function encodeStateToHash(st) {
    const payload = {
      unlockedMilestones: st.unlockedMilestones,
      unlockedSubStops: st.unlockedSubStops || [],
      rumoredLocations: st.rumoredLocations || [],
      milestoneDays: st.milestoneDays,
      scrubDay: st.scrubDay,
      weatherMood: st.weatherMood,
      customReveals: st.customReveals,
      pins: st.pins,
      tarokka: st.tarokka,
      notesByLocation: st.notesByLocation,
      notesByEvent: st.notesByEvent
    };
    const json = JSON.stringify(payload);
    return '#s=' + btoa(unescape(encodeURIComponent(json)));
  }

  function loadState() {
    const defaults = createDefaultState();
    const fromHash = decodeHashSnapshot();
    if (fromHash && Array.isArray(fromHash.unlockedMilestones)) {
      const merged = {
        ...defaults,
        ...fromHash,
        mode: 'player',
        milestoneDays: { ...defaults.milestoneDays, ...(fromHash.milestoneDays || {}) },
        tarokka: { ...defaults.tarokka, ...(fromHash.tarokka || {}) },
        notesByLocation: { ...defaults.notesByLocation, ...(fromHash.notesByLocation || {}) },
        notesByEvent: { ...defaults.notesByEvent, ...(fromHash.notesByEvent || {}) },
        customReveals: Array.isArray(fromHash.customReveals) ? fromHash.customReveals : [],
        pins: Array.isArray(fromHash.pins) ? fromHash.pins : [],
        unlockedSubStops: Array.isArray(fromHash.unlockedSubStops) ? fromHash.unlockedSubStops : [],
        rumoredLocations: Array.isArray(fromHash.rumoredLocations) ? fromHash.rumoredLocations : []
      };
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(merged)); } catch (_) {}
      return merged;
    }
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaults;
      const parsed = JSON.parse(raw);
      return {
        ...defaults,
        ...parsed,
        mode: 'player', // Always start in Cartographer mode on page load so DM mode stays password-protected
        milestoneDays: { ...defaults.milestoneDays, ...(parsed.milestoneDays || {}) },
        tarokka: { ...defaults.tarokka, ...(parsed.tarokka || {}) },
        notesByLocation: { ...defaults.notesByLocation, ...(parsed.notesByLocation || {}) },
        notesByEvent: { ...defaults.notesByEvent, ...(parsed.notesByEvent || {}) },
        customReveals: Array.isArray(parsed.customReveals) ? parsed.customReveals : [],
        pins: Array.isArray(parsed.pins) ? parsed.pins : [],
        unlockedSubStops: Array.isArray(parsed.unlockedSubStops) ? parsed.unlockedSubStops : [],
        rumoredLocations: Array.isArray(parsed.rumoredLocations) ? parsed.rumoredLocations : []
      };
    } catch (_) {
      return defaults;
    }
  }

  let lastCloudScrubDay = null;

  function saveState(skipCloud = false) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
    if (!skipCloud && window.BaroviaCloudSync) {
      if (state.mode === 'dm') {
        lastCloudScrubDay = state.scrubDay;
        window.BaroviaCloudSync.pushState(state);
      } else {
        // Collaborative Cartographer: sync player pins, Tarokka & notes without overwriting shared campaign day
        window.BaroviaCloudSync.pushState({
          ...state,
          scrubDay: lastCloudScrubDay ?? state.scrubDay
        });
      }
    }
  }

  function getMilestoneDay(m) {
    const custom = Number(state.milestoneDays[m.id]);
    return Number.isFinite(custom) && custom >= 1 ? Math.floor(custom) : m.defaultDay;
  }

  function getMaxCampaignDay() {
    let maxDay = 1;
    const subSet = new Set(state.unlockedSubStops || []);
    for (const m of TIMELINE.MILESTONES) {
      const hasSub = (m.subStops || []).some((s) => subSet.has(s.id));
      if (state.unlockedMilestones.includes(m.id) || hasSub) {
        maxDay = Math.max(maxDay, getMilestoneDay(m));
      }
    }
    return maxDay;
  }

  function computeViewState() {
    const maxDay = getMaxCampaignDay();
    if (state.scrubDay > maxDay) state.scrubDay = maxDay;
    if (state.scrubDay < 1) state.scrubDay = 1;

    const currentDay = state.scrubDay;
    const subSet = new Set(state.unlockedSubStops || []);

    // Gather all fully unlocked arcs AND partially unlocked mid-arc sub-stops
    const activeEntries = [];
    for (const m of TIMELINE.MILESTONES) {
      const fullArc = state.unlockedMilestones.includes(m.id);
      if (fullArc) {
        activeEntries.push({ milestone: m, isFull: true, activeSubs: m.subStops || [] });
      } else if (m.subStops && m.subStops.length > 0) {
        const subs = m.subStops.filter((s) => subSet.has(s.id));
        if (subs.length > 0) {
          activeEntries.push({ milestone: m, isFull: false, activeSubs: subs });
        }
      }
    }
    activeEntries.sort((a, b) => getMilestoneDay(a.milestone) - getMilestoneDay(b.milestone));

    const revealZones = [];
    const unlockedLocationIds = new Set();
    const fullTrailPoints = [];
    const unlockedEventIds = new Set();

    const appendPath = (targetArr, seg) => {
      if (!seg) return;
      for (const pt of seg) {
        const last = targetArr[targetArr.length - 1];
        if (!last || last[0] !== pt[0] || last[1] !== pt[1]) targetArr.push(pt);
      }
    };

    for (const entry of activeEntries) {
      const m = entry.milestone;
      if (entry.isFull) {
        for (const z of m.revealZones) revealZones.push(z);
        for (const locId of m.locations) unlockedLocationIds.add(locId);
        appendPath(fullTrailPoints, m.pathSegment);
        for (const ev of TIMELINE.STORY_EVENTS || []) {
          if (ev.milestoneId === m.id) unlockedEventIds.add(ev.id);
        }
      } else {
        // Partial mid-arc unlock: reveal ONLY the checked sub-stops!
        for (const s of entry.activeSubs) {
          for (const z of s.revealZones || []) revealZones.push(z);
          for (const locId of s.locations || []) unlockedLocationIds.add(locId);
          for (const eid of s.storyEventIds || []) unlockedEventIds.add(eid);
          appendPath(fullTrailPoints, s.pathSegment);
        }
      }
    }

    // Include DM Fog Brush custom clearings
    for (const r of state.customReveals || []) {
      revealZones.push(r);
    }

    // Track party position & travel distance up to the scrubbed day
    let partyPos = null;
    let latestMilestone = null;
    const trailUpToSelectedDay = [];
    const reachedBySelectedDay = [];

    for (const entry of activeEntries) {
      const m = entry.milestone;
      if (getMilestoneDay(m) > currentDay) continue;
      reachedBySelectedDay.push(m);
      if (entry.isFull) {
        latestMilestone = m;
        if (m.partyPos) partyPos = m.partyPos;
        appendPath(trailUpToSelectedDay, m.pathSegment);
      } else {
        const lastSub = entry.activeSubs[entry.activeSubs.length - 1];
        latestMilestone = { ...m, title: lastSub.title };
        if (lastSub.partyPos) partyPos = lastSub.partyPos;
        for (const s of entry.activeSubs) appendPath(trailUpToSelectedDay, s.pathSegment);
      }
    }

    const storyEvents = (TIMELINE.STORY_EVENTS || [])
      .filter((e) => unlockedEventIds.has(e.id))
      .map((e) => {
        const m = TIMELINE.MILESTONES.find((x) => x.id === e.milestoneId);
        return { ...e, day: m ? getMilestoneDay(m) : 1 };
      });

    return {
      isDmMode: state.mode === 'dm',
      dmFogOpacity: state.dmFogOpacity,
      weatherMood: state.weatherMood || 'moonlit',
      moonIllumination: TIMELINE.getBarovianDate(currentDay).moonIllumination,
      currentDay,
      maxDay,
      activeMilestones: reachedBySelectedDay,
      latestMilestone,
      revealZones,
      unlockedLocationIds,
      rumoredLocationIds: new Set(state.rumoredLocations || []),
      trailPoints: fullTrailPoints,
      trailUpToSelectedDay,
      partyPos,
      storyEvents,
      pins: state.pins || []
    };
  }

  // ==================== DOM REFERENCES ====================
  const dom = {
    body: document.body,
    canvasHost: document.getElementById('diorama-canvas-host'),
    labelsOverlay: document.getElementById('labels-overlay'),
    hudDay: document.getElementById('hud-day'),
    hudBarovianDate: document.getElementById('hud-barovian-date'),
    hudMoon: document.getElementById('hud-moon'),
    cloudStatus: document.getElementById('cloud-status'),
    btnCompass: document.getElementById('btn-compass'),
    btnAudio: document.getElementById('btn-audio'),
    compassArrow: document.getElementById('compass-arrow'),
    btnModePlayer: document.getElementById('btn-mode-player'),
    btnModeDm: document.getElementById('btn-mode-dm'),
    btnDmDrawerToggle: document.getElementById('btn-dm-drawer-toggle'),
    gestureHint: document.getElementById('gesture-hint'),
    eventTooltip: document.getElementById('event-tooltip'),
    evtTipMeta: document.getElementById('evt-tip-meta'),
    evtTipTitle: document.getElementById('evt-tip-title'),
    evtTipLore: document.getElementById('evt-tip-lore'),
    chronicleCard: document.getElementById('chronicle-card'),
    btnCloseChronicle: document.getElementById('btn-close-chronicle'),
    chronicleKicker: document.getElementById('chronicle-kicker'),
    chronicleTitle: document.getElementById('chronicle-title'),
    chronicleSub: document.getElementById('chronicle-sub'),
    chronicleDesc: document.getElementById('chronicle-desc'),
    chronicleNotes: document.getElementById('chronicle-notes'),
    dmDrawer: document.getElementById('dm-drawer'),
    btnCloseDmDrawer: document.getElementById('btn-close-dm-drawer'),
    dmFogSlider: document.getElementById('dm-fog-slider'),
    dmFogVal: document.getElementById('dm-fog-val'),
    dmMilestonesList: document.getElementById('dm-milestones-list'),
    btnExport: document.getElementById('btn-export'),
    btnImport: document.getElementById('btn-import'),
    fileImportInput: document.getElementById('file-import-input'),
    btnDmReset: document.getElementById('btn-dm-reset'),
    timelineStoryNow: document.getElementById('timeline-story-now'),
    statBarovia: document.getElementById('stat-barovia'),
    statTravel: document.getElementById('stat-travel'),
    timelineChips: document.getElementById('timeline-chips'),
    timelineSlider: document.getElementById('timeline-slider'),
    dmPassModal: document.getElementById('dm-pass-modal'),
    dmPassForm: document.getElementById('dm-pass-form'),
    dmPassInput: document.getElementById('dm-pass-input'),
    dmPassError: document.getElementById('dm-pass-error'),
    btnPassCancel: document.getElementById('btn-pass-cancel'),
    btnToolPin: document.getElementById('btn-tool-pin'),
    btnToolRuler: document.getElementById('btn-tool-ruler'),
    btnTarokka: document.getElementById('btn-tarokka'),
    toolBanner: document.getElementById('tool-banner'),
    toolBannerText: document.getElementById('tool-banner-text'),
    btnClearTool: document.getElementById('btn-clear-tool'),
    weatherBtns: document.querySelectorAll('.weather-btn'),
    btnDmBrush: document.getElementById('btn-dm-brush'),
    btnDmClearBrushes: document.getElementById('btn-dm-clear-brushes'),
    btnCopySync: document.getElementById('btn-copy-sync'),
    tarokkaDrawer: document.getElementById('tarokka-drawer'),
    btnCloseTarokka: document.getElementById('btn-close-tarokka'),
    tarokkaList: document.getElementById('tarokka-list'),
    pinModal: document.getElementById('pin-modal'),
    pinModalTitle: document.getElementById('pin-modal-title'),
    pinForm: document.getElementById('pin-form'),
    pinId: document.getElementById('pin-id'),
    pinX: document.getElementById('pin-x'),
    pinY: document.getElementById('pin-y'),
    pinTitle: document.getElementById('pin-title'),
    pinCategory: document.getElementById('pin-category'),
    pinNotes: document.getElementById('pin-notes'),
    btnPinDelete: document.getElementById('btn-pin-delete'),
    btnPinCancel: document.getElementById('btn-pin-cancel')
  };

  // Fade gesture hint quietly once the user starts interacting
  function fadeHintOnce() {
    if (gestureFaded) return;
    gestureFaded = true;
    setTimeout(() => dom.gestureHint.classList.add('is-faded'), 1600);
  }
  window.addEventListener('pointerdown', fadeHintOnce, { once: true });
  window.addEventListener('wheel', fadeHintOnce, { once: true });

  // ==================== INITIALIZE 3D DIORAMA ====================
  const labelPool = new Map();

  const diorama = new window.BaroviaDiorama3D.DioramaEngine(dom.canvasHost, {
    onSelectStoryEvent(evtId) {
      openChronicle('story', evtId);
    },
    onSelectLocation(locId) {
      openChronicle('location', locId);
    },
    onSelectRumored(locId) {
      openChronicle('rumored', locId);
    },
    onSelectPin(pinId) {
      const pin = (state.pins || []).find((p) => p.id === pinId);
      if (pin) openPinModal(pin);
    },
    onLightningFlash() {
      if (window.GothicSoundscape) window.GothicSoundscape.triggerThunder();
    },
    onMapClickForPin(pt) {
      const view = computeViewState();
      if (!view.isDmMode && !diorama.isPointRevealed(pt.x, pt.y, view.revealZones, 1.18)) {
        showBanner('Cannot drop a pin inside unexplored Mists of Barovia.', true);
        return;
      }
      openPinModal({ x: pt.x, y: pt.y });
      setActiveTool('pan');
    },
    onMapClickForReveal(pt) {
      if (state.mode !== 'dm') return;
      state.customReveals.push({ x: pt.x, y: pt.y, rx: 112, ry: 98, rot: 0 });
      saveState();
      renderAll();
    },
    onRulerUpdate(info) {
      if (!info) {
        if (activeTool === 'ruler') showBanner('Ruler: Click 2+ points on the valley to measure Reloaded miles, hexes & travel time.');
        return;
      }
      const mi = info.miles.toFixed(1);
      const hexes = Math.round(info.miles * 4);
      const n = info.hoursNormal.toFixed(1);
      const f = info.hoursFast.toFixed(1);
      const s = info.hoursSlow.toFixed(1);
      const dmExtra = state.mode === 'dm' ? `  ·  DM: ~${info.encounterChecks} road check(s)` : '';
      showBanner(`${mi} mi (${hexes} hex)  ·  ${n}h normal (${f}h fast / ${s}h stealth)${dmExtra}`);
    },
    onHoverStoryEvent(evt, clientX, clientY) {
      if (!evt) {
        dom.eventTooltip.classList.add('hidden');
        return;
      }
      const cal = TIMELINE.getBarovianDate(evt.day || 1);
      dom.evtTipMeta.textContent = `Day ${evt.day || 1} · ${cal.formatted}`;
      dom.evtTipTitle.textContent = evt.title;
      dom.evtTipLore.textContent = evt.lore || evt.subtitle || '';
      dom.eventTooltip.classList.remove('hidden');
      const left = Math.min(window.innerWidth - 280, clientX + 16);
      const top = Math.min(window.innerHeight - 160, Math.max(66, clientY - 16));
      dom.eventTooltip.style.left = `${Math.max(12, left)}px`;
      dom.eventTooltip.style.top = `${top}px`;
    },
    onFrame({ azimuthDeg }) {
      // 1. Update rotating North compass arrow
      dom.compassArrow.style.transform = `rotate(${azimuthDeg.toFixed(1)}deg)`;

      // 2. Sync floating 3D-projected story & landmark tags (zero allocations)
      syncProjectedLabels();
    }
  });

  function syncProjectedLabels() {
    if (!diorama) return;
    const labels = diorama.getProjectedLabels();
    const seen = new Set();
    const placedBoxes = []; // [{ x1, y1, x2, y2 }] for zero-overlap decluttering

    const overlaps = (bx) => placedBoxes.some((o) => !(bx.x2 < o.x1 || bx.x1 > o.x2 || bx.y2 < o.y1 || bx.y1 > o.y2));

    for (const item of labels) {
      const key = `${item.kind}:${item.id}`;
      seen.add(key);

      let el = labelPool.get(key);
      if (!el) {
        el = document.createElement('div');
        el.className = item.kind === 'story'
          ? 'proj-label proj-label-story'
          : item.kind === 'pin'
            ? 'proj-label proj-label-pin'
            : item.kind === 'rumored'
              ? 'proj-label proj-label-rumored'
              : `proj-label proj-label-location ${item.isUnlocked === false ? 'is-dm-hidden' : ''}`;

        if (item.kind === 'story') {
          el.innerHTML = `<span class="story-crest-dot">✦</span><span class="story-label-text">${item.title}</span>`;
        } else {
          el.textContent = item.title;
        }

        el.addEventListener('click', (e) => {
          e.stopPropagation();
          if (item.kind === 'story') {
            const view = computeViewState();
            const ev = view.storyEvents.find((x) => x.id === item.id);
            if (ev) diorama.focusOnMapPoint(ev.x, ev.y, 44);
            openChronicle('story', item.id);
          } else if (item.kind === 'pin') {
            const pin = (state.pins || []).find((x) => x.id === item.id);
            if (pin) {
              diorama.focusOnMapPoint(pin.x, pin.y, 44);
              openPinModal(pin);
            }
          } else if (item.kind === 'rumored') {
            const loc = DATA.LOCATIONS.find((x) => x.id === item.id);
            if (loc) diorama.focusOnMapPoint(loc.x, loc.y, 52);
            openChronicle('rumored', item.id);
          } else {
            const loc = DATA.LOCATIONS.find((x) => x.id === item.id);
            if (loc) diorama.focusOnMapPoint(loc.x, loc.y, 48);
            openChronicle('location', item.id);
          }
        });
        dom.labelsOverlay.appendChild(el);
        labelPool.set(key, el);
      }

      // Hide labels that go off-screen or collide with top/bottom HUD bars
      if (item.x < 16 || item.x > window.innerWidth - 16 || item.y < 68 || item.y > window.innerHeight - 108) {
        el.style.display = 'none';
        continue;
      }

      // Estimate bounding box and gracefully nudge or compact if colliding with another label!
      const estW = Math.min(210, item.title.length * 6.4 + 26);
      const estH = 22;
      let y = item.y;
      let box = { x1: item.x - estW / 2, y1: y - estH, x2: item.x + estW / 2, y2: y };

      if (overlaps(box)) {
        // Try nudging slightly up or down first
        const upBox = { x1: box.x1, y1: box.y1 - 22, x2: box.x2, y2: box.y2 - 22 };
        const downBox = { x1: box.x1, y1: box.y1 + 22, x2: box.x2, y2: box.y2 + 22 };
        if (!overlaps(upBox)) {
          y -= 22;
          box = upBox;
          el.classList.remove('is-compact');
        } else if (!overlaps(downBox)) {
          y += 22;
          box = downBox;
          el.classList.remove('is-compact');
        } else if (item.kind === 'story') {
          // Collapse crowded story pill to a sleek glowing ✦ crest that expands on hover!
          el.classList.add('is-compact');
          box = { x1: item.x - 13, y1: y - 20, x2: item.x + 13, y2: y };
        }
      } else {
        el.classList.remove('is-compact');
      }

      placedBoxes.push(box);
      el.style.display = item.kind === 'story' ? 'inline-flex' : 'block';
      el.style.left = `${item.x.toFixed(1)}px`;
      el.style.top = `${y.toFixed(1)}px`;
    }

    for (const [key, el] of labelPool.entries()) {
      if (!seen.has(key)) {
        el.remove();
        labelPool.delete(key);
      }
    }
  }

  // ==================== RENDER ALL UI & 3D SCENE ====================
  function renderAll() {
    const view = computeViewState();

    dom.body.classList.toggle('mode-dm', view.isDmMode);
    dom.body.classList.toggle('mode-player', !view.isDmMode);
    dom.btnModePlayer.classList.toggle('active', !view.isDmMode);
    dom.btnModeDm.classList.toggle('active', view.isDmMode);
    dom.btnDmDrawerToggle.classList.toggle('hidden', !view.isDmMode);
    if (!view.isDmMode) {
      dom.dmDrawer.classList.add('hidden');
    }

    const cal = TIMELINE.getBarovianDate(view.currentDay);
    dom.hudDay.textContent = `Day ${view.currentDay}`;
    dom.hudBarovianDate.textContent = cal.formatted;
    dom.hudMoon.textContent = cal.moonIcon;

    dom.dmFogSlider.value = String(Math.round(state.dmFogOpacity * 100));
    dom.dmFogVal.textContent = `${Math.round(state.dmFogOpacity * 100)}%`;

    dom.weatherBtns.forEach((b) => b.classList.toggle('active', b.dataset.weather === (state.weatherMood || 'moonlit')));

    // Update 3D diorama scene & soundscape mood
    diorama.renderState(view);
    if (window.GothicSoundscape) window.GothicSoundscape.setMood(view.weatherMood);

    // Update bottom floating timeline
    renderTimeline(view);

    // Update DM drawer milestones & Tarokka tracker
    if (view.isDmMode) renderDmMilestones(view);
    if (!dom.tarokkaDrawer.classList.contains('hidden')) renderTarokkaDrawer(view);

    // Refresh open chronicle card if still visible
    if (activeChronicle) {
      openChronicle(activeChronicle.kind, activeChronicle.id, true);
    }
  }

  function renderTimeline(view) {
    dom.timelineSlider.min = '1';
    dom.timelineSlider.max = String(view.maxDay);
    dom.timelineSlider.value = String(view.currentDay);

    dom.timelineStoryNow.textContent = view.latestMilestone
      ? `${view.latestMilestone.arcCode}: ${view.latestMilestone.title}`
      : 'Entering the Mists of Barovia';

    // Elapsed days in Barovia
    dom.statBarovia.textContent = view.currentDay === 1 ? '1 Day in Barovia' : `${view.currentDay} Days in Barovia`;

    // Total distance & travel hours along inked journey up to selected day
    let trailPx = 0;
    const pts = view.trailUpToSelectedDay || view.trailPoints;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1];
      const b = pts[i];
      trailPx += Math.hypot(b[0] - a[0], b[1] - a[1]);
    }
    const miles = trailPx * DATA.MILES_PER_PX;
    const hrs = miles / 3;
    dom.statTravel.textContent = `${miles.toFixed(1)} mi traveled (~${hrs.toFixed(1)} hrs)`;

    // Full clickable timeline milestone chips (unlocked arcs in Player mode; all 21 Reloaded arcs in DM mode)
    dom.timelineChips.innerHTML = '';
    const chipsList = view.isDmMode
      ? TIMELINE.MILESTONES
      : TIMELINE.MILESTONES.filter((m) => state.unlockedMilestones.includes(m.id));

    for (const m of chipsList) {
      const isUnlocked = state.unlockedMilestones.includes(m.id);
      const mDay = getMilestoneDay(m);
      const isCurrent = view.latestMilestone && view.latestMilestone.id === m.id;
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = `timeline-chip ${isUnlocked && mDay <= view.currentDay ? 'is-reached' : ''} ${isCurrent ? 'is-current' : ''} ${!isUnlocked ? 'is-locked-dm' : ''}`;
      chip.title = isUnlocked
        ? `Jump to Day ${mDay} (${TIMELINE.getBarovianDate(mDay).formatted}) — ${m.arcCode}: ${m.title}`
        : `DM: Click to unlock up to ${m.arcCode}: ${m.title} (Day ${mDay})`;
      chip.innerHTML = `<span class="chip-day">D${mDay}</span><span>${m.title}</span>`;
      chip.addEventListener('click', () => {
        if (!isUnlocked && view.isDmMode) {
          const idx = TIMELINE.MILESTONES.findIndex((x) => x.id === m.id);
          state.unlockedMilestones = TIMELINE.MILESTONES.slice(0, idx + 1).map((x) => x.id);
        }
        state.scrubDay = mDay;
        saveState(!view.isDmMode); // Player timeline clicks stay local; DM clicks sync to cloud
        renderAll();
        if (m.partyPos) diorama.focusOnMapPoint(m.partyPos.x, m.partyPos.y, 44);
      });
      dom.timelineChips.appendChild(chip);
    }
  }

  function openChronicle(kind, id, silent = false) {
    const view = computeViewState();
    if (kind === 'story') {
      const evt = view.storyEvents.find((e) => e.id === id);
      if (!evt) {
        if (!silent) closeChronicle();
        return;
      }
      activeChronicle = { kind, id };
      const cal = TIMELINE.getBarovianDate(evt.day || 1);
      dom.chronicleKicker.textContent = `✦ Story Chronicle · Day ${evt.day} (${cal.formatted})`;
      dom.chronicleTitle.textContent = evt.title;
      dom.chronicleSub.textContent = evt.subtitle || '';
      dom.chronicleDesc.textContent = evt.lore || '';
      dom.chronicleNotes.value = state.notesByEvent[evt.id] || '';
      dom.chronicleCard.classList.remove('hidden');
    } else if (kind === 'rumored') {
      const loc = DATA.LOCATIONS.find((l) => l.id === id);
      if (!loc) {
        if (!silent) closeChronicle();
        return;
      }
      activeChronicle = { kind: 'location', id };
      dom.chronicleKicker.textContent = `🧭 Directions Given · Unvisited (${loc.region})`;
      dom.chronicleTitle.textContent = loc.name;
      dom.chronicleSub.textContent = 'Location marked from directions — road still shrouded in mist';
      dom.chronicleDesc.textContent = 'You have been given explicit directions to this location, though you have not yet traveled there. Use the 📏 Ruler tool to measure its distance and travel time from your current position.';
      dom.chronicleNotes.value = state.notesByLocation[loc.id] || '';
      dom.chronicleCard.classList.remove('hidden');
    } else {
      const loc = DATA.LOCATIONS.find((l) => l.id === id);
      if (!loc || (!view.isDmMode && !view.unlockedLocationIds.has(loc.id))) {
        if (!silent) closeChronicle();
        return;
      }
      activeChronicle = { kind, id };
      dom.chronicleKicker.textContent = `🧭 ${loc.region} · ${loc.elevation}`;
      dom.chronicleTitle.textContent = loc.name;
      dom.chronicleSub.textContent = loc.subtitle || '';
      dom.chronicleDesc.textContent = loc.description || '';
      dom.chronicleNotes.value = state.notesByLocation[loc.id] || '';
      dom.chronicleCard.classList.remove('hidden');
    }
  }

  function closeChronicle() {
    activeChronicle = null;
    dom.chronicleCard.classList.add('hidden');
  }

  // ==================== TOOLS, PINS & TAROKKA TRACKER ====================
  function setActiveTool(tool) {
    activeTool = tool;
    diorama.setTool(tool);
    dom.btnToolPin.classList.toggle('active', tool === 'pin');
    dom.btnToolRuler.classList.toggle('active', tool === 'ruler');
    dom.btnDmBrush.classList.toggle('active', tool === 'dm-reveal');

    if (tool === 'pin') {
      showBanner('Pin Tool: Click any revealed terrain to drop a custom field pin.');
    } else if (tool === 'ruler') {
      showBanner('Ruler Tool: Click 2+ points on the valley to measure miles & travel time.');
    } else if (tool === 'dm-reveal') {
      showBanner('DM Fog Brush: Click anywhere on the valley to clear a custom mist pocket.');
    } else {
      dom.toolBanner.classList.add('hidden');
    }
  }

  function showBanner(text, autoHide = false) {
    dom.toolBannerText.textContent = text;
    dom.toolBanner.classList.remove('hidden');
    if (autoHide) {
      setTimeout(() => {
        if (activeTool === 'pan') dom.toolBanner.classList.add('hidden');
      }, 2800);
    }
  }

  function openPinModal(pinData) {
    const isEdit = Boolean(pinData.id);
    dom.pinModalTitle.textContent = isEdit ? '📍 Edit Field Pin' : '📍 Drop Cartographer Pin';
    dom.pinId.value = pinData.id || '';
    dom.pinX.value = String(pinData.x);
    dom.pinY.value = String(pinData.y);
    dom.pinTitle.value = pinData.title || '';
    dom.pinCategory.value = pinData.category || 'clue';
    dom.pinNotes.value = pinData.notes || '';
    dom.btnPinDelete.classList.toggle('hidden', !isEdit);
    dom.pinModal.classList.remove('hidden');
    setTimeout(() => dom.pinTitle.focus(), 20);
  }

  function closePinModal() {
    dom.pinModal.classList.add('hidden');
  }

  function renderTarokkaDrawer(view) {
    dom.tarokkaList.innerHTML = '';
    const availableLocs = DATA.LOCATIONS.filter((l) =>
      view.isDmMode || view.unlockedLocationIds.has(l.id) || (view.rumoredLocationIds && view.rumoredLocationIds.has(l.id))
    );

    for (const slot of TAROKKA_SLOTS) {
      const entry = (state.tarokka && state.tarokka[slot.id]) || { notes: '', locationId: '', identified: false, found: false };
      const isFlipped = flippedTarokka.has(slot.id);

      const scene = document.createElement('div');
      scene.className = 'tarokka-flip-scene';

      const card = document.createElement('div');
      card.className = `tarokka-flip-card ${isFlipped ? 'is-flipped' : ''}`;

      // FRONT FACE: Ornate illustrated antique gothic Tarokka card
      const front = document.createElement('div');
      front.className = `tarokka-face tarokka-front ${entry.found ? 'is-found' : ''} ${entry.identified ? 'is-identified' : ''}`;
      if (slot.flameColor) front.style.setProperty('--candle-glow', slot.flameColor);
      const statusText = entry.found ? '✦ Fortune Found' : entry.identified ? '◈ Identified' : 'Click to turn card';
      front.innerHTML = `
        <span class="tarokka-front-num">${slot.suit || 'Tarokka Reading'}</span>
        ${TAROKKA_EMBLEMS[slot.id] || ''}
        <div class="tarokka-front-name">${slot.cardName}</div>
        <span class="tarokka-front-hint">${statusText}</span>
      `;
      front.addEventListener('click', () => {
        flippedTarokka.add(slot.id);
        card.classList.add('is-flipped');
        if (window.GothicSoundscape) window.GothicSoundscape.playParchmentFlip();
      });

      // BACK FACE: Reading, Identified/Found checkboxes, Notes & Suspected Location
      const back = document.createElement('div');
      back.className = `tarokka-face tarokka-back ${entry.found ? 'is-found' : ''} ${entry.identified ? 'is-identified' : ''}`;
      if (slot.flameColor) back.style.setProperty('--candle-glow', slot.flameColor);

      const top = document.createElement('div');
      top.className = 'tarokka-slot-top';
      const roleSpan = document.createElement('span');
      roleSpan.className = 'tarokka-slot-role';
      roleSpan.textContent = slot.suit ? `${slot.cardName} · ${slot.suit}` : slot.cardName;

      const flipBackBtn = document.createElement('button');
      flipBackBtn.type = 'button';
      flipBackBtn.className = 'tarokka-flip-back-btn';
      flipBackBtn.textContent = '↺ Flip';
      flipBackBtn.addEventListener('click', () => {
        flippedTarokka.delete(slot.id);
        card.classList.remove('is-flipped');
        if (window.GothicSoundscape) window.GothicSoundscape.playParchmentFlip();
      });
      top.append(roleSpan, flipBackBtn);

      const checksWrap = document.createElement('div');
      checksWrap.className = 'tarokka-checks';

      const idLbl = document.createElement('label');
      idLbl.className = 'tarokka-found-lbl';
      const idChk = document.createElement('input');
      idChk.type = 'checkbox';
      idChk.checked = Boolean(entry.identified);
      idChk.addEventListener('change', () => {
        state.tarokka[slot.id] = { ...(state.tarokka[slot.id] || entry), identified: idChk.checked };
        saveState();
        renderTarokkaDrawer(computeViewState());
      });
      idLbl.append(idChk, document.createTextNode(' Identified'));

      const foundLbl = document.createElement('label');
      foundLbl.className = 'tarokka-found-lbl';
      const chk = document.createElement('input');
      chk.type = 'checkbox';
      chk.checked = Boolean(entry.found);
      chk.addEventListener('change', () => {
        state.tarokka[slot.id] = { ...(state.tarokka[slot.id] || entry), found: chk.checked };
        saveState();
        renderTarokkaDrawer(computeViewState());
      });
      foundLbl.append(chk, document.createTextNode(' Found'));
      checksWrap.append(idLbl, foundLbl);

      const visionP = document.createElement('p');
      visionP.className = 'tarokka-vision-desc';
      visionP.textContent = slot.vision || '';

      const readingP = document.createElement('p');
      readingP.className = 'tarokka-reading-quote';
      readingP.textContent = `“${slot.reading}”`;

      const notesArea = document.createElement('textarea');
      notesArea.className = 'tarokka-input tarokka-notes';
      notesArea.rows = 2;
      notesArea.placeholder = 'Theories, clues, or what we discovered...';
      notesArea.value = entry.notes || '';
      notesArea.addEventListener('input', () => {
        state.tarokka[slot.id] = { ...(state.tarokka[slot.id] || entry), notes: notesArea.value };
        saveState();
      });

      const locRow = document.createElement('div');
      locRow.className = 'tarokka-loc-row';
      const sel = document.createElement('select');
      sel.className = 'tarokka-input';
      sel.innerHTML = `<option value="">Suspected location...</option>` +
        availableLocs.map((l) => `<option value="${l.id}" ${entry.locationId === l.id ? 'selected' : ''}>${l.name}</option>`).join('');
      sel.addEventListener('change', () => {
        state.tarokka[slot.id] = { ...(state.tarokka[slot.id] || entry), locationId: sel.value };
        saveState();
      });

      const locBtn = document.createElement('button');
      locBtn.type = 'button';
      locBtn.className = 'dm-jump-btn';
      locBtn.textContent = 'Locate';
      locBtn.addEventListener('click', () => {
        const target = DATA.LOCATIONS.find((l) => l.id === sel.value);
        if (target) {
          diorama.focusOnMapPoint(target.x, target.y, 44);
          openChronicle('location', target.id);
        }
      });

      locRow.append(sel, locBtn);
      back.append(top, checksWrap, visionP, readingP, notesArea, locRow);
      card.append(front, back);
      scene.appendChild(card);
      dom.tarokkaList.appendChild(scene);
    }

    const epilogue = document.createElement('p');
    epilogue.className = 'tarokka-epilogue';
    epilogue.textContent = 'As the last syllable passes her lips, the candlelight burns down to its ordinary crimson glow. The whispering of the wind, the distant hooting of an owl, and the lapping of the Ivlis River return—and Madam Eva regards you silently with dark, heavy eyes.';
    dom.tarokkaList.appendChild(epilogue);
  }

  function renderDmMilestones(view) {
    dom.dmMilestonesList.innerHTML = '';

    // 1. DM "Directions Given (Unvisited)" section — mark any unvisited location on the map without clearing road fog!
    const unvisitedLocs = DATA.LOCATIONS.filter((l) => !view.unlockedLocationIds.has(l.id));
    if (unvisitedLocs.length > 0) {
      const dirHead = document.createElement('div');
      dirHead.className = 'dm-act-label';
      dirHead.textContent = '🧭 Directions Given (Mark Location Only)';
      dom.dmMilestonesList.appendChild(dirHead);

      const dirGrid = document.createElement('div');
      dirGrid.className = 'dm-directions-grid';
      const rumSet = new Set(state.rumoredLocations || []);

      for (const loc of unvisitedLocs) {
        const isChecked = rumSet.has(loc.id);
        const lbl = document.createElement('label');
        lbl.className = `dm-dir-item ${isChecked ? 'is-checked' : ''}`;
        lbl.title = `Show ${loc.name} above the Mists without unlocking the path to it`;
        const chk = document.createElement('input');
        chk.type = 'checkbox';
        chk.checked = isChecked;
        chk.addEventListener('change', () => {
          if (!Array.isArray(state.rumoredLocations)) state.rumoredLocations = [];
          if (chk.checked) {
            if (!state.rumoredLocations.includes(loc.id)) state.rumoredLocations.push(loc.id);
          } else {
            state.rumoredLocations = state.rumoredLocations.filter((id) => id !== loc.id);
          }
          saveState();
          renderAll();
        });
        const sp = document.createElement('span');
        sp.textContent = loc.name;
        lbl.append(chk, sp);
        dirGrid.appendChild(lbl);
      }
      dom.dmMilestonesList.appendChild(dirGrid);
    }

    for (const act of TIMELINE.ACTS) {
      const lbl = document.createElement('div');
      lbl.className = 'dm-act-label';
      lbl.textContent = `${act.code}: ${act.title}`;
      dom.dmMilestonesList.appendChild(lbl);

      const arcs = TIMELINE.MILESTONES.filter((m) => m.actId === act.id);
      for (const m of arcs) {
        const isUnlocked = state.unlockedMilestones.includes(m.id);
        const mDay = getMilestoneDay(m);

        const row = document.createElement('div');
        row.className = `dm-arc-row ${isUnlocked ? 'is-unlocked' : ''}`;

        const top = document.createElement('div');
        top.className = 'dm-arc-top';

        const left = document.createElement('label');
        left.className = 'dm-arc-left';
        const chk = document.createElement('input');
        chk.type = 'checkbox';
        chk.checked = isUnlocked;
        chk.addEventListener('change', () => {
          if (chk.checked) {
            if (!state.unlockedMilestones.includes(m.id)) state.unlockedMilestones.push(m.id);
            state.scrubDay = Math.max(state.scrubDay, mDay);
          } else {
            state.unlockedMilestones = state.unlockedMilestones.filter((id) => id !== m.id);
            if (state.unlockedMilestones.length === 0) state.unlockedMilestones = ['arc-a'];
          }
          saveState();
          renderAll();
        });
        const nameSpan = document.createElement('span');
        nameSpan.className = 'dm-arc-name';
        nameSpan.textContent = `${m.arcCode}: ${m.title}`;
        left.append(chk, nameSpan);
        top.appendChild(left);

        const actions = document.createElement('div');
        actions.className = 'dm-arc-actions';

        const dayLabel = document.createElement('span');
        dayLabel.textContent = 'Day ';
        const dayInput = document.createElement('input');
        dayInput.type = 'number';
        dayInput.min = '1';
        dayInput.max = '365';
        dayInput.value = String(mDay);
        dayInput.className = 'dm-day-input';
        dayInput.addEventListener('change', () => {
          const v = Math.max(1, Math.min(365, parseInt(dayInput.value, 10) || m.defaultDay));
          state.milestoneDays[m.id] = v;
          if (isUnlocked && state.scrubDay < v) state.scrubDay = v;
          saveState();
          renderAll();
        });
        dayLabel.appendChild(dayInput);

        const jumpBtn = document.createElement('button');
        jumpBtn.type = 'button';
        jumpBtn.className = 'dm-jump-btn';
        jumpBtn.textContent = 'Set Party Here';
        jumpBtn.addEventListener('click', () => {
          const idx = TIMELINE.MILESTONES.findIndex((x) => x.id === m.id);
          state.unlockedMilestones = TIMELINE.MILESTONES.slice(0, idx + 1).map((x) => x.id);
          state.unlockedSubStops = [];
          state.scrubDay = getMilestoneDay(m);
          saveState();
          renderAll();
          if (m.partyPos) diorama.focusOnMapPoint(m.partyPos.x, m.partyPos.y, 46);
        });

        actions.append(dayLabel, jumpBtn);
        row.append(top, actions);

        // Render Mid-Arc Sub-Stops checklist if this arc has sub-places of interest!
        if (m.subStops && m.subStops.length > 0) {
          const subBox = document.createElement('div');
          subBox.className = 'dm-substops-box';
          const subSet = new Set(state.unlockedSubStops || []);

          m.subStops.forEach((sub, sIdx) => {
            const subUnlocked = isUnlocked || subSet.has(sub.id);
            const subRow = document.createElement('div');
            subRow.className = 'dm-substop-row';

            const sLbl = document.createElement('label');
            sLbl.className = 'dm-substop-left';
            const sChk = document.createElement('input');
            sChk.type = 'checkbox';
            sChk.checked = subUnlocked;
            sChk.addEventListener('change', () => {
              if (!Array.isArray(state.unlockedSubStops)) state.unlockedSubStops = [];
              if (sChk.checked) {
                if (!state.unlockedSubStops.includes(sub.id)) state.unlockedSubStops.push(sub.id);
                // If every sub-stop in this arc is now checked, promote to full arc unlock
                const allDone = m.subStops.every((x) => state.unlockedSubStops.includes(x.id));
                if (allDone && !state.unlockedMilestones.includes(m.id)) {
                  state.unlockedMilestones.push(m.id);
                }
                state.scrubDay = Math.max(state.scrubDay, mDay);
              } else {
                // Demote full arc to partial sub-stops if it was fully unlocked
                if (state.unlockedMilestones.includes(m.id)) {
                  state.unlockedMilestones = state.unlockedMilestones.filter((id) => id !== m.id);
                  for (const x of m.subStops) {
                    if (x.id !== sub.id && !state.unlockedSubStops.includes(x.id)) {
                      state.unlockedSubStops.push(x.id);
                    }
                  }
                }
                state.unlockedSubStops = state.unlockedSubStops.filter((id) => id !== sub.id);
              }
              saveState();
              renderAll();
            });
            const sName = document.createElement('span');
            sName.textContent = sub.title;
            sLbl.append(sChk, sName);

            const hereBtn = document.createElement('button');
            hereBtn.type = 'button';
            hereBtn.className = 'dm-sub-here-btn';
            hereBtn.textContent = 'Here';
            hereBtn.title = `Stop mid-arc right at: ${sub.title}`;
            hereBtn.addEventListener('click', () => {
              const arcIdx = TIMELINE.MILESTONES.findIndex((x) => x.id === m.id);
              // Unlock all prior arcs completely, plus ONLY sub-stops 0..sIdx of this arc!
              state.unlockedMilestones = TIMELINE.MILESTONES.slice(0, arcIdx).map((x) => x.id);
              state.unlockedSubStops = m.subStops.slice(0, sIdx + 1).map((x) => x.id);
              if (sIdx === m.subStops.length - 1) {
                state.unlockedMilestones.push(m.id);
              }
              state.scrubDay = mDay;
              saveState();
              renderAll();
              if (sub.partyPos) diorama.focusOnMapPoint(sub.partyPos.x, sub.partyPos.y, 44);
            });

            subRow.append(sLbl, hereBtn);
            subBox.appendChild(subRow);
          });
          row.appendChild(subBox);
        }

        dom.dmMilestonesList.appendChild(row);
      }
    }
  }

  // ==================== CONTROLS ====================
  // Events
  dom.btnCompass.addEventListener('click', () => {
    diorama.resetView();
    if (window.GothicSoundscape) window.GothicSoundscape.playBrassClick();
  });

  dom.btnAudio.addEventListener('click', () => {
    if (!window.GothicSoundscape) return;
    const next = !window.GothicSoundscape.isEnabled();
    window.GothicSoundscape.setEnabled(next);
    window.GothicSoundscape.setMood(state.weatherMood || 'moonlit');
    dom.btnAudio.textContent = next ? '🔊' : '🔇';
    dom.btnAudio.classList.toggle('is-on', next);
    if (next) window.GothicSoundscape.playBrassClick();
  });

  dom.btnModePlayer.addEventListener('click', () => {
    state.mode = 'player';
    if (activeTool === 'dm-reveal') setActiveTool('pan');
    dom.dmDrawer.classList.add('hidden');
    saveState();
    renderAll();
  });

  // New Toolbar & DM Tools Listeners
  dom.btnToolPin.addEventListener('click', () => setActiveTool(activeTool === 'pin' ? 'pan' : 'pin'));
  dom.btnToolRuler.addEventListener('click', () => setActiveTool(activeTool === 'ruler' ? 'pan' : 'ruler'));
  dom.btnClearTool.addEventListener('click', () => setActiveTool('pan'));

  dom.btnTarokka.addEventListener('click', () => {
    const isHidden = dom.tarokkaDrawer.classList.contains('hidden');
    dom.tarokkaDrawer.classList.toggle('hidden', !isHidden);
    dom.btnTarokka.classList.toggle('active', isHidden);
    if (isHidden) renderTarokkaDrawer(computeViewState());
  });

  dom.btnCloseTarokka.addEventListener('click', () => {
    dom.tarokkaDrawer.classList.add('hidden');
    dom.btnTarokka.classList.remove('active');
  });

  dom.weatherBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.weatherMood = btn.dataset.weather;
      saveState();
      renderAll();
    });
  });

  dom.btnDmBrush.addEventListener('click', () => {
    setActiveTool(activeTool === 'dm-reveal' ? 'pan' : 'dm-reveal');
  });

  dom.btnDmClearBrushes.addEventListener('click', () => {
    state.customReveals = [];
    saveState();
    renderAll();
  });

  dom.btnCopySync.addEventListener('click', () => {
    // With Firebase Cloud Sync active, the clean GitHub Pages URL IS the live Player Link!
    const cleanUrl = window.location.href.split('#')[0].split('?')[0];
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(cleanUrl).then(() => {
        showBanner('Clean Player URL copied! All progress syncs live automatically.', true);
      }).catch(() => {
        prompt('Copy this Player URL:', cleanUrl);
      });
    } else {
      prompt('Copy this Player URL:', cleanUrl);
    }
  });

  dom.pinForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const id = dom.pinId.value || ('pin-' + Date.now());
    const obj = {
      id,
      x: Number(dom.pinX.value),
      y: Number(dom.pinY.value),
      title: dom.pinTitle.value.trim() || 'Marked Spot',
      category: dom.pinCategory.value,
      notes: dom.pinNotes.value.trim()
    };
    const idx = (state.pins || []).findIndex((p) => p.id === id);
    if (idx >= 0) state.pins[idx] = obj;
    else state.pins.push(obj);
    saveState();
    closePinModal();
    renderAll();
  });

  dom.btnPinDelete.addEventListener('click', () => {
    const id = dom.pinId.value;
    state.pins = (state.pins || []).filter((p) => p.id !== id);
    saveState();
    closePinModal();
    renderAll();
  });

  dom.btnPinCancel.addEventListener('click', closePinModal);
  dom.pinModal.addEventListener('click', (e) => {
    if (e.target === dom.pinModal) closePinModal();
  });

  dom.btnModeDm.addEventListener('click', () => {
    if (state.mode === 'dm') {
      dom.dmDrawer.classList.remove('hidden');
      return;
    }
    dom.dmPassInput.value = '';
    dom.dmPassError.classList.add('hidden');
    dom.dmPassModal.classList.remove('hidden');
    setTimeout(() => dom.dmPassInput.focus(), 30);
  });

  function closePassModal() {
    dom.dmPassModal.classList.add('hidden');
    dom.dmPassInput.value = '';
    dom.dmPassError.classList.add('hidden');
  }

  dom.btnPassCancel.addEventListener('click', closePassModal);
  dom.dmPassModal.addEventListener('click', (e) => {
    if (e.target === dom.dmPassModal) closePassModal();
  });

  dom.dmPassForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (dom.dmPassInput.value.trim() === DM_PASSCODE) {
      closePassModal();
      state.mode = 'dm';
      dom.dmDrawer.classList.remove('hidden');
      saveState();
      renderAll();
    } else {
      dom.dmPassError.classList.remove('hidden');
      dom.dmPassInput.value = '';
      dom.dmPassInput.focus();
    }
  });

  dom.btnDmDrawerToggle.addEventListener('click', () => {
    dom.dmDrawer.classList.toggle('hidden');
  });

  dom.btnCloseDmDrawer.addEventListener('click', () => {
    dom.dmDrawer.classList.add('hidden');
  });

  dom.btnCloseChronicle.addEventListener('click', closeChronicle);

  dom.chronicleNotes.addEventListener('input', () => {
    if (!activeChronicle) return;
    if (activeChronicle.kind === 'story') {
      state.notesByEvent[activeChronicle.id] = dom.chronicleNotes.value;
    } else {
      state.notesByLocation[activeChronicle.id] = dom.chronicleNotes.value;
    }
    saveState();
  });

  dom.dmFogSlider.addEventListener('input', () => {
    state.dmFogOpacity = Number(dom.dmFogSlider.value) / 100;
    dom.dmFogVal.textContent = `${dom.dmFogSlider.value}%`;
    saveState();
    diorama.renderState(computeViewState());
  });

  dom.btnDmReset.addEventListener('click', () => {
    if (!confirm('Reset campaign back to Day 1 (Arc A)?')) return;
    const fresh = createDefaultState();
    fresh.unlockedMilestones = ['arc-a'];
    fresh.scrubDay = 1;
    fresh.mode = state.mode;
    state = fresh;
    closeChronicle();
    saveState();
    renderAll();
  });

  dom.timelineSlider.addEventListener('input', () => {
    state.scrubDay = parseInt(dom.timelineSlider.value, 10) || 1;
    saveState(state.mode !== 'dm'); // Player scrubbing stays local to their screen
    renderAll();
  });

  // Save / Load JSON
  dom.btnExport.addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `barovia-diorama-day-${state.scrubDay}.json`;
    a.click();
    URL.revokeObjectURL(url);
  });

  dom.btnImport.addEventListener('click', () => dom.fileImportInput.click());
  dom.fileImportInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!Array.isArray(parsed.unlockedMilestones)) throw new Error('Invalid save file');
        state = { ...createDefaultState(), ...parsed };
        saveState();
        renderAll();
      } catch (err) {
        alert('Could not load save file: ' + err.message);
      }
    };
    reader.readAsText(file);
    dom.fileImportInput.value = '';
  });

  // Simple intuitive keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    if (e.target.matches('input, textarea')) return;
    if (e.key === 'Escape') {
      closePassModal();
      closePinModal();
      closeChronicle();
      setActiveTool('pan');
      dom.dmDrawer.classList.add('hidden');
      dom.tarokkaDrawer.classList.add('hidden');
      dom.btnTarokka.classList.remove('active');
    } else if (e.key.toLowerCase() === 'p') {
      setActiveTool(activeTool === 'pin' ? 'pan' : 'pin');
    } else if (e.key.toLowerCase() === 'r') {
      setActiveTool(activeTool === 'ruler' ? 'pan' : 'ruler');
    } else if (e.key.toLowerCase() === 't') {
      dom.btnTarokka.click();
    } else if (e.key.toLowerCase() === 'f' && state.mode === 'dm') {
      setActiveTool(activeTool === 'dm-reveal' ? 'pan' : 'dm-reveal');
    } else if (e.key.toLowerCase() === 'n' || e.key === '0') {
      diorama.resetView();
    } else if (e.key === '+' || e.key === '=') {
      diorama.zoomBy(1.22);
    } else if (e.key === '-') {
      diorama.zoomBy(1 / 1.22);
    } else if (e.key.toLowerCase() === 'q') {
      diorama.rotateBy(-20);
    } else if (e.key.toLowerCase() === 'e') {
      diorama.rotateBy(20);
    }
  });

  // Initial render
  renderAll();

  // Initialize live Firebase Cloud Firestore sync
  if (window.BaroviaCloudSync) {
    window.BaroviaCloudSync.init({
      getInitialState: () => state,
      onStatus(status, label) {
        if (!dom.cloudStatus) return;
        dom.cloudStatus.textContent = status === 'synced' ? `● ${label}` : `○ ${label}`;
        dom.cloudStatus.className = `cloud-status is-${status}`;
      },
      onRemoteState(remoteData) {
        const defaults = createDefaultState();
        const currentMode = state.mode;
        const prevCloudDay = lastCloudScrubDay;
        const incomingDay = typeof remoteData.scrubDay === 'number' ? remoteData.scrubDay : defaults.scrubDay;
        lastCloudScrubDay = incomingDay;
        // Keep a solo player's local scrubbed day if the DM didn't change the campaign day
        const keepLocalScrub = currentMode !== 'dm' && prevCloudDay !== null && prevCloudDay === incomingDay;
        const preservedScrubDay = keepLocalScrub ? state.scrubDay : incomingDay;
        state = {
          ...defaults,
          ...remoteData,
          scrubDay: preservedScrubDay,
          mode: currentMode, // Never let remote sync kick DM out of DM mode or put players into DM mode
          milestoneDays: { ...defaults.milestoneDays, ...(remoteData.milestoneDays || {}) },
          tarokka: { ...defaults.tarokka, ...(remoteData.tarokka || {}) },
          notesByLocation: { ...(remoteData.notesByLocation || {}) },
          notesByEvent: { ...(remoteData.notesByEvent || {}) },
          customReveals: Array.isArray(remoteData.customReveals) ? remoteData.customReveals : [],
          pins: Array.isArray(remoteData.pins) ? remoteData.pins : [],
          unlockedSubStops: Array.isArray(remoteData.unlockedSubStops) ? remoteData.unlockedSubStops : [],
          rumoredLocations: Array.isArray(remoteData.rumoredLocations) ? remoteData.rumoredLocations : []
        };
        saveState(true); // Persist locally without echoing back to Firestore
        renderAll();
      }
    });
  }
})();
