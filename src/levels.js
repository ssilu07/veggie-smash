import { buildLayout, getTemplateName, placeCoin } from './level-builder.js';
import { GENERATED, LIVELY_LEVELS } from './generated-levels.js';
import { ORDER, TUNING } from './difficulty.js';

export const WORLDS = [
  {
    id: 0,
    name: 'Cozy Kitchen',
    shortName: 'Kitchen',
    emoji: '🍳',
    bgTop: '#FFF8EB',
    bgBottom: '#FCE8CD',
    tileLine: 'rgba(218, 174, 132, 0.24)',
    tileAccent: 'rgba(255, 224, 189, 0.48)',
    platformTop: '#D99B58',
    platformMid: '#B97A3D',
    platformEdge: '#8D5825',
    backdropCss: 'radial-gradient(circle at 20% 20%, #FFE6C7 0%, #F4CEAA 45%, #D9A782 100%)',
  },
  {
    id: 1,
    name: 'BBQ Grill',
    shortName: 'BBQ Grill',
    emoji: '🔥',
    bgTop: '#FFE9D2',
    bgBottom: '#F5C49E',
    tileLine: 'rgba(130, 68, 42, 0.2)',
    tileAccent: 'rgba(255, 166, 107, 0.28)',
    platformTop: '#566070',
    platformMid: '#3C4452',
    platformEdge: '#272C36',
    backdropCss: 'radial-gradient(circle at 80% 20%, #FFB07B 0%, #D96B43 52%, #473236 100%)',
  },
  {
    id: 2,
    name: 'Sweet Bakery',
    shortName: 'Bakery',
    emoji: '🧁',
    bgTop: '#EFFBF6',
    bgBottom: '#FBE8F0',
    tileLine: 'rgba(122, 184, 168, 0.2)',
    tileAccent: 'rgba(255, 214, 232, 0.4)',
    platformTop: '#E5EEF0',
    platformMid: '#C7D6DA',
    platformEdge: '#95AAB0',
    backdropCss: 'radial-gradient(circle at 30% 15%, #D8F6EA 0%, #F5DCE8 52%, #C9B2CC 100%)',
  },
  {
    id: 3,
    name: 'Taco Fiesta',
    shortName: 'Fiesta',
    emoji: '🌮',
    bgTop: '#FFF7E0',
    bgBottom: '#F8DFC2',
    tileLine: 'rgba(204, 132, 68, 0.2)',
    tileAccent: 'rgba(130, 214, 130, 0.24)',
    platformTop: '#D98A4A',
    platformMid: '#B8662B',
    platformEdge: '#804114',
    backdropCss: 'radial-gradient(circle at 75% 20%, #FFE082 0%, #F29C50 48%, #6D4C41 100%)',
  },
  {
    id: 4,
    name: 'Sushi Bar',
    shortName: 'Sushi Bar',
    emoji: '🍣',
    bgTop: '#EEF9FF',
    bgBottom: '#D6EEF6',
    tileLine: 'rgba(84, 152, 178, 0.18)',
    tileAccent: 'rgba(168, 224, 206, 0.34)',
    platformTop: '#D8BC8B',
    platformMid: '#B99863',
    platformEdge: '#82673C',
    backdropCss: 'radial-gradient(circle at 25% 20%, #B3E5FC 0%, #80CBC4 50%, #37474F 100%)',
  },
  {
    id: 5,
    name: "Chef's Rooftop",
    shortName: 'Rooftop',
    emoji: '🌆',
    bgTop: '#F3EEFF',
    bgBottom: '#FFE6E1',
    tileLine: 'rgba(130, 110, 180, 0.18)',
    tileAccent: 'rgba(255, 200, 180, 0.32)',
    platformTop: '#6C7388',
    platformMid: '#4A5063',
    platformEdge: '#2D313F',
    backdropCss: 'radial-gradient(circle at 50% 15%, #D1C4E9 0%, #FFAB91 52%, #283593 100%)',
  },

  {
    id: 6,
    name: 'Street Food',
    shortName: 'Street',
    emoji: '🍜',
    bgTop: '#FFF3E4',
    bgBottom: '#F2D5B8',
    tileLine: 'rgba(190, 118, 60, 0.18)',
    tileAccent: 'rgba(255, 195, 120, 0.28)',
    platformTop: '#C98A55',
    platformMid: '#A66A39',
    platformEdge: '#734621',
    backdropCss: 'radial-gradient(circle at 30% 15%, #FFCC80 0%, #D9824A 50%, #4E342E 100%)',
  },
  {
    id: 7,
    name: 'Candy Land',
    shortName: 'Candy',
    emoji: '🍭',
    bgTop: '#FFF0F6',
    bgBottom: '#E6F7FF',
    tileLine: 'rgba(255, 125, 175, 0.16)',
    tileAccent: 'rgba(255, 220, 238, 0.36)',
    platformTop: '#F598C5',
    platformMid: '#DF6DA6',
    platformEdge: '#A64173',
    backdropCss: 'radial-gradient(circle at 70% 20%, #F8BBD0 0%, #B3E5FC 55%, #CE93D8 100%)',
  },
  {
    id: 8,
    name: 'Ice Cream Parlor',
    shortName: 'Parlor',
    emoji: '🍦',
    bgTop: '#F0FBFF',
    bgBottom: '#FFF6E8',
    tileLine: 'rgba(92, 180, 210, 0.16)',
    tileAccent: 'rgba(255, 235, 195, 0.34)',
    platformTop: '#9BE0D8',
    platformMid: '#6EC2B9',
    platformEdge: '#3F8E86',
    backdropCss: 'radial-gradient(circle at 20% 25%, #B2EBF2 0%, #FFF9C4 55%, #FFCCBC 100%)',
  },
  {
    id: 9,
    name: 'Royal Banquet',
    shortName: 'Royal',
    emoji: '👑',
    bgTop: '#FAF5FF',
    bgBottom: '#EFE4FF',
    tileLine: 'rgba(150, 120, 195, 0.16)',
    tileAccent: 'rgba(255, 222, 125, 0.25)',
    platformTop: '#E6C260',
    platformMid: '#C79B34',
    platformEdge: '#8A6716',
    backdropCss: 'radial-gradient(circle at 50% 15%, #FFE082 0%, #9575CD 52%, #311B92 100%)',
  },
  {
    "id": 10,
    "name": "Pizza Oven",
    "shortName": "Pizza",
    "emoji": "🍕",
    "bgTop": "#FFF4E6",
    "bgBottom": "#F7D3B5",
    "tileLine": "rgba(195, 102, 58, 0.17)",
    "tileAccent": "rgba(255, 178, 110, 0.26)",
    "platformTop": "#D47F4B",
    "platformMid": "#A9582A",
    "platformEdge": "#733816",
    "backdropCss": "radial-gradient(circle at 25% 15%, #FFCC80 0%, #E67E45 52%, #4E2A1A 100%)"
  },
  {
    "id": 11,
    "name": "Burger Diner",
    "shortName": "Diner",
    "emoji": "🍔",
    "bgTop": "#F4FAFF",
    "bgBottom": "#FFEAE6",
    "tileLine": "rgba(120, 150, 185, 0.16)",
    "tileAccent": "rgba(255, 196, 196, 0.28)",
    "platformTop": "#E57373",
    "platformMid": "#C64848",
    "platformEdge": "#8A2828",
    "backdropCss": "radial-gradient(circle at 75% 20%, #B3E5FC 0%, #FFCDD2 52%, #546E7A 100%)"
  },
  {
    "id": 12,
    "name": "Noodle House",
    "shortName": "Pasta",
    "emoji": "🍝",
    "bgTop": "#FFF9E8",
    "bgBottom": "#F4E2BE",
    "tileLine": "rgba(182, 138, 70, 0.18)",
    "tileAccent": "rgba(255, 224, 150, 0.3)",
    "platformTop": "#E0BA6F",
    "platformMid": "#BA9144",
    "platformEdge": "#806024",
    "backdropCss": "radial-gradient(circle at 30% 20%, #FFF59D 0%, #D4A056 52%, #4E342E 100%)"
  },
  {
    "id": 13,
    "name": "Fruit Market",
    "shortName": "Market",
    "emoji": "🍉",
    "bgTop": "#F0FFF6",
    "bgBottom": "#FFF0F3",
    "tileLine": "rgba(72, 175, 128, 0.16)",
    "tileAccent": "rgba(255, 190, 205, 0.28)",
    "platformTop": "#5CD68D",
    "platformMid": "#36A865",
    "platformEdge": "#1E7040",
    "backdropCss": "radial-gradient(circle at 65% 20%, #A5D6A7 0%, #F48FB1 55%, #2E7D32 100%)"
  },
  {
    "id": 14,
    "name": "Coffee Cafe",
    "shortName": "Cafe",
    "emoji": "☕",
    "bgTop": "#FBF5EE",
    "bgBottom": "#E6D5C3",
    "tileLine": "rgba(130, 96, 68, 0.16)",
    "tileAccent": "rgba(210, 178, 145, 0.28)",
    "platformTop": "#A67B5B",
    "platformMid": "#7F593D",
    "platformEdge": "#523622",
    "backdropCss": "radial-gradient(circle at 20% 20%, #D7CCC8 0%, #A1887F 52%, #3E2723 100%)"
  },
  {
    "id": 15,
    "name": "Pirate Galley",
    "shortName": "Pirate",
    "emoji": "🏴‍☠️",
    "bgTop": "#EEF6FB",
    "bgBottom": "#D3E5EF",
    "tileLine": "rgba(70, 110, 140, 0.18)",
    "tileAccent": "rgba(160, 200, 220, 0.26)",
    "platformTop": "#8D6E63",
    "platformMid": "#6D4C41",
    "platformEdge": "#3E2723",
    "backdropCss": "radial-gradient(circle at 50% 15%, #90CAF9 0%, #455A64 55%, #1C252B 100%)"
  },
  {
    "id": 16,
    "name": "Space Station",
    "shortName": "Space",
    "emoji": "🚀",
    "bgTop": "#EFF2FF",
    "bgBottom": "#DCDFFF",
    "tileLine": "rgba(105, 115, 195, 0.18)",
    "tileAccent": "rgba(195, 185, 255, 0.3)",
    "platformTop": "#8C9EFF",
    "platformMid": "#5C6BC0",
    "platformEdge": "#303F9F",
    "backdropCss": "radial-gradient(circle at 30% 20%, #B388FF 0%, #3949AB 52%, #1A237E 100%)"
  },
  {
    "id": 17,
    "name": "Jungle Camp",
    "shortName": "Jungle",
    "emoji": "🌴",
    "bgTop": "#F0FBEA",
    "bgBottom": "#D6F0CB",
    "tileLine": "rgba(85, 145, 70, 0.17)",
    "tileAccent": "rgba(180, 230, 150, 0.3)",
    "platformTop": "#8BC34A",
    "platformMid": "#689F38",
    "platformEdge": "#33691E",
    "backdropCss": "radial-gradient(circle at 70% 20%, #C5E1A5 0%, #558B2F 52%, #1B5E20 100%)"
  },
  {
    "id": 18,
    "name": "Winter Cabin",
    "shortName": "Winter",
    "emoji": "❄️",
    "bgTop": "#F2FAFF",
    "bgBottom": "#DDF0FC",
    "tileLine": "rgba(95, 160, 210, 0.16)",
    "tileAccent": "rgba(220, 242, 255, 0.45)",
    "platformTop": "#B3E5FC",
    "platformMid": "#79C2E8",
    "platformEdge": "#3D82A8",
    "backdropCss": "radial-gradient(circle at 40% 15%, #E1F5FE 0%, #81D4FA 50%, #263238 100%)"
  },
  {
    "id": 19,
    "name": "Grand Master",
    "shortName": "Master",
    "emoji": "🏆",
    "bgTop": "#FFFBF0",
    "bgBottom": "#F5E6FF",
    "tileLine": "rgba(180, 145, 65, 0.17)",
    "tileAccent": "rgba(255, 224, 130, 0.28)",
    "platformTop": "#FFD54F",
    "platformMid": "#FFB300",
    "platformEdge": "#A66F00",
    "backdropCss": "radial-gradient(circle at 50% 15%, #FFE082 0%, #BA68C8 50%, #311B92 100%)"
  }
];

