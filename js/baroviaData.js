// ============================================================================
// Valley of Barovia — Topographical Geography & Landmark Data
// Coordinate space: 1600 x 1050 (approx. 1 pixel = 0.015 miles; valley ~24 mi E-W)
// Inspired by classic 19th-century hachured parchment cartography
// ============================================================================

window.BAROVIA_DATA = (() => {
  const MAP_WIDTH = 1600;
  const MAP_HEIGHT = 1050;
  // Calibrated to Curse of Strahd: Reloaded (1/4-mile hex scale; Vallaki -> Krezk = 6.25 mi / ~2 hrs)
  const MILES_PER_PX = 0.0120;

  // Elevation bands (polygonal topo contours from low valley floor to high Balinok peaks)
  // Rendered back-to-front with subtle hypsometric parchment tints & contour strokes
  const ELEVATION_CONTOURS = [
    // Level 1: Foothills & valley rims (~2,000 ft)
    {
      level: 1,
      elevation: '2,000 ft',
      fill: 'rgba(196, 178, 142, 0.24)',
      stroke: 'rgba(118, 96, 66, 0.34)',
      paths: [
        // Northern Mount Baratok foothills
        'M 90,70 L 1510,70 L 1510,330 Q 1380,300 1260,315 Q 1120,330 980,295 Q 840,260 720,285 Q 580,315 440,340 Q 280,360 150,310 L 90,260 Z',
        // Southern Mount Ghakis & Balinok foothills
        'M 90,980 L 1510,980 L 1510,690 Q 1360,720 1220,760 Q 1080,805 940,765 Q 810,725 690,750 Q 540,785 390,745 Q 240,715 90,760 Z',
        // Central-south ridge (Argynvostholt & Yester Hill plateau)
        'M 210,590 Q 330,540 460,575 Q 580,610 640,680 Q 590,765 440,775 Q 290,760 200,690 Z',
        // Pillarstone of Ravenloft massif
        'M 950,415 Q 1040,365 1125,395 Q 1175,445 1135,515 Q 1055,545 975,510 Q 925,470 950,415 Z'
      ]
    },
    // Level 2: Mid-mountain slopes (~3,500 ft)
    {
      level: 2,
      elevation: '3,500 ft',
      fill: 'rgba(178, 158, 122, 0.26)',
      stroke: 'rgba(104, 84, 56, 0.42)',
      paths: [
        // Northern Balinok & Baratok slopes
        'M 110,75 L 1490,75 L 1490,255 Q 1350,230 1210,250 Q 1050,270 920,235 Q 780,195 650,230 Q 520,265 370,270 Q 230,275 110,220 Z',
        // Southern Mount Ghakis & Bloodfang Hills slopes
        'M 110,975 L 1490,975 L 1490,775 Q 1330,810 1180,845 Q 1020,880 880,835 Q 740,795 600,830 Q 450,865 290,825 Q 180,805 110,835 Z',
        // Pillarstone crag mid-ring
        'M 995,425 Q 1055,392 1105,418 Q 1135,455 1105,495 Q 1045,515 995,485 Q 970,455 995,425 Z',
        // Yester Hill rise
        'M 235,735 Q 295,705 345,735 Q 360,785 305,805 Q 245,800 225,765 Z'
      ]
    },
    // Level 3: High alpine ridges (~5,500 ft)
    {
      level: 3,
      elevation: '5,500 ft',
      fill: 'rgba(160, 140, 108, 0.28)',
      stroke: 'rgba(92, 72, 48, 0.5)',
      paths: [
        // Mount Baratok upper massif
        'M 410,80 L 1060,80 L 1030,175 Q 910,205 780,170 Q 660,155 550,200 Q 450,215 390,165 Z',
        // Eastern northern crags
        'M 1080,80 L 1480,80 L 1480,195 Q 1340,180 1200,195 Q 1120,180 1080,140 Z',
        // Mount Ghakis high massif
        'M 640,970 L 1280,970 L 1240,865 Q 1100,895 960,865 Q 830,840 720,875 Q 650,905 640,970 Z',
        // Southwest Balinok peaks
        'M 130,970 L 580,970 L 540,885 Q 410,870 280,895 Q 180,910 130,970 Z',
        // Pillarstone summit
        'M 1028,438 Q 1062,422 1088,440 Q 1098,465 1074,482 Q 1038,488 1022,464 Z'
      ]
    },
    // Level 4: Jagged alpine peaks (~7,500–9,400 ft)
    {
      level: 4,
      elevation: '7,500+ ft',
      fill: 'rgba(142, 126, 102, 0.34)',
      stroke: 'rgba(76, 58, 38, 0.6)',
      paths: [
        // Mount Baratok Summit (8,200 ft)
        'M 575,92 L 760,92 L 730,152 Q 665,168 600,148 Z',
        // Mount Ghakis Summit (9,400 ft)
        'M 805,962 L 1075,962 L 1025,895 Q 935,882 845,905 Z',
        // Eastern Balinok Wall
        'M 1220,88 L 1455,88 L 1435,148 Q 1330,155 1235,138 Z'
      ]
    }
  ];

  // Hand-drawn style mountain peak symbols (triangles with shaded east faces)
  const MOUNTAIN_PEAKS = [
    // Northern Baratok & Balinok Range
    { x: 210, y: 140, scale: 0.9 },
    { x: 295, y: 125, scale: 1.05 },
    { x: 380, y: 145, scale: 0.95 },
    { x: 475, y: 130, scale: 1.1 },
    { x: 560, y: 142, scale: 1.0 },
    { x: 665, y: 122, scale: 1.45, name: 'Mt. Baratok', elev: '8,240 ft' },
    { x: 765, y: 138, scale: 1.15 },
    { x: 865, y: 128, scale: 1.1 },
    { x: 960, y: 142, scale: 1.0 },
    { x: 1070, y: 125, scale: 1.15 },
    { x: 1185, y: 132, scale: 1.05 },
    { x: 1300, y: 122, scale: 1.2 },
    { x: 1410, y: 135, scale: 1.0 },
    // Pillarstone Crag
    { x: 1058, y: 458, scale: 0.95 },
    // Southern Mount Ghakis & Balinok Range
    { x: 220, y: 905, scale: 1.05 },
    { x: 340, y: 920, scale: 1.15 },
    { x: 460, y: 912, scale: 1.1 },
    { x: 580, y: 925, scale: 1.0 },
    { x: 715, y: 908, scale: 1.2 },
    { x: 845, y: 922, scale: 1.3 },
    { x: 940, y: 902, scale: 1.55, name: 'Mt. Ghakis', elev: '9,410 ft' },
    { x: 1050, y: 918, scale: 1.25 },
    { x: 1165, y: 905, scale: 1.15 },
    { x: 1290, y: 895, scale: 1.1 },
    { x: 1410, y: 880, scale: 1.05 }
  ];

  // Svalich Woods & regional forest canopy polygons (filled with antique hatched green)
  const FOREST_POLYGONS = [
    // Great Eastern Svalich Woods (around Village of Barovia)
    {
      name: 'Svalich Woods',
      labelPos: { x: 1320, y: 385, rot: 48 },
      d: 'M 1170,220 Q 1290,185 1420,230 Q 1475,310 1445,420 Q 1415,535 1440,635 Q 1365,685 1275,655 Q 1215,595 1240,510 Q 1185,435 1170,355 Q 1140,285 1170,220 Z'
    },
    // Northwestern Baratok Woods (Werewolf Den & Krezk approaches)
    {
      name: 'Baratok Woods',
      labelPos: { x: 255, y: 270, rot: -18 },
      d: 'M 125,215 Q 240,180 375,215 Q 430,275 390,340 Q 320,385 215,375 Q 135,345 125,215 Z'
    },
    // Central-North Woods (west of Lake Zarovich)
    {
      name: null,
      d: 'M 430,255 Q 530,210 615,245 Q 640,315 585,365 Q 495,380 435,335 Z'
    },
    // Central Svalich Woods (between Vallaki, Bonegrinder, and Ravenloft)
    {
      name: 'Old Svalich Woods',
      labelPos: { x: 855, y: 555, rot: -12 },
      d: 'M 720,485 Q 825,455 925,490 Q 955,565 910,630 Q 815,655 735,610 Q 690,555 720,485 Z'
    },
    // Western Krezk & Winery Woods
    {
      name: null,
      d: 'M 120,460 Q 210,435 280,485 Q 305,560 250,620 Q 160,635 115,565 Z'
    },
    // Southwestern Yester Woods
    {
      name: 'Whispering Woods',
      labelPos: { x: 260, y: 810, rot: 8 },
      d: 'M 135,735 Q 245,700 375,745 Q 425,815 375,865 Q 250,890 155,845 Q 115,795 135,735 Z'
    },
    // Berez Marsh & Southern Woods
    {
      name: 'Berez Marshes',
      labelPos: { x: 640, y: 745, rot: 4 },
      d: 'M 545,670 Q 645,645 745,685 Q 775,755 715,805 Q 615,820 550,775 Z'
    },
    // Southeastern Balinok Foothill Woods
    {
      name: null,
      d: 'M 1110,660 Q 1210,635 1295,695 Q 1315,775 1245,825 Q 1145,830 1095,765 Z'
    }
  ];

  // Lakes & Pools
  const LAKES = [
    {
      id: 'lake-zarovich',
      name: 'Lake Zarovich',
      labelPos: { x: 695, y: 318 },
      d: 'M 595,305 Q 635,260 725,265 Q 805,275 815,320 Q 805,368 725,375 Q 640,382 602,350 Q 582,330 595,305 Z'
    },
    {
      id: 'lake-baratok',
      name: 'Lake Baratok',
      labelPos: { x: 355, y: 428 },
      d: 'M 285,415 Q 325,382 395,392 Q 438,410 428,448 Q 398,478 335,472 Q 282,462 285,415 Z'
    },
    {
      id: 'luna-lake',
      name: 'Luna Lake',
      labelPos: { x: 560, y: 632 },
      d: 'M 518,615 Q 558,595 602,612 Q 618,642 588,660 Q 542,668 516,645 Z'
    },
    {
      id: 'tser-pool',
      name: 'Tser Pool',
      labelPos: { x: 1125, y: 582 },
      d: 'M 1095,565 Q 1130,548 1162,566 Q 1172,592 1142,606 Q 1104,608 1092,588 Z'
    }
  ];

  // Rivers & Tributaries
  const RIVERS = [
    // River Ivlis (from Tser Falls through Tser Pool past Village of Barovia to SE valley)
    {
      name: 'River Ivlis',
      labelPos: { x: 1215, y: 625, rot: 20 },
      d: 'M 1075,510 Q 1105,542 1125,575 Q 1175,605 1245,622 Q 1320,640 1390,685 Q 1445,725 1495,770'
    },
    // Raven River (from Lake Baratok / Krezk flowing east-southeast to Luna River)
    {
      name: 'Raven River',
      labelPos: { x: 385, y: 530, rot: 14 },
      d: 'M 155,370 Q 230,395 295,432 M 415,442 Q 465,485 505,545 Q 535,585 552,612'
    },
    // Luna River (from Lake Zarovich south through Luna Lake & Berez toward Mt. Ghakis)
    {
      name: 'Luna River',
      labelPos: { x: 642, y: 515, rot: 74 },
      d: 'M 665,375 Q 645,445 628,510 Q 608,572 585,610 M 568,660 Q 595,705 638,742 Q 690,785 755,830 Q 815,865 865,915'
    },
    // Mountain stream feeding Lake Zarovich from Mount Baratok
    {
      name: null,
      d: 'M 670,152 Q 685,205 695,265'
    },
    // Eastern stream from Balinok Mountains
    {
      name: null,
      d: 'M 1315,155 Q 1325,245 1295,335 Q 1275,425 1305,525 Q 1315,575 1280,628'
    }
  ];

  // Roads & Trails (double-line cartographic roads)
  const ROADS = [
    // Old Svalich Road (main east-west artery)
    {
      id: 'old-svalich-road',
      primary: true,
      name: 'Old Svalich Road',
      d: 'M 1510,565 Q 1435,558 1365,555 Q 1305,552 1250,568 Q 1195,582 1150,578 Q 1095,565 1045,525 Q 995,490 935,478 Q 875,468 825,445 Q 765,420 715,405 Q 655,398 595,418 Q 525,445 455,472 Q 385,495 315,495 Q 250,492 195,455 Q 145,425 110,410'
    },
    // Spur to Castle Ravenloft (switchback up the Pillarstone)
    {
      id: 'ravenloft-causeway',
      primary: true,
      d: 'M 985,492 Q 1015,475 1055,452'
    },
    // Spur to Vallaki Vistani Camp & Lake Zarovich shore
    {
      id: 'vallaki-spurs',
      primary: false,
      d: 'M 715,405 Q 710,378 708,365 M 715,405 Q 688,432 662,452'
    },
    // Spur to Van Richten's Tower (Lake Baratok peninsula)
    {
      id: 'baratok-spur',
      primary: false,
      d: 'M 435,478 Q 405,455 375,436'
    },
    // Spur to Werewolf Den (north from Krezk road)
    {
      id: 'werewolf-trail',
      primary: false,
      d: 'M 255,482 Q 250,415 268,350 Q 285,305 305,275'
    },
    // Spur south from Raven River Crossroads to Wizard of Wines & Yester Hill
    {
      id: 'winery-road',
      primary: true,
      d: 'M 455,472 Q 425,540 375,600 Q 325,650 295,680 Q 280,715 288,765'
    },
    // Spur to Argynvostholt
    {
      id: 'argynvostholt-road',
      primary: false,
      d: 'M 455,472 Q 495,525 515,575 Q 525,600 505,615'
    },
    // Trail to Ruins of Berez
    {
      id: 'berez-trail',
      primary: false,
      d: 'M 515,575 Q 565,645 615,695 Q 635,720 650,735'
    },
    // Mountain pass road to Tsolenka Pass & The Amber Temple
    {
      id: 'tsolenka-road',
      primary: true,
      d: 'M 650,735 Q 725,775 795,815 Q 845,845 875,882 Q 905,910 945,915'
    }
  ];

  // Regional text watermarks
  const REGION_LABELS = [
    { text: 'BALINOK MOUNTAINS', x: 880, y: 112, size: 15, tracking: 7, rot: 0 },
    { text: 'MOUNT BARATOK', x: 665, y: 162, size: 13, tracking: 4, rot: 0 },
    { text: 'MOUNT GHAKIS', x: 945, y: 945, size: 14, tracking: 5, rot: 0 },
    { text: 'VALLEY OF BAROVIA', x: 850, y: 365, size: 18, tracking: 9, rot: -5, subtle: true },
    { text: 'BLOODFANG HILLS', x: 465, y: 895, size: 12, tracking: 4, rot: 2 },
    { text: 'EASTERN MISTS', x: 1485, y: 500, size: 11, tracking: 4, rot: -90, subtle: true }
  ];

  // Canonical Barovian Locations
  const LOCATIONS = [
    {
      id: 'eastern-gates',
      name: 'Old Svalich Gates',
      subtitle: 'Eastern Entrance & Fallen Rider',
      x: 1445,
      y: 558,
      type: 'gate',
      elevation: '1,620 ft',
      region: 'Eastern Svalich Woods',
      description: 'Twin towering stone pillars topped with headless statues, flanking rusted iron gates that groan open into the mists of Barovia. Just past the pines lies the site of the werewolf ambush and the skeletal courier.'
    },
    {
      id: 'village-of-barovia',
      name: 'Village of Barovia',
      subtitle: 'Blood of the Vine & Church of the Morninglord',
      x: 1320,
      y: 555,
      type: 'village',
      elevation: '1,480 ft',
      region: 'Eastern Valley',
      description: 'A mist-shrouded settlement huddled beneath the shadow of Castle Ravenloft. Home to Ismark Kolyanovich, Ireena Kolyana, Father Donavich, and the Blood of the Vine Tavern.'
    },
    {
      id: 'ivlis-crossroads',
      name: 'River Ivlis Crossroads',
      subtitle: 'The Gallows & Stone Bridge',
      x: 1218,
      y: 572,
      type: 'crossroads',
      elevation: '1,420 ft',
      region: 'River Ivlis Basin',
      description: 'A grim fork in the Old Svalich Road marked by a creaking wooden gallows and a weathered signpost pointing toward Barovia, Tser Pool, and Castle Ravenloft.'
    },
    {
      id: 'tser-pool',
      name: 'Tser Pool Encampment',
      subtitle: "Madam Eva's Vistani Camp",
      x: 1138,
      y: 632,
      type: 'camp',
      elevation: '1,460 ft',
      region: 'Tser Pool Shore',
      description: 'Colorful Vistani wagons ringed around a roaring bonfire on the dry shoreline beside the dark waters of Tser Pool, where the ancient seer Madam Eva reads the Tarokka deck.'
    },
    {
      id: 'tser-falls',
      name: 'Tser Falls Bridge',
      subtitle: 'High Gorge Crossing',
      x: 1055,
      y: 525,
      type: 'bridge',
      elevation: '2,150 ft',
      region: 'Pillarstone Gorge',
      description: 'A mossy stone arch spanning a thousand-foot chasm where the River Ivlis plunges in a roaring cascade into Tser Pool far below.'
    },
    {
      id: 'castle-ravenloft',
      name: 'Castle Ravenloft',
      subtitle: 'Seat of Count Strahd von Zarovich',
      x: 1058,
      y: 452,
      type: 'castle',
      elevation: '3,480 ft',
      region: 'Pillarstone of Ravenloft',
      description: 'A towering Gothic fortress of black stone perched atop a sheer thousand-foot spire of rock, brooding over the entire Valley of Barovia.'
    },
    {
      id: 'old-bonegrinder',
      name: 'Old Bonegrinder',
      subtitle: 'Ancient Windmill & Megaliths',
      x: 882,
      y: 462,
      type: 'windmill',
      elevation: '2,280 ft',
      region: 'Central Svalich Hills',
      description: 'A dilapidated, tilting stone windmill perched on a windswept promontory beside four ancient carved megaliths. Sweet, unsettling pastry smoke drifts from its chimney.'
    },
    {
      id: 'vallaki',
      name: 'Town of Vallaki',
      subtitle: 'Walled Town — "All Will Be Well"',
      x: 718,
      y: 404,
      type: 'town',
      elevation: '1,690 ft',
      region: 'Southern Shore of Lake Zarovich',
      description: 'Barovia’s largest fortified town, ringed by sharpened log palisades. Home to the Blue Water Inn, St. Andral’s Church, Wachterhaus, and Baron Vargas Vallakovich’s endless festivals.'
    },
    {
      id: 'vallaki-vistani',
      name: 'Vallaki Vistani Camp',
      subtitle: 'Dusk Elf & Vistani Encampment',
      x: 658,
      y: 452,
      type: 'camp',
      elevation: '1,740 ft',
      region: 'Southwest of Vallaki',
      description: 'A hillside camp overlooking Vallaki shared by Luvash’s Vistani troupe and the surviving Dusk Elves under Kasimir Velikov.'
    },
    {
      id: 'lake-zarovich-shore',
      name: 'North Shore of Zarovich',
      subtitle: 'Mad Mage’s Foothills',
      x: 695,
      y: 268,
      type: 'ruins',
      elevation: '2,450 ft',
      region: 'Mount Baratok Foothills',
      description: 'Cold pebble beaches beneath the steep timberline of Mount Baratok, where fishermen speak of strange lightning and a wild-eyed wizard stalking the crags.'
    },
    {
      id: 'raven-crossroads',
      name: 'Raven River Crossroads',
      subtitle: 'Western Valley Hub',
      x: 455,
      y: 472,
      type: 'crossroads',
      elevation: '1,650 ft',
      region: 'Western Valley',
      description: 'The vital western junction of the Old Svalich Road, branching north toward Lake Baratok, west to Krezk, and south toward the Wizard of Wines and Argynvostholt.'
    },
    {
      id: 'van-richtens-tower',
      name: "Van Richten's Tower",
      subtitle: 'Khazan’s Ancient Ruin',
      x: 368,
      y: 432,
      type: 'tower',
      elevation: '1,610 ft',
      region: 'Lake Baratok Peninsula',
      description: 'A weathered four-story stone watchtower standing on a misty rocky spit jutting into Lake Baratok, warded by an anti-magic field and an ancient puzzle door.'
    },
    {
      id: 'krezk',
      name: 'Village of Krezk',
      subtitle: 'Walled Sanctuary of the West',
      x: 196,
      y: 452,
      type: 'town',
      elevation: '2,120 ft',
      region: 'Western Valley',
      description: 'An isolated, self-sufficient walled village nestled beneath sheer cliffs at the western edge of Barovia, guarded by suspicious locals and a sacred shrine pool.'
    },
    {
      id: 'abbey-st-markovia',
      name: 'Abbey of St. Markovia',
      subtitle: 'Clifftop Monastery above Krezk',
      x: 185,
      y: 398,
      type: 'abbey',
      elevation: '2,680 ft',
      region: 'Krezk Cliffs',
      description: 'A crumbling clifftop abbey overlooking Krezk, presided over by the enigmatic Abbot and echoing with the strange cries of the Belview family.'
    },
    {
      id: 'werewolf-den',
      name: 'Werewolf Den',
      subtitle: 'Cavern of the Pack',
      x: 305,
      y: 268,
      type: 'cave',
      elevation: '3,420 ft',
      region: 'Baratok Woods',
      description: 'A wolf-mouth cavern carved into the rocky pine-choked foothills of Mount Baratok, housing Kiril’s ruthless lycanthrope pack and a shrine to Mother Night.'
    },
    {
      id: 'wizard-of-wines',
      name: 'Wizard of Wines',
      subtitle: 'Martikov Family Winery',
      x: 302,
      y: 676,
      type: 'winery',
      elevation: '1,840 ft',
      region: 'Southwestern Vineyards',
      description: 'The sole surviving vineyard in Barovia, worked by Davian Martikov and his family—whose wine keeps despair at bay across every tavern in the valley.'
    },
    {
      id: 'yester-hill',
      name: 'Yester Hill',
      subtitle: 'Druid Stone Circle & Gulthias Tree',
      x: 288,
      y: 766,
      type: 'monolith',
      elevation: '2,950 ft',
      region: 'Whispering Woods',
      description: 'A storm-lashed hill ringed with blackened standing stones and cairns, crowned by the blood-fed Gulthias Tree and a haunting wall of mist overlooking distant lands.'
    },
    {
      id: 'argynvostholt',
      name: 'Argynvostholt',
      subtitle: 'Fortress of the Order of the Silver Dragon',
      x: 502,
      y: 615,
      type: 'fortress',
      elevation: '2,340 ft',
      region: 'Luna River Overlook',
      description: 'A shattered, frost-rimmed stone manor overlooking the Luna River valley, still haunted by the revenant knights of the slain silver dragon Argynvost.'
    },
    {
      id: 'ruins-of-berez',
      name: 'Ruins of Berez',
      subtitle: 'Drowned Village & Baba Lysaga’s Hut',
      x: 650,
      y: 735,
      type: 'ruins',
      elevation: '1,390 ft',
      region: 'Berez Marshes',
      description: 'Sunken stone foundations swallowed by mosquito-choked bogs and flooded marshland along the Luna River, watched over by scarecrows and a creeping hut.'
    },
    {
      id: 'tsolenka-pass',
      name: 'Tsolenka Pass',
      subtitle: 'Gate of Green Flame & Guard Tower',
      x: 858,
      y: 855,
      type: 'pass',
      elevation: '6,850 ft',
      region: 'Mount Ghakis',
      description: 'A treacherous, wind-scoured mountain ledge clinging to the flanks of Mount Ghakis, barred by a curtain of emerald fire and patrolled by a monstrous roc.'
    },
    {
      id: 'amber-temple',
      name: 'The Amber Temple',
      subtitle: 'Vault of the Dark Vestiges',
      x: 945,
      y: 912,
      type: 'temple',
      elevation: '8,920 ft',
      region: 'High Mount Ghakis',
      description: 'A frost-entombed obsidian temple carved directly into the snowy cliffs of Mount Ghakis, containing ancient amber sarcophagi of forgotten evil entities.'
    },
    {
      id: 'three-fanes',
      name: 'Ancient Stone Fanes',
      subtitle: 'Shrines of the Ladies Three',
      x: 785,
      y: 635,
      type: 'monolith',
      elevation: '2,180 ft',
      region: 'Sacred Groves of Barovia',
      description: 'The forgotten ancient shrines of the Forest, Swamp, and Mountain Fanes—source of the dark land’s deepest magic, waiting to be reconsecrated.'
    }
  ];

  return {
    MAP_WIDTH,
    MAP_HEIGHT,
    MILES_PER_PX,
    ELEVATION_CONTOURS,
    MOUNTAIN_PEAKS,
    FOREST_POLYGONS,
    LAKES,
    RIVERS,
    ROADS,
    REGION_LABELS,
    LOCATIONS
  };
})();
