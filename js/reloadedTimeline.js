// ============================================================================
// Curse of Strahd: Reloaded — Campaign Acts, Arcs, Days & Fog Reveal Zones
// Follows DragnaCarta's Curse of Strahd: Reloaded (Eidolon Publishing)
// Calendar starts on Octyavr 27 (Day 1) -> Neyavr 1 (Day 6) -> Neyavr 15 (New Moon)
// ============================================================================

window.RELOADED_TIMELINE = (() => {
  const MONTHS = [
    { name: 'Octyavr', days: 31 },
    { name: 'Neyavr', days: 30 },
    { name: 'Dekyavr', days: 31 },
    { name: 'Yanvar', days: 31 }
  ];

  // Convert Campaign Day (1-indexed) to Barovian Calendar date + lunar phase
  // Day 1 = Octyavr 27; Day 20 = Neyavr 15 (New Moon in Reloaded)
  function getBarovianDate(dayNumber) {
    const d = Math.max(1, Math.floor(dayNumber));
    let offset = 26 + d; // Octyavr 27 for d=1
    let monthIdx = 0;
    while (offset > MONTHS[monthIdx].days) {
      offset -= MONTHS[monthIdx].days;
      monthIdx = (monthIdx + 1) % MONTHS.length;
    }
    // Lunar cycle (~28 days, New Moon on Day 20 / Neyavr 15, Full Moon on Day 6 / Neyavr 1)
    const lunarAge = ((d - 20) % 28 + 28) % 28;
    let moonPhase = 'Waning Gibbous';
    let moonIcon = '🌖';
    if (lunarAge === 0 || lunarAge === 27) {
      moonPhase = 'New Moon';
      moonIcon = '🌑';
    } else if (lunarAge < 6) {
      moonPhase = 'Waxing Crescent';
      moonIcon = '🌒';
    } else if (lunarAge < 9) {
      moonPhase = 'First Quarter';
      moonIcon = '🌓';
    } else if (lunarAge < 13) {
      moonPhase = 'Waxing Gibbous';
      moonIcon = '🌔';
    } else if (lunarAge <= 15) {
      moonPhase = 'Full Moon';
      moonIcon = '🌕';
    } else if (lunarAge < 21) {
      moonPhase = 'Waning Gibbous';
      moonIcon = '🌖';
    } else if (lunarAge < 24) {
      moonPhase = 'Last Quarter';
      moonIcon = '🌗';
    } else {
      moonPhase = 'Waning Crescent';
      moonIcon = '🌘';
    }

    const moonIllumination = 0.5 * (1 - Math.cos((lunarAge / 28) * Math.PI * 2));

    return {
      day: d,
      month: MONTHS[monthIdx].name,
      dateNum: offset,
      formatted: `${MONTHS[monthIdx].name} ${offset}`,
      moonPhase,
      moonIcon,
      moonIllumination
    };
  }

  const ACTS = [
    { id: 'act-1', code: 'Act I', title: 'Into the Mists', levels: 'Levels 2–3' },
    { id: 'act-2', code: 'Act II', title: 'The Shadowed Town', levels: 'Levels 4–5' },
    { id: 'act-3', code: 'Act III', title: 'The Broken Land', levels: 'Levels 5–8' },
    { id: 'act-4', code: 'Act IV', title: 'Secrets of the Ancient', levels: 'Levels 8–10' }
  ];

  // Each milestone defines:
  // - defaultDay: canonical Reloaded day
  // - locations: location IDs revealed on the map
  // - revealZones: organic ellipses {x, y, rx, ry, rot} that clear the Mists of Barovia
  // - partyPos: where the party marker rests on this milestone
  // - pathSegment: ordered [x, y] waypoints appended to the inked journey trail
  const MILESTONES = [
    // ==================== ACT I: INTO THE MISTS ====================
    {
      id: 'arc-a',
      actId: 'act-1',
      arcCode: 'Arc A',
      title: 'The Mists & the Skeletal Rider',
      defaultDay: 1,
      summary: 'Drawn through the Mists into the Eastern Svalich Woods, the party survives a vicious werewolf ambush, discovers the body of a fallen skeletal rider carrying Kolyan’s plea, and passes through the Old Svalich Gates.',
      locations: ['eastern-gates'],
      partyPos: { x: 1445, y: 558 },
      revealZones: [
        { x: 1455, y: 555, rx: 115, ry: 95, rot: -8 },
        { x: 1385, y: 555, rx: 85, ry: 70, rot: 5 }
      ],
      pathSegment: [
        [1505, 564],
        [1445, 558]
      ],
      subStops: [
        {
          id: 'arc-a-1',
          title: 'Werewolf Ambush & Skeletal Rider',
          locations: [],
          storyEventIds: ['evt-werewolf-rider'],
          partyPos: { x: 1478, y: 535 },
          revealZones: [{ x: 1478, y: 545, rx: 95, ry: 80, rot: -8 }],
          pathSegment: [[1505, 564], [1478, 552]]
        },
        {
          id: 'arc-a-2',
          title: 'Old Svalich Gates',
          locations: ['eastern-gates'],
          storyEventIds: [],
          partyPos: { x: 1445, y: 558 },
          revealZones: [{ x: 1425, y: 555, rx: 100, ry: 85, rot: 5 }],
          pathSegment: [[1478, 552], [1445, 558]]
        }
      ]
    },
    {
      id: 'arc-b',
      actId: 'act-1',
      arcCode: 'Arc B',
      title: 'Welcome to Barovia',
      defaultDay: 2,
      summary: 'Arrival in the Village of Barovia. Meeting Ismark & Ireena, burying Kolyan Indirovich, and enduring the harrowing siege of the burgomaster’s mansion.',
      locations: ['village-of-barovia'],
      partyPos: { x: 1320, y: 555 },
      revealZones: [
        { x: 1325, y: 555, rx: 125, ry: 110, rot: 10 },
        { x: 1300, y: 455, rx: 95, ry: 85, rot: -15 }
      ],
      pathSegment: [
        [1445, 558],
        [1385, 556],
        [1320, 555]
      ],
      subStops: [
        {
          id: 'arc-b-1',
          title: 'Arrival in Village of Barovia',
          locations: ['village-of-barovia'],
          storyEventIds: [],
          partyPos: { x: 1320, y: 555 },
          revealZones: [{ x: 1335, y: 555, rx: 115, ry: 95, rot: 8 }],
          pathSegment: [[1445, 558], [1385, 556], [1320, 555]]
        },
        {
          id: 'arc-b-2',
          title: 'Siege on the Burgomaster’s Manor',
          locations: ['village-of-barovia'],
          storyEventIds: ['evt-village-siege'],
          partyPos: { x: 1348, y: 515 },
          revealZones: [{ x: 1315, y: 485, rx: 105, ry: 95, rot: -10 }],
          pathSegment: [[1320, 555]]
        }
      ]
    },
    {
      id: 'arc-c',
      actId: 'act-1',
      arcCode: 'Arc C',
      title: 'Into the Valley',
      defaultDay: 3,
      summary: 'Escorting Ireena west along the Old Svalich Road: Van Richten’s weapons cache, the River Ivlis Crossroads, Madam Eva’s Tarokka reading at Tser Pool, and crossing Tser Falls beneath Castle Ravenloft’s shadow.',
      locations: ['ivlis-crossroads', 'tser-pool', 'tser-falls', 'castle-ravenloft'],
      partyPos: { x: 1055, y: 525 },
      revealZones: [
        { x: 1220, y: 575, rx: 110, ry: 85, rot: -6 },
        { x: 1125, y: 575, rx: 115, ry: 95, rot: 8 },
        { x: 1055, y: 505, rx: 120, ry: 115, rot: -12 },
        { x: 965, y: 480, rx: 105, ry: 85, rot: 6 }
      ],
      pathSegment: [
        [1320, 555],
        [1265, 565],
        [1218, 572],
        [1165, 578],
        [1126, 575],
        [1085, 552],
        [1055, 525]
      ],
      subStops: [
        {
          id: 'arc-c-1',
          title: 'River Ivlis Bridge & Weapons Cache',
          locations: [],
          storyEventIds: ['evt-weapons-cache'],
          partyPos: { x: 1265, y: 638 },
          revealZones: [{ x: 1265, y: 610, rx: 95, ry: 85, rot: 0 }],
          pathSegment: [[1320, 555], [1265, 565]]
        },
        {
          id: 'arc-c-2',
          title: 'River Ivlis Crossroads (Strix & Strahd)',
          locations: ['ivlis-crossroads'],
          storyEventIds: ['evt-crossroads-stirges', 'evt-first-strahd'],
          partyPos: { x: 1218, y: 572 },
          revealZones: [{ x: 1218, y: 568, rx: 105, ry: 90, rot: -6 }],
          pathSegment: [[1265, 565], [1218, 572]]
        },
        {
          id: 'arc-c-3',
          title: 'Tser Pool & Madam Eva’s Reading',
          locations: ['tser-pool'],
          storyEventIds: ['evt-tarokka'],
          partyPos: { x: 1138, y: 632 },
          revealZones: [{ x: 1138, y: 615, rx: 115, ry: 95, rot: 8 }],
          pathSegment: [[1218, 572], [1172, 605], [1138, 632]]
        },
        {
          id: 'arc-c-4',
          title: 'Tser Falls Bridge & Ravenloft View',
          locations: ['tser-falls', 'castle-ravenloft'],
          storyEventIds: [],
          partyPos: { x: 1055, y: 525 },
          revealZones: [
            { x: 1055, y: 500, rx: 118, ry: 110, rot: -10 },
            { x: 965, y: 480, rx: 95, ry: 80, rot: 6 }
          ],
          pathSegment: [[1126, 575], [1085, 552], [1055, 525]]
        }
      ]
    },

    // ==================== ACT II: THE SHADOWED TOWN ====================
    {
      id: 'arc-d',
      actId: 'act-2',
      arcCode: 'Arc D',
      title: "St. Andral's Feast",
      defaultDay: 4,
      summary: 'Passing beneath Old Bonegrinder and reaching the walled Town of Vallaki. Uncovering the stolen bones of St. Andral before Strahd’s vampire spawn strike.',
      locations: ['old-bonegrinder', 'vallaki'],
      partyPos: { x: 718, y: 404 },
      revealZones: [
        { x: 882, y: 462, rx: 115, ry: 95, rot: -10 },
        { x: 795, y: 430, rx: 110, ry: 90, rot: -14 },
        { x: 718, y: 404, rx: 140, ry: 120, rot: 6 }
      ],
      pathSegment: [
        [1055, 525],
        [995, 490],
        [935, 478],
        [882, 462],
        [815, 440],
        [760, 418],
        [718, 404]
      ],
      subStops: [
        {
          id: 'arc-d-1',
          title: 'Old Bonegrinder Hill',
          locations: ['old-bonegrinder'],
          storyEventIds: [],
          partyPos: { x: 882, y: 462 },
          revealZones: [{ x: 882, y: 462, rx: 115, ry: 95, rot: -10 }],
          pathSegment: [[1055, 525], [995, 490], [935, 478], [882, 462]]
        },
        {
          id: 'arc-d-2',
          title: 'Town of Vallaki & St. Andral’s Feast',
          locations: ['vallaki'],
          storyEventIds: ['evt-st-andral-feast'],
          partyPos: { x: 718, y: 404 },
          revealZones: [
            { x: 795, y: 430, rx: 110, ry: 90, rot: -14 },
            { x: 718, y: 404, rx: 140, ry: 120, rot: 6 }
          ],
          pathSegment: [[882, 462], [815, 440], [760, 418], [718, 404]]
        }
      ]
    },
    {
      id: 'arc-e',
      actId: 'act-2',
      arcCode: 'Arc E',
      title: 'The Missing Vistana',
      defaultDay: 5,
      summary: 'Searching Lake Zarovich and the Vallaki Vistani Camp for young Arabelle, uncovering tracks leading toward the mist-choked northern shore.',
      locations: ['vallaki-vistani', 'lake-zarovich-shore'],
      partyPos: { x: 695, y: 318 },
      revealZones: [
        { x: 660, y: 452, rx: 95, ry: 80, rot: 12 },
        { x: 705, y: 318, rx: 155, ry: 105, rot: -5 },
        { x: 695, y: 240, rx: 115, ry: 85, rot: 0 }
      ],
      pathSegment: [
        [718, 404],
        [662, 452],
        [718, 404],
        [708, 365],
        [695, 318]
      ],
      subStops: [
        {
          id: 'arc-e-1',
          title: 'Vallaki Vistani Camp',
          locations: ['vallaki-vistani'],
          storyEventIds: [],
          partyPos: { x: 658, y: 452 },
          revealZones: [{ x: 660, y: 452, rx: 95, ry: 80, rot: 12 }],
          pathSegment: [[718, 404], [662, 452]]
        },
        {
          id: 'arc-e-2',
          title: 'Lake Zarovich Rescue',
          locations: ['lake-zarovich-shore'],
          storyEventIds: ['evt-zarovich-lantern'],
          partyPos: { x: 695, y: 318 },
          revealZones: [
            { x: 705, y: 318, rx: 155, ry: 105, rot: -5 },
            { x: 695, y: 240, rx: 115, ry: 85, rot: 0 }
          ],
          pathSegment: [[662, 452], [718, 404], [708, 365], [695, 318]]
        }
      ]
    },
    {
      id: 'arc-f',
      actId: 'act-2',
      arcCode: 'Arc F',
      title: "Lady Wachter's Wish",
      defaultDay: 6,
      summary: 'Navigating the razor-edge politics of Vallaki between Baron Vargas Vallakovich, Lady Fiona Wachter, and the Watcherhaus cult.',
      locations: [],
      partyPos: { x: 718, y: 404 },
      revealZones: [
        { x: 745, y: 410, rx: 115, ry: 100, rot: 0 }
      ],
      pathSegment: [
        [695, 318],
        [718, 404]
      ]
    },
    {
      id: 'arc-g',
      actId: 'act-2',
      arcCode: 'Arc G',
      title: 'The Strazni Siblings',
      defaultDay: 7,
      summary: 'The Festival of the Blazing Sun ignites tensions across Vallaki as Izek Strazni’s dark secret and Dr. Rudolph van Richten’s presence come to light.',
      locations: [],
      partyPos: { x: 718, y: 404 },
      revealZones: [
        { x: 640, y: 390, rx: 105, ry: 95, rot: -8 }
      ],
      pathSegment: [
        [718, 404]
      ]
    },
    {
      id: 'arc-h',
      actId: 'act-2',
      arcCode: 'Arc H',
      title: 'The Lost Soul',
      defaultDay: 8,
      summary: 'Confronting the night hags of Old Bonegrinder and the ancient megaliths to free Stella Wachter’s fractured spirit and end the dream-pastry trade.',
      locations: ['old-bonegrinder'],
      partyPos: { x: 882, y: 462 },
      revealZones: [
        { x: 882, y: 495, rx: 130, ry: 115, rot: 8 }
      ],
      pathSegment: [
        [718, 404],
        [815, 440],
        [882, 462],
        [815, 440],
        [718, 404]
      ]
    },
    {
      id: 'arc-i',
      actId: 'act-2',
      arcCode: 'Arc I',
      title: 'The Walls of Krezk',
      defaultDay: 9,
      summary: 'Journeying west down the Old Svalich Road past Raven River Crossroads to seek sanctuary behind the high stone walls of Krezk.',
      locations: ['raven-crossroads', 'krezk'],
      partyPos: { x: 196, y: 452 },
      revealZones: [
        { x: 580, y: 430, rx: 120, ry: 90, rot: -15 },
        { x: 455, y: 472, rx: 125, ry: 100, rot: 5 },
        { x: 325, y: 488, rx: 125, ry: 95, rot: 0 },
        { x: 196, y: 452, rx: 120, ry: 110, rot: -10 }
      ],
      pathSegment: [
        [718, 404],
        [625, 412],
        [535, 442],
        [455, 472],
        [360, 495],
        [270, 488],
        [196, 452]
      ],
      subStops: [
        {
          id: 'arc-i-1',
          title: 'Raven River Crossroads',
          locations: ['raven-crossroads'],
          storyEventIds: [],
          partyPos: { x: 455, y: 472 },
          revealZones: [
            { x: 580, y: 430, rx: 120, ry: 90, rot: -15 },
            { x: 455, y: 472, rx: 125, ry: 100, rot: 5 }
          ],
          pathSegment: [[718, 404], [625, 412], [535, 442], [455, 472]]
        },
        {
          id: 'arc-i-2',
          title: 'Village of Krezk Gates',
          locations: ['krezk'],
          storyEventIds: [],
          partyPos: { x: 196, y: 452 },
          revealZones: [
            { x: 325, y: 488, rx: 125, ry: 95, rot: 0 },
            { x: 196, y: 452, rx: 120, ry: 110, rot: -10 }
          ],
          pathSegment: [[455, 472], [360, 495], [270, 488], [196, 452]]
        }
      ]
    },

    // ==================== ACT III: THE BROKEN LAND ====================
    {
      id: 'arc-j',
      actId: 'act-3',
      arcCode: 'Arc J',
      title: 'The Stolen Gem',
      defaultDay: 10,
      summary: 'Aiding the Martikovs to reclaim the Wizard of Wines Winery from blights and druids, then storming storm-wracked Yester Hill to halt Wintersplinter.',
      locations: ['wizard-of-wines', 'yester-hill'],
      partyPos: { x: 288, y: 766 },
      revealZones: [
        { x: 390, y: 575, rx: 115, ry: 105, rot: 25 },
        { x: 302, y: 676, rx: 125, ry: 105, rot: -8 },
        { x: 288, y: 766, rx: 130, ry: 115, rot: 6 }
      ],
      pathSegment: [
        [196, 452],
        [325, 492],
        [455, 472],
        [400, 565],
        [302, 676],
        [288, 766]
      ],
      subStops: [
        {
          id: 'arc-j-1',
          title: 'Wizard of Wines Winery',
          locations: ['wizard-of-wines'],
          storyEventIds: [],
          partyPos: { x: 302, y: 676 },
          revealZones: [
            { x: 390, y: 575, rx: 115, ry: 105, rot: 25 },
            { x: 302, y: 676, rx: 125, ry: 105, rot: -8 }
          ],
          pathSegment: [[196, 452], [325, 492], [455, 472], [400, 565], [302, 676]]
        },
        {
          id: 'arc-j-2',
          title: 'Storm Over Yester Hill',
          locations: ['yester-hill'],
          storyEventIds: ['evt-yester-hill'],
          partyPos: { x: 288, y: 766 },
          revealZones: [{ x: 288, y: 766, rx: 130, ry: 115, rot: 6 }],
          pathSegment: [[302, 676], [288, 766]]
        }
      ]
    },
    {
      id: 'arc-k',
      actId: 'act-3',
      arcCode: 'Arc K',
      title: 'The Fallen Abbey',
      defaultDay: 12,
      summary: 'Returning wine to Krezk, ascending to the Abbey of St. Markovia to meet the Abbot, and crossing Lake Baratok to Van Richten’s Tower.',
      locations: ['abbey-st-markovia', 'van-richtens-tower'],
      partyPos: { x: 368, y: 432 },
      revealZones: [
        { x: 185, y: 398, rx: 115, ry: 105, rot: 8 },
        { x: 368, y: 432, rx: 135, ry: 100, rot: -6 }
      ],
      pathSegment: [
        [288, 766],
        [302, 676],
        [455, 472],
        [196, 452],
        [185, 398],
        [265, 470],
        [368, 432]
      ],
      subStops: [
        {
          id: 'arc-k-1',
          title: 'Abbey of St. Markovia',
          locations: ['abbey-st-markovia'],
          storyEventIds: [],
          partyPos: { x: 185, y: 398 },
          revealZones: [{ x: 185, y: 398, rx: 115, ry: 105, rot: 8 }],
          pathSegment: [[288, 766], [302, 676], [455, 472], [196, 452], [185, 398]]
        },
        {
          id: 'arc-k-2',
          title: 'Van Richten’s Tower (Lake Baratok)',
          locations: ['van-richtens-tower'],
          storyEventIds: [],
          partyPos: { x: 368, y: 432 },
          revealZones: [{ x: 368, y: 432, rx: 135, ry: 100, rot: -6 }],
          pathSegment: [[185, 398], [265, 470], [368, 432]]
        }
      ]
    },
    {
      id: 'arc-l',
      actId: 'act-3',
      arcCode: 'Arc L',
      title: 'The Den of Wolves',
      defaultDay: 13,
      summary: 'Tracking stolen children deep into the pine-choked Baratok Woods to confront Kiril’s lycanthrope pack at the Werewolf Den.',
      locations: ['werewolf-den'],
      partyPos: { x: 305, y: 268 },
      revealZones: [
        { x: 265, y: 350, rx: 110, ry: 95, rot: 15 },
        { x: 305, y: 268, rx: 145, ry: 115, rot: -10 }
      ],
      pathSegment: [
        [368, 432],
        [270, 445],
        [265, 355],
        [305, 268]
      ]
    },
    {
      id: 'arc-m',
      actId: 'act-3',
      arcCode: 'Arc M',
      title: "The Dragon's Manor",
      defaultDay: 14,
      summary: 'Venturing south of the Raven River to the frost-rimmed ruins of Argynvostholt, parleying with Godfrey Gwilym and the revenants of the Silver Dragon.',
      locations: ['argynvostholt'],
      partyPos: { x: 502, y: 615 },
      revealZones: [
        { x: 510, y: 605, rx: 135, ry: 115, rot: 10 }
      ],
      pathSegment: [
        [305, 268],
        [265, 365],
        [455, 472],
        [512, 568],
        [502, 615]
      ]
    },
    {
      id: 'arc-n',
      actId: 'act-3',
      arcCode: 'Arc N',
      title: 'The Swamp of Berez',
      defaultDay: 16,
      summary: 'Wading into the drowned Ruins of Berez along the Luna River to face Baba Lysaga, her creeping hut, and reclaim the stolen winery gem.',
      locations: ['ruins-of-berez'],
      partyPos: { x: 650, y: 735 },
      revealZones: [
        { x: 575, y: 660, rx: 110, ry: 95, rot: 18 },
        { x: 650, y: 735, rx: 145, ry: 120, rot: -6 }
      ],
      pathSegment: [
        [502, 615],
        [575, 665],
        [650, 735]
      ]
    },
    {
      id: 'arc-o',
      actId: 'act-3',
      arcCode: 'Arc O',
      title: 'Dinner with the Devil',
      defaultDay: 19,
      summary: 'Summoned by black carriage up the switchbacks of the Pillarstone of Ravenloft on Neyavr 14 to dine as guests of Count Strahd von Zarovich.',
      locations: ['castle-ravenloft'],
      partyPos: { x: 1058, y: 452 },
      revealZones: [
        { x: 1058, y: 445, rx: 145, ry: 125, rot: 5 }
      ],
      pathSegment: [
        [650, 735],
        [718, 404],
        [882, 462],
        [990, 488],
        [1058, 452]
      ]
    },
    {
      id: 'arc-p',
      actId: 'act-3',
      arcCode: 'Arc P',
      title: 'Ravenloft Heist',
      defaultDay: 20,
      summary: 'Under the New Moon of Neyavr 15, infiltrating Castle Ravenloft’s catacombs to recover the skull of Argynvost and vital relics.',
      locations: [],
      partyPos: { x: 1058, y: 452 },
      revealZones: [
        { x: 1110, y: 390, rx: 115, ry: 100, rot: -15 }
      ],
      pathSegment: [
        [1058, 452]
      ]
    },
    {
      id: 'arc-q',
      actId: 'act-3',
      arcCode: 'Arc Q',
      title: 'A Shining Beacon',
      defaultDay: 21,
      summary: 'Returning Argynvost’s skull to Argynvostholt on Neyavr 16, kindling a pillar of silver dragonfire visible across the entire Valley of Barovia.',
      locations: [],
      partyPos: { x: 502, y: 615 },
      revealZones: [
        { x: 550, y: 540, rx: 150, ry: 125, rot: 0 }
      ],
      pathSegment: [
        [1058, 452],
        [882, 462],
        [718, 404],
        [455, 472],
        [502, 615]
      ]
    },

    // ==================== ACT IV: SECRETS OF THE ANCIENT ====================
    {
      id: 'arc-r',
      actId: 'act-4',
      arcCode: 'Arc R',
      title: 'Trials of the Mountain',
      defaultDay: 22,
      summary: 'Ascending the freezing switchbacks of Mount Ghakis, braving the emerald flame gate and giant roc of Tsolenka Pass.',
      locations: ['tsolenka-pass'],
      partyPos: { x: 858, y: 855 },
      revealZones: [
        { x: 760, y: 800, rx: 125, ry: 100, rot: 22 },
        { x: 858, y: 855, rx: 135, ry: 110, rot: 12 }
      ],
      pathSegment: [
        [502, 615],
        [650, 735],
        [765, 798],
        [858, 855]
      ]
    },
    {
      id: 'arc-s',
      actId: 'act-4',
      arcCode: 'Arc S',
      title: 'A Sword of Sunlight',
      defaultDay: 24,
      summary: 'Delving into the frost-entombed Amber Temple atop Mount Ghakis to uncover the Sunsword, the secrets of Vampyr, and the history of the Dark Powers.',
      locations: ['amber-temple'],
      partyPos: { x: 945, y: 912 },
      revealZones: [
        { x: 945, y: 912, rx: 165, ry: 115, rot: -5 },
        { x: 1060, y: 890, rx: 120, ry: 95, rot: 8 }
      ],
      pathSegment: [
        [858, 855],
        [905, 895],
        [945, 912]
      ]
    },
    {
      id: 'arc-t',
      actId: 'act-4',
      arcCode: 'Arc T',
      title: 'The Three Fanes',
      defaultDay: 26,
      summary: 'Reconsecrating the ancient shrines of the Ladies Three—the Forest, Swamp, and Mountain Fanes—to strip Strahd of his ancient bond to the land.',
      locations: ['three-fanes'],
      partyPos: { x: 785, y: 635 },
      revealZones: [
        { x: 785, y: 635, rx: 165, ry: 135, rot: -10 },
        { x: 920, y: 680, rx: 145, ry: 120, rot: 8 }
      ],
      pathSegment: [
        [945, 912],
        [858, 855],
        [785, 635]
      ]
    },
    {
      id: 'arc-u',
      actId: 'act-4',
      arcCode: 'Arc U',
      title: 'Dreams of Dawn',
      defaultDay: 28,
      summary: 'The final storming of Castle Ravenloft. As Strahd von Zarovich falls before the Sunsword, the Mists part and true sunlight breaks over the Valley of Barovia.',
      locations: ['castle-ravenloft'],
      partyPos: { x: 1058, y: 452 },
      revealZones: [
        // Parts the mists across the entire valley at dawn!
        { x: 800, y: 525, rx: 850, ry: 560, rot: 0 }
      ],
      pathSegment: [
        [785, 635],
        [935, 530],
        [1058, 452]
      ]
    }
  ];

  // Canonical Animated Story Vignettes tied to Reloaded Milestones
  // Each event appears on the map once its milestone is unlocked AND scrubDay >= milestone day
  // animType: 'lantern' | 'siege' | 'strahd' | 'tarokka' | 'feast' | 'ripples' |
  //           'windmill' | 'lightning' | 'wolves' | 'wisps' | 'beacon' | 'amber' | 'dawn'
  const STORY_EVENTS = [
    {
      id: 'evt-werewolf-rider',
      milestoneId: 'arc-a',
      animType: 'rider',
      title: 'Werewolf Attack & the Skeletal Rider',
      subtitle: 'Ambush in the Svalich Pines & Kolyan’s Letter',
      x: 1478,
      y: 522,
      lore: 'Surrounded by snarling werewolves on the mist-choked Old Svalich Road, the party fought for their lives and discovered the weathered remains of a skeletal courier clutching a desperate plea from the Village of Barovia.'
    },
    {
      id: 'evt-village-siege',
      milestoneId: 'arc-b',
      animType: 'siege',
      title: 'Siege on the Village of Barovia',
      subtitle: 'Flames & Dire Wolves at the Burgomaster’s Mansion',
      x: 1348,
      y: 515,
      lore: 'Under cover of unnatural night, Strahd’s minions assailed the Indirovich manor with claws, fire, and howling beasts.'
    },
    {
      id: 'evt-weapons-cache',
      milestoneId: 'arc-c',
      animType: 'zombies',
      title: 'The Lost Family & Weapons Cache',
      subtitle: 'Van Richten’s Stash South of the River Ivlis Bridge',
      x: 1265,
      y: 638,
      lore: 'South of the River Ivlis Bridge beneath the roots of an ancient oak, the party found Van Richten’s hidden supply cache—and a missing Barovian family already turned to shambling undead.'
    },
    {
      id: 'evt-crossroads-stirges',
      milestoneId: 'arc-c',
      animType: 'stirges',
      title: 'Strix Ambush at the Crossroads',
      subtitle: 'Swarm Beneath the River Ivlis Gallows',
      x: 1196,
      y: 604,
      lore: 'Near the creaking gallows of the River Ivlis Crossroads, a chittering flock of strix descended from the dead branches.'
    },
    {
      id: 'evt-first-strahd',
      milestoneId: 'arc-c',
      animType: 'strahd',
      title: 'First Meeting with Strahd',
      subtitle: 'The Devil’s Black Carriage at the Crossroads',
      x: 1226,
      y: 526,
      lore: 'Out of the curling mists came the rattle of hooves—Count Strahd von Zarovich stepped forth at the crossroads to welcome his new guests to Barovia.'
    },
    {
      id: 'evt-tarokka',
      milestoneId: 'arc-c',
      animType: 'tarokka',
      title: 'Madam Eva’s Tarokka Reading',
      subtitle: 'Cards of Fate Near the Crossroads',
      x: 1182,
      y: 554,
      lore: 'Sparks rose from the Vistani bonfire as Madam Eva turned the ancient Tarokka deck, foretelling the relics and ally destined to oppose the Devil.'
    },
    {
      id: 'evt-st-andral-feast',
      milestoneId: 'arc-d',
      animType: 'feast',
      title: 'St. Andral’s Feast',
      subtitle: 'Blood & Shadow in Vallaki',
      x: 744,
      y: 378,
      lore: 'With the sacred bones of St. Andral stolen, crimson dread fell upon Vallaki as vampire spawn erupted through the streets.'
    },
    {
      id: 'evt-zarovich-lantern',
      milestoneId: 'arc-e',
      animType: 'ripples',
      title: 'Rescue on Lake Zarovich',
      subtitle: 'A Lone Lantern Upon Dark Waters',
      x: 698,
      y: 334,
      lore: 'Out on the freezing black mirror of Lake Zarovich, a desperate rescue saved young Arabelle from the depths.'
    },
    {
      id: 'evt-bonegrinder',
      milestoneId: 'arc-h',
      animType: 'windmill',
      title: 'Coven of Old Bonegrinder',
      subtitle: 'Creaking Sails & Violet Chimney Smoke',
      x: 882,
      y: 462,
      lore: 'The night hags’ dream-pastry mill groaned in the gale as the party broke their coven and freed Stella’s fractured soul.'
    },
    {
      id: 'evt-yester-hill',
      milestoneId: 'arc-j',
      animType: 'lightning',
      title: 'Storm Over Yester Hill',
      subtitle: 'Crimson Lightning & the Gulthias Tree',
      x: 314,
      y: 742,
      lore: 'Jagged red lightning tore the sky above the druid stone circle as Wintersplinter stirred from twisted roots.'
    },
    {
      id: 'evt-werewolf-moon',
      milestoneId: 'arc-l',
      animType: 'wolves',
      title: 'Howls of the Baratok Pack',
      subtitle: 'Moonlit Cavern of the Lycanthropes',
      x: 332,
      y: 244,
      lore: 'Beneath the pines of Mount Baratok, amber eyes gleamed in the wolf-mouth cavern as the pack’s reign was challenged.'
    },
    {
      id: 'evt-berez-wisps',
      milestoneId: 'arc-n',
      animType: 'wisps',
      title: 'The Drowned Bog of Berez',
      subtitle: 'Will-o’-the-Wisps & Baba Lysaga’s Hut',
      x: 676,
      y: 712,
      lore: 'Sickly green marsh lights danced across the sunken ruins of Berez while uprooted roots carried Baba Lysaga’s hut into battle.'
    },
    {
      id: 'evt-ravenloft-dinner',
      milestoneId: 'arc-o',
      animType: 'strahd',
      title: 'Dinner with the Devil',
      subtitle: 'Organ Music & Circling Bats at Castle Ravenloft',
      x: 1086,
      y: 422,
      lore: 'Summoned atop the Pillarstone of Ravenloft on Neyavr 14, the party dined by candlelight in the shadow of Count Strahd.'
    },
    {
      id: 'evt-argynvost-beacon',
      milestoneId: 'arc-q',
      animType: 'beacon',
      title: 'The Silver Beacon Kindled',
      subtitle: 'Dragonfire Shining Across Barovia',
      x: 526,
      y: 590,
      lore: 'With Argynvost’s skull restored, a radiant pillar of silver-blue light pierced Barovia’s eternal clouds, blessing the valley.'
    },
    {
      id: 'evt-amber-temple',
      milestoneId: 'arc-s',
      animType: 'amber',
      title: 'Whispers of the Amber Vault',
      subtitle: 'Ancient Runes Beneath Mount Ghakis',
      x: 974,
      y: 890,
      lore: 'Deep within the frost-sealed obsidian halls, amber sarcophagi pulsed with forbidden promises while the Sunsword awoke.'
    },
    {
      id: 'evt-dawn',
      milestoneId: 'arc-u',
      animType: 'dawn',
      title: 'Dreams of Dawn',
      subtitle: 'First True Sunlight Over Barovia',
      x: 1030,
      y: 416,
      lore: 'As Strahd von Zarovich fell at last, the ancient Mists broke and golden dawn poured across the Valley of Barovia.'
    }
  ];

  return {
    ACTS,
    MILESTONES,
    STORY_EVENTS,
    getBarovianDate
  };
})();