export const LEVELS = [
  // ==================== WORLD 1: COZY KITCHEN (1–10) ====================
  {
    id: 1,
    world: 0,
    title: 'Overhead Crush',
    affordance: 'drop',
    inkBudget: 260,
    star3: 155,
    star2: 85,
    platforms: [
      { x: 225, y: 615, w: 290, h: 26, style: 'wood' },
      { x: 88, y: 591, w: 16, h: 22, style: 'wood' },
      { x: 362, y: 591, w: 16, h: 22, style: 'wood' },
    ],
    veggies: [
      { type: 'tomato', x: 225, y: 578 },
    ],
    coins: [
      { x: 225, y: 360 },
    ],
    hint: [
      { x: 170, y: 265 },
      { x: 280, y: 265 },
    ],
  },
  {
    id: 2,
    world: 0,
    title: 'Circle Roll',
    affordance: 'circle',
    hintType: 'circle',
    inkBudget: 300,
    star3: 155,
    star2: 85,
    noDrawZones: [
      { x: 325, y: 390, w: 215, h: 360 },
    ],
    platforms: [
      { x: 120, y: 455, w: 195, h: 22, angle: 20, style: 'wood' },
      { x: 320, y: 625, w: 195, h: 26, style: 'wood' },
      { x: 231, y: 601, w: 14, h: 22, style: 'wood' },
      { x: 409, y: 601, w: 14, h: 22, style: 'wood' },
    ],
    veggies: [
      { type: 'onion', x: 285, y: 589 },
      { type: 'tomato', x: 350, y: 588 },
    ],
    coins: [
      { x: 135, y: 400 },
      { x: 224, y: 465 },
    ],
    hint: Array.from({ length: 17 }, (_, i) => {
      const a = (i / 16) * Math.PI * 2 - Math.PI / 2;
      return { x: Math.round(68 + Math.cos(a) * 38), y: Math.round(352 + Math.sin(a) * 38) };
    }),
  },
  {
    id: 3,
    world: 0,
    title: 'Build the Bridge',
    affordance: 'anvil',
    inkBudget: 340,
    star3: 150,
    star2: 75,
    noDrawZones: [
      { x: 345, y: 365, w: 185, h: 290 },
    ],
    platforms: [
      { x: 92, y: 445, w: 138, h: 24, style: 'wood' },
      { x: 32, y: 421, w: 14, h: 24, style: 'wood' },
      { x: 153, y: 422, w: 14, h: 20, style: 'wood' },
      { x: 340, y: 580, w: 175, h: 24, style: 'grill' },
      { x: 419, y: 556, w: 14, h: 24, style: 'grill' },
    ],
    bombs: [
      { x: 96, y: 412 },
    ],
    veggies: [
      { type: 'tomato', x: 300, y: 544 },
      { type: 'chili', x: 366, y: 547 },
    ],
    coins: [
      { x: 215, y: 485 },
    ],
    hintMaterial: 'anvil',
    hint: [
      { x: 282, y: 183 },
      { x: 367, y: 165 },
      { x: 428, y: 116 },
    ],
  },
  {
    id: 4,
    world: 0,
    title: 'Bowl into the Pot',
    affordance: 'drop',
    inkBudget: 350,
    star3: 155,
    star2: 80,
    noDrawZones: [
      { x: 345, y: 370, w: 165, h: 280 },
    ],
    platforms: [
      { x: 90, y: 355, w: 120, h: 22, style: 'wood' },
      { x: 38, y: 332, w: 14, h: 24, style: 'wood' },
    ],
    pots: [
      { x: 335, y: 635, w: 118, h: 66 },
    ],
    veggies: [
      { type: 'tomato', x: 98, y: 320 },
    ],
    coins: [
      { x: 225, y: 495 },
      { x: 335, y: 555 },
    ],
    hint: [
      { x: 75, y: 186 },
      { x: 219, y: 269 },
    ],
  },
  {
    id: 5,
    world: 0,
    title: 'Bounce Shot',
    affordance: 'bounce',
    inkBudget: 340,
    star3: 160,
    star2: 85,
    noDrawZones: [
      { x: 335, y: 350, w: 200, h: 360 },
    ],
    platforms: [
      { x: 225, y: 525, w: 24, h: 245, style: 'grill' },
      { x: 118, y: 635, w: 190, h: 24, style: 'grill' },
      { x: 332, y: 625, w: 185, h: 24, style: 'grill' },
      { x: 416, y: 601, w: 14, h: 24, style: 'grill' },
    ],
    veggies: [
      { type: 'tomato', x: 295, y: 589 },
      { type: 'chili', x: 365, y: 592 },
    ],
    coins: [
      { x: 225, y: 330 },
    ],
    hintMaterial: 'bounce',
    hint: [
      { x: 160, y: 146 },
      { x: 276, y: 143 },
      { x: 370, y: 141 },
    ],
  },
  {
    id: 6,
    world: 0,
    title: 'Protect & Crush',
    affordance: 'drop',
    inkBudget: 360,
    star3: 165,
    star2: 85,
    platforms: [
      { x: 225, y: 645, w: 360, h: 26, style: 'marble' },
      { x: 52, y: 620, w: 14, h: 24, style: 'marble' },
      { x: 398, y: 620, w: 14, h: 24, style: 'marble' },
    ],
    eggs: [
      { x: 225, y: 612 },
    ],
    veggies: [
      { type: 'tomato', x: 112, y: 608 },
      { type: 'chili', x: 338, y: 611 },
    ],
    coins: [
      { x: 225, y: 425 },
    ],
    hint: [
      { x: 135, y: 257 },
      { x: 113, y: 215 },
      { x: 341, y: 215 },
      { x: 323, y: 318 },
    ],
  },
  {
    id: 7,
    world: 0,
    title: 'No-Draw Flanking',
    affordance: 'drop',
    inkBudget: 340,
    star3: 155,
    star2: 80,
    noDrawZones: [
      { x: 225, y: 350, w: 210, h: 380 },
    ],
    platforms: [
      { x: 225, y: 630, w: 340, h: 26, style: 'grill' },
      { x: 64, y: 606, w: 14, h: 22, style: 'grill' },
      { x: 386, y: 606, w: 14, h: 22, style: 'grill' },
      { x: 58, y: 470, w: 86, h: 18, angle: 28, style: 'grill' },
      { x: 392, y: 470, w: 86, h: 18, angle: -28, style: 'grill' },
    ],
    veggies: [
      { type: 'tomato', x: 175, y: 593 },
      { type: 'onion', x: 275, y: 594 },
    ],
    coins: [
      { x: 75, y: 410 },
      { x: 375, y: 410 },
    ],
    hint: [
      { x: 128, y: 153 },
      { x: 365, y: 151 },
    ],
  },
  {
    id: 8,
    world: 0,
    title: 'Seesaw Catapult',
    affordance: 'anvil',
    hintMaterial: 'anvil',
    inkBudget: 320,
    star3: 150,
    star2: 80,
    noDrawZones: [
      { x: 330, y: 360, w: 180, h: 280 },
    ],
    platforms: [
      { x: 225, y: 660, w: 380, h: 24, style: 'grill' },
      // Level cradle under right tip so plank sits flat until player drops weight on left
      { x: 328, y: 562, w: 40, h: 14, style: 'grill' },
      { x: 408, y: 636, w: 14, h: 24, style: 'grill' },
    ],
    seesaws: [
      { x: 225, y: 547, w: 264, h: 16 },
    ],
    veggies: [
      { type: 'chili', x: 320, y: 518 },
    ],
    coins: [
      { x: 120, y: 375 },
    ],
    hint: Array.from({ length: 17 }, (_, i) => {
      const a = (i / 16) * Math.PI * 2 - Math.PI / 2;
      return { x: Math.round(118 + Math.cos(a) * 34), y: Math.round(298 + Math.sin(a) * 34) };
    }),
  },
  {
    id: 9,
    world: 0,
    title: 'Crate Domino Chain',
    affordance: 'circle',
    inkBudget: 330,
    star3: 155,
    star2: 80,
    noDrawZones: [
      { x: 295, y: 360, w: 255, h: 350 },
    ],
    platforms: [
      { x: 225, y: 642, w: 394, h: 24, style: 'wood' },
      { x: 414, y: 618, w: 16, h: 24, style: 'wood' },
      { x: 64, y: 470, w: 108, h: 18, angle: 26, style: 'wood' },
    ],
    crates: [
      { x: 142, y: 582, w: 18, h: 96 },
      { x: 188, y: 582, w: 18, h: 96 },
      { x: 234, y: 582, w: 18, h: 96 },
      { x: 280, y: 582, w: 18, h: 96 },
    ],
    veggies: [
      { type: 'tomato', x: 326, y: 606 },
      { type: 'onion', x: 368, y: 607 },
    ],
    coins: [
      { x: 85, y: 410 },
    ],
    hintMaterial: 'bounce',
    hintType: 'circle',
    hint: [
      { x: 327.8, y: 117.3 },
      { x: 339.4, y: 119.6 },
      { x: 349.3, y: 126.2 },
      { x: 355.8, y: 136.1 },
      { x: 358.2, y: 147.7 },
      { x: 355.8, y: 159.3 },
      { x: 349.3, y: 169.1 },
      { x: 339.4, y: 175.7 },
      { x: 327.8, y: 178 },
      { x: 316.2, y: 175.7 },
      { x: 306.3, y: 169.1 },
      { x: 299.7, y: 159.3 },
      { x: 297.4, y: 147.7 },
      { x: 299.7, y: 136.1 },
      { x: 306.3, y: 126.2 },
      { x: 316.2, y: 119.6 },
      { x: 327.8, y: 117.3 },
    ],
  },
  {
    id: 10,
    world: 0,
    title: 'Boss Vault',
    isBoss: true,
    affordance: 'drop',
    inkBudget: 400,
    star3: 170,
    star2: 85,
    noDrawZones: [
      { x: 245, y: 245, w: 300, h: 150 },
    ],
    platforms: [
      { x: 225, y: 648, w: 390, h: 24, style: 'grill' },
      { x: 38, y: 624, w: 14, h: 24, style: 'grill' },
      { x: 412, y: 624, w: 14, h: 24, style: 'grill' },
      { x: 255, y: 440, w: 190, h: 24, style: 'grill' },
      // Protective side lip for bomb perch
      { x: 358, y: 580, w: 86, h: 18, style: 'grill' },
    ],
    eggs: [
      { x: 215, y: 616 },
    ],
    crates: [
      { x: 162, y: 612, w: 26, h: 48 },
      { x: 268, y: 612, w: 26, h: 48 },
    ],
    bombs: [
      { x: 358, y: 550 },
    ],
    veggies: [
      { type: 'tomato', x: 105, y: 612 },
      { type: 'chili', x: 332, y: 615 },
    ],
    coins: [
      { x: 105, y: 485 },
      { x: 358, y: 455 },
    ],
    hint: [
      { x: 108, y: 500 },
      { x: 108, y: 335 },
      { x: 368, y: 335 },
      { x: 368, y: 455 },
    ],
  },

  // ==================== WORLD 2: BBQ GRILL (11–20) ====================
  {
    id: 11,
    world: 1,
    title: 'Timed Moving Drop',
    affordance: 'drop',
    inkBudget: 290,
    star3: 155,
    star2: 80,
    noDrawZones: [
      { x: 60, y: 360, w: 90, h: 280 },
      { x: 390, y: 360, w: 90, h: 280 },
    ],
    movingPlatforms: [
      { x: 225, y: 585, w: 154, h: 24, rangeX: 90, speed: 1.5, lip: true },
    ],
    veggies: [
      { type: 'chili', x: 225, y: 552 },
    ],
    coins: [
      { x: 225, y: 355 },
    ],
    hint: [
      { x: 129, y: 272 },
      { x: 377, y: 116 },
    ],
  },
  {
    id: 12,
    world: 1,
    title: 'Dual Soup Pots',
    affordance: 'drop',
    inkBudget: 360,
    star3: 160,
    star2: 80,
    platforms: [
      { x: 225, y: 415, w: 165, h: 22, style: 'marble' },
    ],
    pots: [
      { x: 95, y: 635, w: 102, h: 60 },
      { x: 355, y: 635, w: 102, h: 60 },
    ],
    veggies: [
      { type: 'tomato', x: 182, y: 380 },
      { type: 'onion', x: 268, y: 381 },
    ],
    coins: [
      { x: 95, y: 515 },
      { x: 355, y: 515 },
    ],
    hint: [
      { x: 192, y: 306 },
      { x: 190, y: 135 },
      { x: 272, y: 135 },
      { x: 265, y: 192 },
    ],
  },
  {
    id: 13,
    world: 1,
    title: 'Bomb Ricochet',
    affordance: 'anvil',
    inkBudget: 340,
    star3: 160,
    star2: 80,
    noDrawZones: [
      { x: 340, y: 345, w: 190, h: 330 },
    ],
    platforms: [
      { x: 96, y: 330, w: 118, h: 22, style: 'grill' },
      { x: 44, y: 307, w: 14, h: 24, style: 'grill' },
      { x: 148, y: 309, w: 14, h: 20, style: 'grill' },
      { x: 225, y: 505, w: 24, h: 265, style: 'grill' },
      { x: 335, y: 625, w: 180, h: 24, style: 'grill' },
      { x: 418, y: 601, w: 14, h: 24, style: 'grill' },
    ],
    jellies: [
      { x: 120, y: 620, w: 135, h: 24, angle: -18, color: '#00E5B4' },
    ],
    bombs: [
      { x: 96, y: 298 },
    ],
    veggies: [
      { type: 'tomato', x: 290, y: 589 },
      { type: 'chili', x: 358, y: 592 },
    ],
    coins: [
      { x: 225, y: 265 },
    ],
    hintMaterial: 'anvil',
    hint: [
      { x: 262, y: 173 },
      { x: 397, y: 116 },
    ],
  },
  {
    id: 14,
    world: 1,
    title: 'L-Hook Tip',
    affordance: 'drop',
    inkBudget: 350,
    star3: 155,
    star2: 80,
    noDrawZones: [
      { x: 315, y: 250, w: 190, h: 190 },
    ],
    platforms: [
      { x: 315, y: 420, w: 155, h: 22, style: 'wood' },
      { x: 386, y: 396, w: 14, h: 24, style: 'wood' },
      { x: 155, y: 635, w: 215, h: 24, style: 'grill' },
      { x: 54, y: 611, w: 14, h: 24, style: 'grill' },
      { x: 256, y: 611, w: 14, h: 24, style: 'grill' },
    ],
    bombs: [
      { x: 300, y: 388 },
    ],
    crates: [
      { x: 350, y: 385, w: 46, h: 46 },
    ],
    veggies: [
      { type: 'tomato', x: 112, y: 599 },
      { type: 'chili', x: 185, y: 602 },
    ],
    coins: [
      { x: 195, y: 475 },
    ],
    hint: [
      { x: 22, y: 297 },
      { x: 232, y: 116 },
    ],
  },
  {
    id: 15,
    world: 1,
    title: 'Double Egg Bunker',
    affordance: 'anvil',
    hintMaterial: 'anvil',
    inkBudget: 360,
    star3: 165,
    star2: 85,
    platforms: [
      { x: 225, y: 645, w: 380, h: 26, style: 'marble' },
      { x: 225, y: 575, w: 112, h: 20, style: 'grill' },
      { x: 42, y: 620, w: 14, h: 24, style: 'marble' },
      { x: 408, y: 620, w: 14, h: 24, style: 'marble' },
    ],
    eggs: [
      { x: 105, y: 612 },
      { x: 345, y: 612 },
    ],
    veggies: [
      { type: 'tomato', x: 198, y: 541 },
      { type: 'chili', x: 252, y: 544 },
    ],
    coins: [
      { x: 225, y: 350 },
    ],
    hint: [
      { x: 202, y: 265 },
      { x: 248, y: 265 },
    ],
  },
  {
    id: 16,
    world: 1,
    title: 'Precision Narrow Chute',
    affordance: 'bounce',
    inkBudget: 320,
    star3: 165,
    star2: 85,
    noDrawZones: [
      { x: 225, y: 505, w: 320, h: 110 },
    ],
    platforms: [
      // Narrow vertical slot: x = 199..251 (52px wide — circles glide cleanly!)
      { x: 110, y: 385, w: 178, h: 24, angle: 12, style: 'grill' },
      { x: 340, y: 385, w: 178, h: 24, angle: -12, style: 'grill' },
      { x: 225, y: 642, w: 320, h: 26, style: 'grill' },
      { x: 72, y: 618, w: 14, h: 24, style: 'grill' },
      { x: 378, y: 618, w: 14, h: 24, style: 'grill' },
    ],
    veggies: [
      { type: 'tomato', x: 170, y: 605 },
      { type: 'onion', x: 225, y: 606 },
      { type: 'chili', x: 280, y: 608 },
    ],
    coins: [
      { x: 225, y: 285 },
    ],
    hintMaterial: 'bounce',
    hint: [
      { x: 202, y: 322 },
      { x: 218, y: 190 },
      { x: 251, y: 198 },
      { x: 239, y: 243 },
    ],
  },
  {
    id: 17,
    world: 1,
    title: 'Elevator Grate',
    affordance: 'drop',
    inkBudget: 320,
    star3: 150,
    star2: 75,
    noDrawZones: [
      { x: 225, y: 345, w: 56, h: 350 },
    ],
    movingPlatforms: [
      { x: 125, y: 475, w: 125, h: 22, rangeY: 72, speed: 1.45 },
    ],
    platforms: [
      { x: 332, y: 620, w: 158, h: 24, style: 'grill' },
      { x: 260, y: 596, w: 14, h: 24, style: 'grill' },
      { x: 404, y: 596, w: 14, h: 24, style: 'grill' },
    ],
    veggies: [
      { type: 'onion', x: 125, y: 441 },
      { type: 'chili', x: 332, y: 587 },
    ],
    coins: [
      { x: 332, y: 415 },
    ],
    hint: [
      { x: 131, y: 238 },
      { x: 145, y: 213 },
      { x: 193, y: 213 },
      { x: 167, y: 362 },
    ],
  },
  {
    id: 18,
    world: 1,
    title: 'Twin Seesaw Relay',
    affordance: 'drop',
    inkBudget: 340,
    star3: 155,
    star2: 80,
    platforms: [
      { x: 205, y: 511, w: 30, h: 14, style: 'grill' },
      { x: 378, y: 636, w: 30, h: 14, style: 'grill' },
      { x: 225, y: 668, w: 390, h: 20, style: 'grill' },
    ],
    seesaws: [
      { x: 135, y: 496, w: 162, h: 16 },
      { x: 312, y: 621, w: 172, h: 16 },
    ],
    crates: [
      { x: 172, y: 467, w: 42, h: 42 },
    ],
    veggies: [
      { type: 'tomato', x: 356, y: 589 },
      { type: 'chili', x: 304, y: 592 },
    ],
    coins: [
      { x: 225, y: 345 },
    ],
    hint: [
      { x: 193, y: 178 },
      { x: 185, y: 153 },
      { x: 346, y: 153 },
      { x: 353, y: 178 },
    ],
  },
  {
    id: 19,
    world: 1,
    title: 'Jelly Pinball',
    affordance: 'drop',
    inkBudget: 320,
    star3: 155,
    star2: 80,
    noDrawZones: [
      { x: 225, y: 380, w: 205, h: 185 },
    ],
    platforms: [
      { x: 225, y: 646, w: 295, h: 24, style: 'grill' },
      { x: 84, y: 622, w: 14, h: 24, style: 'grill' },
      { x: 366, y: 622, w: 14, h: 24, style: 'grill' },
    ],
    jellies: [
      { x: 76, y: 465, w: 88, h: 22, angle: 32, color: '#FF66C4' },
      { x: 374, y: 465, w: 88, h: 22, angle: -32, color: '#00E5B4' },
    ],
    veggies: [
      { type: 'tomato', x: 155, y: 610 },
      { type: 'onion', x: 225, y: 611 },
      { type: 'chili', x: 295, y: 613 },
    ],
    coins: [
      { x: 76, y: 365 },
      { x: 374, y: 365 },
    ],
    hint: [
      { x: 126, y: 217 },
      { x: 367, y: 116 },
    ],
  },
  {
    id: 20,
    world: 1,
    title: 'Grand Citadel',
    isBoss: true,
    affordance: 'drop',
    inkBudget: 420,
    star3: 170,
    star2: 85,
    noDrawZones: [
      { x: 225, y: 275, w: 280, h: 95 },
    ],
    platforms: [
      { x: 225, y: 650, w: 388, h: 24, style: 'grill' },
      { x: 38, y: 626, w: 14, h: 24, style: 'grill' },
      { x: 412, y: 626, w: 14, h: 24, style: 'grill' },
      { x: 225, y: 490, w: 132, h: 20, style: 'grill' },
      { x: 58, y: 415, w: 56, h: 20, angle: 18, style: 'grill' },
    ],
    jellies: [
      { x: 400, y: 515, w: 52, h: 20, angle: -24, color: '#00E5B4' },
    ],
    eggs: [
      { x: 225, y: 618 },
    ],
    crates: [
      { x: 170, y: 614, w: 26, h: 48 },
      { x: 280, y: 614, w: 26, h: 48 },
    ],
    veggies: [
      { type: 'onion', x: 225, y: 457 },
      { type: 'tomato', x: 122, y: 614 },
      { type: 'chili', x: 328, y: 617 },
    ],
    coins: [
      { x: 225, y: 365 },
      { x: 374, y: 410 },
    ],
    hint: [
      { x: 120, y: 465 },
      { x: 120, y: 335 },
      { x: 330, y: 335 },
      { x: 330, y: 465 },
    ],
  },

  // ==================== WORLD 3: SWEET BAKERY (21–30) ====================
  {
    id: 21,
    world: 2,
    title: 'First Spice Bomb',
    inkBudget: 260,
    star3: 145,
    star2: 75,
    platforms: [
      { x: 225, y: 625, w: 330, h: 26, style: 'marble' },
    ],
    bombs: [
      { x: 225, y: 590 },
    ],
    veggies: [
      { type: 'tomato', x: 145, y: 587 },
      { type: 'chili', x: 305, y: 590 },
    ],
    coins: [
      { x: 225, y: 380 },
    ],
    hint: [
      { x: 195, y: 270 },
      { x: 255, y: 270 },
    ],
  },
  {
    id: 22,
    world: 2,
    title: 'Blast Shield',
    inkBudget: 300,
    star3: 145,
    star2: 75,
    platforms: [
      { x: 225, y: 625, w: 340, h: 26, style: 'marble' },
      { x: 155, y: 560, w: 22, h: 100, style: 'marble' },
    ],
    eggs: [
      { x: 95, y: 591 },
    ],
    bombs: [
      { x: 285, y: 590 },
    ],
    veggies: [
      { type: 'onion', x: 230, y: 588 },
      { type: 'tomato', x: 345, y: 587 },
    ],
    coins: [
      { x: 285, y: 380 },
    ],
    hint: [
      { x: 255, y: 270 },
      { x: 315, y: 270 },
    ],
  },
  {
    id: 23,
    world: 2,
    title: 'Twin Soup Pots',
    inkBudget: 320,
    star3: 145,
    star2: 70,
    platforms: [
      { x: 225, y: 455, w: 210, h: 22, style: 'marble' },
    ],
    pots: [
      { x: 105, y: 635, w: 98, h: 58 },
      { x: 345, y: 635, w: 98, h: 58 },
    ],
    veggies: [
      { type: 'tomato', x: 175, y: 419 },
      { type: 'onion', x: 275, y: 420 },
    ],
    coins: [
      { x: 225, y: 315 },
    ],
    hint: [
      { x: 111, y: 145 },
      { x: 256, y: 313 },
    ],
  },
  {
    id: 24,
    world: 2,
    title: 'Chain Boom',
    inkBudget: 290,
    star3: 150,
    star2: 75,
    platforms: [
      { x: 225, y: 630, w: 360, h: 26, style: 'marble' },
    ],
    bombs: [
      { x: 175, y: 595 },
      { x: 275, y: 595 },
    ],
    veggies: [
      { type: 'tomato', x: 105, y: 592 },
      { type: 'onion', x: 225, y: 593 },
      { type: 'chili', x: 345, y: 595 },
    ],
    coins: [
      { x: 225, y: 420 },
    ],
    hint: [
      { x: 150, y: 270 },
      { x: 205, y: 270 },
    ],
  },
  {
    id: 25,
    world: 2,
    title: 'Bakery Ramp',
    inkBudget: 300,
    star3: 145,
    star2: 70,
    platforms: [
      { x: 160, y: 470, w: 220, h: 24, angle: 16, style: 'marble', lip: true },
      { x: 300, y: 635, w: 200, h: 26, style: 'marble' },
    ],
    bombs: [
      { x: 105, y: 414 },
    ],
    veggies: [
      { type: 'tomato', x: 265, y: 597 },
      { type: 'chili', x: 335, y: 600 },
    ],
    coins: [
      { x: 215, y: 410 },
      { x: 300, y: 480 },
    ],
    hint: [
      { x: 199, y: 323 },
      { x: 372, y: 241 },
    ],
  },
  {
    id: 26,
    world: 2,
    title: 'Sweet Bounce',
    inkBudget: 320,
    star3: 145,
    star2: 70,
    jellies: [
      { x: 225, y: 645, w: 180, h: 24, color: '#FF6EC7' },
    ],
    platforms: [
      { x: 110, y: 500, w: 115, h: 24, style: 'marble' },
      { x: 340, y: 500, w: 115, h: 24, style: 'marble' },
    ],
    veggies: [
      { type: 'tomato', x: 110, y: 463 },
      { type: 'onion', x: 340, y: 464 },
    ],
    coins: [
      { x: 225, y: 410 },
    ],
    hint: [
      { x: 85, y: 265 },
      { x: 365, y: 265 },
    ],
  },
  {
    id: 27,
    world: 2,
    title: 'Twin Eggs Safe',
    inkBudget: 340,
    star3: 150,
    star2: 75,
    platforms: [
      { x: 110, y: 615, w: 110, h: 26, style: 'marble' },
      { x: 340, y: 615, w: 110, h: 26, style: 'marble' },
      { x: 225, y: 480, w: 140, h: 24, style: 'marble' },
    ],
    eggs: [
      { x: 110, y: 581 },
      { x: 340, y: 581 },
    ],
    veggies: [
      { type: 'chili', x: 195, y: 446 },
      { type: 'tomato', x: 255, y: 443 },
    ],
    coins: [
      { x: 225, y: 315 },
    ],
    hint: [
      { x: 175, y: 250 },
      { x: 275, y: 250 },
    ],
  },
  {
    id: 28,
    world: 2,
    title: 'Moving Bomb',
    inkBudget: 320,
    star3: 145,
    star2: 70,
    movingPlatforms: [
      { x: 225, y: 495, w: 150, h: 24, rangeX: 85, speed: 1.45, lip: true },
    ],
    platforms: [
      { x: 225, y: 645, w: 340, h: 26, style: 'marble' },
    ],
    bombs: [
      { x: 225, y: 461 },
    ],
    veggies: [
      { type: 'tomato', x: 135, y: 607 },
      { type: 'onion', x: 225, y: 608 },
      { type: 'chili', x: 315, y: 610 },
    ],
    coins: [
      { x: 225, y: 345 },
    ],
    hintMaterial: 'anvil',
    hint: [
      { x: 137, y: 170 },
      { x: 215, y: 143 },
      { x: 335, y: 208 },
    ],
  },
  {
    id: 29,
    world: 2,
    title: 'Marble Fortress',
    inkBudget: 360,
    star3: 150,
    star2: 75,
    platforms: [
      { x: 225, y: 645, w: 350, h: 26, style: 'marble' },
      { x: 145, y: 520, w: 22, h: 165, style: 'marble' },
      { x: 305, y: 520, w: 22, h: 165, style: 'marble' },
    ],
    crates: [
      { x: 225, y: 606, w: 48, h: 48 },
    ],
    bombs: [
      { x: 225, y: 558 },
    ],
    veggies: [
      { type: 'tomato', x: 95, y: 607 },
      { type: 'onion', x: 355, y: 608 },
    ],
    coins: [
      { x: 225, y: 375 },
    ],
    hint: [
      { x: 201, y: 243 },
      { x: 357, y: 328 },
    ],
  },
  {
    id: 30,
    world: 2,
    title: 'Grand Finale!',
    inkBudget: 400,
    star3: 150,
    star2: 75,
    platforms: [
      { x: 142, y: 573, w: 12, h: 30 },
      { x: 308, y: 573, w: 12, h: 30 },
      { x: 225, y: 655, w: 360, h: 26, style: 'marble' },
      { x: 135, y: 455, w: 120, h: 22, angle: 14, style: 'marble', lip: true },
      { x: 315, y: 455, w: 120, h: 22, angle: -14, style: 'marble', lip: true },
    ],
    seesaws: [
      { x: 225, y: 550, w: 190, h: 16 },
    ],
    bombs: [
      { x: 225, y: 516 },
    ],
    veggies: [
      { type: 'tomato', x: 110, y: 414 },
      { type: 'chili', x: 340, y: 417 },
      { type: 'onion', x: 172, y: 618 },
      { type: 'tomato', x: 278, y: 617 },
    ],
    coins: [
      { x: 225, y: 330 },
      { x: 150, y: 505 },
      { x: 300, y: 505 },
    ],
    hintMaterial: 'anvil',
    hint: [
      { x: 213, y: 376 },
      { x: 221, y: 247 },
      { x: 357, y: 258 },
      { x: 361, y: 370 },
    ],
  },

  // ==================== WORLD 4: TACO FIESTA (31–40) ====================
  {
    id: 31,
    world: 3,
    title: 'Fiesta Salsa',
    inkBudget: 300,
    star3: 150,
    star2: 75,
    platforms: [
      { x: 225, y: 635, w: 350, h: 26, style: 'wood' },
      { x: 225, y: 465, w: 120, h: 20, style: 'wood' },
    ],
    veggies: [
      { type: 'chili', x: 225, y: 433 },
      { type: 'tomato', x: 140, y: 597 },
      { type: 'onion', x: 310, y: 598 },
    ],
    coins: [
      { x: 225, y: 310 },
    ],
    hintMaterial: 'bounce',
    hint: [
      { x: 61, y: 217 },
      { x: 178, y: 174 },
      { x: 232, y: 138 },
    ],
  },
  {
    id: 32,
    world: 3,
    title: 'Jalapeño Drop',
    inkBudget: 300,
    star3: 145,
    star2: 75,
    platforms: [
      { x: 140, y: 455, w: 165, h: 24, angle: 16, style: 'wood', lip: true },
      { x: 310, y: 560, w: 165, h: 24, angle: -16, style: 'wood', lip: true },
    ],
    pots: [
      { x: 225, y: 660, w: 112, h: 60 },
    ],
    veggies: [
      { type: 'chili', x: 120, y: 413 },
      { type: 'tomato', x: 325, y: 517 },
    ],
    coins: [
      { x: 225, y: 420 },
    ],
    hintMaterial: 'bounce',
    hint: [
      { x: 93, y: 381 },
      { x: 104, y: 267 },
      { x: 328, y: 267 },
      { x: 339, y: 381 },
    ],
  },
  {
    id: 33,
    world: 3,
    title: 'Piñata Boom',
    inkBudget: 310,
    star3: 150,
    star2: 75,
    platforms: [
      { x: 225, y: 635, w: 350, h: 26, style: 'wood' },
    ],
    crates: [
      { x: 170, y: 596, w: 48, h: 48 },
      { x: 280, y: 596, w: 48, h: 48 },
    ],
    bombs: [
      { x: 225, y: 599 },
    ],
    veggies: [
      { type: 'chili', x: 110, y: 600 },
      { type: 'tomato', x: 170, y: 546 },
      { type: 'onion', x: 340, y: 598 },
    ],
    coins: [
      { x: 225, y: 425 },
    ],
    hint: [
      { x: 195, y: 270 },
      { x: 255, y: 270 },
    ],
  },
  {
    id: 34,
    world: 3,
    title: 'Salsa Seesaw',
    inkBudget: 330,
    star3: 150,
    star2: 75,
    seesaws: [
      { x: 225, y: 560, w: 250, h: 16 },
    ],
    platforms: [
      { x: 112, y: 586, w: 12, h: 36 },
      { x: 225, y: 675, w: 330, h: 24, style: 'wood' },
    ],
    bombs: [
      { x: 150, y: 526 },
    ],
    veggies: [
      { type: 'chili', x: 300, y: 526 },
      { type: 'tomato', x: 120, y: 637 },
      { type: 'onion', x: 330, y: 638 },
    ],
    coins: [
      { x: 225, y: 380 },
    ],
    hintMaterial: 'bounce',
    hint: [
      { x: 36, y: 118 },
      { x: 197, y: 361 },
    ],
  },
  {
    id: 35,
    world: 3,
    title: 'Spice Trio',
    inkBudget: 340,
    star3: 155,
    star2: 80,
    platforms: [
      { x: 105, y: 500, w: 110, h: 22, style: 'wood' },
      { x: 225, y: 585, w: 110, h: 22, style: 'wood' },
      { x: 345, y: 500, w: 110, h: 22, style: 'wood' },
    ],
    veggies: [
      { type: 'chili', x: 105, y: 467 },
      { type: 'chili', x: 225, y: 552 },
      { type: 'chili', x: 345, y: 467 },
    ],
    coins: [
      { x: 225, y: 365 },
    ],
    hint: [
      { x: 95, y: 260 },
      { x: 362, y: 266 },
    ],
  },
  {
    id: 36,
    world: 3,
    title: 'Guac Guard',
    inkBudget: 320,
    star3: 150,
    star2: 75,
    platforms: [
      { x: 225, y: 635, w: 350, h: 26, style: 'wood' },
      { x: 225, y: 530, w: 140, h: 20, style: 'wood' },
    ],
    eggs: [
      { x: 225, y: 601 },
    ],
    veggies: [
      { type: 'tomato', x: 185, y: 495 },
      { type: 'chili', x: 265, y: 498 },
      { type: 'onion', x: 350, y: 598 },
    ],
    coins: [
      { x: 110, y: 410 },
      { x: 350, y: 410 },
    ],
    hint: [
      { x: 254, y: 415 },
      { x: 247, y: 251 },
      { x: 287, y: 251 },
      { x: 285, y: 382 },
    ],
  },
  {
    id: 37,
    world: 3,
    title: 'Cactus Bounce',
    inkBudget: 320,
    star3: 150,
    star2: 75,
    jellies: [
      { x: 115, y: 625, w: 105, h: 24, color: '#4FE688' },
      { x: 335, y: 625, w: 105, h: 24, color: '#4FE688' },
    ],
    platforms: [
      { x: 225, y: 515, w: 150, h: 24, style: 'wood' },
    ],
    veggies: [
      { type: 'chili', x: 185, y: 481 },
      { type: 'onion', x: 265, y: 479 },
    ],
    coins: [
      { x: 115, y: 430 },
      { x: 335, y: 430 },
    ],
    hint: [
      { x: 165, y: 255 },
      { x: 285, y: 255 },
    ],
  },
  {
    id: 38,
    world: 3,
    title: 'Taco Express',
    inkBudget: 340,
    star3: 150,
    star2: 75,
    movingPlatforms: [
      { x: 225, y: 495, w: 135, h: 22, rangeX: 90, speed: 1.55, lip: true },
    ],
    platforms: [
      { x: 120, y: 645, w: 130, h: 24, style: 'wood' },
      { x: 330, y: 645, w: 130, h: 24, style: 'wood' },
    ],
    veggies: [
      { type: 'chili', x: 225, y: 462 },
      { type: 'tomato', x: 120, y: 608 },
      { type: 'onion', x: 330, y: 609 },
    ],
    coins: [
      { x: 225, y: 340 },
    ],
    hint: [
      { x: 112, y: 252 },
      { x: 359, y: 265 },
    ],
  },
  {
    id: 39,
    world: 3,
    title: 'Nacho Tower',
    inkBudget: 360,
    star3: 155,
    star2: 80,
    platforms: [
      { x: 225, y: 650, w: 340, h: 26, style: 'wood' },
    ],
    crates: [
      { x: 170, y: 611, w: 48, h: 48 },
      { x: 225, y: 611, w: 48, h: 48 },
      { x: 280, y: 611, w: 48, h: 48 },
    ],
    bombs: [
      { x: 225, y: 562 },
    ],
    veggies: [
      { type: 'chili', x: 110, y: 615 },
      { type: 'tomato', x: 170, y: 561 },
      { type: 'onion', x: 280, y: 562 },
      { type: 'chili', x: 345, y: 615 },
    ],
    coins: [
      { x: 225, y: 385 },
    ],
    hintMaterial: 'anvil',
    hint: [
      { x: 102, y: 300 },
      { x: 95, y: 222 },
      { x: 210, y: 222 },
      { x: 197, y: 253 },
    ],
  },
  {
    id: 40,
    world: 3,
    title: 'Fiesta Finale!',
    inkBudget: 400,
    star3: 155,
    star2: 80,
    platforms: [
      { x: 225, y: 660, w: 360, h: 26, style: 'wood' },
      { x: 148, y: 535, w: 120, h: 22, angle: 16, style: 'wood', lip: true },
      { x: 302, y: 535, w: 120, h: 22, angle: -16, style: 'wood', lip: true },
    ],
    eggs: [
      { x: 225, y: 626 },
    ],
    bombs: [
      { x: 72, y: 625 },
      { x: 378, y: 625 },
    ],
    veggies: [
      { type: 'chili', x: 140, y: 493 },
      { type: 'chili', x: 310, y: 493 },
      { type: 'tomato', x: 150, y: 622 },
      { type: 'onion', x: 300, y: 623 },
    ],
    coins: [
      { x: 225, y: 340 },
    ],
    hint: [
      { x: 70, y: 380 },
      { x: 66, y: 252 },
      { x: 377, y: 251 },
      { x: 380, y: 380 },
    ],
  },

  // ==================== WORLD 5: SUSHI BAR (41–50) ====================
  {
    id: 41,
    world: 4,
    title: 'Conveyor Roll',
    inkBudget: 300,
    star3: 150,
    star2: 75,
    movingPlatforms: [
      { x: 225, y: 540, w: 145, h: 24, rangeX: 95, speed: 1.4, lip: true },
    ],
    pots: [
      { x: 225, y: 675, w: 120, h: 58 },
    ],
    veggies: [
      { type: 'onion', x: 195, y: 504 },
      { type: 'tomato', x: 255, y: 503 },
    ],
    coins: [
      { x: 225, y: 360 },
    ],
    hint: [
      { x: 43, y: 229 },
      { x: 366, y: 268 },
    ],
  },
  {
    id: 42,
    world: 4,
    title: 'Wasabi Bounce',
    inkBudget: 310,
    star3: 150,
    star2: 75,
    jellies: [
      { x: 135, y: 565, w: 115, h: 24, angle: 18, color: '#6BD968' },
      { x: 315, y: 565, w: 115, h: 24, angle: -18, color: '#6BD968' },
    ],
    platforms: [
      { x: 225, y: 665, w: 180, h: 24, style: 'wood' },
    ],
    veggies: [
      { type: 'onion', x: 195, y: 629 },
      { type: 'chili', x: 255, y: 631 },
    ],
    coins: [
      { x: 225, y: 410 },
    ],
    hintMaterial: 'bounce',
    hint: [
      { x: 178, y: 406 },
      { x: 162, y: 285 },
      { x: 208, y: 265 },
      { x: 208, y: 406 },
    ],
  },
  {
    id: 43,
    world: 4,
    title: 'Chopstick Gap',
    inkBudget: 320,
    star3: 150,
    star2: 75,
    platforms: [
      { x: 120, y: 585, w: 105, h: 22, style: 'wood' },
      { x: 330, y: 585, w: 105, h: 22, style: 'wood' },
      { x: 225, y: 465, w: 95, h: 22, style: 'wood' },
    ],
    eggs: [
      { x: 225, y: 433 },
    ],
    veggies: [
      { type: 'tomato', x: 120, y: 549 },
      { type: 'onion', x: 330, y: 550 },
    ],
    coins: [
      { x: 120, y: 390 },
      { x: 330, y: 390 },
    ],
    hint: [
      { x: 123, y: 338 },
      { x: 110, y: 150 },
      { x: 344, y: 146 },
      { x: 343, y: 319 },
    ],
  },
  {
    id: 44,
    world: 4,
    title: 'Ramen Plunge',
    inkBudget: 320,
    star3: 150,
    star2: 75,
    seesaws: [
      { x: 165, y: 475, w: 155, h: 16 },
    ],
    pots: [
      { x: 310, y: 655, w: 112, h: 62 },
    ],
    platforms: [
      { x: 98, y: 513, w: 12, h: 60 },
      { x: 232, y: 513, w: 12, h: 60 },
    ],
    veggies: [
      { type: 'onion', x: 205, y: 441 },
      { type: 'tomato', x: 125, y: 440 },
    ],
    coins: [
      { x: 265, y: 515 },
    ],
    hint: [
      { x: 125, y: 255 },
      { x: 205, y: 255 },
    ],
  },
  {
    id: 45,
    world: 4,
    title: 'Bento Boxes',
    inkBudget: 340,
    star3: 150,
    star2: 75,
    platforms: [
      { x: 225, y: 645, w: 350, h: 26, style: 'wood' },
      { x: 225, y: 535, w: 22, h: 185, style: 'wood' },
    ],
    crates: [
      { x: 135, y: 606, w: 48, h: 48 },
      { x: 315, y: 606, w: 48, h: 48 },
    ],
    veggies: [
      { type: 'tomato', x: 135, y: 556 },
      { type: 'onion', x: 315, y: 557 },
      { type: 'chili', x: 85, y: 610 },
    ],
    coins: [
      { x: 225, y: 365 },
    ],
    hintMaterial: 'bounce',
    hint: [
      { x: 127, y: 279 },
      { x: 139, y: 182 },
      { x: 322, y: 190 },
      { x: 353, y: 303 },
    ],
  },
  {
    id: 46,
    world: 4,
    title: 'Miso Elevator',
    inkBudget: 330,
    star3: 150,
    star2: 75,
    movingPlatforms: [
      { x: 140, y: 510, w: 120, h: 22, rangeY: 85, speed: 1.5 },
      { x: 310, y: 510, w: 120, h: 22, rangeY: 85, speed: 1.5, phase: 3.14 },
    ],
    veggies: [
      { type: 'onion', x: 140, y: 475 },
      { type: 'chili', x: 310, y: 477 },
    ],
    coins: [
      { x: 225, y: 350 },
    ],
    hint: [
      { x: 105, y: 250 },
      { x: 345, y: 250 },
    ],
  },
  {
    id: 47,
    world: 4,
    title: 'Soy Splash',
    inkBudget: 330,
    star3: 155,
    star2: 80,
    platforms: [
      { x: 225, y: 475, w: 200, h: 24, style: 'wood' },
    ],
    pots: [
      { x: 105, y: 660, w: 96, h: 58 },
      { x: 345, y: 660, w: 96, h: 58 },
    ],
    bombs: [
      { x: 225, y: 441 },
    ],
    veggies: [
      { type: 'tomato', x: 165, y: 438 },
      { type: 'onion', x: 285, y: 439 },
    ],
    coins: [
      { x: 225, y: 300 },
    ],
    hint: [
      { x: 195, y: 240 },
      { x: 255, y: 240 },
    ],
  },
  {
    id: 48,
    world: 4,
    title: 'Golden Nigiri',
    inkBudget: 340,
    star3: 150,
    star2: 75,
    platforms: [
      { x: 296, y: 523, w: 12, h: 40 },
      { x: 120, y: 625, w: 120, h: 24, style: 'wood' },
      { x: 330, y: 625, w: 120, h: 24, style: 'wood' },
    ],
    eggs: [
      { x: 120, y: 592 },
    ],
    seesaws: [
      { x: 225, y: 495, w: 165, h: 16 },
    ],
    veggies: [
      { type: 'tomato', x: 265, y: 460 },
      { type: 'onion', x: 330, y: 589 },
    ],
    coins: [
      { x: 330, y: 390 },
    ],
    hintMaterial: 'anvil',
    hint: [
      { x: 285, y: 293 },
      { x: 282, y: 207 },
      { x: 342, y: 207 },
      { x: 348, y: 293 },
    ],
  },
  {
    id: 49,
    world: 4,
    title: 'Bamboo Ricochet',
    inkBudget: 350,
    star3: 155,
    star2: 80,
    jellies: [
      { x: 85, y: 470, w: 78, h: 22, angle: 35, color: '#2EE5B5' },
      { x: 365, y: 470, w: 78, h: 22, angle: -35, color: '#2EE5B5' },
    ],
    platforms: [
      { x: 225, y: 650, w: 290, h: 26, style: 'wood' },
    ],
    crates: [
      { x: 225, y: 611, w: 48, h: 48 },
    ],
    veggies: [
      { type: 'onion', x: 145, y: 613 },
      { type: 'chili', x: 305, y: 615 },
      { type: 'tomato', x: 225, y: 561 },
    ],
    coins: [
      { x: 225, y: 365 },
    ],
    hint: [
      { x: 140, y: 255 },
      { x: 310, y: 255 },
    ],
  },
  {
    id: 50,
    world: 4,
    title: 'Sushi Master!',
    inkBudget: 400,
    star3: 155,
    star2: 80,
    movingPlatforms: [
      { x: 225, y: 465, w: 140, h: 22, rangeX: 75, speed: 1.5, lip: true },
    ],
    platforms: [
      { x: 225, y: 660, w: 350, h: 26, style: 'wood' },
    ],
    bombs: [
      { x: 225, y: 431 },
    ],
    veggies: [
      { type: 'tomato', x: 105, y: 622 },
      { type: 'onion', x: 185, y: 623 },
      { type: 'chili', x: 265, y: 625 },
      { type: 'tomato', x: 345, y: 622 },
    ],
    coins: [
      { x: 150, y: 345 },
      { x: 300, y: 345 },
    ],
    hintMaterial: 'bounce',
    hint: [
      { x: 197, y: 425 },
      { x: 225, y: 222 },
      { x: 347, y: 234 },
      { x: 324, y: 295 },
    ],
  },

  // ==================== WORLD 6: CHEF'S ROOFTOP (51–60) ====================
  {
    id: 51,
    world: 5,
    title: 'Skyline Drop',
    inkBudget: 320,
    star3: 150,
    star2: 75,
    platforms: [
      { x: 225, y: 640, w: 330, h: 26, style: 'grill' },
      { x: 120, y: 470, w: 110, h: 22, angle: 14, style: 'grill', lip: true },
      { x: 330, y: 470, w: 110, h: 22, angle: -14, style: 'grill', lip: true },
    ],
    veggies: [
      { type: 'chili', x: 110, y: 430 },
      { type: 'chili', x: 340, y: 430 },
      { type: 'tomato', x: 225, y: 602 },
    ],
    coins: [
      { x: 225, y: 350 },
    ],
    hintMaterial: 'bounce',
    hint: [
      { x: 93, y: 263 },
      { x: 381, y: 286 },
    ],
  },
  {
    id: 52,
    world: 5,
    title: 'Twin Seesaw Sky',
    inkBudget: 350,
    star3: 155,
    star2: 80,
    seesaws: [
      { x: 135, y: 530, w: 145, h: 16 },
      { x: 315, y: 530, w: 145, h: 16 },
    ],
    pots: [
      { x: 225, y: 665, w: 116, h: 60 },
    ],
    platforms: [
      { x: 75, y: 568, w: 12, h: 60 },
      { x: 375, y: 568, w: 12, h: 60 },
    ],
    veggies: [
      { type: 'onion', x: 105, y: 495 },
      { type: 'tomato', x: 345, y: 494 },
    ],
    coins: [
      { x: 225, y: 390 },
    ],
    hint: [
      { x: 155, y: 260 },
      { x: 295, y: 260 },
    ],
  },
  {
    id: 53,
    world: 5,
    title: 'Blast Bridge',
    inkBudget: 340,
    star3: 150,
    star2: 75,
    platforms: [
      { x: 225, y: 635, w: 360, h: 26, style: 'grill' },
    ],
    bombs: [
      { x: 150, y: 600 },
      { x: 225, y: 600 },
      { x: 300, y: 600 },
    ],
    veggies: [
      { type: 'tomato', x: 85, y: 597 },
      { type: 'chili', x: 365, y: 600 },
    ],
    coins: [
      { x: 225, y: 410 },
    ],
    hint: [
      { x: 195, y: 255 },
      { x: 255, y: 255 },
    ],
  },
  {
    id: 54,
    world: 5,
    title: 'Starlight Egg',
    inkBudget: 350,
    star3: 155,
    star2: 80,
    platforms: [
      { x: 62, y: 592, w: 12, h: 80 },
      { x: 388, y: 592, w: 12, h: 80 },
      { x: 225, y: 645, w: 340, h: 26, style: 'grill' },
      { x: 155, y: 540, w: 22, h: 175, style: 'grill' },
      { x: 295, y: 540, w: 22, h: 175, style: 'grill' },
    ],
    eggs: [
      { x: 225, y: 611 },
    ],
    veggies: [
      { type: 'tomato', x: 95, y: 607 },
      { type: 'onion', x: 355, y: 608 },
      { type: 'chili', x: 95, y: 555 },
      { type: 'chili', x: 355, y: 555 },
    ],
    coins: [
      { x: 95, y: 390 },
      { x: 355, y: 390 },
    ],
    hint: [
      { x: 78, y: 340 },
      { x: 90, y: 183 },
      { x: 369, y: 165 },
      { x: 361, y: 311 },
    ],
  },
  {
    id: 55,
    world: 5,
    title: 'Cloud Bounce',
    inkBudget: 340,
    star3: 150,
    star2: 75,
    jellies: [
      { x: 225, y: 640, w: 190, h: 24, color: '#B388FF' },
    ],
    movingPlatforms: [
      { x: 225, y: 470, w: 150, h: 22, rangeX: 80, speed: 1.5, lip: true },
    ],
    veggies: [
      { type: 'onion', x: 185, y: 435 },
      { type: 'chili', x: 265, y: 437 },
    ],
    coins: [
      { x: 225, y: 315 },
    ],
    hintMaterial: 'anvil',
    hint: [
      { x: 211, y: 172 },
      { x: 386, y: 294 },
    ],
  },
  {
    id: 56,
    world: 5,
    title: 'Rooftop Crates',
    inkBudget: 360,
    star3: 155,
    star2: 80,
    platforms: [
      { x: 225, y: 650, w: 350, h: 26, style: 'grill' },
    ],
    crates: [
      { x: 155, y: 611, w: 48, h: 48 },
      { x: 155, y: 561, w: 48, h: 48 },
      { x: 295, y: 611, w: 48, h: 48 },
      { x: 295, y: 561, w: 48, h: 48 },
    ],
    veggies: [
      { type: 'tomato', x: 225, y: 612 },
      { type: 'chili', x: 155, y: 513 },
      { type: 'onion', x: 295, y: 511 },
    ],
    coins: [
      { x: 225, y: 380 },
    ],
    hint: [
      { x: 120, y: 255 },
      { x: 330, y: 255 },
    ],
  },
  {
    id: 57,
    world: 5,
    title: 'Double Pot Panic',
    inkBudget: 360,
    star3: 155,
    star2: 80,
    seesaws: [
      { x: 225, y: 495, w: 230, h: 16 },
    ],
    pots: [
      { x: 105, y: 665, w: 100, h: 58 },
      { x: 345, y: 665, w: 100, h: 58 },
    ],
    platforms: [
      { x: 122, y: 533, w: 12, h: 60 },
      { x: 328, y: 533, w: 12, h: 60 },
    ],
    veggies: [
      { type: 'tomato', x: 155, y: 460 },
      { type: 'onion', x: 295, y: 461 },
      { type: 'chili', x: 225, y: 462 },
    ],
    coins: [
      { x: 225, y: 315 },
    ],
    hint: [
      { x: 145, y: 245 },
      { x: 305, y: 245 },
    ],
  },
  {
    id: 58,
    world: 5,
    title: 'Twilight Gauntlet',
    inkBudget: 380,
    star3: 160,
    star2: 80,
    platforms: [
      { x: 225, y: 655, w: 360, h: 26, style: 'grill' },
      { x: 150, y: 530, w: 115, h: 22, angle: 12, style: 'grill', lip: true },
      { x: 300, y: 530, w: 115, h: 22, angle: -12, style: 'grill', lip: true },
    ],
    eggs: [
      { x: 225, y: 621 },
    ],
    crates: [
      { x: 135, y: 616, w: 46, h: 46 },
      { x: 315, y: 616, w: 46, h: 46 },
    ],
    veggies: [
      { type: 'chili', x: 140, y: 489 },
      { type: 'tomato', x: 310, y: 486 },
      { type: 'onion', x: 72, y: 618 },
      { type: 'onion', x: 378, y: 618 },
    ],
    coins: [
      { x: 225, y: 350 },
    ],
    hint: [
      { x: 78, y: 375 },
      { x: 78, y: 250 },
      { x: 372, y: 250 },
      { x: 372, y: 375 },
    ],
  },
  {
    id: 59,
    world: 5,
    title: 'Fuse Cascade',
    inkBudget: 380,
    star3: 160,
    star2: 80,
    platforms: [
      { x: 225, y: 655, w: 360, h: 26, style: 'grill' },
      { x: 225, y: 485, w: 150, h: 22, style: 'grill' },
    ],
    bombs: [
      { x: 225, y: 451 },
      { x: 125, y: 620 },
      { x: 325, y: 620 },
    ],
    veggies: [
      { type: 'tomato', x: 175, y: 448 },
      { type: 'chili', x: 275, y: 451 },
      { type: 'onion', x: 75, y: 618 },
      { type: 'tomato', x: 375, y: 617 },
    ],
    coins: [
      { x: 225, y: 315 },
    ],
    hint: [
      { x: 65, y: 273 },
      { x: 161, y: 167 },
      { x: 217, y: 202 },
    ],
  },
  {
    id: 60,
    world: 5,
    title: 'Ultimate Panic!',
    inkBudget: 440,
    star3: 165,
    star2: 85,
    platforms: [
      { x: 141, y: 578, w: 12, h: 30 },
      { x: 309, y: 578, w: 12, h: 30 },
      { x: 225, y: 665, w: 370, h: 26, style: 'grill' },
      { x: 120, y: 460, w: 115, h: 22, angle: 16, style: 'grill', lip: true },
      { x: 330, y: 460, w: 115, h: 22, angle: -16, style: 'grill', lip: true },
    ],
    seesaws: [
      { x: 225, y: 555, w: 190, h: 16 },
    ],
    bombs: [
      { x: 225, y: 521 },
    ],
    jellies: [
      { x: 85, y: 640, w: 72, h: 20, color: '#FF6EC7' },
      { x: 365, y: 640, w: 72, h: 20, color: '#2EE5B5' },
    ],
    veggies: [
      { type: 'tomato', x: 100, y: 419 },
      { type: 'chili', x: 350, y: 422 },
      { type: 'onion', x: 172, y: 628 },
      { type: 'tomato', x: 225, y: 627 },
      { type: 'chili', x: 278, y: 630 },
    ],
    coins: [
      { x: 225, y: 315 },
      { x: 140, y: 515 },
      { x: 310, y: 515 },
    ],
    hint: [
      { x: 239, y: 265 },
      { x: 220, y: 171 },
      { x: 266, y: 181 },
      { x: 260, y: 265 },
    ],
  },
  {
    "id": 61,
    "world": 6,
    "title": "Noodle Cart",
    "inkBudget": 320,
    "star3": 150,
    "star2": 75,
    "platforms": [
      {
        "x": 225,
        "y": 645,
        "w": 340,
        "h": 26,
        "style": "wood"
      },
      {
        "x": 225,
        "y": 475,
        "w": 130,
        "h": 22,
        "style": "wood"
      }
    ],
    "veggies": [
      {
        "type": "onion",
        "x": 225,
        "y": 440
      },
      {
        "type": "chili",
        "x": 125,
        "y": 610
      },
      {
        "type": "tomato",
        "x": 325,
        "y": 607
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 340
      }
    ],
    "hint": [
      {
        "x": 121,
        "y": 431
      },
      {
        "x": 130,
        "y": 253
      },
      {
        "x": 323,
        "y": 253
      },
      {
        "x": 314,
        "y": 431
      }
    ]
  },
  {
    "id": 62,
    "world": 6,
    "title": "Chaat Crunch",
    "inkBudget": 332,
    "star3": 153,
    "star2": 77,
    "platforms": [
      {
        "x": 125,
        "y": 475,
        "w": 135,
        "h": 22,
        "angle": 15,
        "style": "wood",
        "lip": true
      },
      {
        "x": 325,
        "y": 475,
        "w": 135,
        "h": 22,
        "angle": -15,
        "style": "wood",
        "lip": true
      },
      {
        "x": 225,
        "y": 650,
        "w": 220,
        "h": 26,
        "style": "wood"
      }
    ],
    "veggies": [
      {
        "type": "chili",
        "x": 105,
        "y": 431
      },
      {
        "type": "tomato",
        "x": 345,
        "y": 428
      },
      {
        "type": "onion",
        "x": 225,
        "y": 613
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 340
      }
    ],
    "hintMaterial": "bounce",
    "hint": [
      {
        "x": 139,
        "y": 228
      },
      {
        "x": 199,
        "y": 142
      },
      {
        "x": 294,
        "y": 127
      }
    ]
  },
  {
    "id": 63,
    "world": 6,
    "title": "Samosa Ramp",
    "inkBudget": 344,
    "star3": 156,
    "star2": 79,
    "platforms": [
      {
        "x": 225,
        "y": 640,
        "w": 360,
        "h": 26,
        "style": "wood"
      }
    ],
    "veggies": [
      {
        "type": "tomato",
        "x": 100,
        "y": 602
      },
      {
        "type": "onion",
        "x": 165,
        "y": 556
      },
      {
        "type": "chili",
        "x": 350,
        "y": 605
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 340
      }
    ],
    "hint": [
      {
        "x": 229,
        "y": 118
      },
      {
        "x": 340,
        "y": 121
      },
      {
        "x": 370,
        "y": 136
      }
    ],
    "bombs": [
      {
        "x": 225,
        "y": 605
      }
    ],
    "crates": [
      {
        "x": 165,
        "y": 602,
        "w": 46,
        "h": 46
      },
      {
        "x": 285,
        "y": 602,
        "w": 46,
        "h": 46
      }
    ]
  },
  {
    "id": 64,
    "world": 6,
    "title": "Tandoor Drop",
    "inkBudget": 356,
    "star3": 159,
    "star2": 81,
    "platforms": [
      {
        "x": 328,
        "y": 570,
        "w": 12,
        "h": 34
      },
      {
        "x": 225,
        "y": 665,
        "w": 340,
        "h": 24,
        "style": "wood"
      }
    ],
    "veggies": [
      {
        "type": "onion",
        "x": 300,
        "y": 513
      },
      {
        "type": "chili",
        "x": 130,
        "y": 631
      },
      {
        "type": "tomato",
        "x": 320,
        "y": 628
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 340
      }
    ],
    "hint": [
      {
        "x": 32,
        "y": 286
      },
      {
        "x": 151,
        "y": 307
      },
      {
        "x": 300,
        "y": 418
      }
    ],
    "seesaws": [
      {
        "x": 225,
        "y": 545,
        "w": 230,
        "h": 16
      }
    ]
  },
  {
    "id": 65,
    "world": 6,
    "title": "Wok Splash",
    "inkBudget": 368,
    "star3": 162,
    "star2": 83,
    "platforms": [],
    "veggies": [
      {
        "type": "chili",
        "x": 195,
        "y": 472
      },
      {
        "type": "tomato",
        "x": 255,
        "y": 469
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 340
      }
    ],
    "hint": [
      {
        "x": 26,
        "y": 251
      },
      {
        "x": 175,
        "y": 246
      },
      {
        "x": 323,
        "y": 354
      }
    ],
    "movingPlatforms": [
      {
        "x": 225,
        "y": 505,
        "w": 145,
        "h": 22,
        "rangeX": 85,
        "speed": 1.45,
        "lip": true
      }
    ],
    "pots": [
      {
        "x": 110,
        "y": 660,
        "w": 100,
        "h": 58
      },
      {
        "x": 340,
        "y": 660,
        "w": 100,
        "h": 58
      }
    ]
  },
  {
    "id": 66,
    "world": 6,
    "title": "Pani Puri Pop",
    "inkBudget": 380,
    "star3": 165,
    "star2": 85,
    "platforms": [
      {
        "x": 225,
        "y": 645,
        "w": 350,
        "h": 26,
        "style": "wood"
      },
      {
        "x": 155,
        "y": 535,
        "w": 22,
        "h": 180,
        "style": "wood"
      },
      {
        "x": 295,
        "y": 535,
        "w": 22,
        "h": 180,
        "style": "wood"
      }
    ],
    "veggies": [
      {
        "type": "tomato",
        "x": 95,
        "y": 607
      },
      {
        "type": "onion",
        "x": 355,
        "y": 608
      }
    ],
    "coins": [
      {
        "x": 95,
        "y": 390
      },
      {
        "x": 355,
        "y": 390
      }
    ],
    "hint": [
      {
        "x": 90,
        "y": 310
      },
      {
        "x": 90,
        "y": 150
      },
      {
        "x": 360,
        "y": 150
      },
      {
        "x": 360,
        "y": 310
      }
    ],
    "eggs": [
      {
        "x": 225,
        "y": 611
      }
    ]
  },
  {
    "id": 67,
    "world": 6,
    "title": "Bazaar Boom",
    "inkBudget": 392,
    "star3": 168,
    "star2": 87,
    "platforms": [
      {
        "x": 225,
        "y": 650,
        "w": 290,
        "h": 26,
        "style": "wood"
      }
    ],
    "veggies": [
      {
        "type": "onion",
        "x": 145,
        "y": 613
      },
      {
        "type": "chili",
        "x": 225,
        "y": 615
      },
      {
        "type": "tomato",
        "x": 305,
        "y": 612
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 340
      }
    ],
    "hintMaterial": "anvil",
    "hint": [
      {
        "x": 160,
        "y": 192
      },
      {
        "x": 357,
        "y": 230
      }
    ],
    "jellies": [
      {
        "x": 92,
        "y": 485,
        "w": 80,
        "h": 22,
        "angle": 32,
        "color": "#2EE5B5"
      },
      {
        "x": 358,
        "y": 485,
        "w": 80,
        "h": 22,
        "angle": -32,
        "color": "#2EE5B5"
      }
    ]
  },
  {
    "id": 68,
    "world": 6,
    "title": "Spice Stall",
    "inkBudget": 404,
    "star3": 171,
    "star2": 89,
    "platforms": [],
    "veggies": [
      {
        "type": "chili",
        "x": 135,
        "y": 467
      },
      {
        "type": "tomato",
        "x": 315,
        "y": 464
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 340
      }
    ],
    "hint": [
      {
        "x": 95,
        "y": 245
      },
      {
        "x": 355,
        "y": 245
      }
    ],
    "movingPlatforms": [
      {
        "x": 135,
        "y": 500,
        "w": 125,
        "h": 22,
        "rangeY": 80,
        "speed": 1.45
      },
      {
        "x": 315,
        "y": 500,
        "w": 125,
        "h": 22,
        "rangeY": 80,
        "speed": 1.45,
        "phase": 3.14
      }
    ]
  },
  {
    "id": 69,
    "world": 6,
    "title": "Night Market",
    "inkBudget": 416,
    "star3": 174,
    "star2": 91,
    "platforms": [
      {
        "x": 225,
        "y": 655,
        "w": 350,
        "h": 26,
        "style": "wood"
      }
    ],
    "veggies": [
      {
        "type": "tomato",
        "x": 90,
        "y": 617
      },
      {
        "type": "onion",
        "x": 225,
        "y": 618
      },
      {
        "type": "chili",
        "x": 360,
        "y": 620
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 340
      }
    ],
    "hint": [
      {
        "x": 125,
        "y": 245
      },
      {
        "x": 185,
        "y": 245
      },
      {
        "x": 265,
        "y": 245
      },
      {
        "x": 325,
        "y": 245
      }
    ],
    "crates": [
      {
        "x": 155,
        "y": 617,
        "w": 46,
        "h": 46
      },
      {
        "x": 295,
        "y": 617,
        "w": 46,
        "h": 46
      }
    ],
    "bombs": [
      {
        "x": 155,
        "y": 574
      },
      {
        "x": 295,
        "y": 574
      }
    ]
  },
  {
    "id": 70,
    "world": 6,
    "title": "Street King!",
    "inkBudget": 428,
    "star3": 177,
    "star2": 93,
    "platforms": [
      {
        "x": 141,
        "y": 578,
        "w": 12,
        "h": 30
      },
      {
        "x": 309,
        "y": 578,
        "w": 12,
        "h": 30
      },
      {
        "x": 225,
        "y": 665,
        "w": 370,
        "h": 26,
        "style": "wood"
      },
      {
        "x": 120,
        "y": 465,
        "w": 115,
        "h": 22,
        "angle": 15,
        "style": "wood",
        "lip": true
      },
      {
        "x": 330,
        "y": 465,
        "w": 115,
        "h": 22,
        "angle": -15,
        "style": "wood",
        "lip": true
      }
    ],
    "veggies": [
      {
        "type": "onion",
        "x": 100,
        "y": 419
      },
      {
        "type": "chili",
        "x": 350,
        "y": 421
      },
      {
        "type": "tomato",
        "x": 172,
        "y": 627
      },
      {
        "type": "onion",
        "x": 225,
        "y": 628
      },
      {
        "type": "onion",
        "x": 278,
        "y": 628
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 315
      },
      {
        "x": 140,
        "y": 515
      },
      {
        "x": 310,
        "y": 515
      }
    ],
    "hintMaterial": "bounce",
    "hint": [
      {
        "x": 145,
        "y": 252
      },
      {
        "x": 227,
        "y": 200
      }
    ],
    "seesaws": [
      {
        "x": 225,
        "y": 555,
        "w": 195,
        "h": 16
      }
    ],
    "bombs": [
      {
        "x": 225,
        "y": 525
      }
    ],
    "jellies": [
      {
        "x": 80,
        "y": 640,
        "w": 68,
        "h": 20,
        "color": "#2EE5B5"
      },
      {
        "x": 370,
        "y": 640,
        "w": 68,
        "h": 20,
        "color": "#2EE5B5"
      }
    ]
  },
  {
    "id": 71,
    "world": 7,
    "title": "Lollipop Bounce",
    "inkBudget": 330,
    "star3": 150,
    "star2": 75,
    "platforms": [
      {
        "x": 225,
        "y": 645,
        "w": 340,
        "h": 26,
        "style": "marble"
      },
      {
        "x": 225,
        "y": 475,
        "w": 130,
        "h": 22,
        "style": "marble"
      }
    ],
    "veggies": [
      {
        "type": "chili",
        "x": 225,
        "y": 442
      },
      {
        "type": "tomato",
        "x": 125,
        "y": 607
      },
      {
        "type": "onion",
        "x": 325,
        "y": 608
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 340
      }
    ],
    "hint": [
      {
        "x": 121,
        "y": 431
      },
      {
        "x": 130,
        "y": 253
      },
      {
        "x": 323,
        "y": 253
      },
      {
        "x": 314,
        "y": 431
      }
    ]
  },
  {
    "id": 72,
    "world": 7,
    "title": "Sugar Ramp",
    "inkBudget": 342,
    "star3": 153,
    "star2": 77,
    "platforms": [
      {
        "x": 125,
        "y": 475,
        "w": 135,
        "h": 22,
        "angle": 15,
        "style": "marble",
        "lip": true
      },
      {
        "x": 325,
        "y": 475,
        "w": 135,
        "h": 22,
        "angle": -15,
        "style": "marble",
        "lip": true
      },
      {
        "x": 225,
        "y": 650,
        "w": 220,
        "h": 26,
        "style": "marble"
      }
    ],
    "veggies": [
      {
        "type": "tomato",
        "x": 105,
        "y": 428
      },
      {
        "type": "onion",
        "x": 345,
        "y": 429
      },
      {
        "type": "chili",
        "x": 225,
        "y": 615
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 340
      }
    ],
    "hintMaterial": "bounce",
    "hint": [
      {
        "x": 139,
        "y": 228
      },
      {
        "x": 199,
        "y": 142
      },
      {
        "x": 294,
        "y": 127
      }
    ]
  },
  {
    "id": 73,
    "world": 7,
    "title": "Gumdrop Bomb",
    "inkBudget": 354,
    "star3": 156,
    "star2": 79,
    "platforms": [
      {
        "x": 225,
        "y": 640,
        "w": 360,
        "h": 26,
        "style": "marble"
      }
    ],
    "veggies": [
      {
        "type": "onion",
        "x": 100,
        "y": 603
      },
      {
        "type": "chili",
        "x": 165,
        "y": 558
      },
      {
        "type": "tomato",
        "x": 350,
        "y": 602
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 340
      }
    ],
    "hint": [
      {
        "x": 229,
        "y": 118
      },
      {
        "x": 340,
        "y": 121
      },
      {
        "x": 370,
        "y": 136
      }
    ],
    "bombs": [
      {
        "x": 225,
        "y": 605
      }
    ],
    "crates": [
      {
        "x": 165,
        "y": 602,
        "w": 46,
        "h": 46
      },
      {
        "x": 285,
        "y": 602,
        "w": 46,
        "h": 46
      }
    ]
  },
  {
    "id": 74,
    "world": 7,
    "title": "Cotton Seesaw",
    "inkBudget": 366,
    "star3": 159,
    "star2": 81,
    "platforms": [
      {
        "x": 328,
        "y": 570,
        "w": 12,
        "h": 34
      },
      {
        "x": 225,
        "y": 665,
        "w": 340,
        "h": 24,
        "style": "marble"
      }
    ],
    "veggies": [
      {
        "type": "chili",
        "x": 300,
        "y": 515
      },
      {
        "type": "tomato",
        "x": 130,
        "y": 628
      },
      {
        "type": "onion",
        "x": 320,
        "y": 629
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 340
      }
    ],
    "hint": [
      {
        "x": 32,
        "y": 286
      },
      {
        "x": 151,
        "y": 307
      },
      {
        "x": 300,
        "y": 418
      }
    ],
    "seesaws": [
      {
        "x": 225,
        "y": 545,
        "w": 230,
        "h": 16
      }
    ]
  },
  {
    "id": 75,
    "world": 7,
    "title": "Taffy Twin",
    "inkBudget": 378,
    "star3": 162,
    "star2": 83,
    "platforms": [],
    "veggies": [
      {
        "type": "tomato",
        "x": 195,
        "y": 469
      },
      {
        "type": "onion",
        "x": 255,
        "y": 470
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 340
      }
    ],
    "hint": [
      {
        "x": 26,
        "y": 251
      },
      {
        "x": 175,
        "y": 246
      },
      {
        "x": 323,
        "y": 354
      }
    ],
    "movingPlatforms": [
      {
        "x": 225,
        "y": 505,
        "w": 145,
        "h": 22,
        "rangeX": 85,
        "speed": 1.53,
        "lip": true
      }
    ],
    "pots": [
      {
        "x": 110,
        "y": 660,
        "w": 100,
        "h": 58
      },
      {
        "x": 340,
        "y": 660,
        "w": 100,
        "h": 58
      }
    ]
  },
  {
    "id": 76,
    "world": 7,
    "title": "Macaron Guard",
    "inkBudget": 390,
    "star3": 165,
    "star2": 85,
    "platforms": [
      {
        "x": 225,
        "y": 645,
        "w": 350,
        "h": 26,
        "style": "marble"
      },
      {
        "x": 155,
        "y": 535,
        "w": 22,
        "h": 180,
        "style": "marble"
      },
      {
        "x": 295,
        "y": 535,
        "w": 22,
        "h": 180,
        "style": "marble"
      }
    ],
    "veggies": [
      {
        "type": "onion",
        "x": 95,
        "y": 608
      },
      {
        "type": "chili",
        "x": 355,
        "y": 610
      }
    ],
    "coins": [
      {
        "x": 95,
        "y": 390
      },
      {
        "x": 355,
        "y": 390
      }
    ],
    "hint": [
      {
        "x": 90,
        "y": 310
      },
      {
        "x": 90,
        "y": 150
      },
      {
        "x": 360,
        "y": 150
      },
      {
        "x": 360,
        "y": 310
      }
    ],
    "eggs": [
      {
        "x": 225,
        "y": 611
      }
    ]
  },
  {
    "id": 77,
    "world": 7,
    "title": "Fizz Tower",
    "inkBudget": 402,
    "star3": 168,
    "star2": 87,
    "platforms": [
      {
        "x": 225,
        "y": 650,
        "w": 290,
        "h": 26,
        "style": "marble"
      }
    ],
    "veggies": [
      {
        "type": "chili",
        "x": 145,
        "y": 615
      },
      {
        "type": "tomato",
        "x": 225,
        "y": 612
      },
      {
        "type": "onion",
        "x": 305,
        "y": 613
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 340
      }
    ],
    "hintMaterial": "anvil",
    "hint": [
      {
        "x": 160,
        "y": 192
      },
      {
        "x": 357,
        "y": 230
      }
    ],
    "jellies": [
      {
        "x": 92,
        "y": 485,
        "w": 80,
        "h": 22,
        "angle": 32,
        "color": "#FF8A3D"
      },
      {
        "x": 358,
        "y": 485,
        "w": 80,
        "h": 22,
        "angle": -32,
        "color": "#FF8A3D"
      }
    ]
  },
  {
    "id": 78,
    "world": 7,
    "title": "Sprinkle Drop",
    "inkBudget": 414,
    "star3": 171,
    "star2": 89,
    "platforms": [],
    "veggies": [
      {
        "type": "tomato",
        "x": 135,
        "y": 464
      },
      {
        "type": "onion",
        "x": 315,
        "y": 465
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 340
      }
    ],
    "hint": [
      {
        "x": 95,
        "y": 245
      },
      {
        "x": 355,
        "y": 245
      }
    ],
    "movingPlatforms": [
      {
        "x": 135,
        "y": 500,
        "w": 125,
        "h": 22,
        "rangeY": 80,
        "speed": 1.51
      },
      {
        "x": 315,
        "y": 500,
        "w": 125,
        "h": 22,
        "rangeY": 80,
        "speed": 1.51,
        "phase": 3.14
      }
    ]
  },
  {
    "id": 79,
    "world": 7,
    "title": "Jelly Castle",
    "inkBudget": 426,
    "star3": 174,
    "star2": 91,
    "platforms": [
      {
        "x": 225,
        "y": 655,
        "w": 350,
        "h": 26,
        "style": "marble"
      }
    ],
    "veggies": [
      {
        "type": "onion",
        "x": 90,
        "y": 618
      },
      {
        "type": "chili",
        "x": 225,
        "y": 620
      },
      {
        "type": "tomato",
        "x": 360,
        "y": 617
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 340
      }
    ],
    "hint": [
      {
        "x": 125,
        "y": 245
      },
      {
        "x": 185,
        "y": 245
      },
      {
        "x": 265,
        "y": 245
      },
      {
        "x": 325,
        "y": 245
      }
    ],
    "crates": [
      {
        "x": 155,
        "y": 617,
        "w": 46,
        "h": 46
      },
      {
        "x": 295,
        "y": 617,
        "w": 46,
        "h": 46
      }
    ],
    "bombs": [
      {
        "x": 155,
        "y": 574
      },
      {
        "x": 295,
        "y": 574
      }
    ]
  },
  {
    "id": 80,
    "world": 7,
    "title": "Candy Finale!",
    "inkBudget": 438,
    "star3": 177,
    "star2": 93,
    "platforms": [
      {
        "x": 141,
        "y": 578,
        "w": 12,
        "h": 30
      },
      {
        "x": 309,
        "y": 578,
        "w": 12,
        "h": 30
      },
      {
        "x": 225,
        "y": 665,
        "w": 370,
        "h": 26,
        "style": "marble"
      },
      {
        "x": 120,
        "y": 465,
        "w": 115,
        "h": 22,
        "angle": 15,
        "style": "marble",
        "lip": true
      },
      {
        "x": 330,
        "y": 465,
        "w": 115,
        "h": 22,
        "angle": -15,
        "style": "marble",
        "lip": true
      }
    ],
    "veggies": [
      {
        "type": "chili",
        "x": 100,
        "y": 421
      },
      {
        "type": "tomato",
        "x": 350,
        "y": 418
      },
      {
        "type": "onion",
        "x": 172,
        "y": 628
      },
      {
        "type": "chili",
        "x": 225,
        "y": 630
      },
      {
        "type": "chili",
        "x": 278,
        "y": 630
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 315
      },
      {
        "x": 140,
        "y": 515
      },
      {
        "x": 310,
        "y": 515
      }
    ],
    "hintMaterial": "bounce",
    "hint": [
      {
        "x": 145,
        "y": 252
      },
      {
        "x": 227,
        "y": 200
      }
    ],
    "seesaws": [
      {
        "x": 225,
        "y": 555,
        "w": 195,
        "h": 16
      }
    ],
    "bombs": [
      {
        "x": 225,
        "y": 525
      }
    ],
    "jellies": [
      {
        "x": 80,
        "y": 640,
        "w": 68,
        "h": 20,
        "color": "#FF8A3D"
      },
      {
        "x": 370,
        "y": 640,
        "w": 68,
        "h": 20,
        "color": "#FF8A3D"
      }
    ]
  },
  {
    "id": 81,
    "world": 8,
    "title": "Scoop Slide",
    "inkBudget": 340,
    "star3": 150,
    "star2": 75,
    "platforms": [
      {
        "x": 225,
        "y": 645,
        "w": 340,
        "h": 26,
        "style": "marble"
      },
      {
        "x": 225,
        "y": 475,
        "w": 130,
        "h": 22,
        "style": "marble"
      }
    ],
    "veggies": [
      {
        "type": "tomato",
        "x": 225,
        "y": 439
      },
      {
        "type": "onion",
        "x": 125,
        "y": 608
      },
      {
        "type": "chili",
        "x": 325,
        "y": 610
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 340
      }
    ],
    "hint": [
      {
        "x": 121,
        "y": 431
      },
      {
        "x": 130,
        "y": 253
      },
      {
        "x": 323,
        "y": 253
      },
      {
        "x": 314,
        "y": 431
      }
    ]
  },
  {
    "id": 82,
    "world": 8,
    "title": "Waffle Seesaw",
    "inkBudget": 352,
    "star3": 153,
    "star2": 77,
    "platforms": [
      {
        "x": 125,
        "y": 475,
        "w": 135,
        "h": 22,
        "angle": 15,
        "style": "marble"
      },
      {
        "x": 325,
        "y": 475,
        "w": 135,
        "h": 22,
        "angle": -15,
        "style": "marble"
      },
      {
        "x": 225,
        "y": 650,
        "w": 220,
        "h": 26,
        "style": "marble"
      }
    ],
    "veggies": [
      {
        "type": "onion",
        "x": 105,
        "y": 429
      },
      {
        "type": "chili",
        "x": 345,
        "y": 431
      },
      {
        "type": "tomato",
        "x": 225,
        "y": 612
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 340
      }
    ],
    "hint": [
      {
        "x": 247,
        "y": 224
      },
      {
        "x": 236,
        "y": 211
      },
      {
        "x": 350,
        "y": 211
      },
      {
        "x": 362,
        "y": 224
      }
    ]
  },
  {
    "id": 83,
    "world": 8,
    "title": "Sundae Bomb",
    "inkBudget": 364,
    "star3": 156,
    "star2": 79,
    "platforms": [
      {
        "x": 225,
        "y": 640,
        "w": 360,
        "h": 26,
        "style": "marble"
      }
    ],
    "veggies": [
      {
        "type": "chili",
        "x": 100,
        "y": 605
      },
      {
        "type": "tomato",
        "x": 165,
        "y": 555
      },
      {
        "type": "onion",
        "x": 350,
        "y": 603
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 340
      }
    ],
    "hint": [
      {
        "x": 229,
        "y": 118
      },
      {
        "x": 340,
        "y": 121
      },
      {
        "x": 370,
        "y": 136
      }
    ],
    "bombs": [
      {
        "x": 225,
        "y": 605
      }
    ],
    "crates": [
      {
        "x": 165,
        "y": 602,
        "w": 46,
        "h": 46
      },
      {
        "x": 285,
        "y": 602,
        "w": 46,
        "h": 46
      }
    ]
  },
  {
    "id": 84,
    "world": 8,
    "title": "Mint Elevator",
    "inkBudget": 376,
    "star3": 159,
    "star2": 81,
    "platforms": [
      {
        "x": 328,
        "y": 570,
        "w": 12,
        "h": 34
      },
      {
        "x": 225,
        "y": 665,
        "w": 340,
        "h": 24,
        "style": "marble"
      }
    ],
    "veggies": [
      {
        "type": "tomato",
        "x": 300,
        "y": 512
      },
      {
        "type": "onion",
        "x": 130,
        "y": 629
      },
      {
        "type": "chili",
        "x": 320,
        "y": 631
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 340
      }
    ],
    "hint": [
      {
        "x": 32,
        "y": 286
      },
      {
        "x": 151,
        "y": 307
      },
      {
        "x": 300,
        "y": 418
      }
    ],
    "seesaws": [
      {
        "x": 225,
        "y": 545,
        "w": 230,
        "h": 16
      }
    ]
  },
  {
    "id": 85,
    "world": 8,
    "title": "Cherry Guard",
    "inkBudget": 388,
    "star3": 162,
    "star2": 83,
    "platforms": [],
    "veggies": [
      {
        "type": "onion",
        "x": 195,
        "y": 470
      },
      {
        "type": "chili",
        "x": 255,
        "y": 472
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 340
      }
    ],
    "hint": [
      {
        "x": 26,
        "y": 251
      },
      {
        "x": 175,
        "y": 246
      },
      {
        "x": 323,
        "y": 354
      }
    ],
    "movingPlatforms": [
      {
        "x": 225,
        "y": 505,
        "w": 145,
        "h": 22,
        "rangeX": 85,
        "speed": 1.61,
        "lip": true
      }
    ],
    "pots": [
      {
        "x": 110,
        "y": 660,
        "w": 100,
        "h": 58
      },
      {
        "x": 340,
        "y": 660,
        "w": 100,
        "h": 58
      }
    ]
  },
  {
    "id": 86,
    "world": 8,
    "title": "Cone Domino",
    "inkBudget": 400,
    "star3": 165,
    "star2": 85,
    "platforms": [
      {
        "x": 225,
        "y": 645,
        "w": 350,
        "h": 26,
        "style": "marble"
      },
      {
        "x": 155,
        "y": 535,
        "w": 22,
        "h": 180,
        "style": "marble"
      },
      {
        "x": 295,
        "y": 535,
        "w": 22,
        "h": 180,
        "style": "marble"
      }
    ],
    "veggies": [
      {
        "type": "chili",
        "x": 95,
        "y": 610
      },
      {
        "type": "tomato",
        "x": 355,
        "y": 607
      }
    ],
    "coins": [
      {
        "x": 95,
        "y": 390
      },
      {
        "x": 355,
        "y": 390
      }
    ],
    "hint": [
      {
        "x": 90,
        "y": 310
      },
      {
        "x": 90,
        "y": 150
      },
      {
        "x": 360,
        "y": 150
      },
      {
        "x": 360,
        "y": 310
      }
    ],
    "eggs": [
      {
        "x": 225,
        "y": 611
      }
    ]
  },
  {
    "id": 87,
    "world": 8,
    "title": "Sorbet Pots",
    "inkBudget": 412,
    "star3": 168,
    "star2": 87,
    "platforms": [
      {
        "x": 225,
        "y": 650,
        "w": 290,
        "h": 26,
        "style": "marble"
      }
    ],
    "veggies": [
      {
        "type": "tomato",
        "x": 145,
        "y": 612
      },
      {
        "type": "onion",
        "x": 225,
        "y": 613
      },
      {
        "type": "chili",
        "x": 305,
        "y": 615
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 340
      }
    ],
    "hintMaterial": "anvil",
    "hint": [
      {
        "x": 160,
        "y": 192
      },
      {
        "x": 357,
        "y": 230
      }
    ],
    "jellies": [
      {
        "x": 92,
        "y": 485,
        "w": 80,
        "h": 22,
        "angle": 32,
        "color": "#6FD3FF"
      },
      {
        "x": 358,
        "y": 485,
        "w": 80,
        "h": 22,
        "angle": -32,
        "color": "#6FD3FF"
      }
    ]
  },
  {
    "id": 88,
    "world": 8,
    "title": "Gelato Bounce",
    "inkBudget": 424,
    "star3": 171,
    "star2": 89,
    "platforms": [],
    "veggies": [
      {
        "type": "onion",
        "x": 135,
        "y": 465
      },
      {
        "type": "chili",
        "x": 315,
        "y": 467
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 340
      }
    ],
    "hint": [
      {
        "x": 95,
        "y": 245
      },
      {
        "x": 355,
        "y": 245
      }
    ],
    "movingPlatforms": [
      {
        "x": 135,
        "y": 500,
        "w": 125,
        "h": 22,
        "rangeY": 80,
        "speed": 1.57
      },
      {
        "x": 315,
        "y": 500,
        "w": 125,
        "h": 22,
        "rangeY": 80,
        "speed": 1.57,
        "phase": 3.14
      }
    ]
  },
  {
    "id": 89,
    "world": 8,
    "title": "Parlor Vault",
    "inkBudget": 436,
    "star3": 174,
    "star2": 91,
    "platforms": [
      {
        "x": 225,
        "y": 655,
        "w": 350,
        "h": 26,
        "style": "marble"
      }
    ],
    "veggies": [
      {
        "type": "chili",
        "x": 90,
        "y": 620
      },
      {
        "type": "tomato",
        "x": 225,
        "y": 617
      },
      {
        "type": "onion",
        "x": 360,
        "y": 618
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 340
      }
    ],
    "hint": [
      {
        "x": 125,
        "y": 245
      },
      {
        "x": 185,
        "y": 245
      },
      {
        "x": 265,
        "y": 245
      },
      {
        "x": 325,
        "y": 245
      }
    ],
    "crates": [
      {
        "x": 155,
        "y": 617,
        "w": 46,
        "h": 46
      },
      {
        "x": 295,
        "y": 617,
        "w": 46,
        "h": 46
      }
    ],
    "bombs": [
      {
        "x": 155,
        "y": 574
      },
      {
        "x": 295,
        "y": 574
      }
    ]
  },
  {
    "id": 90,
    "world": 8,
    "title": "Banana Split!",
    "inkBudget": 440,
    "star3": 177,
    "star2": 93,
    "platforms": [
      {
        "x": 141,
        "y": 578,
        "w": 12,
        "h": 30
      },
      {
        "x": 309,
        "y": 578,
        "w": 12,
        "h": 30
      },
      {
        "x": 225,
        "y": 665,
        "w": 370,
        "h": 26,
        "style": "marble"
      },
      {
        "x": 120,
        "y": 465,
        "w": 115,
        "h": 22,
        "angle": 15,
        "style": "marble",
        "lip": true
      },
      {
        "x": 330,
        "y": 465,
        "w": 115,
        "h": 22,
        "angle": -15,
        "style": "marble",
        "lip": true
      }
    ],
    "veggies": [
      {
        "type": "tomato",
        "x": 100,
        "y": 418
      },
      {
        "type": "onion",
        "x": 350,
        "y": 419
      },
      {
        "type": "chili",
        "x": 172,
        "y": 630
      },
      {
        "type": "tomato",
        "x": 225,
        "y": 627
      },
      {
        "type": "tomato",
        "x": 278,
        "y": 627
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 315
      },
      {
        "x": 140,
        "y": 515
      },
      {
        "x": 310,
        "y": 515
      }
    ],
    "hintMaterial": "bounce",
    "hint": [
      {
        "x": 145,
        "y": 252
      },
      {
        "x": 227,
        "y": 200
      }
    ],
    "seesaws": [
      {
        "x": 225,
        "y": 555,
        "w": 195,
        "h": 16
      }
    ],
    "bombs": [
      {
        "x": 225,
        "y": 525
      }
    ],
    "jellies": [
      {
        "x": 80,
        "y": 640,
        "w": 68,
        "h": 20,
        "color": "#6FD3FF"
      },
      {
        "x": 370,
        "y": 640,
        "w": 68,
        "h": 20,
        "color": "#6FD3FF"
      }
    ]
  },
  {
    "id": 91,
    "world": 9,
    "title": "Crown Drop",
    "inkBudget": 350,
    "star3": 150,
    "star2": 75,
    "platforms": [
      {
        "x": 225,
        "y": 645,
        "w": 340,
        "h": 26,
        "style": "grill"
      },
      {
        "x": 225,
        "y": 475,
        "w": 130,
        "h": 22,
        "style": "grill"
      }
    ],
    "veggies": [
      {
        "type": "onion",
        "x": 225,
        "y": 440
      },
      {
        "type": "chili",
        "x": 125,
        "y": 610
      },
      {
        "type": "tomato",
        "x": 325,
        "y": 607
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 340
      }
    ],
    "hint": [
      {
        "x": 121,
        "y": 431
      },
      {
        "x": 130,
        "y": 253
      },
      {
        "x": 323,
        "y": 253
      },
      {
        "x": 314,
        "y": 431
      }
    ]
  },
  {
    "id": 92,
    "world": 9,
    "title": "Velvet Ramp",
    "inkBudget": 362,
    "star3": 153,
    "star2": 77,
    "platforms": [
      {
        "x": 125,
        "y": 475,
        "w": 135,
        "h": 22,
        "angle": 15,
        "style": "grill",
        "lip": true
      },
      {
        "x": 325,
        "y": 475,
        "w": 135,
        "h": 22,
        "angle": -15,
        "style": "grill",
        "lip": true
      },
      {
        "x": 225,
        "y": 650,
        "w": 220,
        "h": 26,
        "style": "grill"
      }
    ],
    "veggies": [
      {
        "type": "chili",
        "x": 105,
        "y": 431
      },
      {
        "type": "tomato",
        "x": 345,
        "y": 428
      },
      {
        "type": "onion",
        "x": 225,
        "y": 613
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 340
      }
    ],
    "hintMaterial": "bounce",
    "hint": [
      {
        "x": 139,
        "y": 228
      },
      {
        "x": 199,
        "y": 142
      },
      {
        "x": 294,
        "y": 127
      }
    ]
  },
  {
    "id": 93,
    "world": 9,
    "title": "Gilded Seesaw",
    "inkBudget": 374,
    "star3": 156,
    "star2": 79,
    "platforms": [
      {
        "x": 225,
        "y": 640,
        "w": 360,
        "h": 26,
        "style": "grill"
      }
    ],
    "veggies": [
      {
        "type": "tomato",
        "x": 100,
        "y": 602
      },
      {
        "type": "onion",
        "x": 165,
        "y": 556
      },
      {
        "type": "chili",
        "x": 350,
        "y": 605
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 340
      }
    ],
    "hint": [
      {
        "x": 229,
        "y": 118
      },
      {
        "x": 340,
        "y": 121
      },
      {
        "x": 370,
        "y": 136
      }
    ],
    "bombs": [
      {
        "x": 225,
        "y": 605
      }
    ],
    "crates": [
      {
        "x": 165,
        "y": 602,
        "w": 46,
        "h": 46
      },
      {
        "x": 285,
        "y": 602,
        "w": 46,
        "h": 46
      }
    ]
  },
  {
    "id": 94,
    "world": 9,
    "title": "Royal Guard",
    "inkBudget": 386,
    "star3": 159,
    "star2": 81,
    "platforms": [
      {
        "x": 328,
        "y": 570,
        "w": 12,
        "h": 34
      },
      {
        "x": 225,
        "y": 665,
        "w": 340,
        "h": 24,
        "style": "grill"
      }
    ],
    "veggies": [
      {
        "type": "onion",
        "x": 300,
        "y": 513
      },
      {
        "type": "chili",
        "x": 130,
        "y": 631
      },
      {
        "type": "tomato",
        "x": 320,
        "y": 628
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 340
      }
    ],
    "hint": [
      {
        "x": 32,
        "y": 286
      },
      {
        "x": 151,
        "y": 307
      },
      {
        "x": 300,
        "y": 418
      }
    ],
    "seesaws": [
      {
        "x": 225,
        "y": 545,
        "w": 230,
        "h": 16
      }
    ]
  },
  {
    "id": 95,
    "world": 9,
    "title": "Chandelier Boom",
    "inkBudget": 398,
    "star3": 162,
    "star2": 83,
    "platforms": [],
    "veggies": [
      {
        "type": "chili",
        "x": 195,
        "y": 472
      },
      {
        "type": "tomato",
        "x": 255,
        "y": 469
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 340
      }
    ],
    "hint": [
      {
        "x": 26,
        "y": 251
      },
      {
        "x": 175,
        "y": 246
      },
      {
        "x": 323,
        "y": 354
      }
    ],
    "movingPlatforms": [
      {
        "x": 225,
        "y": 505,
        "w": 145,
        "h": 22,
        "rangeX": 85,
        "speed": 1.69,
        "lip": true
      }
    ],
    "pots": [
      {
        "x": 110,
        "y": 660,
        "w": 100,
        "h": 58
      },
      {
        "x": 340,
        "y": 660,
        "w": 100,
        "h": 58
      }
    ]
  },
  {
    "id": 96,
    "world": 9,
    "title": "Gold Rush",
    "inkBudget": 410,
    "star3": 165,
    "star2": 85,
    "platforms": [
      {
        "x": 225,
        "y": 645,
        "w": 350,
        "h": 26,
        "style": "grill"
      },
      {
        "x": 155,
        "y": 535,
        "w": 22,
        "h": 180,
        "style": "grill"
      },
      {
        "x": 295,
        "y": 535,
        "w": 22,
        "h": 180,
        "style": "grill"
      }
    ],
    "veggies": [
      {
        "type": "tomato",
        "x": 95,
        "y": 607
      },
      {
        "type": "onion",
        "x": 355,
        "y": 608
      }
    ],
    "coins": [
      {
        "x": 95,
        "y": 390
      },
      {
        "x": 355,
        "y": 390
      }
    ],
    "hint": [
      {
        "x": 90,
        "y": 310
      },
      {
        "x": 90,
        "y": 150
      },
      {
        "x": 360,
        "y": 150
      },
      {
        "x": 360,
        "y": 310
      }
    ],
    "eggs": [
      {
        "x": 225,
        "y": 611
      }
    ]
  },
  {
    "id": 97,
    "world": 9,
    "title": "Banquet Pots",
    "inkBudget": 422,
    "star3": 168,
    "star2": 87,
    "platforms": [
      {
        "x": 225,
        "y": 650,
        "w": 290,
        "h": 26,
        "style": "grill"
      }
    ],
    "veggies": [
      {
        "type": "onion",
        "x": 145,
        "y": 613
      },
      {
        "type": "chili",
        "x": 225,
        "y": 615
      },
      {
        "type": "tomato",
        "x": 305,
        "y": 612
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 340
      }
    ],
    "hintMaterial": "anvil",
    "hint": [
      {
        "x": 160,
        "y": 192
      },
      {
        "x": 357,
        "y": 230
      }
    ],
    "jellies": [
      {
        "x": 92,
        "y": 485,
        "w": 80,
        "h": 22,
        "angle": 32,
        "color": "#2EE5B5"
      },
      {
        "x": 358,
        "y": 485,
        "w": 80,
        "h": 22,
        "angle": -32,
        "color": "#2EE5B5"
      }
    ]
  },
  {
    "id": 98,
    "world": 9,
    "title": "Marble Maze",
    "inkBudget": 434,
    "star3": 171,
    "star2": 89,
    "platforms": [],
    "veggies": [
      {
        "type": "chili",
        "x": 135,
        "y": 467
      },
      {
        "type": "tomato",
        "x": 315,
        "y": 464
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 340
      }
    ],
    "hint": [
      {
        "x": 95,
        "y": 245
      },
      {
        "x": 355,
        "y": 245
      }
    ],
    "movingPlatforms": [
      {
        "x": 135,
        "y": 500,
        "w": 125,
        "h": 22,
        "rangeY": 80,
        "speed": 1.63
      },
      {
        "x": 315,
        "y": 500,
        "w": 125,
        "h": 22,
        "rangeY": 80,
        "speed": 1.63,
        "phase": 3.14
      }
    ]
  },
  {
    "id": 99,
    "world": 9,
    "title": "Throne Tower",
    "inkBudget": 440,
    "star3": 174,
    "star2": 91,
    "platforms": [
      {
        "x": 225,
        "y": 655,
        "w": 350,
        "h": 26,
        "style": "grill"
      }
    ],
    "veggies": [
      {
        "type": "tomato",
        "x": 90,
        "y": 617
      },
      {
        "type": "onion",
        "x": 225,
        "y": 618
      },
      {
        "type": "chili",
        "x": 360,
        "y": 620
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 340
      }
    ],
    "hint": [
      {
        "x": 125,
        "y": 245
      },
      {
        "x": 185,
        "y": 245
      },
      {
        "x": 265,
        "y": 245
      },
      {
        "x": 325,
        "y": 245
      }
    ],
    "crates": [
      {
        "x": 155,
        "y": 617,
        "w": 46,
        "h": 46
      },
      {
        "x": 295,
        "y": 617,
        "w": 46,
        "h": 46
      }
    ],
    "bombs": [
      {
        "x": 155,
        "y": 574
      },
      {
        "x": 295,
        "y": 574
      }
    ]
  },
  {
    "id": 100,
    "world": 9,
    "title": "Century Panic!",
    "inkBudget": 440,
    "star3": 177,
    "star2": 93,
    "platforms": [
      {
        "x": 141,
        "y": 578,
        "w": 12,
        "h": 30
      },
      {
        "x": 309,
        "y": 578,
        "w": 12,
        "h": 30
      },
      {
        "x": 225,
        "y": 665,
        "w": 370,
        "h": 26,
        "style": "grill"
      },
      {
        "x": 120,
        "y": 465,
        "w": 115,
        "h": 22,
        "angle": 15,
        "style": "grill",
        "lip": true
      },
      {
        "x": 330,
        "y": 465,
        "w": 115,
        "h": 22,
        "angle": -15,
        "style": "grill",
        "lip": true
      }
    ],
    "veggies": [
      {
        "type": "onion",
        "x": 100,
        "y": 419
      },
      {
        "type": "chili",
        "x": 350,
        "y": 421
      },
      {
        "type": "tomato",
        "x": 172,
        "y": 627
      },
      {
        "type": "onion",
        "x": 225,
        "y": 628
      },
      {
        "type": "onion",
        "x": 278,
        "y": 628
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 315
      },
      {
        "x": 140,
        "y": 515
      },
      {
        "x": 310,
        "y": 515
      }
    ],
    "hintMaterial": "bounce",
    "hint": [
      {
        "x": 145,
        "y": 252
      },
      {
        "x": 227,
        "y": 200
      }
    ],
    "seesaws": [
      {
        "x": 225,
        "y": 555,
        "w": 195,
        "h": 16
      }
    ],
    "bombs": [
      {
        "x": 225,
        "y": 525
      }
    ],
    "jellies": [
      {
        "x": 80,
        "y": 640,
        "w": 68,
        "h": 20,
        "color": "#2EE5B5"
      },
      {
        "x": 370,
        "y": 640,
        "w": 68,
        "h": 20,
        "color": "#2EE5B5"
      }
    ]
  }
,
  {
    "id": 101,
    "world": 10,
    "title": "Crust Drop",
    "inkBudget": 320,
    "star3": 155,
    "star2": 80,
    "platforms": [
      {
        "x": 225,
        "y": 650,
        "w": 350,
        "h": 26,
        "style": "grill"
      },
      {
        "x": 225,
        "y": 470,
        "w": 140,
        "h": 22,
        "style": "grill"
      }
    ],
    "veggies": [
      {
        "type": "chili",
        "x": 195,
        "y": 437
      },
      {
        "type": "onion",
        "x": 255,
        "y": 435
      },
      {
        "type": "tomato",
        "x": 120,
        "y": 612
      },
      {
        "type": "chili",
        "x": 330,
        "y": 615
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hint": [
      {
        "x": 125,
        "y": 386
      },
      {
        "x": 104,
        "y": 199
      },
      {
        "x": 321,
        "y": 230
      },
      {
        "x": 324,
        "y": 437
      }
    ]
  },
  {
    "id": 102,
    "world": 10,
    "title": "Pepperoni Ramp",
    "inkBudget": 331,
    "star3": 158,
    "star2": 82,
    "platforms": [
      {
        "x": 120,
        "y": 470,
        "w": 135,
        "h": 22,
        "angle": 16,
        "style": "grill",
        "lip": true
      },
      {
        "x": 330,
        "y": 470,
        "w": 135,
        "h": 22,
        "angle": -16,
        "style": "grill",
        "lip": true
      },
      {
        "x": 225,
        "y": 655,
        "w": 230,
        "h": 26,
        "style": "grill"
      }
    ],
    "veggies": [
      {
        "type": "tomato",
        "x": 100,
        "y": 423
      },
      {
        "type": "chili",
        "x": 350,
        "y": 426
      },
      {
        "type": "onion",
        "x": 185,
        "y": 618
      },
      {
        "type": "tomato",
        "x": 265,
        "y": 617
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hintMaterial": "bounce",
    "hint": [
      {
        "x": 47,
        "y": 140
      },
      {
        "x": 370,
        "y": 210
      }
    ]
  },
  {
    "id": 103,
    "world": 10,
    "title": "Oven Boom",
    "inkBudget": 342,
    "star3": 161,
    "star2": 84,
    "platforms": [
      {
        "x": 225,
        "y": 645,
        "w": 360,
        "h": 26,
        "style": "grill"
      }
    ],
    "veggies": [
      {
        "type": "onion",
        "x": 95,
        "y": 608
      },
      {
        "type": "tomato",
        "x": 225,
        "y": 607
      },
      {
        "type": "chili",
        "x": 355,
        "y": 610
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hint": [
      {
        "x": 140,
        "y": 245
      },
      {
        "x": 200,
        "y": 245
      }
    ],
    "bombs": [
      {
        "x": 165,
        "y": 610
      },
      {
        "x": 285,
        "y": 610
      }
    ]
  },
  {
    "id": 104,
    "world": 10,
    "title": "Cheese Seesaw",
    "inkBudget": 353,
    "star3": 164,
    "star2": 86,
    "platforms": [
      {
        "x": 118,
        "y": 566,
        "w": 12,
        "h": 36
      },
      {
        "x": 225,
        "y": 665,
        "w": 350,
        "h": 24,
        "style": "grill"
      }
    ],
    "veggies": [
      {
        "type": "chili",
        "x": 300,
        "y": 510
      },
      {
        "type": "onion",
        "x": 120,
        "y": 629
      },
      {
        "type": "tomato",
        "x": 330,
        "y": 628
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hintMaterial": "bounce",
    "hint": [
      {
        "x": 171,
        "y": 311
      },
      {
        "x": 161,
        "y": 214
      },
      {
        "x": 369,
        "y": 202
      },
      {
        "x": 333,
        "y": 228
      }
    ],
    "seesaws": [
      {
        "x": 225,
        "y": 540,
        "w": 235,
        "h": 16
      }
    ],
    "bombs": [
      {
        "x": 150,
        "y": 510
      }
    ]
  },
  {
    "id": 105,
    "world": 10,
    "title": "Basil Bounce",
    "inkBudget": 364,
    "star3": 167,
    "star2": 88,
    "platforms": [
      {
        "x": 225,
        "y": 655,
        "w": 300,
        "h": 26,
        "style": "grill"
      }
    ],
    "veggies": [
      {
        "type": "tomato",
        "x": 135,
        "y": 617
      },
      {
        "type": "chili",
        "x": 315,
        "y": 620
      },
      {
        "type": "onion",
        "x": 225,
        "y": 571
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hintMaterial": "anvil",
    "hint": [
      {
        "x": 112,
        "y": 203
      },
      {
        "x": 287,
        "y": 117
      }
    ],
    "jellies": [
      {
        "x": 90,
        "y": 500,
        "w": 78,
        "h": 22,
        "angle": 30,
        "color": "#B388FF"
      },
      {
        "x": 360,
        "y": 500,
        "w": 78,
        "h": 22,
        "angle": -30,
        "color": "#B388FF"
      }
    ],
    "crates": [
      {
        "x": 225,
        "y": 617,
        "w": 46,
        "h": 46
      }
    ]
  },
  {
    "id": 106,
    "world": 10,
    "title": "Slice Guard",
    "inkBudget": 375,
    "star3": 170,
    "star2": 90,
    "platforms": [
      {
        "x": 225,
        "y": 650,
        "w": 350,
        "h": 26,
        "style": "grill"
      },
      {
        "x": 155,
        "y": 535,
        "w": 22,
        "h": 185,
        "style": "grill"
      },
      {
        "x": 295,
        "y": 535,
        "w": 22,
        "h": 185,
        "style": "grill"
      }
    ],
    "veggies": [
      {
        "type": "onion",
        "x": 95,
        "y": 613
      },
      {
        "type": "tomato",
        "x": 355,
        "y": 612
      }
    ],
    "coins": [
      {
        "x": 95,
        "y": 380
      },
      {
        "x": 355,
        "y": 380
      }
    ],
    "hintMaterial": "bounce",
    "hint": [
      {
        "x": 103,
        "y": 267
      },
      {
        "x": 68,
        "y": 128
      },
      {
        "x": 337,
        "y": 122
      },
      {
        "x": 379,
        "y": 321
      }
    ],
    "eggs": [
      {
        "x": 225,
        "y": 616
      }
    ]
  },
  {
    "id": 107,
    "world": 10,
    "title": "Brick Vault",
    "inkBudget": 386,
    "star3": 173,
    "star2": 92,
    "platforms": [
      {
        "x": 225,
        "y": 655,
        "w": 360,
        "h": 26,
        "style": "grill"
      }
    ],
    "veggies": [
      {
        "type": "chili",
        "x": 90,
        "y": 620
      },
      {
        "type": "onion",
        "x": 155,
        "y": 571
      },
      {
        "type": "tomato",
        "x": 295,
        "y": 570
      },
      {
        "type": "chili",
        "x": 360,
        "y": 620
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hint": [
      {
        "x": 123,
        "y": 321
      },
      {
        "x": 417,
        "y": 116
      }
    ],
    "crates": [
      {
        "x": 155,
        "y": 617,
        "w": 46,
        "h": 46
      },
      {
        "x": 295,
        "y": 617,
        "w": 46,
        "h": 46
      }
    ],
    "bombs": [
      {
        "x": 225,
        "y": 620
      }
    ]
  },
  {
    "id": 108,
    "world": 10,
    "title": "Calzone Lift",
    "inkBudget": 397,
    "star3": 176,
    "star2": 94,
    "platforms": [],
    "veggies": [
      {
        "type": "tomato",
        "x": 135,
        "y": 459
      },
      {
        "type": "chili",
        "x": 315,
        "y": 462
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hint": [
      {
        "x": 95,
        "y": 240
      },
      {
        "x": 355,
        "y": 240
      }
    ],
    "movingPlatforms": [
      {
        "x": 135,
        "y": 495,
        "w": 125,
        "h": 22,
        "rangeY": 82,
        "speed": 1.45
      },
      {
        "x": 315,
        "y": 495,
        "w": 125,
        "h": 22,
        "rangeY": 82,
        "speed": 1.45,
        "phase": 3.14
      }
    ]
  },
  {
    "id": 109,
    "world": 10,
    "title": "Double Pie",
    "inkBudget": 408,
    "star3": 179,
    "star2": 96,
    "platforms": [],
    "veggies": [
      {
        "type": "onion",
        "x": 167,
        "y": 460
      },
      {
        "type": "tomato",
        "x": 283,
        "y": 459
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hintMaterial": "bounce",
    "hint": [
      {
        "x": 179,
        "y": 176
      },
      {
        "x": 208,
        "y": 124
      },
      {
        "x": 272,
        "y": 130
      },
      {
        "x": 322,
        "y": 165
      }
    ],
    "movingPlatforms": [
      {
        "x": 225,
        "y": 495,
        "w": 190,
        "h": 22,
        "rangeX": 88,
        "speed": 1.45,
        "lip": true,
        "dividers": [-28, 28]
      }
    ],
    "pots": [
      {
        "x": 105,
        "y": 660,
        "w": 100,
        "h": 58
      },
      {
        "x": 345,
        "y": 660,
        "w": 100,
        "h": 58
      }
    ],
    "bombs": [
      {
        "x": 225,
        "y": 462
      }
    ]
  },
  {
    "id": 110,
    "world": 10,
    "title": "Pizza King!",
    "inkBudget": 419,
    "star3": 182,
    "star2": 98,
    "platforms": [
      {
        "x": 141,
        "y": 578,
        "w": 12,
        "h": 30
      },
      {
        "x": 309,
        "y": 578,
        "w": 12,
        "h": 30
      },
      {
        "x": 225,
        "y": 665,
        "w": 370,
        "h": 26,
        "style": "grill"
      },
      {
        "x": 120,
        "y": 465,
        "w": 115,
        "h": 22,
        "angle": 15,
        "style": "grill",
        "lip": true
      },
      {
        "x": 330,
        "y": 465,
        "w": 115,
        "h": 22,
        "angle": -15,
        "style": "grill",
        "lip": true
      }
    ],
    "veggies": [
      {
        "type": "chili",
        "x": 100,
        "y": 421
      },
      {
        "type": "onion",
        "x": 350,
        "y": 419
      },
      {
        "type": "tomato",
        "x": 172,
        "y": 627
      },
      {
        "type": "chili",
        "x": 225,
        "y": 630
      },
      {
        "type": "chili",
        "x": 278,
        "y": 630
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 310
      },
      {
        "x": 140,
        "y": 515
      },
      {
        "x": 310,
        "y": 515
      }
    ],
    "hintMaterial": "bounce",
    "hint": [
      {
        "x": 145,
        "y": 252
      },
      {
        "x": 227,
        "y": 200
      }
    ],
    "seesaws": [
      {
        "x": 225,
        "y": 555,
        "w": 195,
        "h": 16
      }
    ],
    "bombs": [
      {
        "x": 225,
        "y": 525
      }
    ],
    "jellies": [
      {
        "x": 80,
        "y": 640,
        "w": 68,
        "h": 20,
        "color": "#FF6EC7"
      },
      {
        "x": 370,
        "y": 640,
        "w": 68,
        "h": 20,
        "color": "#FF6EC7"
      }
    ]
  },
  {
    "id": 111,
    "world": 11,
    "title": "Patty Smash",
    "inkBudget": 324,
    "star3": 155,
    "star2": 80,
    "platforms": [
      {
        "x": 225,
        "y": 650,
        "w": 350,
        "h": 26,
        "style": "wood"
      },
      {
        "x": 225,
        "y": 470,
        "w": 140,
        "h": 22,
        "style": "wood"
      }
    ],
    "veggies": [
      {
        "type": "tomato",
        "x": 195,
        "y": 434
      },
      {
        "type": "chili",
        "x": 255,
        "y": 437
      },
      {
        "type": "onion",
        "x": 120,
        "y": 613
      },
      {
        "type": "tomato",
        "x": 330,
        "y": 612
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hint": [
      {
        "x": 125,
        "y": 386
      },
      {
        "x": 104,
        "y": 199
      },
      {
        "x": 321,
        "y": 230
      },
      {
        "x": 324,
        "y": 437
      }
    ]
  },
  {
    "id": 112,
    "world": 11,
    "title": "Fry Ramp",
    "inkBudget": 335,
    "star3": 158,
    "star2": 82,
    "platforms": [
      {
        "x": 120,
        "y": 470,
        "w": 135,
        "h": 22,
        "angle": 16,
        "style": "wood",
        "lip": true
      },
      {
        "x": 330,
        "y": 470,
        "w": 135,
        "h": 22,
        "angle": -16,
        "style": "wood",
        "lip": true
      },
      {
        "x": 225,
        "y": 655,
        "w": 230,
        "h": 26,
        "style": "wood"
      }
    ],
    "veggies": [
      {
        "type": "onion",
        "x": 100,
        "y": 424
      },
      {
        "type": "tomato",
        "x": 350,
        "y": 423
      },
      {
        "type": "chili",
        "x": 185,
        "y": 620
      },
      {
        "type": "onion",
        "x": 265,
        "y": 618
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hintMaterial": "bounce",
    "hint": [
      {
        "x": 47,
        "y": 140
      },
      {
        "x": 370,
        "y": 210
      }
    ]
  },
  {
    "id": 113,
    "world": 11,
    "title": "Ketchup Boom",
    "inkBudget": 346,
    "star3": 161,
    "star2": 84,
    "platforms": [
      {
        "x": 225,
        "y": 645,
        "w": 360,
        "h": 26,
        "style": "wood"
      }
    ],
    "veggies": [
      {
        "type": "chili",
        "x": 95,
        "y": 610
      },
      {
        "type": "onion",
        "x": 225,
        "y": 608
      },
      {
        "type": "tomato",
        "x": 355,
        "y": 607
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hint": [
      {
        "x": 140,
        "y": 245
      },
      {
        "x": 200,
        "y": 245
      }
    ],
    "bombs": [
      {
        "x": 165,
        "y": 610
      },
      {
        "x": 285,
        "y": 610
      }
    ]
  },
  {
    "id": 114,
    "world": 11,
    "title": "Diner Seesaw",
    "inkBudget": 357,
    "star3": 164,
    "star2": 86,
    "platforms": [
      {
        "x": 118,
        "y": 566,
        "w": 12,
        "h": 36
      },
      {
        "x": 225,
        "y": 665,
        "w": 350,
        "h": 24,
        "style": "wood"
      }
    ],
    "veggies": [
      {
        "type": "tomato",
        "x": 300,
        "y": 507
      },
      {
        "type": "chili",
        "x": 120,
        "y": 631
      },
      {
        "type": "onion",
        "x": 330,
        "y": 629
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hintMaterial": "bounce",
    "hint": [
      {
        "x": 171,
        "y": 311
      },
      {
        "x": 161,
        "y": 214
      },
      {
        "x": 369,
        "y": 202
      },
      {
        "x": 333,
        "y": 228
      }
    ],
    "seesaws": [
      {
        "x": 225,
        "y": 540,
        "w": 235,
        "h": 16
      }
    ],
    "bombs": [
      {
        "x": 150,
        "y": 510
      }
    ]
  },
  {
    "id": 115,
    "world": 11,
    "title": "Shake Bounce",
    "inkBudget": 368,
    "star3": 167,
    "star2": 88,
    "platforms": [
      {
        "x": 225,
        "y": 655,
        "w": 300,
        "h": 26,
        "style": "wood"
      }
    ],
    "veggies": [
      {
        "type": "onion",
        "x": 135,
        "y": 618
      },
      {
        "type": "tomato",
        "x": 315,
        "y": 617
      },
      {
        "type": "chili",
        "x": 225,
        "y": 573
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hintMaterial": "anvil",
    "hint": [
      {
        "x": 112,
        "y": 203
      },
      {
        "x": 287,
        "y": 117
      }
    ],
    "jellies": [
      {
        "x": 90,
        "y": 500,
        "w": 78,
        "h": 22,
        "angle": 30,
        "color": "#FF6EC7"
      },
      {
        "x": 360,
        "y": 500,
        "w": 78,
        "h": 22,
        "angle": -30,
        "color": "#FF6EC7"
      }
    ],
    "crates": [
      {
        "x": 225,
        "y": 617,
        "w": 46,
        "h": 46
      }
    ]
  },
  {
    "id": 116,
    "world": 11,
    "title": "Bun Guard",
    "inkBudget": 379,
    "star3": 170,
    "star2": 90,
    "platforms": [
      {
        "x": 225,
        "y": 650,
        "w": 350,
        "h": 26,
        "style": "wood"
      },
      {
        "x": 155,
        "y": 535,
        "w": 22,
        "h": 185,
        "style": "wood"
      },
      {
        "x": 295,
        "y": 535,
        "w": 22,
        "h": 185,
        "style": "wood"
      }
    ],
    "veggies": [
      {
        "type": "chili",
        "x": 95,
        "y": 615
      },
      {
        "type": "onion",
        "x": 355,
        "y": 613
      }
    ],
    "coins": [
      {
        "x": 95,
        "y": 380
      },
      {
        "x": 355,
        "y": 380
      }
    ],
    "hintMaterial": "bounce",
    "hint": [
      {
        "x": 103,
        "y": 267
      },
      {
        "x": 68,
        "y": 128
      },
      {
        "x": 337,
        "y": 122
      },
      {
        "x": 379,
        "y": 321
      }
    ],
    "eggs": [
      {
        "x": 225,
        "y": 616
      }
    ]
  },
  {
    "id": 117,
    "world": 11,
    "title": "Grill Stack",
    "inkBudget": 390,
    "star3": 173,
    "star2": 92,
    "platforms": [
      {
        "x": 225,
        "y": 655,
        "w": 360,
        "h": 26,
        "style": "wood"
      }
    ],
    "veggies": [
      {
        "type": "tomato",
        "x": 90,
        "y": 617
      },
      {
        "type": "chili",
        "x": 155,
        "y": 573
      },
      {
        "type": "onion",
        "x": 295,
        "y": 571
      },
      {
        "type": "tomato",
        "x": 360,
        "y": 617
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hint": [
      {
        "x": 123,
        "y": 321
      },
      {
        "x": 417,
        "y": 116
      }
    ],
    "crates": [
      {
        "x": 155,
        "y": 617,
        "w": 46,
        "h": 46
      },
      {
        "x": 295,
        "y": 617,
        "w": 46,
        "h": 46
      }
    ],
    "bombs": [
      {
        "x": 225,
        "y": 620
      }
    ]
  },
  {
    "id": 118,
    "world": 11,
    "title": "Drive-Thru",
    "inkBudget": 401,
    "star3": 176,
    "star2": 94,
    "platforms": [],
    "veggies": [
      {
        "type": "onion",
        "x": 135,
        "y": 460
      },
      {
        "type": "tomato",
        "x": 315,
        "y": 459
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hint": [
      {
        "x": 95,
        "y": 240
      },
      {
        "x": 355,
        "y": 240
      }
    ],
    "movingPlatforms": [
      {
        "x": 135,
        "y": 495,
        "w": 125,
        "h": 22,
        "rangeY": 82,
        "speed": 1.51
      },
      {
        "x": 315,
        "y": 495,
        "w": 125,
        "h": 22,
        "rangeY": 82,
        "speed": 1.51,
        "phase": 3.14
      }
    ]
  },
  {
    "id": 119,
    "world": 11,
    "title": "Triple Decker",
    "inkBudget": 412,
    "star3": 179,
    "star2": 96,
    "platforms": [],
    "veggies": [
      {
        "type": "chili",
        "x": 167,
        "y": 462
      },
      {
        "type": "onion",
        "x": 283,
        "y": 460
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hintMaterial": "bounce",
    "hint": [
      {
        "x": 179,
        "y": 176
      },
      {
        "x": 208,
        "y": 124
      },
      {
        "x": 272,
        "y": 130
      },
      {
        "x": 322,
        "y": 165
      }
    ],
    "movingPlatforms": [
      {
        "x": 225,
        "y": 495,
        "w": 190,
        "h": 22,
        "rangeX": 88,
        "speed": 1.51,
        "lip": true,
        "dividers": [-28, 28]
      }
    ],
    "pots": [
      {
        "x": 105,
        "y": 660,
        "w": 100,
        "h": 58
      },
      {
        "x": 345,
        "y": 660,
        "w": 100,
        "h": 58
      }
    ],
    "bombs": [
      {
        "x": 225,
        "y": 462
      }
    ]
  },
  {
    "id": 120,
    "world": 11,
    "title": "Diner Boss!",
    "inkBudget": 423,
    "star3": 182,
    "star2": 98,
    "platforms": [
      {
        "x": 141,
        "y": 578,
        "w": 12,
        "h": 30
      },
      {
        "x": 309,
        "y": 578,
        "w": 12,
        "h": 30
      },
      {
        "x": 225,
        "y": 665,
        "w": 370,
        "h": 26,
        "style": "wood"
      },
      {
        "x": 120,
        "y": 465,
        "w": 115,
        "h": 22,
        "angle": 15,
        "style": "wood",
        "lip": true
      },
      {
        "x": 330,
        "y": 465,
        "w": 115,
        "h": 22,
        "angle": -15,
        "style": "wood",
        "lip": true
      }
    ],
    "veggies": [
      {
        "type": "tomato",
        "x": 100,
        "y": 418
      },
      {
        "type": "chili",
        "x": 350,
        "y": 421
      },
      {
        "type": "onion",
        "x": 172,
        "y": 628
      },
      {
        "type": "tomato",
        "x": 225,
        "y": 627
      },
      {
        "type": "tomato",
        "x": 278,
        "y": 627
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 310
      },
      {
        "x": 140,
        "y": 515
      },
      {
        "x": 310,
        "y": 515
      }
    ],
    "hintMaterial": "bounce",
    "hint": [
      {
        "x": 145,
        "y": 252
      },
      {
        "x": 227,
        "y": 200
      }
    ],
    "seesaws": [
      {
        "x": 225,
        "y": 555,
        "w": 195,
        "h": 16
      }
    ],
    "bombs": [
      {
        "x": 225,
        "y": 525
      }
    ],
    "jellies": [
      {
        "x": 80,
        "y": 640,
        "w": 68,
        "h": 20,
        "color": "#6FD3FF"
      },
      {
        "x": 370,
        "y": 640,
        "w": 68,
        "h": 20,
        "color": "#6FD3FF"
      }
    ]
  },
  {
    "id": 121,
    "world": 12,
    "title": "Spaghetti Drop",
    "inkBudget": 328,
    "star3": 156,
    "star2": 80,
    "platforms": [
      {
        "x": 225,
        "y": 650,
        "w": 350,
        "h": 26,
        "style": "wood"
      },
      {
        "x": 225,
        "y": 470,
        "w": 140,
        "h": 22,
        "style": "wood"
      }
    ],
    "veggies": [
      {
        "type": "onion",
        "x": 195,
        "y": 435
      },
      {
        "type": "tomato",
        "x": 255,
        "y": 434
      },
      {
        "type": "chili",
        "x": 120,
        "y": 615
      },
      {
        "type": "onion",
        "x": 330,
        "y": 613
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hint": [
      {
        "x": 125,
        "y": 386
      },
      {
        "x": 104,
        "y": 199
      },
      {
        "x": 321,
        "y": 230
      },
      {
        "x": 324,
        "y": 437
      }
    ]
  },
  {
    "id": 122,
    "world": 12,
    "title": "Meatball Ramp",
    "inkBudget": 339,
    "star3": 159,
    "star2": 82,
    "platforms": [
      {
        "x": 120,
        "y": 470,
        "w": 135,
        "h": 22,
        "angle": 16,
        "style": "wood",
        "lip": true
      },
      {
        "x": 330,
        "y": 470,
        "w": 135,
        "h": 22,
        "angle": -16,
        "style": "wood",
        "lip": true
      },
      {
        "x": 225,
        "y": 655,
        "w": 230,
        "h": 26,
        "style": "wood"
      }
    ],
    "veggies": [
      {
        "type": "chili",
        "x": 100,
        "y": 426
      },
      {
        "type": "onion",
        "x": 350,
        "y": 424
      },
      {
        "type": "tomato",
        "x": 185,
        "y": 617
      },
      {
        "type": "chili",
        "x": 265,
        "y": 620
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hintMaterial": "bounce",
    "hint": [
      {
        "x": 47,
        "y": 140
      },
      {
        "x": 370,
        "y": 210
      }
    ]
  },
  {
    "id": 123,
    "world": 12,
    "title": "Sauce Boom",
    "inkBudget": 350,
    "star3": 162,
    "star2": 84,
    "platforms": [
      {
        "x": 225,
        "y": 645,
        "w": 360,
        "h": 26,
        "style": "wood"
      }
    ],
    "veggies": [
      {
        "type": "tomato",
        "x": 95,
        "y": 607
      },
      {
        "type": "chili",
        "x": 225,
        "y": 610
      },
      {
        "type": "onion",
        "x": 355,
        "y": 608
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hint": [
      {
        "x": 140,
        "y": 245
      },
      {
        "x": 200,
        "y": 245
      }
    ],
    "bombs": [
      {
        "x": 165,
        "y": 610
      },
      {
        "x": 285,
        "y": 610
      }
    ]
  },
  {
    "id": 124,
    "world": 12,
    "title": "Fork Seesaw",
    "inkBudget": 361,
    "star3": 165,
    "star2": 86,
    "platforms": [
      {
        "x": 118,
        "y": 566,
        "w": 12,
        "h": 36
      },
      {
        "x": 225,
        "y": 665,
        "w": 350,
        "h": 24,
        "style": "wood"
      }
    ],
    "veggies": [
      {
        "type": "onion",
        "x": 300,
        "y": 508
      },
      {
        "type": "tomato",
        "x": 120,
        "y": 628
      },
      {
        "type": "chili",
        "x": 330,
        "y": 631
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hintMaterial": "bounce",
    "hint": [
      {
        "x": 171,
        "y": 311
      },
      {
        "x": 161,
        "y": 214
      },
      {
        "x": 369,
        "y": 202
      },
      {
        "x": 333,
        "y": 228
      }
    ],
    "seesaws": [
      {
        "x": 225,
        "y": 540,
        "w": 235,
        "h": 16
      }
    ],
    "bombs": [
      {
        "x": 150,
        "y": 510
      }
    ]
  },
  {
    "id": 125,
    "world": 12,
    "title": "Ravioli Pots",
    "inkBudget": 372,
    "star3": 168,
    "star2": 88,
    "platforms": [
      {
        "x": 225,
        "y": 655,
        "w": 300,
        "h": 26,
        "style": "wood"
      }
    ],
    "veggies": [
      {
        "type": "chili",
        "x": 135,
        "y": 620
      },
      {
        "type": "onion",
        "x": 315,
        "y": 618
      },
      {
        "type": "tomato",
        "x": 225,
        "y": 570
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hintMaterial": "anvil",
    "hint": [
      {
        "x": 112,
        "y": 203
      },
      {
        "x": 287,
        "y": 117
      }
    ],
    "jellies": [
      {
        "x": 90,
        "y": 500,
        "w": 78,
        "h": 22,
        "angle": 30,
        "color": "#6FD3FF"
      },
      {
        "x": 360,
        "y": 500,
        "w": 78,
        "h": 22,
        "angle": -30,
        "color": "#6FD3FF"
      }
    ],
    "crates": [
      {
        "x": 225,
        "y": 617,
        "w": 46,
        "h": 46
      }
    ]
  },
  {
    "id": 126,
    "world": 12,
    "title": "Al Dente",
    "inkBudget": 383,
    "star3": 171,
    "star2": 90,
    "platforms": [
      {
        "x": 225,
        "y": 650,
        "w": 350,
        "h": 26,
        "style": "wood"
      },
      {
        "x": 155,
        "y": 535,
        "w": 22,
        "h": 185,
        "style": "wood"
      },
      {
        "x": 295,
        "y": 535,
        "w": 22,
        "h": 185,
        "style": "wood"
      }
    ],
    "veggies": [
      {
        "type": "tomato",
        "x": 95,
        "y": 612
      },
      {
        "type": "chili",
        "x": 355,
        "y": 615
      }
    ],
    "coins": [
      {
        "x": 95,
        "y": 380
      },
      {
        "x": 355,
        "y": 380
      }
    ],
    "hintMaterial": "bounce",
    "hint": [
      {
        "x": 103,
        "y": 267
      },
      {
        "x": 68,
        "y": 128
      },
      {
        "x": 337,
        "y": 122
      },
      {
        "x": 379,
        "y": 321
      }
    ],
    "eggs": [
      {
        "x": 225,
        "y": 616
      }
    ]
  },
  {
    "id": 127,
    "world": 12,
    "title": "Lasagna Wall",
    "inkBudget": 394,
    "star3": 174,
    "star2": 92,
    "platforms": [
      {
        "x": 225,
        "y": 655,
        "w": 360,
        "h": 26,
        "style": "wood"
      }
    ],
    "veggies": [
      {
        "type": "onion",
        "x": 90,
        "y": 618
      },
      {
        "type": "tomato",
        "x": 155,
        "y": 570
      },
      {
        "type": "chili",
        "x": 295,
        "y": 573
      },
      {
        "type": "onion",
        "x": 360,
        "y": 618
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hint": [
      {
        "x": 123,
        "y": 321
      },
      {
        "x": 417,
        "y": 116
      }
    ],
    "crates": [
      {
        "x": 155,
        "y": 617,
        "w": 46,
        "h": 46
      },
      {
        "x": 295,
        "y": 617,
        "w": 46,
        "h": 46
      }
    ],
    "bombs": [
      {
        "x": 225,
        "y": 620
      }
    ]
  },
  {
    "id": 128,
    "world": 12,
    "title": "Pesto Lift",
    "inkBudget": 405,
    "star3": 177,
    "star2": 94,
    "platforms": [],
    "veggies": [
      {
        "type": "chili",
        "x": 135,
        "y": 462
      },
      {
        "type": "onion",
        "x": 315,
        "y": 460
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hint": [
      {
        "x": 95,
        "y": 240
      },
      {
        "x": 355,
        "y": 240
      }
    ],
    "movingPlatforms": [
      {
        "x": 135,
        "y": 495,
        "w": 125,
        "h": 22,
        "rangeY": 82,
        "speed": 1.57
      },
      {
        "x": 315,
        "y": 495,
        "w": 125,
        "h": 22,
        "rangeY": 82,
        "speed": 1.57,
        "phase": 3.14
      }
    ]
  },
  {
    "id": 129,
    "world": 12,
    "title": "Chef Tower",
    "inkBudget": 416,
    "star3": 180,
    "star2": 96,
    "platforms": [],
    "veggies": [
      {
        "type": "tomato",
        "x": 167,
        "y": 459
      },
      {
        "type": "chili",
        "x": 283,
        "y": 462
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hintMaterial": "bounce",
    "hint": [
      {
        "x": 179,
        "y": 176
      },
      {
        "x": 208,
        "y": 124
      },
      {
        "x": 272,
        "y": 130
      },
      {
        "x": 322,
        "y": 165
      }
    ],
    "movingPlatforms": [
      {
        "x": 225,
        "y": 495,
        "w": 190,
        "h": 22,
        "rangeX": 88,
        "speed": 1.57,
        "lip": true,
        "dividers": [-28, 28]
      }
    ],
    "pots": [
      {
        "x": 105,
        "y": 660,
        "w": 100,
        "h": 58
      },
      {
        "x": 345,
        "y": 660,
        "w": 100,
        "h": 58
      }
    ],
    "bombs": [
      {
        "x": 225,
        "y": 462
      }
    ]
  },
  {
    "id": 130,
    "world": 12,
    "title": "Pasta Master!",
    "inkBudget": 427,
    "star3": 183,
    "star2": 98,
    "platforms": [
      {
        "x": 141,
        "y": 578,
        "w": 12,
        "h": 30
      },
      {
        "x": 309,
        "y": 578,
        "w": 12,
        "h": 30
      },
      {
        "x": 225,
        "y": 665,
        "w": 370,
        "h": 26,
        "style": "wood"
      },
      {
        "x": 120,
        "y": 465,
        "w": 115,
        "h": 22,
        "angle": 15,
        "style": "wood",
        "lip": true
      },
      {
        "x": 330,
        "y": 465,
        "w": 115,
        "h": 22,
        "angle": -15,
        "style": "wood",
        "lip": true
      }
    ],
    "veggies": [
      {
        "type": "onion",
        "x": 100,
        "y": 419
      },
      {
        "type": "tomato",
        "x": 350,
        "y": 418
      },
      {
        "type": "chili",
        "x": 172,
        "y": 630
      },
      {
        "type": "onion",
        "x": 225,
        "y": 628
      },
      {
        "type": "onion",
        "x": 278,
        "y": 628
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 310
      },
      {
        "x": 140,
        "y": 515
      },
      {
        "x": 310,
        "y": 515
      }
    ],
    "hintMaterial": "bounce",
    "hint": [
      {
        "x": 145,
        "y": 252
      },
      {
        "x": 227,
        "y": 200
      }
    ],
    "seesaws": [
      {
        "x": 225,
        "y": 555,
        "w": 195,
        "h": 16
      }
    ],
    "bombs": [
      {
        "x": 225,
        "y": 525
      }
    ],
    "jellies": [
      {
        "x": 80,
        "y": 640,
        "w": 68,
        "h": 20,
        "color": "#4FE688"
      },
      {
        "x": 370,
        "y": 640,
        "w": 68,
        "h": 20,
        "color": "#4FE688"
      }
    ]
  },
  {
    "id": 131,
    "world": 13,
    "title": "Melon Roll",
    "inkBudget": 332,
    "star3": 156,
    "star2": 80,
    "platforms": [
      {
        "x": 225,
        "y": 650,
        "w": 350,
        "h": 26,
        "style": "marble"
      },
      {
        "x": 225,
        "y": 470,
        "w": 140,
        "h": 22,
        "style": "marble"
      }
    ],
    "veggies": [
      {
        "type": "chili",
        "x": 195,
        "y": 437
      },
      {
        "type": "onion",
        "x": 255,
        "y": 435
      },
      {
        "type": "tomato",
        "x": 120,
        "y": 612
      },
      {
        "type": "chili",
        "x": 330,
        "y": 615
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hint": [
      {
        "x": 125,
        "y": 386
      },
      {
        "x": 104,
        "y": 199
      },
      {
        "x": 321,
        "y": 230
      },
      {
        "x": 324,
        "y": 437
      }
    ]
  },
  {
    "id": 132,
    "world": 13,
    "title": "Mango Ramp",
    "inkBudget": 343,
    "star3": 159,
    "star2": 82,
    "platforms": [
      {
        "x": 120,
        "y": 470,
        "w": 135,
        "h": 22,
        "angle": 16,
        "style": "marble",
        "lip": true
      },
      {
        "x": 330,
        "y": 470,
        "w": 135,
        "h": 22,
        "angle": -16,
        "style": "marble",
        "lip": true
      },
      {
        "x": 225,
        "y": 655,
        "w": 230,
        "h": 26,
        "style": "marble"
      }
    ],
    "veggies": [
      {
        "type": "tomato",
        "x": 100,
        "y": 423
      },
      {
        "type": "chili",
        "x": 350,
        "y": 426
      },
      {
        "type": "onion",
        "x": 185,
        "y": 618
      },
      {
        "type": "tomato",
        "x": 265,
        "y": 617
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hintMaterial": "bounce",
    "hint": [
      {
        "x": 47,
        "y": 140
      },
      {
        "x": 370,
        "y": 210
      }
    ]
  },
  {
    "id": 133,
    "world": 13,
    "title": "Citrus Boom",
    "inkBudget": 354,
    "star3": 162,
    "star2": 84,
    "platforms": [
      {
        "x": 225,
        "y": 645,
        "w": 360,
        "h": 26,
        "style": "marble"
      }
    ],
    "veggies": [
      {
        "type": "onion",
        "x": 95,
        "y": 608
      },
      {
        "type": "tomato",
        "x": 225,
        "y": 607
      },
      {
        "type": "chili",
        "x": 355,
        "y": 610
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hint": [
      {
        "x": 140,
        "y": 245
      },
      {
        "x": 200,
        "y": 245
      }
    ],
    "bombs": [
      {
        "x": 165,
        "y": 610
      },
      {
        "x": 285,
        "y": 610
      }
    ]
  },
  {
    "id": 134,
    "world": 13,
    "title": "Kiwi Seesaw",
    "inkBudget": 365,
    "star3": 165,
    "star2": 86,
    "platforms": [
      {
        "x": 118,
        "y": 566,
        "w": 12,
        "h": 36
      },
      {
        "x": 225,
        "y": 665,
        "w": 350,
        "h": 24,
        "style": "marble"
      }
    ],
    "veggies": [
      {
        "type": "chili",
        "x": 300,
        "y": 510
      },
      {
        "type": "onion",
        "x": 120,
        "y": 629
      },
      {
        "type": "tomato",
        "x": 330,
        "y": 628
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hintMaterial": "bounce",
    "hint": [
      {
        "x": 171,
        "y": 311
      },
      {
        "x": 161,
        "y": 214
      },
      {
        "x": 369,
        "y": 202
      },
      {
        "x": 333,
        "y": 228
      }
    ],
    "seesaws": [
      {
        "x": 225,
        "y": 540,
        "w": 235,
        "h": 16
      }
    ],
    "bombs": [
      {
        "x": 150,
        "y": 510
      }
    ]
  },
  {
    "id": 135,
    "world": 13,
    "title": "Berry Bounce",
    "inkBudget": 376,
    "star3": 168,
    "star2": 88,
    "platforms": [
      {
        "x": 225,
        "y": 655,
        "w": 300,
        "h": 26,
        "style": "marble"
      }
    ],
    "veggies": [
      {
        "type": "tomato",
        "x": 135,
        "y": 617
      },
      {
        "type": "chili",
        "x": 315,
        "y": 620
      },
      {
        "type": "onion",
        "x": 225,
        "y": 571
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hintMaterial": "anvil",
    "hint": [
      {
        "x": 112,
        "y": 203
      },
      {
        "x": 287,
        "y": 117
      }
    ],
    "jellies": [
      {
        "x": 90,
        "y": 500,
        "w": 78,
        "h": 22,
        "angle": 30,
        "color": "#4FE688"
      },
      {
        "x": 360,
        "y": 500,
        "w": 78,
        "h": 22,
        "angle": -30,
        "color": "#4FE688"
      }
    ],
    "crates": [
      {
        "x": 225,
        "y": 617,
        "w": 46,
        "h": 46
      }
    ]
  },
  {
    "id": 136,
    "world": 13,
    "title": "Peach Guard",
    "inkBudget": 387,
    "star3": 171,
    "star2": 90,
    "platforms": [
      {
        "x": 225,
        "y": 650,
        "w": 350,
        "h": 26,
        "style": "marble"
      },
      {
        "x": 155,
        "y": 535,
        "w": 22,
        "h": 185,
        "style": "marble"
      },
      {
        "x": 295,
        "y": 535,
        "w": 22,
        "h": 185,
        "style": "marble"
      }
    ],
    "veggies": [
      {
        "type": "onion",
        "x": 95,
        "y": 613
      },
      {
        "type": "tomato",
        "x": 355,
        "y": 612
      }
    ],
    "coins": [
      {
        "x": 95,
        "y": 380
      },
      {
        "x": 355,
        "y": 380
      }
    ],
    "hintMaterial": "bounce",
    "hint": [
      {
        "x": 103,
        "y": 267
      },
      {
        "x": 68,
        "y": 128
      },
      {
        "x": 337,
        "y": 122
      },
      {
        "x": 379,
        "y": 321
      }
    ],
    "eggs": [
      {
        "x": 225,
        "y": 616
      }
    ]
  },
  {
    "id": 137,
    "world": 13,
    "title": "Orchard Crate",
    "inkBudget": 398,
    "star3": 174,
    "star2": 92,
    "platforms": [
      {
        "x": 225,
        "y": 655,
        "w": 360,
        "h": 26,
        "style": "marble"
      }
    ],
    "veggies": [
      {
        "type": "chili",
        "x": 90,
        "y": 620
      },
      {
        "type": "onion",
        "x": 155,
        "y": 571
      },
      {
        "type": "tomato",
        "x": 295,
        "y": 570
      },
      {
        "type": "chili",
        "x": 360,
        "y": 620
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hint": [
      {
        "x": 123,
        "y": 321
      },
      {
        "x": 417,
        "y": 116
      }
    ],
    "crates": [
      {
        "x": 155,
        "y": 617,
        "w": 46,
        "h": 46
      },
      {
        "x": 295,
        "y": 617,
        "w": 46,
        "h": 46
      }
    ],
    "bombs": [
      {
        "x": 225,
        "y": 620
      }
    ]
  },
  {
    "id": 138,
    "world": 13,
    "title": "Smoothie Pot",
    "inkBudget": 409,
    "star3": 177,
    "star2": 94,
    "platforms": [],
    "veggies": [
      {
        "type": "tomato",
        "x": 135,
        "y": 459
      },
      {
        "type": "chili",
        "x": 315,
        "y": 462
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hint": [
      {
        "x": 95,
        "y": 240
      },
      {
        "x": 355,
        "y": 240
      }
    ],
    "movingPlatforms": [
      {
        "x": 135,
        "y": 495,
        "w": 125,
        "h": 22,
        "rangeY": 82,
        "speed": 1.63
      },
      {
        "x": 315,
        "y": 495,
        "w": 125,
        "h": 22,
        "rangeY": 82,
        "speed": 1.63,
        "phase": 3.14
      }
    ]
  },
  {
    "id": 139,
    "world": 13,
    "title": "Market Rush",
    "inkBudget": 420,
    "star3": 180,
    "star2": 96,
    "platforms": [],
    "veggies": [
      {
        "type": "onion",
        "x": 167,
        "y": 460
      },
      {
        "type": "tomato",
        "x": 283,
        "y": 459
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hintMaterial": "bounce",
    "hint": [
      {
        "x": 179,
        "y": 176
      },
      {
        "x": 208,
        "y": 124
      },
      {
        "x": 272,
        "y": 130
      },
      {
        "x": 322,
        "y": 165
      }
    ],
    "movingPlatforms": [
      {
        "x": 225,
        "y": 495,
        "w": 190,
        "h": 22,
        "rangeX": 88,
        "speed": 1.63,
        "lip": true,
        "dividers": [-28, 28]
      }
    ],
    "pots": [
      {
        "x": 105,
        "y": 660,
        "w": 100,
        "h": 58
      },
      {
        "x": 345,
        "y": 660,
        "w": 100,
        "h": 58
      }
    ],
    "bombs": [
      {
        "x": 225,
        "y": 462
      }
    ]
  },
  {
    "id": 140,
    "world": 13,
    "title": "Fruit Legend!",
    "inkBudget": 431,
    "star3": 183,
    "star2": 98,
    "platforms": [
      {
        "x": 141,
        "y": 578,
        "w": 12,
        "h": 30
      },
      {
        "x": 309,
        "y": 578,
        "w": 12,
        "h": 30
      },
      {
        "x": 225,
        "y": 665,
        "w": 370,
        "h": 26,
        "style": "marble"
      },
      {
        "x": 120,
        "y": 465,
        "w": 115,
        "h": 22,
        "angle": 15,
        "style": "marble",
        "lip": true
      },
      {
        "x": 330,
        "y": 465,
        "w": 115,
        "h": 22,
        "angle": -15,
        "style": "marble",
        "lip": true
      }
    ],
    "veggies": [
      {
        "type": "chili",
        "x": 100,
        "y": 421
      },
      {
        "type": "onion",
        "x": 350,
        "y": 419
      },
      {
        "type": "tomato",
        "x": 172,
        "y": 627
      },
      {
        "type": "chili",
        "x": 225,
        "y": 630
      },
      {
        "type": "chili",
        "x": 278,
        "y": 630
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 310
      },
      {
        "x": 140,
        "y": 515
      },
      {
        "x": 310,
        "y": 515
      }
    ],
    "hintMaterial": "bounce",
    "hint": [
      {
        "x": 145,
        "y": 252
      },
      {
        "x": 227,
        "y": 200
      }
    ],
    "seesaws": [
      {
        "x": 225,
        "y": 555,
        "w": 195,
        "h": 16
      }
    ],
    "bombs": [
      {
        "x": 225,
        "y": 525
      }
    ],
    "jellies": [
      {
        "x": 80,
        "y": 640,
        "w": 68,
        "h": 20,
        "color": "#FFD147"
      },
      {
        "x": 370,
        "y": 640,
        "w": 68,
        "h": 20,
        "color": "#FFD147"
      }
    ]
  },
  {
    "id": 141,
    "world": 14,
    "title": "Espresso Drop",
    "inkBudget": 336,
    "star3": 157,
    "star2": 80,
    "platforms": [
      {
        "x": 225,
        "y": 650,
        "w": 350,
        "h": 26,
        "style": "wood"
      },
      {
        "x": 225,
        "y": 470,
        "w": 140,
        "h": 22,
        "style": "wood"
      }
    ],
    "veggies": [
      {
        "type": "tomato",
        "x": 195,
        "y": 434
      },
      {
        "type": "chili",
        "x": 255,
        "y": 437
      },
      {
        "type": "onion",
        "x": 120,
        "y": 613
      },
      {
        "type": "tomato",
        "x": 330,
        "y": 612
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hint": [
      {
        "x": 125,
        "y": 386
      },
      {
        "x": 104,
        "y": 199
      },
      {
        "x": 321,
        "y": 230
      },
      {
        "x": 324,
        "y": 437
      }
    ]
  },
  {
    "id": 142,
    "world": 14,
    "title": "Latte Ramp",
    "inkBudget": 347,
    "star3": 160,
    "star2": 82,
    "platforms": [
      {
        "x": 120,
        "y": 470,
        "w": 135,
        "h": 22,
        "angle": 16,
        "style": "wood",
        "lip": true
      },
      {
        "x": 330,
        "y": 470,
        "w": 135,
        "h": 22,
        "angle": -16,
        "style": "wood",
        "lip": true
      },
      {
        "x": 225,
        "y": 655,
        "w": 230,
        "h": 26,
        "style": "wood"
      }
    ],
    "veggies": [
      {
        "type": "onion",
        "x": 100,
        "y": 424
      },
      {
        "type": "tomato",
        "x": 350,
        "y": 423
      },
      {
        "type": "chili",
        "x": 185,
        "y": 620
      },
      {
        "type": "onion",
        "x": 265,
        "y": 618
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hintMaterial": "bounce",
    "hint": [
      {
        "x": 47,
        "y": 140
      },
      {
        "x": 370,
        "y": 210
      }
    ]
  },
  {
    "id": 143,
    "world": 14,
    "title": "Mocha Boom",
    "inkBudget": 358,
    "star3": 163,
    "star2": 84,
    "platforms": [
      {
        "x": 225,
        "y": 645,
        "w": 360,
        "h": 26,
        "style": "wood"
      }
    ],
    "veggies": [
      {
        "type": "chili",
        "x": 95,
        "y": 610
      },
      {
        "type": "onion",
        "x": 225,
        "y": 608
      },
      {
        "type": "tomato",
        "x": 355,
        "y": 607
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hint": [
      {
        "x": 140,
        "y": 245
      },
      {
        "x": 200,
        "y": 245
      }
    ],
    "bombs": [
      {
        "x": 165,
        "y": 610
      },
      {
        "x": 285,
        "y": 610
      }
    ]
  },
  {
    "id": 144,
    "world": 14,
    "title": "Croissant Tip",
    "inkBudget": 369,
    "star3": 166,
    "star2": 86,
    "platforms": [
      {
        "x": 118,
        "y": 566,
        "w": 12,
        "h": 36
      },
      {
        "x": 225,
        "y": 665,
        "w": 350,
        "h": 24,
        "style": "wood"
      }
    ],
    "veggies": [
      {
        "type": "tomato",
        "x": 300,
        "y": 507
      },
      {
        "type": "chili",
        "x": 120,
        "y": 631
      },
      {
        "type": "onion",
        "x": 330,
        "y": 629
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hintMaterial": "bounce",
    "hint": [
      {
        "x": 171,
        "y": 311
      },
      {
        "x": 161,
        "y": 214
      },
      {
        "x": 369,
        "y": 202
      },
      {
        "x": 333,
        "y": 228
      }
    ],
    "seesaws": [
      {
        "x": 225,
        "y": 540,
        "w": 235,
        "h": 16
      }
    ],
    "bombs": [
      {
        "x": 150,
        "y": 510
      }
    ]
  },
  {
    "id": 145,
    "world": 14,
    "title": "Steam Bounce",
    "inkBudget": 380,
    "star3": 169,
    "star2": 88,
    "platforms": [
      {
        "x": 225,
        "y": 655,
        "w": 300,
        "h": 26,
        "style": "wood"
      }
    ],
    "veggies": [
      {
        "type": "onion",
        "x": 135,
        "y": 618
      },
      {
        "type": "tomato",
        "x": 315,
        "y": 617
      },
      {
        "type": "chili",
        "x": 225,
        "y": 573
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hintMaterial": "anvil",
    "hint": [
      {
        "x": 112,
        "y": 203
      },
      {
        "x": 287,
        "y": 117
      }
    ],
    "jellies": [
      {
        "x": 90,
        "y": 500,
        "w": 78,
        "h": 22,
        "angle": 30,
        "color": "#FFD147"
      },
      {
        "x": 360,
        "y": 500,
        "w": 78,
        "h": 22,
        "angle": -30,
        "color": "#FFD147"
      }
    ],
    "crates": [
      {
        "x": 225,
        "y": 617,
        "w": 46,
        "h": 46
      }
    ]
  },
  {
    "id": 146,
    "world": 14,
    "title": "Bean Guard",
    "inkBudget": 391,
    "star3": 172,
    "star2": 90,
    "platforms": [
      {
        "x": 225,
        "y": 650,
        "w": 350,
        "h": 26,
        "style": "wood"
      },
      {
        "x": 155,
        "y": 535,
        "w": 22,
        "h": 185,
        "style": "wood"
      },
      {
        "x": 295,
        "y": 535,
        "w": 22,
        "h": 185,
        "style": "wood"
      }
    ],
    "veggies": [
      {
        "type": "chili",
        "x": 95,
        "y": 615
      },
      {
        "type": "onion",
        "x": 355,
        "y": 613
      }
    ],
    "coins": [
      {
        "x": 95,
        "y": 380
      },
      {
        "x": 355,
        "y": 380
      }
    ],
    "hintMaterial": "bounce",
    "hint": [
      {
        "x": 103,
        "y": 267
      },
      {
        "x": 68,
        "y": 128
      },
      {
        "x": 337,
        "y": 122
      },
      {
        "x": 379,
        "y": 321
      }
    ],
    "eggs": [
      {
        "x": 225,
        "y": 616
      }
    ]
  },
  {
    "id": 147,
    "world": 14,
    "title": "Brew Stack",
    "inkBudget": 402,
    "star3": 175,
    "star2": 92,
    "platforms": [
      {
        "x": 225,
        "y": 655,
        "w": 360,
        "h": 26,
        "style": "wood"
      }
    ],
    "veggies": [
      {
        "type": "tomato",
        "x": 90,
        "y": 617
      },
      {
        "type": "chili",
        "x": 155,
        "y": 573
      },
      {
        "type": "onion",
        "x": 295,
        "y": 571
      },
      {
        "type": "tomato",
        "x": 360,
        "y": 617
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hint": [
      {
        "x": 123,
        "y": 321
      },
      {
        "x": 417,
        "y": 116
      }
    ],
    "crates": [
      {
        "x": 155,
        "y": 617,
        "w": 46,
        "h": 46
      },
      {
        "x": 295,
        "y": 617,
        "w": 46,
        "h": 46
      }
    ],
    "bombs": [
      {
        "x": 225,
        "y": 620
      }
    ]
  },
  {
    "id": 148,
    "world": 14,
    "title": "Cafe Lift",
    "inkBudget": 413,
    "star3": 178,
    "star2": 94,
    "platforms": [],
    "veggies": [
      {
        "type": "onion",
        "x": 135,
        "y": 460
      },
      {
        "type": "tomato",
        "x": 315,
        "y": 459
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hint": [
      {
        "x": 95,
        "y": 240
      },
      {
        "x": 355,
        "y": 240
      }
    ],
    "movingPlatforms": [
      {
        "x": 135,
        "y": 495,
        "w": 125,
        "h": 22,
        "rangeY": 82,
        "speed": 1.69
      },
      {
        "x": 315,
        "y": 495,
        "w": 125,
        "h": 22,
        "rangeY": 82,
        "speed": 1.69,
        "phase": 3.14
      }
    ]
  },
  {
    "id": 149,
    "world": 14,
    "title": "Double Shot",
    "inkBudget": 424,
    "star3": 181,
    "star2": 96,
    "platforms": [],
    "veggies": [
      {
        "type": "chili",
        "x": 167,
        "y": 462
      },
      {
        "type": "onion",
        "x": 283,
        "y": 460
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hintMaterial": "bounce",
    "hint": [
      {
        "x": 179,
        "y": 176
      },
      {
        "x": 208,
        "y": 124
      },
      {
        "x": 272,
        "y": 130
      },
      {
        "x": 322,
        "y": 165
      }
    ],
    "movingPlatforms": [
      {
        "x": 225,
        "y": 495,
        "w": 190,
        "h": 22,
        "rangeX": 88,
        "speed": 1.69,
        "lip": true,
        "dividers": [-28, 28]
      }
    ],
    "pots": [
      {
        "x": 105,
        "y": 660,
        "w": 100,
        "h": 58
      },
      {
        "x": 345,
        "y": 660,
        "w": 100,
        "h": 58
      }
    ],
    "bombs": [
      {
        "x": 225,
        "y": 462
      }
    ]
  },
  {
    "id": 150,
    "world": 14,
    "title": "Barista Pro!",
    "inkBudget": 435,
    "star3": 184,
    "star2": 98,
    "platforms": [
      {
        "x": 141,
        "y": 578,
        "w": 12,
        "h": 30
      },
      {
        "x": 309,
        "y": 578,
        "w": 12,
        "h": 30
      },
      {
        "x": 225,
        "y": 665,
        "w": 370,
        "h": 26,
        "style": "wood"
      },
      {
        "x": 120,
        "y": 465,
        "w": 115,
        "h": 22,
        "angle": 15,
        "style": "wood",
        "lip": true
      },
      {
        "x": 330,
        "y": 465,
        "w": 115,
        "h": 22,
        "angle": -15,
        "style": "wood",
        "lip": true
      }
    ],
    "veggies": [
      {
        "type": "tomato",
        "x": 100,
        "y": 418
      },
      {
        "type": "chili",
        "x": 350,
        "y": 421
      },
      {
        "type": "onion",
        "x": 172,
        "y": 628
      },
      {
        "type": "tomato",
        "x": 225,
        "y": 627
      },
      {
        "type": "tomato",
        "x": 278,
        "y": 627
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 310
      },
      {
        "x": 140,
        "y": 515
      },
      {
        "x": 310,
        "y": 515
      }
    ],
    "hintMaterial": "bounce",
    "hint": [
      {
        "x": 145,
        "y": 252
      },
      {
        "x": 227,
        "y": 200
      }
    ],
    "seesaws": [
      {
        "x": 225,
        "y": 555,
        "w": 195,
        "h": 16
      }
    ],
    "bombs": [
      {
        "x": 225,
        "y": 525
      }
    ],
    "jellies": [
      {
        "x": 80,
        "y": 640,
        "w": 68,
        "h": 20,
        "color": "#FF8A3D"
      },
      {
        "x": 370,
        "y": 640,
        "w": 68,
        "h": 20,
        "color": "#FF8A3D"
      }
    ]
  },
  {
    "id": 151,
    "world": 15,
    "title": "Deck Drop",
    "inkBudget": 340,
    "star3": 157,
    "star2": 80,
    "platforms": [
      {
        "x": 225,
        "y": 650,
        "w": 350,
        "h": 26,
        "style": "wood"
      },
      {
        "x": 225,
        "y": 470,
        "w": 140,
        "h": 22,
        "style": "wood"
      }
    ],
    "veggies": [
      {
        "type": "onion",
        "x": 195,
        "y": 435
      },
      {
        "type": "tomato",
        "x": 255,
        "y": 434
      },
      {
        "type": "chili",
        "x": 120,
        "y": 615
      },
      {
        "type": "onion",
        "x": 330,
        "y": 613
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hint": [
      {
        "x": 125,
        "y": 386
      },
      {
        "x": 104,
        "y": 199
      },
      {
        "x": 321,
        "y": 230
      },
      {
        "x": 324,
        "y": 437
      }
    ]
  },
  {
    "id": 152,
    "world": 15,
    "title": "Plank Ramp",
    "inkBudget": 351,
    "star3": 160,
    "star2": 82,
    "platforms": [
      {
        "x": 120,
        "y": 470,
        "w": 135,
        "h": 22,
        "angle": 16,
        "style": "wood",
        "lip": true
      },
      {
        "x": 330,
        "y": 470,
        "w": 135,
        "h": 22,
        "angle": -16,
        "style": "wood",
        "lip": true
      },
      {
        "x": 225,
        "y": 655,
        "w": 230,
        "h": 26,
        "style": "wood"
      }
    ],
    "veggies": [
      {
        "type": "chili",
        "x": 100,
        "y": 426
      },
      {
        "type": "onion",
        "x": 350,
        "y": 424
      },
      {
        "type": "tomato",
        "x": 185,
        "y": 617
      },
      {
        "type": "chili",
        "x": 265,
        "y": 620
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hintMaterial": "bounce",
    "hint": [
      {
        "x": 47,
        "y": 140
      },
      {
        "x": 370,
        "y": 210
      }
    ]
  },
  {
    "id": 153,
    "world": 15,
    "title": "Cannon Boom",
    "inkBudget": 362,
    "star3": 163,
    "star2": 84,
    "platforms": [
      {
        "x": 225,
        "y": 645,
        "w": 360,
        "h": 26,
        "style": "wood"
      }
    ],
    "veggies": [
      {
        "type": "tomato",
        "x": 95,
        "y": 607
      },
      {
        "type": "chili",
        "x": 225,
        "y": 610
      },
      {
        "type": "onion",
        "x": 355,
        "y": 608
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hint": [
      {
        "x": 140,
        "y": 245
      },
      {
        "x": 200,
        "y": 245
      }
    ],
    "bombs": [
      {
        "x": 165,
        "y": 610
      },
      {
        "x": 285,
        "y": 610
      }
    ]
  },
  {
    "id": 154,
    "world": 15,
    "title": "Mast Seesaw",
    "inkBudget": 373,
    "star3": 166,
    "star2": 86,
    "platforms": [
      {
        "x": 118,
        "y": 566,
        "w": 12,
        "h": 36
      },
      {
        "x": 225,
        "y": 665,
        "w": 350,
        "h": 24,
        "style": "wood"
      }
    ],
    "veggies": [
      {
        "type": "onion",
        "x": 300,
        "y": 508
      },
      {
        "type": "tomato",
        "x": 120,
        "y": 628
      },
      {
        "type": "chili",
        "x": 330,
        "y": 631
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hintMaterial": "bounce",
    "hint": [
      {
        "x": 171,
        "y": 311
      },
      {
        "x": 161,
        "y": 214
      },
      {
        "x": 369,
        "y": 202
      },
      {
        "x": 333,
        "y": 228
      }
    ],
    "seesaws": [
      {
        "x": 225,
        "y": 540,
        "w": 235,
        "h": 16
      }
    ],
    "bombs": [
      {
        "x": 150,
        "y": 510
      }
    ]
  },
  {
    "id": 155,
    "world": 15,
    "title": "Sail Bounce",
    "inkBudget": 384,
    "star3": 169,
    "star2": 88,
    "platforms": [
      {
        "x": 225,
        "y": 655,
        "w": 300,
        "h": 26,
        "style": "wood"
      }
    ],
    "veggies": [
      {
        "type": "chili",
        "x": 135,
        "y": 620
      },
      {
        "type": "onion",
        "x": 315,
        "y": 618
      },
      {
        "type": "tomato",
        "x": 225,
        "y": 570
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hintMaterial": "anvil",
    "hint": [
      {
        "x": 112,
        "y": 203
      },
      {
        "x": 287,
        "y": 117
      }
    ],
    "jellies": [
      {
        "x": 90,
        "y": 500,
        "w": 78,
        "h": 22,
        "angle": 30,
        "color": "#FF8A3D"
      },
      {
        "x": 360,
        "y": 500,
        "w": 78,
        "h": 22,
        "angle": -30,
        "color": "#FF8A3D"
      }
    ],
    "crates": [
      {
        "x": 225,
        "y": 617,
        "w": 46,
        "h": 46
      }
    ]
  },
  {
    "id": 156,
    "world": 15,
    "title": "Loot Guard",
    "inkBudget": 395,
    "star3": 172,
    "star2": 90,
    "platforms": [
      {
        "x": 225,
        "y": 650,
        "w": 350,
        "h": 26,
        "style": "wood"
      },
      {
        "x": 155,
        "y": 535,
        "w": 22,
        "h": 185,
        "style": "wood"
      },
      {
        "x": 295,
        "y": 535,
        "w": 22,
        "h": 185,
        "style": "wood"
      }
    ],
    "veggies": [
      {
        "type": "tomato",
        "x": 95,
        "y": 612
      },
      {
        "type": "chili",
        "x": 355,
        "y": 615
      }
    ],
    "coins": [
      {
        "x": 95,
        "y": 380
      },
      {
        "x": 355,
        "y": 380
      }
    ],
    "hintMaterial": "bounce",
    "hint": [
      {
        "x": 103,
        "y": 267
      },
      {
        "x": 68,
        "y": 128
      },
      {
        "x": 337,
        "y": 122
      },
      {
        "x": 379,
        "y": 321
      }
    ],
    "eggs": [
      {
        "x": 225,
        "y": 616
      }
    ]
  },
  {
    "id": 157,
    "world": 15,
    "title": "Crate Hold",
    "inkBudget": 406,
    "star3": 175,
    "star2": 92,
    "platforms": [
      {
        "x": 225,
        "y": 655,
        "w": 360,
        "h": 26,
        "style": "wood"
      }
    ],
    "veggies": [
      {
        "type": "onion",
        "x": 90,
        "y": 618
      },
      {
        "type": "tomato",
        "x": 155,
        "y": 570
      },
      {
        "type": "chili",
        "x": 295,
        "y": 573
      },
      {
        "type": "onion",
        "x": 360,
        "y": 618
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hint": [
      {
        "x": 123,
        "y": 321
      },
      {
        "x": 417,
        "y": 116
      }
    ],
    "crates": [
      {
        "x": 155,
        "y": 617,
        "w": 46,
        "h": 46
      },
      {
        "x": 295,
        "y": 617,
        "w": 46,
        "h": 46
      }
    ],
    "bombs": [
      {
        "x": 225,
        "y": 620
      }
    ]
  },
  {
    "id": 158,
    "world": 15,
    "title": "Anchor Lift",
    "inkBudget": 417,
    "star3": 178,
    "star2": 94,
    "platforms": [],
    "veggies": [
      {
        "type": "chili",
        "x": 135,
        "y": 462
      },
      {
        "type": "onion",
        "x": 315,
        "y": 460
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hint": [
      {
        "x": 95,
        "y": 240
      },
      {
        "x": 355,
        "y": 240
      }
    ],
    "movingPlatforms": [
      {
        "x": 135,
        "y": 495,
        "w": 125,
        "h": 22,
        "rangeY": 82,
        "speed": 1.75
      },
      {
        "x": 315,
        "y": 495,
        "w": 125,
        "h": 22,
        "rangeY": 82,
        "speed": 1.75,
        "phase": 3.14
      }
    ]
  },
  {
    "id": 159,
    "world": 15,
    "title": "Broadside",
    "inkBudget": 428,
    "star3": 181,
    "star2": 96,
    "platforms": [],
    "veggies": [
      {
        "type": "tomato",
        "x": 167,
        "y": 459
      },
      {
        "type": "chili",
        "x": 283,
        "y": 462
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hintMaterial": "bounce",
    "hint": [
      {
        "x": 179,
        "y": 176
      },
      {
        "x": 208,
        "y": 124
      },
      {
        "x": 272,
        "y": 130
      },
      {
        "x": 322,
        "y": 165
      }
    ],
    "movingPlatforms": [
      {
        "x": 225,
        "y": 495,
        "w": 190,
        "h": 22,
        "rangeX": 88,
        "speed": 1.75,
        "lip": true,
        "dividers": [-28, 28]
      }
    ],
    "pots": [
      {
        "x": 105,
        "y": 660,
        "w": 100,
        "h": 58
      },
      {
        "x": 345,
        "y": 660,
        "w": 100,
        "h": 58
      }
    ],
    "bombs": [
      {
        "x": 225,
        "y": 462
      }
    ]
  },
  {
    "id": 160,
    "world": 15,
    "title": "Captain Panic!",
    "inkBudget": 439,
    "star3": 184,
    "star2": 98,
    "platforms": [
      {
        "x": 141,
        "y": 578,
        "w": 12,
        "h": 30
      },
      {
        "x": 309,
        "y": 578,
        "w": 12,
        "h": 30
      },
      {
        "x": 225,
        "y": 665,
        "w": 370,
        "h": 26,
        "style": "wood"
      },
      {
        "x": 120,
        "y": 465,
        "w": 115,
        "h": 22,
        "angle": 15,
        "style": "wood",
        "lip": true
      },
      {
        "x": 330,
        "y": 465,
        "w": 115,
        "h": 22,
        "angle": -15,
        "style": "wood",
        "lip": true
      }
    ],
    "veggies": [
      {
        "type": "onion",
        "x": 100,
        "y": 419
      },
      {
        "type": "tomato",
        "x": 350,
        "y": 418
      },
      {
        "type": "chili",
        "x": 172,
        "y": 630
      },
      {
        "type": "onion",
        "x": 225,
        "y": 628
      },
      {
        "type": "onion",
        "x": 278,
        "y": 628
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 310
      },
      {
        "x": 140,
        "y": 515
      },
      {
        "x": 310,
        "y": 515
      }
    ],
    "hintMaterial": "bounce",
    "hint": [
      {
        "x": 145,
        "y": 252
      },
      {
        "x": 227,
        "y": 200
      }
    ],
    "seesaws": [
      {
        "x": 225,
        "y": 555,
        "w": 195,
        "h": 16
      }
    ],
    "bombs": [
      {
        "x": 225,
        "y": 525
      }
    ],
    "jellies": [
      {
        "x": 80,
        "y": 640,
        "w": 68,
        "h": 20,
        "color": "#2EE5B5"
      },
      {
        "x": 370,
        "y": 640,
        "w": 68,
        "h": 20,
        "color": "#2EE5B5"
      }
    ]
  },
  {
    "id": 161,
    "world": 16,
    "title": "Orbit Drop",
    "inkBudget": 344,
    "star3": 158,
    "star2": 80,
    "platforms": [
      {
        "x": 225,
        "y": 650,
        "w": 350,
        "h": 26,
        "style": "grill"
      },
      {
        "x": 225,
        "y": 470,
        "w": 140,
        "h": 22,
        "style": "grill"
      }
    ],
    "veggies": [
      {
        "type": "chili",
        "x": 195,
        "y": 437
      },
      {
        "type": "onion",
        "x": 255,
        "y": 435
      },
      {
        "type": "tomato",
        "x": 120,
        "y": 612
      },
      {
        "type": "chili",
        "x": 330,
        "y": 615
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hint": [
      {
        "x": 125,
        "y": 386
      },
      {
        "x": 104,
        "y": 199
      },
      {
        "x": 321,
        "y": 230
      },
      {
        "x": 324,
        "y": 437
      }
    ]
  },
  {
    "id": 162,
    "world": 16,
    "title": "Comet Ramp",
    "inkBudget": 355,
    "star3": 161,
    "star2": 82,
    "platforms": [
      {
        "x": 120,
        "y": 470,
        "w": 135,
        "h": 22,
        "angle": 16,
        "style": "grill",
        "lip": true
      },
      {
        "x": 330,
        "y": 470,
        "w": 135,
        "h": 22,
        "angle": -16,
        "style": "grill",
        "lip": true
      },
      {
        "x": 225,
        "y": 655,
        "w": 230,
        "h": 26,
        "style": "grill"
      }
    ],
    "veggies": [
      {
        "type": "tomato",
        "x": 100,
        "y": 423
      },
      {
        "type": "chili",
        "x": 350,
        "y": 426
      },
      {
        "type": "onion",
        "x": 185,
        "y": 618
      },
      {
        "type": "tomato",
        "x": 265,
        "y": 617
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hintMaterial": "bounce",
    "hint": [
      {
        "x": 47,
        "y": 140
      },
      {
        "x": 370,
        "y": 210
      }
    ]
  },
  {
    "id": 163,
    "world": 16,
    "title": "Meteor Boom",
    "inkBudget": 366,
    "star3": 164,
    "star2": 84,
    "platforms": [
      {
        "x": 225,
        "y": 645,
        "w": 360,
        "h": 26,
        "style": "grill"
      }
    ],
    "veggies": [
      {
        "type": "onion",
        "x": 95,
        "y": 608
      },
      {
        "type": "tomato",
        "x": 225,
        "y": 607
      },
      {
        "type": "chili",
        "x": 355,
        "y": 610
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hint": [
      {
        "x": 140,
        "y": 245
      },
      {
        "x": 200,
        "y": 245
      }
    ],
    "bombs": [
      {
        "x": 165,
        "y": 610
      },
      {
        "x": 285,
        "y": 610
      }
    ]
  },
  {
    "id": 164,
    "world": 16,
    "title": "Lunar Seesaw",
    "inkBudget": 377,
    "star3": 167,
    "star2": 86,
    "platforms": [
      {
        "x": 118,
        "y": 566,
        "w": 12,
        "h": 36
      },
      {
        "x": 225,
        "y": 665,
        "w": 350,
        "h": 24,
        "style": "grill"
      }
    ],
    "veggies": [
      {
        "type": "chili",
        "x": 300,
        "y": 510
      },
      {
        "type": "onion",
        "x": 120,
        "y": 629
      },
      {
        "type": "tomato",
        "x": 330,
        "y": 628
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hintMaterial": "bounce",
    "hint": [
      {
        "x": 171,
        "y": 311
      },
      {
        "x": 161,
        "y": 214
      },
      {
        "x": 369,
        "y": 202
      },
      {
        "x": 333,
        "y": 228
      }
    ],
    "seesaws": [
      {
        "x": 225,
        "y": 540,
        "w": 235,
        "h": 16
      }
    ],
    "bombs": [
      {
        "x": 150,
        "y": 510
      }
    ]
  },
  {
    "id": 165,
    "world": 16,
    "title": "Plasma Bounce",
    "inkBudget": 388,
    "star3": 170,
    "star2": 88,
    "platforms": [
      {
        "x": 225,
        "y": 655,
        "w": 300,
        "h": 26,
        "style": "grill"
      }
    ],
    "veggies": [
      {
        "type": "tomato",
        "x": 135,
        "y": 617
      },
      {
        "type": "chili",
        "x": 315,
        "y": 620
      },
      {
        "type": "onion",
        "x": 225,
        "y": 571
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hintMaterial": "anvil",
    "hint": [
      {
        "x": 112,
        "y": 203
      },
      {
        "x": 287,
        "y": 117
      }
    ],
    "jellies": [
      {
        "x": 90,
        "y": 500,
        "w": 78,
        "h": 22,
        "angle": 30,
        "color": "#2EE5B5"
      },
      {
        "x": 360,
        "y": 500,
        "w": 78,
        "h": 22,
        "angle": -30,
        "color": "#2EE5B5"
      }
    ],
    "crates": [
      {
        "x": 225,
        "y": 617,
        "w": 46,
        "h": 46
      }
    ]
  },
  {
    "id": 166,
    "world": 16,
    "title": "Pod Guard",
    "inkBudget": 399,
    "star3": 173,
    "star2": 90,
    "platforms": [
      {
        "x": 225,
        "y": 650,
        "w": 350,
        "h": 26,
        "style": "grill"
      },
      {
        "x": 155,
        "y": 535,
        "w": 22,
        "h": 185,
        "style": "grill"
      },
      {
        "x": 295,
        "y": 535,
        "w": 22,
        "h": 185,
        "style": "grill"
      }
    ],
    "veggies": [
      {
        "type": "onion",
        "x": 95,
        "y": 613
      },
      {
        "type": "tomato",
        "x": 355,
        "y": 612
      }
    ],
    "coins": [
      {
        "x": 95,
        "y": 380
      },
      {
        "x": 355,
        "y": 380
      }
    ],
    "hintMaterial": "bounce",
    "hint": [
      {
        "x": 103,
        "y": 267
      },
      {
        "x": 68,
        "y": 128
      },
      {
        "x": 337,
        "y": 122
      },
      {
        "x": 379,
        "y": 321
      }
    ],
    "eggs": [
      {
        "x": 225,
        "y": 616
      }
    ]
  },
  {
    "id": 167,
    "world": 16,
    "title": "Cargo Bay",
    "inkBudget": 410,
    "star3": 176,
    "star2": 92,
    "platforms": [
      {
        "x": 225,
        "y": 655,
        "w": 360,
        "h": 26,
        "style": "grill"
      }
    ],
    "veggies": [
      {
        "type": "chili",
        "x": 90,
        "y": 620
      },
      {
        "type": "onion",
        "x": 155,
        "y": 571
      },
      {
        "type": "tomato",
        "x": 295,
        "y": 570
      },
      {
        "type": "chili",
        "x": 360,
        "y": 620
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hint": [
      {
        "x": 123,
        "y": 321
      },
      {
        "x": 417,
        "y": 116
      }
    ],
    "crates": [
      {
        "x": 155,
        "y": 617,
        "w": 46,
        "h": 46
      },
      {
        "x": 295,
        "y": 617,
        "w": 46,
        "h": 46
      }
    ],
    "bombs": [
      {
        "x": 225,
        "y": 620
      }
    ]
  },
  {
    "id": 168,
    "world": 16,
    "title": "Zero-G Lift",
    "inkBudget": 421,
    "star3": 179,
    "star2": 94,
    "platforms": [],
    "veggies": [
      {
        "type": "tomato",
        "x": 135,
        "y": 459
      },
      {
        "type": "chili",
        "x": 315,
        "y": 462
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hint": [
      {
        "x": 95,
        "y": 240
      },
      {
        "x": 355,
        "y": 240
      }
    ],
    "movingPlatforms": [
      {
        "x": 135,
        "y": 495,
        "w": 125,
        "h": 22,
        "rangeY": 82,
        "speed": 1.81
      },
      {
        "x": 315,
        "y": 495,
        "w": 125,
        "h": 22,
        "rangeY": 82,
        "speed": 1.81,
        "phase": 3.14
      }
    ]
  },
  {
    "id": 169,
    "world": 16,
    "title": "Star Gate",
    "inkBudget": 432,
    "star3": 182,
    "star2": 96,
    "platforms": [],
    "veggies": [
      {
        "type": "onion",
        "x": 167,
        "y": 460
      },
      {
        "type": "tomato",
        "x": 283,
        "y": 459
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hintMaterial": "bounce",
    "hint": [
      {
        "x": 179,
        "y": 176
      },
      {
        "x": 208,
        "y": 124
      },
      {
        "x": 272,
        "y": 130
      },
      {
        "x": 322,
        "y": 165
      }
    ],
    "movingPlatforms": [
      {
        "x": 225,
        "y": 495,
        "w": 190,
        "h": 22,
        "rangeX": 88,
        "speed": 1.81,
        "lip": true,
        "dividers": [-28, 28]
      }
    ],
    "pots": [
      {
        "x": 105,
        "y": 660,
        "w": 100,
        "h": 58
      },
      {
        "x": 345,
        "y": 660,
        "w": 100,
        "h": 58
      }
    ],
    "bombs": [
      {
        "x": 225,
        "y": 462
      }
    ]
  },
  {
    "id": 170,
    "world": 16,
    "title": "Cosmic Smash!",
    "inkBudget": 443,
    "star3": 185,
    "star2": 98,
    "platforms": [
      {
        "x": 141,
        "y": 578,
        "w": 12,
        "h": 30
      },
      {
        "x": 309,
        "y": 578,
        "w": 12,
        "h": 30
      },
      {
        "x": 225,
        "y": 665,
        "w": 370,
        "h": 26,
        "style": "grill"
      },
      {
        "x": 120,
        "y": 465,
        "w": 115,
        "h": 22,
        "angle": 15,
        "style": "grill",
        "lip": true
      },
      {
        "x": 330,
        "y": 465,
        "w": 115,
        "h": 22,
        "angle": -15,
        "style": "grill",
        "lip": true
      }
    ],
    "veggies": [
      {
        "type": "chili",
        "x": 100,
        "y": 421
      },
      {
        "type": "onion",
        "x": 350,
        "y": 419
      },
      {
        "type": "tomato",
        "x": 172,
        "y": 627
      },
      {
        "type": "chili",
        "x": 225,
        "y": 630
      },
      {
        "type": "chili",
        "x": 278,
        "y": 630
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 310
      },
      {
        "x": 140,
        "y": 515
      },
      {
        "x": 310,
        "y": 515
      }
    ],
    "hintMaterial": "bounce",
    "hint": [
      {
        "x": 145,
        "y": 252
      },
      {
        "x": 227,
        "y": 200
      }
    ],
    "seesaws": [
      {
        "x": 225,
        "y": 555,
        "w": 195,
        "h": 16
      }
    ],
    "bombs": [
      {
        "x": 225,
        "y": 525
      }
    ],
    "jellies": [
      {
        "x": 80,
        "y": 640,
        "w": 68,
        "h": 20,
        "color": "#B388FF"
      },
      {
        "x": 370,
        "y": 640,
        "w": 68,
        "h": 20,
        "color": "#B388FF"
      }
    ]
  },
  {
    "id": 171,
    "world": 17,
    "title": "Vine Drop",
    "inkBudget": 348,
    "star3": 158,
    "star2": 80,
    "platforms": [
      {
        "x": 225,
        "y": 650,
        "w": 350,
        "h": 26,
        "style": "wood"
      },
      {
        "x": 225,
        "y": 470,
        "w": 140,
        "h": 22,
        "style": "wood"
      }
    ],
    "veggies": [
      {
        "type": "tomato",
        "x": 195,
        "y": 434
      },
      {
        "type": "chili",
        "x": 255,
        "y": 437
      },
      {
        "type": "onion",
        "x": 120,
        "y": 613
      },
      {
        "type": "tomato",
        "x": 330,
        "y": 612
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hint": [
      {
        "x": 125,
        "y": 386
      },
      {
        "x": 104,
        "y": 199
      },
      {
        "x": 321,
        "y": 230
      },
      {
        "x": 324,
        "y": 437
      }
    ]
  },
  {
    "id": 172,
    "world": 17,
    "title": "Bamboo Ramp",
    "inkBudget": 359,
    "star3": 161,
    "star2": 82,
    "platforms": [
      {
        "x": 120,
        "y": 470,
        "w": 135,
        "h": 22,
        "angle": 16,
        "style": "wood",
        "lip": true
      },
      {
        "x": 330,
        "y": 470,
        "w": 135,
        "h": 22,
        "angle": -16,
        "style": "wood",
        "lip": true
      },
      {
        "x": 225,
        "y": 655,
        "w": 230,
        "h": 26,
        "style": "wood"
      }
    ],
    "veggies": [
      {
        "type": "onion",
        "x": 100,
        "y": 424
      },
      {
        "type": "tomato",
        "x": 350,
        "y": 423
      },
      {
        "type": "chili",
        "x": 185,
        "y": 620
      },
      {
        "type": "onion",
        "x": 265,
        "y": 618
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hintMaterial": "bounce",
    "hint": [
      {
        "x": 47,
        "y": 140
      },
      {
        "x": 370,
        "y": 210
      }
    ]
  },
  {
    "id": 173,
    "world": 17,
    "title": "Tiki Boom",
    "inkBudget": 370,
    "star3": 164,
    "star2": 84,
    "platforms": [
      {
        "x": 225,
        "y": 645,
        "w": 360,
        "h": 26,
        "style": "wood"
      }
    ],
    "veggies": [
      {
        "type": "chili",
        "x": 95,
        "y": 610
      },
      {
        "type": "onion",
        "x": 225,
        "y": 608
      },
      {
        "type": "tomato",
        "x": 355,
        "y": 607
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hint": [
      {
        "x": 140,
        "y": 245
      },
      {
        "x": 200,
        "y": 245
      }
    ],
    "bombs": [
      {
        "x": 165,
        "y": 610
      },
      {
        "x": 285,
        "y": 610
      }
    ]
  },
  {
    "id": 174,
    "world": 17,
    "title": "Log Seesaw",
    "inkBudget": 381,
    "star3": 167,
    "star2": 86,
    "platforms": [
      {
        "x": 118,
        "y": 566,
        "w": 12,
        "h": 36
      },
      {
        "x": 225,
        "y": 665,
        "w": 350,
        "h": 24,
        "style": "wood"
      }
    ],
    "veggies": [
      {
        "type": "tomato",
        "x": 300,
        "y": 507
      },
      {
        "type": "chili",
        "x": 120,
        "y": 631
      },
      {
        "type": "onion",
        "x": 330,
        "y": 629
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hintMaterial": "bounce",
    "hint": [
      {
        "x": 171,
        "y": 311
      },
      {
        "x": 161,
        "y": 214
      },
      {
        "x": 369,
        "y": 202
      },
      {
        "x": 333,
        "y": 228
      }
    ],
    "seesaws": [
      {
        "x": 225,
        "y": 540,
        "w": 235,
        "h": 16
      }
    ],
    "bombs": [
      {
        "x": 150,
        "y": 510
      }
    ]
  },
  {
    "id": 175,
    "world": 17,
    "title": "Leaf Bounce",
    "inkBudget": 392,
    "star3": 170,
    "star2": 88,
    "platforms": [
      {
        "x": 225,
        "y": 655,
        "w": 300,
        "h": 26,
        "style": "wood"
      }
    ],
    "veggies": [
      {
        "type": "onion",
        "x": 135,
        "y": 618
      },
      {
        "type": "tomato",
        "x": 315,
        "y": 617
      },
      {
        "type": "chili",
        "x": 225,
        "y": 573
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hintMaterial": "anvil",
    "hint": [
      {
        "x": 112,
        "y": 203
      },
      {
        "x": 287,
        "y": 117
      }
    ],
    "jellies": [
      {
        "x": 90,
        "y": 500,
        "w": 78,
        "h": 22,
        "angle": 30,
        "color": "#B388FF"
      },
      {
        "x": 360,
        "y": 500,
        "w": 78,
        "h": 22,
        "angle": -30,
        "color": "#B388FF"
      }
    ],
    "crates": [
      {
        "x": 225,
        "y": 617,
        "w": 46,
        "h": 46
      }
    ]
  },
  {
    "id": 176,
    "world": 17,
    "title": "Totem Guard",
    "inkBudget": 403,
    "star3": 173,
    "star2": 90,
    "platforms": [
      {
        "x": 225,
        "y": 650,
        "w": 350,
        "h": 26,
        "style": "wood"
      },
      {
        "x": 155,
        "y": 535,
        "w": 22,
        "h": 185,
        "style": "wood"
      },
      {
        "x": 295,
        "y": 535,
        "w": 22,
        "h": 185,
        "style": "wood"
      }
    ],
    "veggies": [
      {
        "type": "chili",
        "x": 95,
        "y": 615
      },
      {
        "type": "onion",
        "x": 355,
        "y": 613
      }
    ],
    "coins": [
      {
        "x": 95,
        "y": 380
      },
      {
        "x": 355,
        "y": 380
      }
    ],
    "hintMaterial": "bounce",
    "hint": [
      {
        "x": 103,
        "y": 267
      },
      {
        "x": 68,
        "y": 128
      },
      {
        "x": 337,
        "y": 122
      },
      {
        "x": 379,
        "y": 321
      }
    ],
    "eggs": [
      {
        "x": 225,
        "y": 616
      }
    ]
  },
  {
    "id": 177,
    "world": 17,
    "title": "Camp Stack",
    "inkBudget": 414,
    "star3": 176,
    "star2": 92,
    "platforms": [
      {
        "x": 225,
        "y": 655,
        "w": 360,
        "h": 26,
        "style": "wood"
      }
    ],
    "veggies": [
      {
        "type": "tomato",
        "x": 90,
        "y": 617
      },
      {
        "type": "chili",
        "x": 155,
        "y": 573
      },
      {
        "type": "onion",
        "x": 295,
        "y": 571
      },
      {
        "type": "tomato",
        "x": 360,
        "y": 617
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hint": [
      {
        "x": 123,
        "y": 321
      },
      {
        "x": 417,
        "y": 116
      }
    ],
    "crates": [
      {
        "x": 155,
        "y": 617,
        "w": 46,
        "h": 46
      },
      {
        "x": 295,
        "y": 617,
        "w": 46,
        "h": 46
      }
    ],
    "bombs": [
      {
        "x": 225,
        "y": 620
      }
    ]
  },
  {
    "id": 178,
    "world": 17,
    "title": "Canopy Lift",
    "inkBudget": 425,
    "star3": 179,
    "star2": 94,
    "platforms": [],
    "veggies": [
      {
        "type": "onion",
        "x": 135,
        "y": 460
      },
      {
        "type": "tomato",
        "x": 315,
        "y": 459
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hint": [
      {
        "x": 95,
        "y": 240
      },
      {
        "x": 355,
        "y": 240
      }
    ],
    "movingPlatforms": [
      {
        "x": 135,
        "y": 495,
        "w": 125,
        "h": 22,
        "rangeY": 82,
        "speed": 1.87
      },
      {
        "x": 315,
        "y": 495,
        "w": 125,
        "h": 22,
        "rangeY": 82,
        "speed": 1.87,
        "phase": 3.14
      }
    ]
  },
  {
    "id": 179,
    "world": 17,
    "title": "Temple Trap",
    "inkBudget": 436,
    "star3": 182,
    "star2": 96,
    "platforms": [],
    "veggies": [
      {
        "type": "chili",
        "x": 167,
        "y": 462
      },
      {
        "type": "onion",
        "x": 283,
        "y": 460
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hintMaterial": "bounce",
    "hint": [
      {
        "x": 179,
        "y": 176
      },
      {
        "x": 208,
        "y": 124
      },
      {
        "x": 272,
        "y": 130
      },
      {
        "x": 322,
        "y": 165
      }
    ],
    "movingPlatforms": [
      {
        "x": 225,
        "y": 495,
        "w": 190,
        "h": 22,
        "rangeX": 88,
        "speed": 1.87,
        "lip": true,
        "dividers": [-28, 28]
      }
    ],
    "pots": [
      {
        "x": 105,
        "y": 660,
        "w": 100,
        "h": 58
      },
      {
        "x": 345,
        "y": 660,
        "w": 100,
        "h": 58
      }
    ],
    "bombs": [
      {
        "x": 225,
        "y": 462
      }
    ]
  },
  {
    "id": 180,
    "world": 17,
    "title": "Jungle King!",
    "inkBudget": 447,
    "star3": 185,
    "star2": 98,
    "platforms": [
      {
        "x": 141,
        "y": 578,
        "w": 12,
        "h": 30
      },
      {
        "x": 309,
        "y": 578,
        "w": 12,
        "h": 30
      },
      {
        "x": 225,
        "y": 665,
        "w": 370,
        "h": 26,
        "style": "wood"
      },
      {
        "x": 120,
        "y": 465,
        "w": 115,
        "h": 22,
        "angle": 15,
        "style": "wood",
        "lip": true
      },
      {
        "x": 330,
        "y": 465,
        "w": 115,
        "h": 22,
        "angle": -15,
        "style": "wood",
        "lip": true
      }
    ],
    "veggies": [
      {
        "type": "tomato",
        "x": 100,
        "y": 418
      },
      {
        "type": "chili",
        "x": 350,
        "y": 421
      },
      {
        "type": "onion",
        "x": 172,
        "y": 628
      },
      {
        "type": "tomato",
        "x": 225,
        "y": 627
      },
      {
        "type": "tomato",
        "x": 278,
        "y": 627
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 310
      },
      {
        "x": 140,
        "y": 515
      },
      {
        "x": 310,
        "y": 515
      }
    ],
    "hintMaterial": "bounce",
    "hint": [
      {
        "x": 145,
        "y": 252
      },
      {
        "x": 227,
        "y": 200
      }
    ],
    "seesaws": [
      {
        "x": 225,
        "y": 555,
        "w": 195,
        "h": 16
      }
    ],
    "bombs": [
      {
        "x": 225,
        "y": 525
      }
    ],
    "jellies": [
      {
        "x": 80,
        "y": 640,
        "w": 68,
        "h": 20,
        "color": "#FF6EC7"
      },
      {
        "x": 370,
        "y": 640,
        "w": 68,
        "h": 20,
        "color": "#FF6EC7"
      }
    ]
  },
  {
    "id": 181,
    "world": 18,
    "title": "Frost Drop",
    "inkBudget": 352,
    "star3": 159,
    "star2": 80,
    "platforms": [
      {
        "x": 225,
        "y": 650,
        "w": 350,
        "h": 26,
        "style": "marble"
      },
      {
        "x": 225,
        "y": 470,
        "w": 140,
        "h": 22,
        "style": "marble"
      }
    ],
    "veggies": [
      {
        "type": "onion",
        "x": 195,
        "y": 435
      },
      {
        "type": "tomato",
        "x": 255,
        "y": 434
      },
      {
        "type": "chili",
        "x": 120,
        "y": 615
      },
      {
        "type": "onion",
        "x": 330,
        "y": 613
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hint": [
      {
        "x": 125,
        "y": 386
      },
      {
        "x": 104,
        "y": 199
      },
      {
        "x": 321,
        "y": 230
      },
      {
        "x": 324,
        "y": 437
      }
    ]
  },
  {
    "id": 182,
    "world": 18,
    "title": "Slope Ramp",
    "inkBudget": 363,
    "star3": 162,
    "star2": 82,
    "platforms": [
      {
        "x": 120,
        "y": 470,
        "w": 135,
        "h": 22,
        "angle": 16,
        "style": "marble",
        "lip": true
      },
      {
        "x": 330,
        "y": 470,
        "w": 135,
        "h": 22,
        "angle": -16,
        "style": "marble",
        "lip": true
      },
      {
        "x": 225,
        "y": 655,
        "w": 230,
        "h": 26,
        "style": "marble"
      }
    ],
    "veggies": [
      {
        "type": "chili",
        "x": 100,
        "y": 426
      },
      {
        "type": "onion",
        "x": 350,
        "y": 424
      },
      {
        "type": "tomato",
        "x": 185,
        "y": 617
      },
      {
        "type": "chili",
        "x": 265,
        "y": 620
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hintMaterial": "bounce",
    "hint": [
      {
        "x": 47,
        "y": 140
      },
      {
        "x": 370,
        "y": 210
      }
    ]
  },
  {
    "id": 183,
    "world": 18,
    "title": "Snowball Boom",
    "inkBudget": 374,
    "star3": 165,
    "star2": 84,
    "platforms": [
      {
        "x": 225,
        "y": 645,
        "w": 360,
        "h": 26,
        "style": "marble"
      }
    ],
    "veggies": [
      {
        "type": "tomato",
        "x": 95,
        "y": 607
      },
      {
        "type": "chili",
        "x": 225,
        "y": 610
      },
      {
        "type": "onion",
        "x": 355,
        "y": 608
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hint": [
      {
        "x": 140,
        "y": 245
      },
      {
        "x": 200,
        "y": 245
      }
    ],
    "bombs": [
      {
        "x": 165,
        "y": 610
      },
      {
        "x": 285,
        "y": 610
      }
    ]
  },
  {
    "id": 184,
    "world": 18,
    "title": "Sled Seesaw",
    "inkBudget": 385,
    "star3": 168,
    "star2": 86,
    "platforms": [
      {
        "x": 118,
        "y": 566,
        "w": 12,
        "h": 36
      },
      {
        "x": 225,
        "y": 665,
        "w": 350,
        "h": 24,
        "style": "marble"
      }
    ],
    "veggies": [
      {
        "type": "onion",
        "x": 300,
        "y": 508
      },
      {
        "type": "tomato",
        "x": 120,
        "y": 628
      },
      {
        "type": "chili",
        "x": 330,
        "y": 631
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hintMaterial": "bounce",
    "hint": [
      {
        "x": 171,
        "y": 311
      },
      {
        "x": 161,
        "y": 214
      },
      {
        "x": 369,
        "y": 202
      },
      {
        "x": 333,
        "y": 228
      }
    ],
    "seesaws": [
      {
        "x": 225,
        "y": 540,
        "w": 235,
        "h": 16
      }
    ],
    "bombs": [
      {
        "x": 150,
        "y": 510
      }
    ]
  },
  {
    "id": 185,
    "world": 18,
    "title": "Ice Bounce",
    "inkBudget": 396,
    "star3": 171,
    "star2": 88,
    "platforms": [
      {
        "x": 225,
        "y": 655,
        "w": 300,
        "h": 26,
        "style": "marble"
      }
    ],
    "veggies": [
      {
        "type": "chili",
        "x": 135,
        "y": 620
      },
      {
        "type": "onion",
        "x": 315,
        "y": 618
      },
      {
        "type": "tomato",
        "x": 225,
        "y": 570
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hintMaterial": "anvil",
    "hint": [
      {
        "x": 112,
        "y": 203
      },
      {
        "x": 287,
        "y": 117
      }
    ],
    "jellies": [
      {
        "x": 90,
        "y": 500,
        "w": 78,
        "h": 22,
        "angle": 30,
        "color": "#FF6EC7"
      },
      {
        "x": 360,
        "y": 500,
        "w": 78,
        "h": 22,
        "angle": -30,
        "color": "#FF6EC7"
      }
    ],
    "crates": [
      {
        "x": 225,
        "y": 617,
        "w": 46,
        "h": 46
      }
    ]
  },
  {
    "id": 186,
    "world": 18,
    "title": "Igloo Guard",
    "inkBudget": 407,
    "star3": 174,
    "star2": 90,
    "platforms": [
      {
        "x": 225,
        "y": 650,
        "w": 350,
        "h": 26,
        "style": "marble"
      },
      {
        "x": 155,
        "y": 535,
        "w": 22,
        "h": 185,
        "style": "marble"
      },
      {
        "x": 295,
        "y": 535,
        "w": 22,
        "h": 185,
        "style": "marble"
      }
    ],
    "veggies": [
      {
        "type": "tomato",
        "x": 95,
        "y": 612
      },
      {
        "type": "chili",
        "x": 355,
        "y": 615
      }
    ],
    "coins": [
      {
        "x": 95,
        "y": 380
      },
      {
        "x": 355,
        "y": 380
      }
    ],
    "hintMaterial": "bounce",
    "hint": [
      {
        "x": 103,
        "y": 267
      },
      {
        "x": 68,
        "y": 128
      },
      {
        "x": 337,
        "y": 122
      },
      {
        "x": 379,
        "y": 321
      }
    ],
    "eggs": [
      {
        "x": 225,
        "y": 616
      }
    ]
  },
  {
    "id": 187,
    "world": 18,
    "title": "Cabin Stack",
    "inkBudget": 418,
    "star3": 177,
    "star2": 92,
    "platforms": [
      {
        "x": 225,
        "y": 655,
        "w": 360,
        "h": 26,
        "style": "marble"
      }
    ],
    "veggies": [
      {
        "type": "onion",
        "x": 90,
        "y": 618
      },
      {
        "type": "tomato",
        "x": 155,
        "y": 570
      },
      {
        "type": "chili",
        "x": 295,
        "y": 573
      },
      {
        "type": "onion",
        "x": 360,
        "y": 618
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hint": [
      {
        "x": 123,
        "y": 321
      },
      {
        "x": 417,
        "y": 116
      }
    ],
    "crates": [
      {
        "x": 155,
        "y": 617,
        "w": 46,
        "h": 46
      },
      {
        "x": 295,
        "y": 617,
        "w": 46,
        "h": 46
      }
    ],
    "bombs": [
      {
        "x": 225,
        "y": 620
      }
    ]
  },
  {
    "id": 188,
    "world": 18,
    "title": "Ski Lift",
    "inkBudget": 429,
    "star3": 180,
    "star2": 94,
    "platforms": [],
    "veggies": [
      {
        "type": "chili",
        "x": 135,
        "y": 462
      },
      {
        "type": "onion",
        "x": 315,
        "y": 460
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hint": [
      {
        "x": 95,
        "y": 240
      },
      {
        "x": 355,
        "y": 240
      }
    ],
    "movingPlatforms": [
      {
        "x": 135,
        "y": 495,
        "w": 125,
        "h": 22,
        "rangeY": 82,
        "speed": 1.93
      },
      {
        "x": 315,
        "y": 495,
        "w": 125,
        "h": 22,
        "rangeY": 82,
        "speed": 1.93,
        "phase": 3.14
      }
    ]
  },
  {
    "id": 189,
    "world": 18,
    "title": "Blizzard Pot",
    "inkBudget": 440,
    "star3": 183,
    "star2": 96,
    "platforms": [],
    "veggies": [
      {
        "type": "tomato",
        "x": 167,
        "y": 459
      },
      {
        "type": "chili",
        "x": 283,
        "y": 462
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hintMaterial": "bounce",
    "hint": [
      {
        "x": 179,
        "y": 176
      },
      {
        "x": 208,
        "y": 124
      },
      {
        "x": 272,
        "y": 130
      },
      {
        "x": 322,
        "y": 165
      }
    ],
    "movingPlatforms": [
      {
        "x": 225,
        "y": 495,
        "w": 190,
        "h": 22,
        "rangeX": 88,
        "speed": 1.93,
        "lip": true,
        "dividers": [-28, 28]
      }
    ],
    "pots": [
      {
        "x": 105,
        "y": 660,
        "w": 100,
        "h": 58
      },
      {
        "x": 345,
        "y": 660,
        "w": 100,
        "h": 58
      }
    ],
    "bombs": [
      {
        "x": 225,
        "y": 462
      }
    ]
  },
  {
    "id": 190,
    "world": 18,
    "title": "Alpine Finale!",
    "inkBudget": 451,
    "star3": 186,
    "star2": 98,
    "platforms": [
      {
        "x": 141,
        "y": 578,
        "w": 12,
        "h": 30
      },
      {
        "x": 309,
        "y": 578,
        "w": 12,
        "h": 30
      },
      {
        "x": 225,
        "y": 665,
        "w": 370,
        "h": 26,
        "style": "marble"
      },
      {
        "x": 120,
        "y": 465,
        "w": 115,
        "h": 22,
        "angle": 15,
        "style": "marble",
        "lip": true
      },
      {
        "x": 330,
        "y": 465,
        "w": 115,
        "h": 22,
        "angle": -15,
        "style": "marble",
        "lip": true
      }
    ],
    "veggies": [
      {
        "type": "onion",
        "x": 100,
        "y": 419
      },
      {
        "type": "tomato",
        "x": 350,
        "y": 418
      },
      {
        "type": "chili",
        "x": 172,
        "y": 630
      },
      {
        "type": "onion",
        "x": 225,
        "y": 628
      },
      {
        "type": "onion",
        "x": 278,
        "y": 628
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 310
      },
      {
        "x": 140,
        "y": 515
      },
      {
        "x": 310,
        "y": 515
      }
    ],
    "hintMaterial": "bounce",
    "hint": [
      {
        "x": 145,
        "y": 252
      },
      {
        "x": 227,
        "y": 200
      }
    ],
    "seesaws": [
      {
        "x": 225,
        "y": 555,
        "w": 195,
        "h": 16
      }
    ],
    "bombs": [
      {
        "x": 225,
        "y": 525
      }
    ],
    "jellies": [
      {
        "x": 80,
        "y": 640,
        "w": 68,
        "h": 20,
        "color": "#6FD3FF"
      },
      {
        "x": 370,
        "y": 640,
        "w": 68,
        "h": 20,
        "color": "#6FD3FF"
      }
    ]
  },
  {
    "id": 191,
    "world": 19,
    "title": "Apex Drop",
    "inkBudget": 356,
    "star3": 159,
    "star2": 80,
    "platforms": [
      {
        "x": 225,
        "y": 650,
        "w": 350,
        "h": 26,
        "style": "grill"
      },
      {
        "x": 225,
        "y": 470,
        "w": 140,
        "h": 22,
        "style": "grill"
      }
    ],
    "veggies": [
      {
        "type": "chili",
        "x": 195,
        "y": 437
      },
      {
        "type": "onion",
        "x": 255,
        "y": 435
      },
      {
        "type": "tomato",
        "x": 120,
        "y": 612
      },
      {
        "type": "chili",
        "x": 330,
        "y": 615
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hint": [
      {
        "x": 125,
        "y": 386
      },
      {
        "x": 104,
        "y": 199
      },
      {
        "x": 321,
        "y": 230
      },
      {
        "x": 324,
        "y": 437
      }
    ]
  },
  {
    "id": 192,
    "world": 19,
    "title": "Crown Ramp",
    "inkBudget": 367,
    "star3": 162,
    "star2": 82,
    "platforms": [
      {
        "x": 120,
        "y": 470,
        "w": 135,
        "h": 22,
        "angle": 16,
        "style": "grill",
        "lip": true
      },
      {
        "x": 330,
        "y": 470,
        "w": 135,
        "h": 22,
        "angle": -16,
        "style": "grill",
        "lip": true
      },
      {
        "x": 225,
        "y": 655,
        "w": 230,
        "h": 26,
        "style": "grill"
      }
    ],
    "veggies": [
      {
        "type": "tomato",
        "x": 100,
        "y": 423
      },
      {
        "type": "chili",
        "x": 350,
        "y": 426
      },
      {
        "type": "onion",
        "x": 185,
        "y": 618
      },
      {
        "type": "tomato",
        "x": 265,
        "y": 617
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hintMaterial": "bounce",
    "hint": [
      {
        "x": 47,
        "y": 140
      },
      {
        "x": 370,
        "y": 210
      }
    ]
  },
  {
    "id": 193,
    "world": 19,
    "title": "Titan Boom",
    "inkBudget": 378,
    "star3": 165,
    "star2": 84,
    "platforms": [
      {
        "x": 225,
        "y": 645,
        "w": 360,
        "h": 26,
        "style": "grill"
      }
    ],
    "veggies": [
      {
        "type": "onion",
        "x": 95,
        "y": 608
      },
      {
        "type": "tomato",
        "x": 225,
        "y": 607
      },
      {
        "type": "chili",
        "x": 355,
        "y": 610
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hint": [
      {
        "x": 140,
        "y": 245
      },
      {
        "x": 200,
        "y": 245
      }
    ],
    "bombs": [
      {
        "x": 165,
        "y": 610
      },
      {
        "x": 285,
        "y": 610
      }
    ]
  },
  {
    "id": 194,
    "world": 19,
    "title": "Omega Seesaw",
    "inkBudget": 389,
    "star3": 168,
    "star2": 86,
    "platforms": [
      {
        "x": 118,
        "y": 566,
        "w": 12,
        "h": 36
      },
      {
        "x": 225,
        "y": 665,
        "w": 350,
        "h": 24,
        "style": "grill"
      }
    ],
    "veggies": [
      {
        "type": "chili",
        "x": 300,
        "y": 510
      },
      {
        "type": "onion",
        "x": 120,
        "y": 629
      },
      {
        "type": "tomato",
        "x": 330,
        "y": 628
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hintMaterial": "bounce",
    "hint": [
      {
        "x": 171,
        "y": 311
      },
      {
        "x": 161,
        "y": 214
      },
      {
        "x": 369,
        "y": 202
      },
      {
        "x": 333,
        "y": 228
      }
    ],
    "seesaws": [
      {
        "x": 225,
        "y": 540,
        "w": 235,
        "h": 16
      }
    ],
    "bombs": [
      {
        "x": 150,
        "y": 510
      }
    ]
  },
  {
    "id": 195,
    "world": 19,
    "title": "Gold Bounce",
    "inkBudget": 400,
    "star3": 171,
    "star2": 88,
    "platforms": [
      {
        "x": 225,
        "y": 655,
        "w": 300,
        "h": 26,
        "style": "grill"
      }
    ],
    "veggies": [
      {
        "type": "tomato",
        "x": 135,
        "y": 617
      },
      {
        "type": "chili",
        "x": 315,
        "y": 620
      },
      {
        "type": "onion",
        "x": 225,
        "y": 571
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hintMaterial": "anvil",
    "hint": [
      {
        "x": 112,
        "y": 203
      },
      {
        "x": 287,
        "y": 117
      }
    ],
    "jellies": [
      {
        "x": 90,
        "y": 500,
        "w": 78,
        "h": 22,
        "angle": 30,
        "color": "#6FD3FF"
      },
      {
        "x": 360,
        "y": 500,
        "w": 78,
        "h": 22,
        "angle": -30,
        "color": "#6FD3FF"
      }
    ],
    "crates": [
      {
        "x": 225,
        "y": 617,
        "w": 46,
        "h": 46
      }
    ]
  },
  {
    "id": 196,
    "world": 19,
    "title": "Aegis Guard",
    "inkBudget": 411,
    "star3": 174,
    "star2": 90,
    "platforms": [
      {
        "x": 225,
        "y": 650,
        "w": 350,
        "h": 26,
        "style": "grill"
      },
      {
        "x": 155,
        "y": 535,
        "w": 22,
        "h": 185,
        "style": "grill"
      },
      {
        "x": 295,
        "y": 535,
        "w": 22,
        "h": 185,
        "style": "grill"
      }
    ],
    "veggies": [
      {
        "type": "onion",
        "x": 95,
        "y": 613
      },
      {
        "type": "tomato",
        "x": 355,
        "y": 612
      }
    ],
    "coins": [
      {
        "x": 95,
        "y": 380
      },
      {
        "x": 355,
        "y": 380
      }
    ],
    "hintMaterial": "bounce",
    "hint": [
      {
        "x": 103,
        "y": 267
      },
      {
        "x": 68,
        "y": 128
      },
      {
        "x": 337,
        "y": 122
      },
      {
        "x": 379,
        "y": 321
      }
    ],
    "eggs": [
      {
        "x": 225,
        "y": 616
      }
    ]
  },
  {
    "id": 197,
    "world": 19,
    "title": "Vault Stack",
    "inkBudget": 422,
    "star3": 177,
    "star2": 92,
    "platforms": [
      {
        "x": 225,
        "y": 655,
        "w": 360,
        "h": 26,
        "style": "grill"
      }
    ],
    "veggies": [
      {
        "type": "chili",
        "x": 90,
        "y": 620
      },
      {
        "type": "onion",
        "x": 155,
        "y": 571
      },
      {
        "type": "tomato",
        "x": 295,
        "y": 570
      },
      {
        "type": "chili",
        "x": 360,
        "y": 620
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hint": [
      {
        "x": 123,
        "y": 321
      },
      {
        "x": 417,
        "y": 116
      }
    ],
    "crates": [
      {
        "x": 155,
        "y": 617,
        "w": 46,
        "h": 46
      },
      {
        "x": 295,
        "y": 617,
        "w": 46,
        "h": 46
      }
    ],
    "bombs": [
      {
        "x": 225,
        "y": 620
      }
    ]
  },
  {
    "id": 198,
    "world": 19,
    "title": "Sky Lift",
    "inkBudget": 433,
    "star3": 180,
    "star2": 94,
    "platforms": [],
    "veggies": [
      {
        "type": "tomato",
        "x": 135,
        "y": 459
      },
      {
        "type": "chili",
        "x": 315,
        "y": 462
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hint": [
      {
        "x": 95,
        "y": 240
      },
      {
        "x": 355,
        "y": 240
      }
    ],
    "movingPlatforms": [
      {
        "x": 135,
        "y": 495,
        "w": 125,
        "h": 22,
        "rangeY": 82,
        "speed": 1.99
      },
      {
        "x": 315,
        "y": 495,
        "w": 125,
        "h": 22,
        "rangeY": 82,
        "speed": 1.99,
        "phase": 3.14
      }
    ]
  },
  {
    "id": 199,
    "world": 19,
    "title": "Mythic Pots",
    "inkBudget": 444,
    "star3": 183,
    "star2": 96,
    "platforms": [],
    "veggies": [
      {
        "type": "onion",
        "x": 167,
        "y": 460
      },
      {
        "type": "tomato",
        "x": 283,
        "y": 459
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 335
      }
    ],
    "hintMaterial": "bounce",
    "hint": [
      {
        "x": 179,
        "y": 176
      },
      {
        "x": 208,
        "y": 124
      },
      {
        "x": 272,
        "y": 130
      },
      {
        "x": 322,
        "y": 165
      }
    ],
    "movingPlatforms": [
      {
        "x": 225,
        "y": 495,
        "w": 190,
        "h": 22,
        "rangeX": 88,
        "speed": 1.99,
        "lip": true,
        "dividers": [-28, 28]
      }
    ],
    "pots": [
      {
        "x": 105,
        "y": 660,
        "w": 100,
        "h": 58
      },
      {
        "x": 345,
        "y": 660,
        "w": 100,
        "h": 58
      }
    ],
    "bombs": [
      {
        "x": 225,
        "y": 462
      }
    ]
  },
  {
    "id": 200,
    "world": 19,
    "title": "Level 200 King!",
    "inkBudget": 455,
    "star3": 186,
    "star2": 98,
    "platforms": [
      {
        "x": 141,
        "y": 578,
        "w": 12,
        "h": 30
      },
      {
        "x": 309,
        "y": 578,
        "w": 12,
        "h": 30
      },
      {
        "x": 225,
        "y": 665,
        "w": 370,
        "h": 26,
        "style": "grill"
      },
      {
        "x": 120,
        "y": 465,
        "w": 115,
        "h": 22,
        "angle": 15,
        "style": "grill",
        "lip": true
      },
      {
        "x": 330,
        "y": 465,
        "w": 115,
        "h": 22,
        "angle": -15,
        "style": "grill",
        "lip": true
      }
    ],
    "veggies": [
      {
        "type": "chili",
        "x": 100,
        "y": 421
      },
      {
        "type": "onion",
        "x": 350,
        "y": 419
      },
      {
        "type": "tomato",
        "x": 172,
        "y": 627
      },
      {
        "type": "chili",
        "x": 225,
        "y": 630
      },
      {
        "type": "chili",
        "x": 278,
        "y": 630
      }
    ],
    "coins": [
      {
        "x": 225,
        "y": 310
      },
      {
        "x": 140,
        "y": 515
      },
      {
        "x": 310,
        "y": 515
      }
    ],
    "hintMaterial": "bounce",
    "hint": [
      {
        "x": 145,
        "y": 252
      },
      {
        "x": 227,
        "y": 200
      }
    ],
    "seesaws": [
      {
        "x": 225,
        "y": 555,
        "w": 195,
        "h": 16
      }
    ],
    "bombs": [
      {
        "x": 225,
        "y": 525
      }
    ],
    "jellies": [
      {
        "x": 80,
        "y": 640,
        "w": 68,
        "h": 20,
        "color": "#4FE688"
      },
      {
        "x": 370,
        "y": 640,
        "w": 68,
        "h": 20,
        "color": "#4FE688"
      }
    ]
  }
];

// ==================== EXTENDED WORLDS 21–50 & LEVELS 201–500 ====================
const EXTENDED_WORLD_DEFS = [
  ['Ocean Pier', 'Ocean', '🌊', '#EEF9FF', '#CBEBF8', 'wood'],
  ['Desert Oasis', 'Desert', '🏜️', '#FFF7E6', '#F4DCBA', 'bamboo'],
  ['Volcano Grill', 'Volcano', '🌋', '#FFF0EB', '#F7C9BC', 'grill'],
  ['Neon Arcade', 'Arcade', '🕹️', '#F4EEFF', '#E1D6FF', 'grill'],
  ['Mushroom Glen', 'Forest', '🍄', '#F2FBF0', '#D9EFD3', 'bamboo'],
  ['Honey Hive', 'Honey', '🍯', '#FFFBE8', '#FDE8B0', 'brass'],
  ['Bubble Tea', 'Boba', '🧋', '#FBF2F8', '#ECD8E8', 'marble'],
  ['Cheese Cave', 'Cheese', '🧀', '#FFF9E2', '#F7E1A4', 'brass'],
  ['Ramen Alley', 'Ramen', '🍥', '#FFF2EC', '#F4D5C9', 'bamboo'],
  ['Donut Plaza', 'Donut', '🍩', '#FFF0F5', '#F7D8E5', 'marble'],
  ['Waffle House', 'Waffle', '🧇', '#FFF6E8', '#F2DBC0', 'wood'],
  ['Popcorn Expo', 'Cinema', '🍿', '#FFF8EC', '#F4E4CE', 'brass'],
  ['Picnic Park', 'Picnic', '🧺', '#F1FBF0', '#D6EFD2', 'wood'],
  ['Carnival Fair', 'Fair', '🎡', '#F3F4FF', '#E4E2FF', 'marble'],
  ['Sushi Express', 'Express', '🍱', '#EFF9FA', '#D3ECF0', 'bamboo'],
  ['Hotpot Hall', 'Hotpot', '🍲', '#FFF1EC', '#F5CFC4', 'grill'],
  ['Citrus Grove', 'Citrus', '🍋', '#FFFCE8', '#F7EEB6', 'wood'],
  ['Berry Farm', 'Berry', '🍓', '#FFF1F4', '#F8D4DF', 'marble'],
  ['Cookie Lab', 'Cookie', '🍪', '#FAF4EC', '#EBDAC6', 'wood'],
  ['Pancake Loft', 'Pancake', '🥞', '#FFF6E9', '#F4DFC2', 'brass'],
  ['Bistro Paris', 'Bistro', '🥐', '#FAF5F0', '#ECE0D4', 'marble'],
  ['Spice Bazaar', 'Bazaar', '🌶️', '#FFF0EA', '#F6C9B8', 'grill'],
  ['Tea Garden', 'Tea', '🍵', '#F0FAF4', '#D2ECDD', 'bamboo'],
  ['Taco Truck', 'Truck', '🚚', '#FFF7EA', '#F5DFBE', 'wood'],
  ['Pretzel Town', 'Pretzel', '🥨', '#FAF3EB', '#EBD6C2', 'wood'],
  ['Cupcake Cloud', 'Cupcake', '🧁', '#FFF2F8', '#E5F2FF', 'ice'],
  ['Steak Ranch', 'Ranch', '🥩', '#FAF0EB', '#E8CEC4', 'grill'],
  ['Salad Studio', 'Salad', '🥗', '#F0FBF3', '#D2EFDA', 'bamboo'],
  ['Starlight Chef', 'Star', '⭐', '#F4F2FF', '#FFE9DF', 'ice'],
  ['Legend Arena', 'Legend', '🔥', '#FFF7E8', '#F0DFFF', 'brass'],
  // Worlds 51–100 (Levels 501–1000)
  ['Emerald Kitchen', 'Emerald', '💚', '#EEFBF4', '#C9EED9', 'marble'],
  ['Sunset Patio', 'Patio', '🌅', '#FFF4EA', '#FBD2BE', 'wood'],
  ['Mango Shack', 'Mango', '🥭', '#FFF9E6', '#FFE2A6', 'wood'],
  ['Cherry Blossom', 'Sakura', '🌸', '#FFF2F6', '#FAD5E2', 'marble'],
  ['Maple Diner', 'Maple', '🍁', '#FCF4EA', '#EED1B4', 'wood'],
  ['Coral Reef', 'Coral', '🪸', '#EFFBFF', '#FFDED8', 'ice'],
  ['Saffron Kitchen', 'Saffron', '🧡', '#FFF5E8', '#FAD6B4', 'grill'],
  ['Mint Bistro', 'Mint', '🌿', '#EFFBF7', '#C9EFE2', 'bamboo'],
  ['Berry Carnival', 'Berry2', '🫐', '#F3F2FF', '#E4D8FF', 'marble'],
  ['Peach Orchard', 'Peach', '🍑', '#FFF4EF', '#FAD5C5', 'wood'],
  ['Golden Oven', 'Gold', '🥇', '#FFFBE8', '#FAE5A2', 'brass'],
  ['Lavender Cafe', 'Lavender', '💜', '#F8F2FF', '#E8D8FC', 'marble'],
  ['Bamboo House', 'Bamboo', '🎋', '#F1FBF0', '#D1EBC8', 'bamboo'],
  ['Cinnamon Roll', 'Cinnamon', '🥐', '#FAF2EB', '#E8D0BA', 'wood'],
  ['Tropic Island', 'Tropic', '🏝️', '#EEFBFF', '#C7F2E2', 'bamboo'],
  ['Amber Forge', 'Forge', '⚒️', '#FFF2EB', '#F2C6B2', 'grill'],
  ['Cloud Bakery', 'Cloud', '☁️', '#F4F8FF', '#E2EBFA', 'ice'],
  ['Pistachio Bar', 'Pistachio', '💚', '#F2FAF0', '#D5EBC8', 'marble'],
  ['Cocoa Factory', 'Cocoa', '🍫', '#F8F1EC', '#E0CFC4', 'wood'],
  ['Pineapple Bay', 'Pine', '🍍', '#FFFBE6', '#FCE5A4', 'bamboo'],
  ['Ruby Grill', 'Ruby', '❤️', '#FFF0F2', '#F8CAD2', 'grill'],
  ['Glacier Bar', 'Glacier', '🧊', '#EEF9FF', '#C9E8FA', 'ice'],
  ['Basil Terrace', 'Basil', '🌱', '#F0FAF1', '#CFEBD2', 'bamboo'],
  ['Caramel Loft', 'Caramel', '🍮', '#FFF5EA', '#F2D6B4', 'brass'],
  ['Cosmic Diner', 'Cosmic', '🪐', '#F2F0FF', '#DDD8FA', 'ice'],
  ['Avocado Hub', 'Avo', '🥑', '#F1FAF0', '#D0EBC4', 'bamboo'],
  ['Pretzel Pier', 'Pier', '🥨', '#FAF3EC', '#E9D2BC', 'wood'],
  ['Dragon Wok', 'Dragon', '🐉', '#FFF1EC', '#F7C9BD', 'grill'],
  ['Snowflake Cafe', 'Snow', '🌨️', '#F2FAFF', '#DCEEFB', 'ice'],
  ['Lemonade Stand', 'Lemon', '🍋', '#FFFCE6', '#FAF0A8', 'wood'],
  ['Velvet Lounge', 'Velvet', '🍇', '#F8F0FA', '#EAD2F0', 'marble'],
  ['Copper Pot', 'Copper', '🥘', '#FFF3EA', '#F0CFB8', 'brass'],
  ['Garden Patio', 'Garden', '🌻', '#F5FBF0', '#DCEDC6', 'bamboo'],
  ['Fizz Lab', 'Fizz', '🫧', '#EFFBFF', '#D1EFFA', 'ice'],
  ['Truffle Hall', 'Truffle', '🍄', '#F8F3EE', '#E4D6C8', 'wood'],
  ['Sunrise Grill', 'Sunrise', '🌄', '#FFF4EC', '#FBD4BF', 'grill'],
  ['Prism Bakery', 'Prism', '🌈', '#F6F4FF', '#FFE6F2', 'marble'],
  ['Chai Corner', 'Chai', '🫖', '#FBF4EC', '#EAD3BC', 'wood'],
  ['Cinder Pit', 'Cinder', '🔥', '#FFF0EB', '#F2C4B8', 'grill'],
  ['Melon Plaza', 'Melon', '🍈', '#F0FBF3', '#CFEBD5', 'bamboo'],
  ['Sky Terrace', 'Sky', '🌤️', '#EFF7FF', '#D1E5FA', 'ice'],
  ['Nutty Barn', 'Barn', '🥜', '#FAF3EB', '#E7D1BA', 'wood'],
  ['Jade Kitchen', 'Jade', '🟢', '#EEFBF6', '#C8EBDD', 'bamboo'],
  ['Bonfire Camp', 'Bonfire', '🏕️', '#FFF3EB', '#F5CBB5', 'grill'],
  ['Sugar Spire', 'Spire', '🏰', '#FFF1F7', '#F2D6EC', 'marble'],
  ['Zen Tea Room', 'Zen', '🍵', '#F0FAF5', '#CFE9DC', 'bamboo'],
  ['Titan Forge', 'Titan', '⚡', '#FFF5E8', '#F2D0B2', 'brass'],
  ['Diamond Hall', 'Diamond', '💎', '#EFF9FF', '#E4D9FF', 'ice'],
  ['Crown Summit', 'Summit', '👑', '#FFF9E8', '#F7D8F2', 'brass'],
  ['Millennium 1000', '1000!', '🏆', '#FFFBE8', '#E8D9FF', 'brass'],
];

// Assign distinct materials & ambient motion to all 50 worlds
const WORLD_MATERIALS = ['wood', 'grill', 'marble', 'bamboo', 'ice', 'brass'];
const WORLD_AMBIENTS = ['steam', 'smoke', 'flour', 'confetti', 'lantern', 'sparkle', 'snow', 'breeze'];

const WORLD_STYLE_OVERRIDES = {
  0: { material: 'wood', ambient: 'steam' },
  1: { material: 'grill', ambient: 'smoke' },
  2: { material: 'marble', ambient: 'flour' },
  3: { material: 'wood', ambient: 'confetti' },
  4: { material: 'bamboo', ambient: 'breeze' },
  5: { material: 'grill', ambient: 'sparkle' },
  6: { material: 'bamboo', ambient: 'lantern' },
  7: { material: 'marble', ambient: 'confetti' },
  8: { material: 'ice', ambient: 'snow' },
  9: { material: 'brass', ambient: 'sparkle' },
  10: { material: 'wood', ambient: 'smoke' },
  11: { material: 'grill', ambient: 'steam' },
  12: { material: 'bamboo', ambient: 'steam' },
  13: { material: 'wood', ambient: 'breeze' },
  14: { material: 'wood', ambient: 'steam' },
  15: { material: 'wood', ambient: 'breeze' },
  16: { material: 'ice', ambient: 'sparkle' },
  17: { material: 'bamboo', ambient: 'breeze' },
  18: { material: 'ice', ambient: 'snow' },
  19: { material: 'brass', ambient: 'sparkle' },
};

WORLDS.forEach((w) => {
  const ov = WORLD_STYLE_OVERRIDES[w.id];
  if (ov) {
    w.material = ov.material;
    w.ambient = ov.ambient;
  } else {
    w.material = WORLD_MATERIALS[w.id % WORLD_MATERIALS.length];
    w.ambient = WORLD_AMBIENTS[w.id % WORLD_AMBIENTS.length];
  }
});

const EXT_ADJECTIVES = [
  'Crispy', 'Turbo', 'Golden', 'Spicy', 'Mega', 'Hyper', 'Royal', 'Super', 'Twist', 'Master',
  'Sizzling', 'Bouncy', 'Savory', 'Crunchy', 'Clever', 'Snappy',
];
const EXT_JELLY = ['#FF6EC7', '#2EE5B5', '#FFD147', '#6FD3FF', '#B388FF', '#FF8A3D', '#4FE688'];
const EXT_VEG = ['tomato', 'onion', 'chili'];
const extRad = (t) => (t === 'chili' ? 21 : t === 'onion' ? 23 : 24);

function mirrorPoint(p) {
  return { ...p, x: 450 - p.x };
}

function mirrorLevel(L) {
  const flipArr = (arr) => arr?.map((item) => ({
    ...item,
    x: 450 - item.x,
    ...(item.angle !== undefined ? { angle: -item.angle } : {}),
  }));
  if (L.platforms) L.platforms = flipArr(L.platforms);
  if (L.movingPlatforms) L.movingPlatforms = flipArr(L.movingPlatforms);
  if (L.jellies) L.jellies = flipArr(L.jellies);
  if (L.seesaws) L.seesaws = flipArr(L.seesaws);
  if (L.crates) L.crates = flipArr(L.crates);
  if (L.veggies) L.veggies = flipArr(L.veggies);
  if (L.eggs) L.eggs = flipArr(L.eggs);
  if (L.bombs) L.bombs = flipArr(L.bombs);
  if (L.pots) L.pots = flipArr(L.pots);
  if (L.coins) L.coins = flipArr(L.coins);
  if (L.hint) L.hint = L.hint.map(mirrorPoint);
  return L;
}

// 28 distinct puzzle archetypes grouped by Sawtooth Difficulty Tier:
// - warmup (6): Quick, instant-fun (Levels 1-2 of each world)
// - twist (7): One clever twist - egg risk, jelly, or moving tray (Levels 3-5)
// - chain (7): Multi-step chain reactions - crates + bombs + seesaws (Levels 6-8)
// - precision (4): Tight precision / timing challenge (Level 9)
// - boss (4): Big spectacle Boss Finale with bonus coins (Level 10)
const ARCHETYPES = {
  warmup: [
    // W0: Double Deck Drop
    (L, ctx) => {
      L.name = 'Double Deck';
      const dy = ctx.dy;
      L.platforms.push(
        { x: 225, y: 650 + dy, w: 330, h: 26, style: ctx.style },
        { x: 225, y: 472 + dy, w: 150, h: 22, style: ctx.style },
      );
      L.veggies.push(
        { type: ctx.t1, x: 192, y: 472 + dy - 11 - extRad(ctx.t1) - 1 },
        { type: ctx.t2, x: 258, y: 472 + dy - 11 - extRad(ctx.t2) - 1 },
        { type: ctx.t3, x: 120, y: 650 + dy - 13 - extRad(ctx.t3) - 1 },
        { type: ctx.t4, x: 330, y: 650 + dy - 13 - extRad(ctx.t4) - 1 },
      );
      L.coins = [{ x: 225, y: 345 + dy }];
      L.hint = [{ x: 121, y: 364 + dy }, { x: 136, y: 174 + dy }, { x: 332, y: 174 + dy }, { x: 322, y: 364 + dy }];
    },
    // W1: Funnel Drop
    (L, ctx) => {
      L.name = 'Funnel Drop';
      const dy = ctx.dy;
      L.platforms.push(
        { x: 120, y: 468 + dy, w: 138, h: 22, angle: 18, style: ctx.style, lip: true },
        { x: 330, y: 468 + dy, w: 138, h: 22, angle: -18, style: ctx.style, lip: true },
        { x: 225, y: 652 + dy, w: 240, h: 26, style: ctx.style },
      );
      L.veggies.push(
        { type: ctx.t1, x: 100, y: 468 + dy - 11 - extRad(ctx.t1) - 18 },
        { type: ctx.t2, x: 350, y: 468 + dy - 11 - extRad(ctx.t2) - 18 },
        { type: ctx.t3, x: 225, y: 652 + dy - 13 - extRad(ctx.t3) - 1 },
      );
      L.coins = [{ x: 225, y: 500 + dy }];
      L.hint = [
        { x: 140.1, y: 170.7 + dy },
        { x: 149.8, y: 172.6 + dy },
        { x: 157.9, y: 178.1 + dy },
        { x: 163.4, y: 186.2 + dy },
        { x: 165.3, y: 195.9 + dy },
        { x: 163.4, y: 205.5 + dy },
        { x: 157.9, y: 213.7 + dy },
        { x: 149.8, y: 219.1 + dy },
        { x: 140.1, y: 221 + dy },
        { x: 130.5, y: 219.1 + dy },
        { x: 122.3, y: 213.7 + dy },
        { x: 116.9, y: 205.5 + dy },
        { x: 115, y: 195.9 + dy },
        { x: 116.9, y: 186.2 + dy },
        { x: 122.3, y: 178.1 + dy },
        { x: 130.5, y: 172.6 + dy },
        { x: 140.1, y: 170.7 + dy },
      ];
      L.hintMaterial = 'bounce';
      L.hintType = 'circle';
    },
    // W2: Domino Bridge
    (L, ctx) => {
      L.name = 'Domino Bridge';
      const dy = ctx.dy;
      L.platforms.push({ x: 225, y: 635 + dy, w: 350, h: 26, style: ctx.style });
      L.crates = [
        { x: 125, y: 635 + dy - 13 - 24, w: 46, h: 48 },
        { x: 185, y: 635 + dy - 13 - 24, w: 46, h: 48 },
      ];
      L.veggies.push(
        { type: ctx.t1, x: 255, y: 635 + dy - 13 - extRad(ctx.t1) - 1 },
        { type: ctx.t2, x: 315, y: 635 + dy - 13 - extRad(ctx.t2) - 1 },
        { type: ctx.t3, x: 365, y: 635 + dy - 13 - extRad(ctx.t3) - 1 },
      );
      L.coins = [{ x: 165, y: 470 + dy }];
      L.hint = [{ x: 170, y: 116 + dy }, { x: 428, y: 150 + dy }];
    },
    // W3: Soup Slam Dunk
    (L, ctx) => {
      L.name = 'Soup Dunk';
      const dy = ctx.dy;
      L.platforms.push(
        { x: 135, y: 462 + dy, w: 175, h: 24, angle: 14, style: ctx.style, lip: true },
      );
      L.pots = [{ x: 325, y: 635 + dy, w: 112, h: 64 }];
      L.veggies.push(
        { type: ctx.t1, x: 105, y: 462 + dy - 12 - extRad(ctx.t1) - 14 },
        { type: ctx.t2, x: 165, y: 462 + dy - 12 - extRad(ctx.t2) - 6 },
      );
      L.coins = [{ x: 255, y: 505 + dy }, { x: 325, y: 540 + dy }];
      L.hint = [{ x: 22, y: 336 + dy }, { x: 152, y: 156 + dy }];
    },
    // W4: Twin Ramp Slide
    (L, ctx) => {
      L.name = 'Slide Cascade';
      const dy = ctx.dy;
      L.platforms.push(
        { x: 155, y: 430 + dy, w: 185, h: 22, angle: 16, style: ctx.style, lip: true },
        { x: 295, y: 545 + dy, w: 185, h: 22, angle: -16, style: ctx.style },
        { x: 195, y: 662 + dy, w: 220, h: 24, style: ctx.style },
      );
      L.veggies.push(
        { type: ctx.t1, x: 140, y: 430 + dy - 11 - extRad(ctx.t1) - 14 },
        { type: ctx.t2, x: 185, y: 662 + dy - 12 - extRad(ctx.t2) - 1 },
        { type: ctx.t3, x: 255, y: 662 + dy - 12 - extRad(ctx.t3) - 1 },
      );
      L.coins = [{ x: 265, y: 475 + dy }];
      L.hint = [{ x: 196, y: 147 + dy }, { x: 268, y: 127 + dy }, { x: 311, y: 258 + dy }];
      L.hintMaterial = 'bounce';
    },
    // W5: Twin Bomb Pop
    (L, ctx) => {
      L.name = 'Twin Pop';
      const dy = ctx.dy;
      L.platforms.push({ x: 225, y: 642 + dy, w: 350, h: 26, style: ctx.style });
      L.bombs = [
        { x: 165, y: 642 + dy - 13 - 22 },
        { x: 285, y: 642 + dy - 13 - 22 },
      ];
      L.veggies.push(
        { type: ctx.t1, x: 95, y: 642 + dy - 13 - extRad(ctx.t1) - 1 },
        { type: ctx.t2, x: 225, y: 642 + dy - 13 - extRad(ctx.t2) - 1 },
        { type: ctx.t3, x: 355, y: 642 + dy - 13 - extRad(ctx.t3) - 1 },
      );
      L.coins = [{ x: 225, y: 410 + dy }];
      L.hint = [{ x: 201, y: 145 + dy }, { x: 321, y: 165 + dy }];
    },
  ],
  twist: [
    // T0: Shielded Egg Cage
    (L, ctx) => {
      L.name = 'Egg Cage';
      const dy = ctx.dy;
      L.platforms.push(
        { x: 225, y: 650 + dy, w: 350, h: 26, style: ctx.style },
        { x: 158, y: 538 + dy, w: 20, h: 178, style: ctx.style },
        { x: 292, y: 538 + dy, w: 20, h: 178, style: ctx.style },
      );
      L.eggs = [{ x: 225, y: 650 + dy - 13 - 21 }];
      L.veggies.push(
        { type: ctx.t1, x: 98, y: 650 + dy - 13 - extRad(ctx.t1) - 1 },
        { type: ctx.t2, x: 352, y: 650 + dy - 13 - extRad(ctx.t2) - 1 },
      );
      L.coins = [{ x: 98, y: 380 + dy }, { x: 352, y: 380 + dy }];
      L.hint = [{ x: 120, y: 327 + dy }, { x: 102, y: 155 + dy }, { x: 343, y: 173 + dy }, { x: 334, y: 322 + dy }];
    },
    // T1: Pinball Jelly Chamber
    (L, ctx) => {
      L.name = 'Jelly Chamber';
      const dy = ctx.dy;
      L.jellies = [
        { x: 88, y: 495 + dy, w: 78, h: 22, angle: 32, color: ctx.jellyColor },
        { x: 362, y: 495 + dy, w: 78, h: 22, angle: -32, color: ctx.jellyColor },
      ];
      L.platforms.push({ x: 225, y: 652 + dy, w: 300, h: 26, style: ctx.style });
      L.crates = [{ x: 225, y: 652 + dy - 13 - 24, w: 46, h: 46 }];
      L.veggies.push(
        { type: ctx.t1, x: 135, y: 652 + dy - 13 - extRad(ctx.t1) - 1 },
        { type: ctx.t2, x: 315, y: 652 + dy - 13 - extRad(ctx.t2) - 1 },
        { type: ctx.t3, x: 225, y: 652 + dy - 13 - 46 - extRad(ctx.t3) - 2 },
      );
      L.coins = [{ x: 225, y: 360 + dy }];
      L.hint = [{ x: 183, y: 156 + dy }, { x: 362, y: 150 + dy }];
      L.hintMaterial = 'anvil';
    },
    // T2: Ricochet Bank Shot
    (L, ctx) => {
      L.name = 'Bank Shot';
      const dy = ctx.dy;
      L.platforms.push(
        { x: 295, y: 500 + dy, w: 185, h: 24, angle: -18, style: ctx.style },
        { x: 145, y: 645 + dy, w: 165, h: 26, style: ctx.style },
      );
      L.jellies = [
        { x: 375, y: 625 + dy, w: 80, h: 22, angle: -24, color: ctx.jellyColor },
      ];
      L.veggies.push(
        { type: ctx.t1, x: 115, y: 645 + dy - 13 - extRad(ctx.t1) - 1 },
        { type: ctx.t2, x: 175, y: 645 + dy - 13 - extRad(ctx.t2) - 1 },
      );
      L.coins = [{ x: 290, y: 420 + dy }, { x: 145, y: 530 + dy }];
      L.hint = [{ x: 91, y: 383 + dy }, { x: 104, y: 217 + dy }, { x: 161, y: 217 + dy }, { x: 170, y: 383 + dy }];
    },
    // T3: Split Elevator Timing
    (L, ctx) => {
      L.name = 'Split Lifts';
      const dy = ctx.dy;
      L.movingPlatforms = [
        { x: 132, y: 495 + dy, w: 122, h: 22, rangeY: 74, speed: ctx.speed },
        { x: 318, y: 495 + dy, w: 122, h: 22, rangeY: 74, speed: ctx.speed, phase: 3.14 },
      ];
      L.veggies.push(
        { type: ctx.t1, x: 132, y: 495 + dy - 11 - extRad(ctx.t1) - 2 },
        { type: ctx.t2, x: 318, y: 495 + dy - 11 - extRad(ctx.t2) - 2 },
      );
      L.coins = [{ x: 225, y: 390 + dy }];
      L.hint = [{ x: 92, y: 235 + dy }, { x: 358, y: 235 + dy }];
    },
    // T4: Egg Under Canopy
    (L, ctx) => {
      L.name = 'Canopy Guard';
      const dy = ctx.dy;
      L.platforms.push(
        { x: 225, y: 652 + dy, w: 340, h: 26, style: ctx.style },
        { x: 132, y: 542 + dy, w: 126, h: 22, style: ctx.style },
      );
      L.eggs = [{ x: 132, y: 652 + dy - 13 - 21 }];
      L.veggies.push(
        { type: ctx.t1, x: 132, y: 542 + dy - 11 - extRad(ctx.t1) - 1 },
        { type: ctx.t2, x: 292, y: 652 + dy - 13 - extRad(ctx.t2) - 1 },
        { type: ctx.t3, x: 348, y: 652 + dy - 13 - extRad(ctx.t3) - 1 },
      );
      L.coins = [{ x: 225, y: 395 + dy }];
      L.hint = [{ x: 131, y: 242 + dy }, { x: 275, y: 290 + dy }, { x: 329, y: 316 + dy }];
      L.hintMaterial = 'anvil';
    },
    // T5: Trapdoor Balance
    (L, ctx) => {
      L.name = 'Trapdoor';
      const dy = ctx.dy;
      L.platforms.push(
        { x: 225, y: 662 + dy, w: 320, h: 24, style: ctx.style },
        { x: 122, y: 590 + dy, w: 12, h: 120, style: ctx.style }, // props up the heavier left side
      );
      L.seesaws = [{ x: 225, y: 522 + dy, w: 230, h: 16 }];
      L.veggies.push(
        { type: 'tomato', x: 160, y: 522 + dy - 8 - extRad('tomato') - 1 },
        { type: 'chili', x: 290, y: 522 + dy - 8 - extRad('chili') - 1 },
        { type: ctx.t3, x: 225, y: 662 + dy - 12 - extRad(ctx.t3) - 1 },
      );
      L.coins = [{ x: 225, y: 365 + dy }];
      L.hint = [{ x: 251, y: 195 + dy }, { x: 423, y: 183 + dy }];
    },
    // T6: Moving Pot Ferry
    (L, ctx) => {
      L.name = 'Ferry Drop';
      const dy = ctx.dy;
      L.movingPlatforms = [
        { x: 225, y: 486 + dy, w: 148, h: 22, rangeX: 84, speed: ctx.speed * 0.92, lip: true },
      ];
      L.pots = [
        { x: 105, y: 655 + dy, w: 102, h: 58 },
        { x: 345, y: 655 + dy, w: 102, h: 58 },
      ];
      L.veggies.push(
        { type: ctx.t1, x: 185, y: 486 + dy - 11 - extRad(ctx.t1) - 1 },
        { type: ctx.t2, x: 265, y: 486 + dy - 11 - extRad(ctx.t2) - 1 },
      );
      L.coins = [{ x: 225, y: 600 + dy }];
      L.hint = [{ x: 68, y: 151 + dy }, { x: 367, y: 158 + dy }];
    },
  ],
  chain: [
    // C0: Delayed Bomb Trigger
    (L, ctx) => {
      L.name = 'Fuse Chain';
      const dy = ctx.dy;
      L.platforms.push({ x: 225, y: 655 + dy, w: 360, h: 26, style: ctx.style });
      L.crates = [
        { x: 155, y: 655 + dy - 13 - 23, w: 46, h: 46 },
        { x: 295, y: 655 + dy - 13 - 23, w: 46, h: 46 },
      ];
      L.bombs = [{ x: 225, y: 655 + dy - 13 - 22 }];
      L.veggies.push(
        { type: ctx.t1, x: 90, y: 655 + dy - 13 - extRad(ctx.t1) - 1 },
        { type: ctx.t2, x: 155, y: 655 + dy - 13 - 46 - extRad(ctx.t2) - 2 },
        { type: ctx.t3, x: 295, y: 655 + dy - 13 - 46 - extRad(ctx.t3) - 2 },
        { type: ctx.t4, x: 360, y: 655 + dy - 13 - extRad(ctx.t4) - 1 },
      );
      L.coins = [{ x: 225, y: 430 + dy }];
      L.hint = [{ x: 89, y: 190 + dy }, { x: 98, y: 148 + dy }, { x: 346, y: 148 + dy }, { x: 356, y: 190 + dy }];
    },
    // C1: Twin Seesaw Catapult
    (L, ctx) => {
      L.name = 'Twin Catapult';
      const dy = ctx.dy;
      L.platforms.push(
        { x: 225, y: 668 + dy, w: 330, h: 24, style: ctx.style },
        // Posts prop up the heavier side of each seesaw
        { x: 208, y: 584.5 + dy, w: 12, h: 143, style: ctx.style },
        { x: 378, y: 624.5 + dy, w: 12, h: 63, style: ctx.style },
      );
      L.seesaws = [
        { x: 145, y: 505 + dy, w: 160, h: 16 },
        { x: 305, y: 585 + dy, w: 165, h: 16 },
      ];
      L.bombs = [{ x: 185, y: 505 + dy - 8 - 22 }];
      L.veggies.push(
        { type: ctx.t1, x: 105, y: 505 + dy - 8 - extRad(ctx.t1) - 1 },
        { type: ctx.t2, x: 345, y: 585 + dy - 8 - extRad(ctx.t2) - 1 },
        { type: ctx.t3, x: 225, y: 668 + dy - 12 - extRad(ctx.t3) - 1 },
      );
      L.coins = [{ x: 225, y: 360 + dy }];
      L.hint = [{ x: 219, y: 220 + dy }, { x: 392, y: 116 + dy }];
      L.hintMaterial = 'anvil';
    },
    // C2: Stacked Crate Pyramid
    (L, ctx) => {
      L.name = 'Crate Pyramid';
      const dy = ctx.dy;
      L.platforms.push({ x: 225, y: 655 + dy, w: 360, h: 26, style: ctx.style });
      L.crates = [
        { x: 176, y: 655 + dy - 13 - 23, w: 46, h: 46 },
        { x: 225, y: 655 + dy - 13 - 23, w: 46, h: 46 },
        { x: 274, y: 655 + dy - 13 - 23, w: 46, h: 46 },
        { x: 200, y: 655 + dy - 13 - 46 - 23, w: 46, h: 46 },
        { x: 250, y: 655 + dy - 13 - 46 - 23, w: 46, h: 46 },
      ];
      L.veggies.push(
        { type: ctx.t1, x: 105, y: 655 + dy - 13 - extRad(ctx.t1) - 1 },
        { type: ctx.t2, x: 225, y: 655 + dy - 13 - 92 - extRad(ctx.t2) - 2 },
        { type: ctx.t3, x: 345, y: 655 + dy - 13 - extRad(ctx.t3) - 1 },
      );
      L.coins = [{ x: 225, y: 380 + dy }];
      L.hint = [{ x: 110, y: 193 + dy }, { x: 235, y: 223 + dy }, { x: 313, y: 311 + dy }];
    },
    // C3: Seesaw Bomb Launch
    (L, ctx) => {
      L.name = 'Bomb Launch';
      const dy = ctx.dy;
      L.platforms.push(
        { x: 225, y: 665 + dy, w: 350, h: 24, style: ctx.style },
        { x: 118, y: 566 + dy, w: 12, h: 36, style: ctx.style }, // props up the bomb side
      );
      L.seesaws = [{ x: 225, y: 540 + dy, w: 235, h: 16 }];
      L.bombs = [{ x: 148, y: 540 + dy - 8 - 22 }];
      L.veggies.push(
        { type: ctx.t1, x: 300, y: 540 + dy - 8 - extRad(ctx.t1) - 1 },
        { type: ctx.t2, x: 118, y: 665 + dy - 12 - extRad(ctx.t2) - 1 },
        { type: ctx.t3, x: 332, y: 665 + dy - 12 - extRad(ctx.t3) - 1 },
      );
      L.coins = [{ x: 225, y: 360 + dy }];
      L.hint = [{ x: 149, y: 276 + dy }, { x: 173, y: 206 + dy }, { x: 198, y: 223 + dy }, { x: 199, y: 286 + dy }];
      L.hintMaterial = 'anvil';
    },
    // C4: Triple Bomb Relay
    (L, ctx) => {
      L.name = 'Chain Relay';
      const dy = ctx.dy;
      L.platforms.push({ x: 225, y: 652 + dy, w: 380, h: 26, style: ctx.style });
      L.bombs = [
        { x: 125, y: 652 + dy - 13 - 22 },
        { x: 225, y: 652 + dy - 13 - 22 },
        { x: 325, y: 652 + dy - 13 - 22 },
      ];
      L.veggies.push(
        { type: ctx.t1, x: 75, y: 652 + dy - 13 - extRad(ctx.t1) - 1 },
        { type: ctx.t2, x: 175, y: 652 + dy - 13 - extRad(ctx.t2) - 1 },
        { type: ctx.t3, x: 275, y: 652 + dy - 13 - extRad(ctx.t3) - 1 },
        { type: ctx.t4, x: 375, y: 652 + dy - 13 - extRad(ctx.t4) - 1 },
      );
      L.coins = [{ x: 225, y: 405 + dy }, { x: 125, y: 470 + dy }];
      L.hint = [{ x: 96, y: 245 + dy }, { x: 158, y: 245 + dy }];
    },
    // C5: Moving Bomb Tray
    (L, ctx) => {
      L.name = 'Moving Fuse';
      const dy = ctx.dy;
      L.movingPlatforms = [{ x: 225, y: 495 + dy, w: 190, h: 22, rangeX: 84, speed: ctx.speed, lip: true, dividers: [-28, 28] }];
      L.pots = [
        { x: 102, y: 660 + dy, w: 102, h: 58 },
        { x: 348, y: 660 + dy, w: 102, h: 58 },
      ];
      L.bombs = [{ x: 225, y: 495 + dy - 11 - 22 }];
      L.veggies.push(
        { type: ctx.t1, x: 167, y: 495 + dy - 11 - extRad(ctx.t1) - 1 },
        { type: ctx.t2, x: 283, y: 495 + dy - 11 - extRad(ctx.t2) - 1 },
      );
      L.coins = [{ x: 225, y: 345 + dy }];
      L.hint = [{ x: 112, y: 202 + dy }, { x: 248, y: 166 + dy }, { x: 407, y: 120 + dy }];
    },
    // C6: Crate Fortress
    (L, ctx) => {
      L.name = 'Crate Fort';
      const dy = ctx.dy;
      L.platforms.push(
        { x: 225, y: 658 + dy, w: 360, h: 26, style: ctx.style },
        { x: 225, y: 465 + dy, w: 140, h: 22, style: ctx.style },
      );
      L.crates = [
        { x: 135, y: 658 + dy - 13 - 23, w: 46, h: 46 },
        { x: 315, y: 658 + dy - 13 - 23, w: 46, h: 46 },
      ];
      L.bombs = [{ x: 225, y: 465 + dy - 11 - 22 }];
      L.veggies.push(
        { type: ctx.t1, x: 185, y: 658 + dy - 13 - extRad(ctx.t1) - 1 },
        { type: ctx.t2, x: 265, y: 658 + dy - 13 - extRad(ctx.t2) - 1 },
        { type: ctx.t3, x: 135, y: 658 + dy - 13 - 46 - extRad(ctx.t3) - 2 },
        { type: ctx.t4, x: 315, y: 658 + dy - 13 - 46 - extRad(ctx.t4) - 2 },
      );
      L.coins = [{ x: 225, y: 340 + dy }];
      L.hint = [{ x: 112, y: 320 + dy }, { x: 127, y: 191 + dy }, { x: 211, y: 161 + dy }, { x: 212, y: 281 + dy }];
      L.hintMaterial = 'anvil';
    },
  ],
  precision: [
    // P0: Narrow Gap Precision
    (L, ctx) => {
      L.name = 'Narrow Gap';
      const dy = ctx.dy;
      L.platforms.push(
        { x: 105, y: 468 + dy, w: 150, h: 22, style: ctx.style },
        { x: 345, y: 468 + dy, w: 150, h: 22, style: ctx.style },
        { x: 225, y: 655 + dy, w: 300, h: 26, style: ctx.style },
      );
      L.eggs = [{ x: 112, y: 468 + dy - 11 - 21 }];
      L.veggies.push(
        { type: ctx.t1, x: 225, y: 655 + dy - 13 - extRad(ctx.t1) - 1 },
        { type: ctx.t2, x: 342, y: 468 + dy - 11 - extRad(ctx.t2) - 1 },
      );
      L.coins = [{ x: 225, y: 468 + dy }, { x: 342, y: 345 + dy }];
      L.hint = [{ x: 198, y: 245 + dy }, { x: 252, y: 245 + dy }, { x: 342, y: 265 + dy }];
    },
    // P1: Twin Egg Corridor
    (L, ctx) => {
      L.name = 'Egg Corridor';
      const dy = ctx.dy;
      L.platforms.push(
        { x: 225, y: 655 + dy, w: 360, h: 26, style: ctx.style },
        { x: 150, y: 530 + dy, w: 20, h: 190, style: ctx.style },
        { x: 300, y: 530 + dy, w: 20, h: 190, style: ctx.style },
      );
      L.eggs = [
        // Outside the bomb's blast radius
        { x: 68, y: 655 + dy - 13 - 21 },
        { x: 382, y: 655 + dy - 13 - 21 },
      ];
      L.bombs = [{ x: 268, y: 655 + dy - 13 - 22 }];
      L.veggies.push(
        { type: ctx.t1, x: 161 + extRad(ctx.t1), y: 655 + dy - 13 - extRad(ctx.t1) - 1 },
        { type: ctx.t2, x: 227, y: 589 + dy },
      );
      L.coins = [{ x: 225, y: 335 + dy }];
      L.hint = [{ x: 212, y: 452 + dy }, { x: 216, y: 260 + dy }, { x: 268, y: 260 + dy }, { x: 276, y: 373 + dy }];
      L.hintMaterial = 'anvil';
    },
    // P2: Ricochet Needle
    (L, ctx) => {
      L.name = 'Ricochet Needle';
      const dy = ctx.dy;
      L.jellies = [
        { x: 90, y: 470 + dy, w: 80, h: 22, angle: 34, color: ctx.jellyColor },
        { x: 360, y: 470 + dy, w: 80, h: 22, angle: -34, color: ctx.jellyColor },
      ];
      L.movingPlatforms = [
        { x: 225, y: 555 + dy, w: 120, h: 20, rangeX: 70, speed: ctx.speed },
      ];
      L.platforms.push({ x: 225, y: 668 + dy, w: 310, h: 24, style: ctx.style });
      L.veggies.push(
        { type: ctx.t1, x: 135, y: 668 + dy - 12 - extRad(ctx.t1) - 1 },
        { type: ctx.t2, x: 315, y: 668 + dy - 12 - extRad(ctx.t2) - 1 },
      );
      L.coins = [{ x: 225, y: 360 + dy }, { x: 225, y: 610 + dy }];
      L.hint = [{ x: 172, y: 313 + dy }, { x: 164, y: 206 + dy }, { x: 309, y: 220 + dy }, { x: 296, y: 324 + dy }];
      L.hintMaterial = 'bounce';
    },
    // P3: Hanging Seesaw Gate
    (L, ctx) => {
      L.name = 'Seesaw Gate';
      const dy = ctx.dy;
      L.platforms.push(
        { x: 225, y: 662 + dy, w: 340, h: 26, style: ctx.style },
        { x: 112, y: 515 + dy, w: 96, h: 20, style: ctx.style },
        { x: 338, y: 515 + dy, w: 96, h: 20, style: ctx.style },
      );
      L.seesaws = [{ x: 225, y: 515 + dy, w: 122, h: 16 }];
      L.eggs = [{ x: 112, y: 662 + dy - 13 - 21 }];
      L.veggies.push(
        { type: ctx.t1, x: 112, y: 515 + dy - 10 - extRad(ctx.t1) - 1 },
        { type: ctx.t2, x: 338, y: 515 + dy - 10 - extRad(ctx.t2) - 1 },
        { type: ctx.t3, x: 312, y: 662 + dy - 13 - extRad(ctx.t3) - 1 },
      );
      L.coins = [{ x: 225, y: 380 + dy }];
      L.hint = [{ x: 121, y: 238 + dy }, { x: 123, y: 196 + dy }, { x: 329, y: 191 + dy }, { x: 348, y: 373 + dy }];
    },
  ],
  boss: [
    // B0: Grand Arena
    (L, ctx) => {
      L.name = 'Finale!';
      const dy = ctx.dy;
      L.platforms.push(
        { x: 225, y: 665 + dy, w: 370, h: 26, style: ctx.style },
        { x: 120, y: 465 + dy, w: 118, h: 22, angle: 16, style: ctx.style, lip: true },
        { x: 330, y: 465 + dy, w: 118, h: 22, angle: -16, style: ctx.style, lip: true },
        { x: 141, y: 578 + dy, w: 12, h: 30, style: ctx.style },
        { x: 309, y: 578 + dy, w: 12, h: 30, style: ctx.style },
      );
      L.seesaws = [{ x: 225, y: 555 + dy, w: 195, h: 16 }];
      L.bombs = [{ x: 225, y: 555 + dy - 8 - 22 }];
      L.jellies = [
        { x: 78, y: 640 + dy, w: 68, h: 20, color: ctx.jellyColor },
        { x: 372, y: 640 + dy, w: 68, h: 20, color: ctx.jellyColor },
      ];
      L.veggies.push(
        { type: ctx.t1, x: 100, y: 465 + dy - 11 - extRad(ctx.t1) - 16 },
        { type: ctx.t2, x: 350, y: 465 + dy - 11 - extRad(ctx.t2) - 16 },
        { type: ctx.t3, x: 172, y: 665 + dy - 13 - extRad(ctx.t3) - 1 },
        { type: ctx.t4, x: 225, y: 665 + dy - 13 - extRad(ctx.t4) - 1 },
        { type: ctx.t1, x: 278, y: 665 + dy - 13 - extRad(ctx.t1) - 1 },
      );
      L.coins = [{ x: 225, y: 310 + dy }, { x: 140, y: 515 + dy }, { x: 310, y: 515 + dy }];
      L.hint = [
        { x: 191.5, y: 137.7 + dy },
        { x: 201.2, y: 139.6 + dy },
        { x: 209.4, y: 145.1 + dy },
        { x: 214.9, y: 153.3 + dy },
        { x: 216.8, y: 163 + dy },
        { x: 214.9, y: 172.6 + dy },
        { x: 209.4, y: 180.8 + dy },
        { x: 201.2, y: 186.3 + dy },
        { x: 191.5, y: 188.2 + dy },
        { x: 181.8, y: 186.3 + dy },
        { x: 173.6, y: 180.8 + dy },
        { x: 168.1, y: 172.6 + dy },
        { x: 166.2, y: 163 + dy },
        { x: 168.1, y: 153.3 + dy },
        { x: 173.6, y: 145.1 + dy },
        { x: 181.8, y: 139.6 + dy },
        { x: 191.5, y: 137.7 + dy },
      ];
      L.hintType = 'circle';
    },
    // B1: Double Pot Showdown
    (L, ctx) => {
      L.name = 'Grand Feast!';
      const dy = ctx.dy;
      L.platforms.push(
        { x: 225, y: 462 + dy, w: 185, h: 22, style: ctx.style },
        { x: 112, y: 555 + dy, w: 112, h: 22, angle: 16, style: ctx.style, lip: true },
        { x: 338, y: 555 + dy, w: 112, h: 22, angle: -16, style: ctx.style, lip: true },
      );
      L.pots = [
        { x: 105, y: 662 + dy, w: 102, h: 58 },
        { x: 345, y: 662 + dy, w: 102, h: 58 },
      ];
      L.bombs = [{ x: 225, y: 462 + dy - 11 - 22 }];
      L.veggies.push(
        { type: ctx.t1, x: 168, y: 462 + dy - 11 - extRad(ctx.t1) - 1 },
        { type: ctx.t2, x: 282, y: 462 + dy - 11 - extRad(ctx.t2) - 1 },
        { type: ctx.t3, x: 112, y: 555 + dy - 11 - extRad(ctx.t3) - 16 },
        { type: ctx.t4, x: 338, y: 555 + dy - 11 - extRad(ctx.t4) - 16 },
      );
      L.coins = [{ x: 225, y: 315 + dy }, { x: 105, y: 585 + dy }, { x: 345, y: 585 + dy }];
      L.hint = [{ x: 67, y: 344 + dy }, { x: 157, y: 254 + dy }, { x: 199, y: 356 + dy }];
    },
    // B2: Pinball Citadel
    (L, ctx) => {
      L.name = 'Citadel Boss!';
      const dy = ctx.dy;
      L.platforms.push(
        { x: 225, y: 665 + dy, w: 365, h: 26, style: ctx.style },
      );
      L.jellies = [
        { x: 86, y: 472 + dy, w: 74, h: 22, angle: 30, color: ctx.jellyColor },
        { x: 364, y: 472 + dy, w: 74, h: 22, angle: -30, color: ctx.jellyColor },
      ];
      L.crates = [
        { x: 165, y: 665 + dy - 13 - 23, w: 46, h: 46 },
        { x: 285, y: 665 + dy - 13 - 23, w: 46, h: 46 },
      ];
      L.bombs = [
        { x: 225, y: 665 + dy - 13 - 22 },
      ];
      L.veggies.push(
        { type: ctx.t1, x: 96, y: 665 + dy - 13 - extRad(ctx.t1) - 1 },
        { type: ctx.t2, x: 165, y: 665 + dy - 13 - 46 - extRad(ctx.t2) - 2 },
        { type: ctx.t3, x: 285, y: 665 + dy - 13 - 46 - extRad(ctx.t3) - 2 },
        { type: ctx.t4, x: 354, y: 665 + dy - 13 - extRad(ctx.t4) - 1 },
        { type: ctx.t1, x: 225, y: 665 + dy - 13 - 43 - extRad(ctx.t1) - 1 },
      );
      L.coins = [{ x: 225, y: 315 + dy }, { x: 110, y: 390 + dy }, { x: 340, y: 390 + dy }];
      L.hint = [{ x: 245, y: 348 + dy }, { x: 235, y: 199 + dy }, { x: 275, y: 199 + dy }, { x: 281, y: 348 + dy }];
    },
    // B3: Sky Elevator Finale
    (L, ctx) => {
      L.name = 'Sky Finale!';
      const dy = ctx.dy;
      const speed = Math.min(ctx.speed, 1.7); // faster lifts leave no reliable timing
      L.movingPlatforms = [
        { x: 128, y: 478 + dy, w: 118, h: 22, rangeY: 64, speed },
        { x: 322, y: 478 + dy, w: 118, h: 22, rangeY: 64, speed, phase: 3.14 },
      ];
      L.platforms.push(
        { x: 225, y: 665 + dy, w: 340, h: 26, style: ctx.style },
      );
      L.bombs = [{ x: 225, y: 665 + dy - 13 - 22 }];
      L.veggies.push(
        { type: ctx.t1, x: 128, y: 478 + dy - 11 - extRad(ctx.t1) - 1 },
        { type: ctx.t2, x: 322, y: 478 + dy - 11 - extRad(ctx.t2) - 1 },
        { type: ctx.t3, x: 128, y: 665 + dy - 13 - extRad(ctx.t3) - 1 },
        { type: ctx.t4, x: 322, y: 665 + dy - 13 - extRad(ctx.t4) - 1 },
      );
      L.coins = [{ x: 225, y: 300 + dy }, { x: 128, y: 375 + dy }, { x: 322, y: 375 + dy }];
      L.hint = [{ x: 135, y: 251 + dy }, { x: 150, y: 228 + dy }, { x: 343, y: 245 + dy }, { x: 343, y: 247 + dy }];
      L.hintMaterial = 'bounce';
    },
  ],
};

function computeHintLength(hint) {
  if (!hint || hint.length < 2) return 110;
  let len = 0;
  for (let i = 1; i < hint.length; i++) {
    len += Math.hypot(hint[i].x - hint[i - 1].x, hint[i].y - hint[i - 1].y);
  }
  return Math.max(40, len);
}

EXTENDED_WORLD_DEFS.forEach((def, idxOffset) => {
  const worldId = 20 + idxOffset;
  const [name, shortName, emoji, bgTop, bgBottom, style] = def;
  const worldObj = {
    id: worldId,
    name,
    shortName,
    emoji,
    bgTop,
    bgBottom,
    material: style || WORLD_MATERIALS[worldId % WORLD_MATERIALS.length],
    ambient: WORLD_AMBIENTS[worldId % WORLD_AMBIENTS.length],
    tileLine: 'rgba(130, 120, 110, 0.14)',
    tileAccent: 'rgba(255, 255, 255, 0.28)',
    platformTop: '#D9A76A',
    platformMid: '#B57F42',
    platformEdge: '#7D5324',
    backdropCss: `radial-gradient(circle at ${(worldId * 27) % 80 + 10}% 20%, ${bgTop} 0%, ${bgBottom} 65%, #374151 100%)`,
  };
  WORLDS.push(worldObj);

  for (let idx = 0; idx < 10; idx++) {
    const id = worldId * 10 + idx + 1;
    const isBoss = idx === 9;
    const ctx = {
      style: worldObj.material,
      t1: EXT_VEG[(id + idx) % 3],
      t2: EXT_VEG[(id + idx + 1) % 3],
      t3: EXT_VEG[(id + idx + 2) % 3],
      t4: EXT_VEG[(id * 2 + idx) % 3],
      jellyColor: EXT_JELLY[(id + worldId) % EXT_JELLY.length],
      speed: Number((1.42 + Math.min(0.75, idxOffset * 0.025 + idx * 0.02)).toFixed(2)),
      dy: ((worldId + idx) % 3 - 1) * 10, // controlled height offset (-10, 0, +10)
    };

    const L = {
      id,
      world: worldId,
      isBoss,
      title: '',
      inkBudget: 320,
      star3: 150,
      star2: 80,
      platforms: [],
      veggies: [],
      coins: [{ x: 225, y: 335 }],
      hint: [{ x: 175, y: 245 }, { x: 275, y: 245 }],
    };

    // Sawtooth difficulty pacing within every 10-level world
    if (idx <= 1) {
      const fn = ARCHETYPES.warmup[(worldId * 2 + idx) % ARCHETYPES.warmup.length];
      fn(L, ctx);
    } else if (idx <= 4) {
      const fn = ARCHETYPES.twist[(worldId * 3 + idx) % ARCHETYPES.twist.length];
      fn(L, ctx);
    } else if (idx <= 7) {
      const fn = ARCHETYPES.chain[(worldId * 3 + idx) % ARCHETYPES.chain.length];
      fn(L, ctx);
    } else if (idx === 8) {
      const fn = ARCHETYPES.precision[(worldId + idx) % ARCHETYPES.precision.length];
      fn(L, ctx);
    } else {
      const fn = ARCHETYPES.boss[worldId % ARCHETYPES.boss.length];
      fn(L, ctx);
    }

    // Controlled horizontal mirroring for fresh visual symmetry across worlds
    if ((worldId + Math.floor(idx / 2)) % 2 === 1) {
      mirrorLevel(L);
    }

    L.title = id === 500
      ? 'Level 500 Legend!'
      : id === 1000
      ? 'Level 1000 Grand King!'
      : `${EXT_ADJECTIVES[(worldId + idx) % EXT_ADJECTIVES.length]} ${L.name || 'Drop'}`;
    delete L.name;

    LEVELS.push(L);
  }
});

/** Swap in the pre-verified layouts, then hand out personalities. */
const HINT_MATERIALS = ['steel', 'anvil', 'bounce'];
for (const [id, template, seed, material, lively, ...coords] of GENERATED) {
  const old = LEVELS[id - 1];
  const layout = buildLayout(template, seed, WORLDS[old.world].material || 'wood');
  const hint = [];
  for (let i = 0; i < coords.length; i += 2) hint.push({ x: coords[i], y: coords[i + 1] });
  LEVELS[id - 1] = {
    id,
    world: old.world,
    title: `${EXT_ADJECTIVES[(id * 7) % EXT_ADJECTIVES.length]} ${getTemplateName(template)}`,
    inkBudget: 300,
    star3: 160,
    star2: 90,
    ...layout,
    coins: placeCoin(layout, hint),
    hint,
    hintMaterial: HINT_MATERIALS[material],
    lively,
  };
}
for (const [id, lively] of Object.entries(LIVELY_LEVELS)) LEVELS[id - 1].lively = lively;

/**
 * Expands `lip: true` into small raised edges that keep round veggies from
 * rolling off: the low end of a ramp, or both ends of a moving tray.
 * A tray's `dividers` add more edges at those offsets from its centre.
 */
const LIP_W = 10;
const LIP_H = 22;
const MAX_TRAY_SPEED = 115; // px per second
function addLips(L) {
  for (const p of [...(L.platforms || [])]) {
    if (!p.lip) continue;
    const a = (p.angle * Math.PI) / 180;
    const along = Math.sign(p.angle) * (p.w / 2 - LIP_W / 2);
    const up = p.h / 2 + LIP_H / 2 - 2;
    L.platforms.push({
      x: p.x + Math.cos(a) * along + Math.sin(a) * up,
      y: p.y + Math.sin(a) * along - Math.cos(a) * up,
      w: LIP_W,
      h: LIP_H,
      angle: p.angle,
      style: p.style,
    });
  }
  for (const mp of [...(L.movingPlatforms || [])]) {
    if (!mp.lip) continue;
    // Keep the edges slower than the impact that squashes a veggie
    mp.speed = Math.min(mp.speed ?? 1.5, MAX_TRAY_SPEED / Math.max(1, mp.rangeX || 0));
    const edge = mp.w / 2 - LIP_W / 2;
    for (const offset of [-edge, ...(mp.dividers || []), edge]) {
      L.movingPlatforms.push({
        ...mp,
        lip: false,
        isLip: true,
        x: mp.x + offset,
        y: mp.y - mp.h / 2 - LIP_H / 2 + 2,
        w: LIP_W,
        h: LIP_H,
      });
    }
  }
}
LEVELS.forEach(addLips);

// Ink cost per pixel; keep in step with STROKE_MATERIALS in physics.js
const HINT_INK_MULT = { steel: 1, anvil: 1.6, bounce: 0.8 };

// Mark Boss levels across ALL 1000 levels & dynamically calibrate inkBudget/star3/star2 from hint length
for (const L of LEVELS) {
  L.isBoss = L.id % 10 === 0;
  const hLen = computeHintLength(L.hint) * (HINT_INK_MULT[L.hintMaterial] ?? 1);
  // Generous budget so casual players can finish, while 3 stars rewards a clean single stroke
  const minBudget = Math.max(260, Math.round(hLen * 1.9 + (L.isBoss ? 110 : 75)));
  const maxBudget = L.isBoss ? 520 : 460;
  if (L.id > 200) {
    L.inkBudget = Math.max(minBudget, Math.min(maxBudget, minBudget + (L.world - 20) * 2));
    // star3 = remaining ink after spending ~1.22x hint length (clean single stroke earns 3 stars)
    L.star3 = Math.max(Math.round(L.inkBudget * 0.34), Math.round(L.inkBudget - hLen * 1.28));
    // star2 = forgiving threshold for casual players
    L.star2 = Math.max(Math.round(L.inkBudget * 0.16), Math.round(L.star3 * 0.52));
  } else {
    // Always leave enough ink that tracing the hint can earn 3 stars
    L.inkBudget = Math.max(L.inkBudget, Math.round(hLen * 1.75 + 40));
    const maxAchievable = Math.max(40, L.inkBudget - Math.round(hLen * 1.18));
    if (L.star3 > maxAchievable) {
      L.star3 = Math.max(Math.round(L.inkBudget * 0.32), maxAchievable);
    }
    if (L.star2 >= L.star3 - 20) {
      L.star2 = Math.max(25, Math.round(L.star3 * 0.52));
    }
  }
}

/** Measured difficulty curve: who sits where within a world, and how much ink they get. */
const inOriginalOrder = [...LEVELS];
for (const [slot, source] of Object.entries(ORDER)) {
  LEVELS[slot - 1] = { ...inOriginalOrder[source - 1], id: Number(slot) };
}
TUNING.forEach(([inkBudget, star3, star2], i) => Object.assign(LEVELS[i], { inkBudget, star3, star2 }));

export function getLevelById(id) {
  return LEVELS.find((l) => l.id === id) || LEVELS[0];
}

export function getWorldForLevel(level) {
  return WORLDS[level.world] || WORLDS[0];
}
