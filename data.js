// Uncharted Waters: Legend of the Seven Seas v3.0 - World & Game Data (Americas + Expanded Asia)
window.UW = window.UW || {};

// Coordinate shift applied to Old World relative to v1/v2 (for seamless save migration)
UW.OLD_WORLD_SHIFT_X = 920;

UW.REGIONS = [
  { id: 'med',   name: '地中海',     color: '#2e6b7e', relicName: '波塞冬的黄金罗盘', relicPort: 'venice',    relicCost: 18000,  unlockRep: 0 },
  { id: 'north', name: '北海',       color: '#2c5570', relicName: '维京王的星象仪',   relicPort: 'stockholm', relicCost: 26000,  unlockRep: 350 },
  { id: 'afri',  name: '非洲海域',   color: '#2b6a6c', relicName: '示巴女王的金印',   relicPort: 'zanzibar',  relicCost: 38000,  unlockRep: 700 },
  { id: 'ind',   name: '印度洋',     color: '#236e73', relicName: '吠陀星图石板',     relicPort: 'calicut',   relicCost: 52000,  unlockRep: 1200 },
  { id: 'sea',   name: '东南亚',     color: '#1e6e68', relicName: '满者伯夷翡翠锚',   relicPort: 'malacca',   relicCost: 70000,  unlockRep: 2000 },
  { id: 'east',  name: '东亚海域',   color: '#245d78', relicName: '郑和宝船海图卷',   relicPort: 'quanzhou',  relicCost: 95000,  unlockRep: 3000 },
  { id: 'amer',  name: '美洲新大陆', color: '#1f6170', relicName: '阿兹特克太阳金盘', relicPort: 'havana',    relicCost: 120000, unlockRep: 4000 }
];

// Expanded World Map Coordinates: 3400 x 1460 (Americas + Europe + Africa + Expanded Asia)
UW.WORLD = { width: 3400, height: 1460 };

// Stylized landmass polygons (Americas on the west, Old World shifted +920 on X)
UW.LANDMASSES = [
  // ================= AMERICAS (NEW WORLD) =================
  {
    name: '北美洲大陆',
    color: '#c4b17f',
    stroke: '#826a3f',
    points: [
      [60,110],[220,90],[410,120],[550,185],[590,260],[540,340],[470,410],[415,490],
      [385,555],[355,540],[330,485],[255,470],[215,525],[235,595],[315,640],[385,685],
      [445,735],[420,765],[340,730],[245,675],[155,610],[90,510],[55,360],[45,210]
    ]
  },
  {
    name: '古巴岛',
    color: '#c7b483',
    stroke: '#826a3f',
    points: [
      [365,575],[435,565],[495,585],[480,612],[410,605],[355,595]
    ]
  },
  {
    name: '伊斯帕尼奥拉岛',
    color: '#c7b483',
    stroke: '#826a3f',
    points: [
      [518,598],[580,595],[595,622],[545,634],[510,620]
    ]
  },
  {
    name: '南美洲大陆',
    color: '#c9b47e',
    stroke: '#856b3d',
    points: [
      [455,750],[555,745],[655,785],[755,845],[815,920],[805,1010],[745,1095],[665,1175],
      [590,1265],[545,1340],[495,1350],[465,1270],[455,1150],[435,1025],[400,925],[405,830]
    ]
  },

  // ================= OLD WORLD (SHIFTED +920 ON X) =================
  {
    name: '欧洲大陆',
    color: '#c9b386',
    stroke: '#8b6f43',
    points: [
      [1170,360],[1210,330],[1280,330],[1340,280],[1400,250],[1480,220],[1550,240],[1610,220],
      [1690,210],[1770,240],[1840,280],[1880,340],[1860,420],[1800,450],[1740,440],[1690,410],
      [1650,430],[1610,460],[1560,440],[1520,400],[1480,420],[1440,460],[1390,440],[1370,400],
      [1310,410],[1260,450],[1195,455],[1160,420]
    ]
  },
  {
    name: '不列颠群岛',
    color: '#c6af81',
    stroke: '#8b6f43',
    points: [
      [1250,190],[1295,165],[1330,185],[1340,245],[1300,270],[1260,260],[1245,225]
    ]
  },
  {
    name: '斯堪的纳维亚',
    color: '#c2ab7e',
    stroke: '#8b6f43',
    points: [
      [1450,90],[1530,60],[1620,75],[1655,140],[1605,185],[1560,170],[1525,195],[1485,175],[1445,140]
    ]
  },
  {
    name: '亚平宁半岛',
    color: '#cbb589',
    stroke: '#8b6f43',
    points: [
      [1480,400],[1525,405],[1575,465],[1605,510],[1585,530],[1550,500],[1510,455]
    ]
  },
  {
    name: '非洲大陆',
    color: '#d4ba83',
    stroke: '#927441',
    points: [
      [1190,510],[1290,505],[1400,520],[1490,545],[1590,565],[1690,575],[1775,585],
      [1820,660],[1860,750],[1920,775],[1960,810],[1910,890],[1850,970],[1785,1070],
      [1715,1165],[1640,1225],[1570,1210],[1525,1135],[1495,1020],[1465,920],[1400,860],
      [1305,850],[1225,810],[1175,730],[1155,640],[1165,560]
    ]
  },
  {
    name: '马达加斯加',
    color: '#ceb47f',
    stroke: '#927441',
    points: [
      [1890,1010],[1925,1025],[1915,1120],[1875,1130],[1865,1060]
    ]
  },
  {
    name: '亚细亚大陆',
    color: '#cbb280',
    stroke: '#8a6d3e',
    points: [
      [1795,455],[1880,445],[1970,420],[2060,360],[2180,300],[2340,250],[2540,230],
      [2740,250],[2900,290],[3000,360],[2990,460],[2975,525],[2945,545],[2920,520],
      [2905,535],[2880,610],[2820,680],[2740,730],[2675,750],[2625,815],[2595,895],
      [2555,880],[2535,810],[2490,765],[2440,755],[2380,795],[2325,885],[2275,890],
      [2235,795],[2190,715],[2135,670],[2075,675],[2035,635],[1990,695],[1935,735],
      [1865,730],[1825,640],[1800,555]
    ]
  },
  {
    name: '锡兰',
    color: '#cbb280',
    stroke: '#8a6d3e',
    points: [[2335,915],[2358,925],[2350,960],[2328,950]]
  },
  {
    name: '苏门答腊',
    color: '#c2ab77',
    stroke: '#81673c',
    points: [[2500,930],[2565,980],[2630,1045],[2605,1075],[2535,1015],[2480,960]]
  },
  {
    name: '爪哇岛',
    color: '#c2ab77',
    stroke: '#81673c',
    points: [[2630,1085],[2730,1100],[2740,1130],[2635,1120]]
  },
  {
    name: '婆罗洲',
    color: '#c2ab77',
    stroke: '#81673c',
    points: [[2695,925],[2775,910],[2805,985],[2765,1035],[2695,1015],[2680,965]]
  },
  {
    name: '吕宋群岛',
    color: '#c6af7c',
    stroke: '#81673c',
    points: [[2855,775],[2895,785],[2905,860],[2865,875],[2845,825]]
  },
  {
    name: '台湾岛',
    color: '#c6af7c',
    stroke: '#81673c',
    points: [[2885,670],[2905,680],[2895,725],[2875,715]]
  },
  {
    name: '日本列岛',
    color: '#c9b07d',
    stroke: '#81673c',
    points: [
      [3045,525],[3105,480],[3165,500],[3175,555],[3120,615],[3035,635],[3010,605],[3035,565]
    ]
  }
];

// Goods Catalog (31 Global Trade Commodities)
UW.GOODS = [
  // Food & Necessities
  { id: 'wine',      name: '葡萄酒',     cat: '嗜好品', base: 140, icon: '🍷' },
  { id: 'olive',     name: '橄榄油',     cat: '食料',   base: 110, icon: '🫒' },
  { id: 'wheat',     name: '小麦',       cat: '食料',   base: 70,  icon: '🌾' },
  { id: 'fish',      name: '咸鱼干',     cat: '食料',   base: 80,  icon: '🐟' },
  // Textiles
  { id: 'wool',      name: '羊毛织物',   cat: '纺织',   base: 180, icon: '🧶' },
  { id: 'velvet',    name: '天鹅绒',     cat: '纺织',   base: 320, icon: '🧣' },
  { id: 'cotton',    name: '印花棉布',   cat: '纺织',   base: 210, icon: '🧵' },
  { id: 'silk',      name: '中国丝绸',   cat: '纺织',   base: 560, icon: '👘' },
  // Crafts & Metals
  { id: 'glass',     name: '威尼斯玻璃', cat: '工艺',   base: 360, icon: '🏺' },
  { id: 'iron',      name: '瑞典铁矿',   cat: '工业',   base: 190, icon: '⛏️' },
  { id: 'musket',    name: '火绳枪',     cat: '武具',   base: 420, icon: '🔫' },
  { id: 'carpet',    name: '波斯地毯',   cat: '工艺',   base: 440, icon: '🪞' },
  { id: 'porcelain', name: '青花瓷器',   cat: '工艺',   base: 640, icon: '🫖' },
  { id: 'katana',    name: '日本太刀',   cat: '武具',   base: 580, icon: '⚔️' },
  // Spices & Luxury
  { id: 'coffee',    name: '摩卡咖啡',   cat: '嗜好品', base: 290, icon: '☕' },
  { id: 'tea',       name: '武夷名茶',   cat: '嗜好品', base: 490, icon: '🍵' },
  { id: 'pepper',    name: '黑胡椒',     cat: '香料',   base: 380, icon: '🌶️' },
  { id: 'clove',     name: '丁香',       cat: '香料',   base: 520, icon: '🌿' },
  { id: 'nutmeg',    name: '肉豆蔻',     cat: '香料',   base: 540, icon: '🌰' },
  { id: 'ginseng',   name: '高丽人参',   cat: '名药',   base: 620, icon: '🌱' },
  // New World & Rare Specialties
  { id: 'rum',       name: '加勒比朗姆酒', cat: '嗜好品', base: 310, icon: '🥃' },
  { id: 'cocoa',     name: '阿兹特克可可', cat: '嗜好品', base: 430, icon: '🍫' },
  { id: 'tobacco',   name: '哈瓦那雪茄', cat: '嗜好品', base: 460, icon: '🚬' },
  { id: 'silver',    name: '美洲白银锭', cat: '贵重',   base: 710, icon: '🥈' },
  // Treasures & Gems
  { id: 'amber',     name: '波罗的海琥珀', cat: '珠宝', base: 410, icon: '🟠' },
  { id: 'ivory',     name: '象牙',       cat: '贵重',   base: 460, icon: '🦷' },
  { id: 'gold',      name: '黄金砂',     cat: '贵重',   base: 680, icon: '🪙' },
  { id: 'diamond',   name: '钻石原石',   cat: '珠宝',   base: 760, icon: '💎' },
  { id: 'ruby',      name: '锡兰红宝石', cat: '珠宝',   base: 740, icon: '💍' },
  { id: 'pearl',     name: '南海珍珠',   cat: '珠宝',   base: 620, icon: '🦪' },
  { id: 'jade',      name: '翡翠玉石',   cat: '珠宝',   base: 660, icon: '💚' }
];

// 36 Iconic Ports across 7 Seas (6 Americas + 10 Europe + 4 Africa + 16 Asia!)
UW.PORTS = [
  // ================= AMERICAS (6 Ports) =================
  { id: 'havana',       name: '哈瓦那',     region: 'amer',  x: 418, y: 566, dev: 74, goods: ['tobacco','rum','cocoa','silver'],       specialties: ['tobacco','rum'],    desc: '加勒比海咽喉明珠，西班牙黄金舰队启航返欧前的最后集结港。' },
  { id: 'veracruz',     name: '韦拉克鲁斯', region: 'amer',  x: 244, y: 585, dev: 66, goods: ['silver','cocoa','gold','tobacco'],      specialties: ['silver','cocoa'],   desc: '新西班牙总督区门户，满载墨西哥高原白银的骡队终日涌入码头。' },
  { id: 'santodomingo', name: '圣多明各',   region: 'amer',  x: 552, y: 632, dev: 62, goods: ['rum','tobacco','cocoa','cotton'],       specialties: ['rum'],              desc: '美洲第一座总督府所在地，甘蔗种植园与朗姆酒坊遍布海湾。' },
  { id: 'portobelo',    name: '波托韦洛',   region: 'amer',  x: 432, y: 742, dev: 68, goods: ['silver','gold','jade','cocoa'],         specialties: ['silver'],           desc: '巴拿马地峡传奇银港，秘鲁运来的白银在此堆成闪耀的银山。' },
  { id: 'rio',          name: '里约热内卢', region: 'amer',  x: 785, y: 1035,dev: 70, goods: ['rum','diamond','gold','coffee'],        specialties: ['diamond','rum'],    desc: '南美大西洋最美深水良港，蔗糖、宝石与热带红木源源不断。' },
  { id: 'lima',         name: '利马',       region: 'amer',  x: 404, y: 955, dev: 72, goods: ['silver','gold','jade','cocoa'],         specialties: ['silver','gold'],    desc: '安第斯山脚的“王者之城”，印加帝国的黄金与波托西银矿汇集于此。' },

  // ================= MEDITERRANEAN (9 Ports: +Marseille, Naples, Athens) =================
  { id: 'lisbon',    name: '里斯本',     region: 'med',   x: 1162, y: 418, dev: 65, goods: ['wine','olive','wheat','musket'],       specialties: ['wine','olive'],      desc: '葡萄牙王国首都，大航海时代的起点，港口终日帆影如云。' },
  { id: 'seville',   name: '塞维利亚',   region: 'med',   x: 1198, y: 458, dev: 70, goods: ['wine','musket','wool','olive'],        specialties: ['musket'],            desc: '西班牙黄金之港，皇家海军与远洋商队的集结地。' },
  { id: 'marseille', name: '马赛',       region: 'med',   x: 1388, y: 442, dev: 68, goods: ['wine','velvet','olive','glass'],       specialties: ['wine','velvet'],     desc: '法兰西地中海门户，普罗旺斯佳酿与丝绒织物由此销往四方。' },
  { id: 'genoa',     name: '热那亚',     region: 'med',   x: 1468, y: 418, dev: 68, goods: ['velvet','wine','glass','iron'],        specialties: ['velvet'],            desc: '地中海金融与造船重镇，银行家与航海家的摇篮。' },
  { id: 'naples',    name: '那不勒斯',   region: 'med',   x: 1546, y: 504, dev: 66, goods: ['olive','wine','glass','wool'],         specialties: ['olive'],             desc: '维苏威火山脚下的南意名港，地中海中部最繁忙的补给枢纽。' },
  { id: 'venice',    name: '威尼斯',     region: 'med',   x: 1538, y: 412, dev: 82, goods: ['glass','velvet','wine','pepper'],      specialties: ['glass'],             desc: '亚得里亚海明珠，以精美玻璃工艺与东方香料贸易闻名天下。' },
  { id: 'athens',    name: '雅典',       region: 'med',   x: 1656, y: 434, dev: 64, goods: ['olive','wine','carpet','glass'],       specialties: ['olive','wine'],      desc: '爱琴海畔的千年古城，碧海白墙间满载地中海商旅的传奇。' },
  { id: 'alexandria',name: '亚历山大',   region: 'med',   x: 1742, y: 565, dev: 72, goods: ['cotton','carpet','coffee','wheat'],    specialties: ['cotton'],            desc: '古老的尼罗河门户，连接红海与地中海的贸易枢纽。' },
  { id: 'istanbul',  name: '伊斯坦布尔', region: 'med',   x: 1785, y: 448, dev: 78, goods: ['carpet','velvet','coffee','musket'],   specialties: ['carpet'],            desc: '横跨欧亚的帝国都城，大巴扎里汇聚天下奇珍。' },

  // ================= NORTH SEA & ATLANTIC EUROPE (7 Ports: +Bordeaux, Dublin, Copenhagen) =================
  { id: 'bordeaux',   name: '波尔多',     region: 'north', x: 1272, y: 318, dev: 67, goods: ['wine','musket','wool','wheat'],        specialties: ['wine'],              desc: '比斯开湾著名酒都，顶级陈酿葡萄酒与大西洋远洋商队云集。' },
  { id: 'dublin',     name: '都柏林',     region: 'north', x: 1244, y: 226, dev: 60, goods: ['wool','fish','wheat','iron'],          specialties: ['wool','fish'],       desc: '翡翠岛良港，盛产厚实羊毛呢与北大西洋渔获，西渡美洲的北方跳板。' },
  { id: 'london',     name: '伦敦',       region: 'north', x: 1318, y: 262, dev: 75, goods: ['wool','iron','musket','fish'],         specialties: ['wool'],              desc: '泰晤士河畔的雾都，正崛起为北海最强大的海洋商贸中心。' },
  { id: 'amsterdam',  name: '阿姆斯特丹', region: 'north', x: 1392, y: 242, dev: 80, goods: ['wool','glass','fish','amber'],         specialties: ['fish'],              desc: '“海上马车夫”的核心港，证券与航运业冠绝全欧。' },
  { id: 'hamburg',    name: '汉堡',       region: 'north', x: 1462, y: 218, dev: 66, goods: ['iron','amber','wheat','wool'],         specialties: ['iron'],              desc: '汉萨同盟的骄傲，坚固的北海商船多出自此地船坞。' },
  { id: 'copenhagen', name: '哥本哈根',   region: 'north', x: 1524, y: 196, dev: 68, goods: ['amber','fish','iron','wool'],          specialties: ['amber'],             desc: '扼守波罗的海咽喉的北欧王都，来往商船皆在此缴纳海峡税。' },
  { id: 'stockholm',  name: '斯德哥尔摩', region: 'north', x: 1602, y: 185, dev: 60, goods: ['iron','amber','fish','wheat'],         specialties: ['amber','iron'],      desc: '波罗的海北岸的群岛之城，盛产优质铁矿与金色琥珀。' },

  // ================= AFRICA (4 Ports) =================
  { id: 'stgeorge',  name: '圣乔治',     region: 'afri',  x: 1298, y: 855, dev: 42, goods: ['gold','ivory','fish','wheat'],         specialties: ['gold','ivory'],      desc: '几内亚湾的黄金海岸要塞，商人们用欧洲货换取闪耀沙金。' },
  { id: 'capetown',  name: '开普敦',     region: 'afri',  x: 1605, y: 1226,dev: 50, goods: ['diamond','ivory','wine','fish'],       specialties: ['diamond'],           desc: '好望角旁的补给重镇，绕过此处便可驶入辽阔的印度洋。' },
  { id: 'sofala',    name: '索法拉',     region: 'afri',  x: 1798, y: 1068,dev: 45, goods: ['gold','ivory','diamond','cotton'],     specialties: ['gold'],              desc: '东非古老的黄金输出港，满载象牙与金砂的帆船由此北上。' },
  { id: 'zanzibar',  name: '桑给巴尔',   region: 'afri',  x: 1885, y: 928, dev: 54, goods: ['clove','ivory','gold','cotton'],       specialties: ['clove','ivory'],     desc: '印度洋西岸的香料岛，海风里永远飘散着浓郁的丁香气息。' },

  // ================= INDIAN OCEAN (5 Ports: +Colombo) =================
  { id: 'aden',      name: '亚丁',       region: 'ind',   x: 1922, y: 742, dev: 58, goods: ['coffee','carpet','cotton','pepper'],   specialties: ['coffee'],            desc: '扼守红海咽喉的贸易古城，正宗摩卡咖啡从这里流向世界。' },
  { id: 'hormuz',    name: '霍尔木兹',   region: 'ind',   x: 2046, y: 632, dev: 66, goods: ['carpet','pearl','coffee','musket'],    specialties: ['pearl','carpet'],    desc: '波斯湾入口的富庶明珠，地毯与波斯珍珠交易兴盛。' },
  { id: 'goa',       name: '果阿',       region: 'ind',   x: 2240, y: 805, dev: 62, goods: ['pepper','cotton','diamond','coffee'],  specialties: ['pepper'],            desc: '印度西岸的黄金贸易据点，香料舰队在此集结装货。' },
  { id: 'calicut',   name: '卡利卡特',   region: 'ind',   x: 2278, y: 892, dev: 72, goods: ['pepper','cotton','clove','diamond'],   specialties: ['pepper','cotton'],   desc: '“香料之都”，达·伽马与郑和船队都曾在此留下足迹。' },
  { id: 'colombo',   name: '科伦坡',     region: 'ind',   x: 2334, y: 942, dev: 66, goods: ['ruby','pepper','clove','tea'],         specialties: ['ruby'],              desc: '锡兰宝石之岛的门户，璀璨的红蓝宝石与肉桂香料闻名东西方。' },

  // ================= SOUTHEAST ASIA (4 Ports: +Ayutthaya) =================
  { id: 'malacca',   name: '马六甲',     region: 'sea',   x: 2550, y: 895, dev: 76, goods: ['nutmeg','clove','pepper','pearl'],     specialties: ['nutmeg','clove'],    desc: '东西方航道的十字路口，季风交汇处万商云集。' },
  { id: 'ayutthaya', name: '阿瑜陀耶',   region: 'sea',   x: 2608, y: 795, dev: 70, goods: ['jade','ivory','pepper','silk'],        specialties: ['jade','ivory'],      desc: '暹罗黄金佛国古都，金顶寺庙辉映湄南河，象牙与翡翠贸易兴隆。' },
  { id: 'batavia',   name: '巴达维亚',   region: 'sea',   x: 2650, y: 1082,dev: 68, goods: ['nutmeg','clove','coffee','pepper'],    specialties: ['nutmeg'],            desc: '爪哇岛北岸的香料转运中心，仓库里堆满珍贵的肉豆蔻。' },
  { id: 'manila',    name: '马尼拉',     region: 'sea',   x: 2842, y: 820, dev: 64, goods: ['pearl','jade','silk','silver'],        specialties: ['pearl'],             desc: '吕宋岛良港，东方丝瓷与美洲大帆船白银在此交汇。' },

  // ================= EAST ASIA (7 Ports: +Guangzhou, Tamsui, Busan, Edo) =================
  { id: 'guangzhou', name: '广州',       region: 'east',  x: 2748, y: 734, dev: 85, goods: ['silk','porcelain','tea','jade'],       specialties: ['silk','porcelain'],  desc: '岭南千年外贸商都，十三行帆樯林立，丝绸瓷器远销欧亚美洲。' },
  { id: 'quanzhou',  name: '泉州',       region: 'east',  x: 2838, y: 672, dev: 84, goods: ['porcelain','silk','tea','jade'],       specialties: ['porcelain','tea'],   desc: '东方第一大港“刺桐城”，青花瓷与武夷茶令整个欧洲疯狂。' },
  { id: 'tamsui',    name: '淡水',       region: 'east',  x: 2882, y: 695, dev: 64, goods: ['tea','pearl','jade','rum'],            specialties: ['tea'],               desc: '台湾海峡天然良港，高山名茶与东亚转口贸易的必经补给站。' },
  { id: 'hangzhou',  name: '杭州',       region: 'east',  x: 2886, y: 595, dev: 86, goods: ['silk','tea','porcelain','jade'],       specialties: ['silk','jade'],       desc: '人间天堂，天底下最华贵的丝绸与玉器皆产自此地。' },
  { id: 'busan',     name: '釜山',       region: 'east',  x: 2952, y: 540, dev: 70, goods: ['ginseng','porcelain','silk','iron'],   specialties: ['ginseng'],           desc: '朝鲜海峡商贸重镇，珍稀高丽人参被东西方贵族奉为神药。' },
  { id: 'nagasaki',  name: '长崎',       region: 'east',  x: 3015, y: 602, dev: 74, goods: ['katana','porcelain','tea','pearl'],    specialties: ['katana'],            desc: '扶桑西岸通商窗口，名匠锻造的日本太刀举世无双。' },
  { id: 'edo',       name: '江户',       region: 'east',  x: 3164, y: 548, dev: 80, goods: ['katana','pearl','tea','ginseng'],      specialties: ['katana','pearl'],    desc: '太平洋西岸繁华巨城，商帮云集，也是远航美洲的前哨良港。' }
];

// Ship Blueprints (7 Ship Classes)
UW.SHIPS = [
  { id: 'caravel',   name: '轻型卡拉维尔',     price: 4500,  maxHp: 120, speed: 68, cargo: 80,  cannons: 16,  maxCrew: 45,  minCrew: 12, desc: '轻快灵活的探险帆船，逆风性能极佳。' },
  { id: 'fluyte',    name: '荷兰福禄特商船',   price: 11500, maxHp: 185, speed: 60, cargo: 185, cannons: 22,  maxCrew: 62,  minCrew: 16, desc: '专为远洋贸易设计的巨腹商船，载货量惊人。' },
  { id: 'carrack',   name: '卡拉克大帆船',     price: 19500, maxHp: 265, speed: 58, cargo: 155, cannons: 40,  maxCrew: 95,  minCrew: 25, desc: '攻守兼备的远洋主力船，能抗住大洋风暴与海盗。' },
  { id: 'galleon',   name: '西班牙盖伦舰',     price: 34000, maxHp: 390, speed: 62, cargo: 175, cannons: 66,  maxCrew: 145, minCrew: 36, desc: '威震七海的重装战舰，侧舷齐射威力毁天灭地。' },
  { id: 'junk',      name: '东亚郑和宝船',     price: 52000, maxHp: 480, speed: 66, cargo: 290, cannons: 64,  maxCrew: 165, minCrew: 42, desc: '水密隔舱巨舰，兼具惊人航速、海量货舱与厚重船体。' },
  { id: 'manowar',   name: '皇家无敌战列舰',   price: 78000, maxHp: 640, speed: 64, cargo: 210, cannons: 105, maxCrew: 225, minCrew: 58, desc: '七海终极霸主战舰，百门重炮令一切海盗闻风丧胆。' },
  { id: 'sanfelipe', name: '圣菲利佩黄金旗舰', price: 108000,maxHp: 760, speed: 67, cargo: 260, cannons: 125, maxCrew: 260, minCrew: 68, desc: '专为征服新大陆打造的传奇三层甲板巨舰，火力与载货双巅峰。' }
];

// Recruitable Officers (9 Legendary Officers)
UW.OFFICERS = [
  { id: 'ferdinand', name: '费尔南多', role: '航海长',   port: 'lisbon',    cost: 1200, bonus: 'speed',  val: 0.12, icon: '🧭', bio: '经验老到的葡萄牙领航员，航速 +12%。' },
  { id: 'elena',     name: '艾莲娜',   role: '会计长',   port: 'venice',    cost: 2200, bonus: 'trade',  val: 0.10, icon: '⚖️', bio: '威尼斯商行继承人，买卖利润额外 +10%。' },
  { id: 'hans',      name: '汉斯',     role: '炮术长',   port: 'amsterdam', cost: 2600, bonus: 'cannon', val: 0.20, icon: '💣', bio: '北海退役海军炮官，舰队炮击伤害 +20%。' },
  { id: 'tarik',     name: '塔里克',   role: '冲锋队长', port: 'alexandria',cost: 2800, bonus: 'melee',  val: 0.25, icon: '🗡️', bio: '沙漠出身的传奇剑客，接舷白刃战力 +25%。' },
  { id: 'raj',       name: '拉吉夫',   role: '船匠大师', port: 'calicut',   cost: 3200, bonus: 'repair', val: 0.35, icon: '🔨', bio: '印度造船世家传人，海上每日自动修复船体。' },
  { id: 'dr_chen',   name: '陈济世',   role: '随船医官', port: 'quanzhou',  cost: 3600, bonus: 'supply', val: 0.25, icon: '🩺', bio: '精通草药的明朝医官，粮食淡水消耗 -25%，大幅缓解远洋坏血病。' },
  { id: 'chen_yh',   name: '陈永华',   role: '铁血参谋', port: 'guangzhou', cost: 4200, bonus: 'cannon', val: 0.18, icon: '🏮', bio: '精通海战阵法的岭南名将，舰队火炮伤害再 +18%。' },
  { id: 'shizuka',   name: '静香',     role: '瞭望参谋', port: 'nagasaki',  cost: 3400, bonus: 'vision', val: 0.45, icon: '🔭', bio: '目力惊人的扶桑女忍者，迷雾探索视野 +45%。' },
  { id: 'isabella',  name: '伊莎贝拉', role: '新大陆测绘官', port: 'havana',cost: 4600, bonus: 'speed',  val: 0.14, icon: '🗺️', bio: '征服加勒比暗礁的传奇女航海家，跨洋航速再 +14%。' }
];

// World Wonders & Discoveries (17 Wonders across 7 Seas)
UW.DISCOVERIES = [
  // Americas (3)
  { id: 'chichen',    name: '奇琴伊察金字塔',   x: 332,  y: 598, reward: 6800, rep: 280, desc: '隐藏在尤卡坦雨林深处的玛雅羽蛇神阶梯金字塔。' },
  { id: 'amazon',     name: '亚马逊河口奇观',   x: 742,  y: 842, reward: 6200, rep: 250, desc: '浩瀚淡水奔涌入大西洋百里不散的世界第一巨河。' },
  { id: 'machupicchu',name: '安第斯印加太阳城', x: 432,  y: 985, reward: 8800, rep: 360, desc: '云端山脊之上的黄金文明圣城，见证印加帝国的辉煌。' },
  // Old World (12, shifted +920)
  { id: 'gibraltar',  name: '直布罗陀巨岩',     x: 1212, y: 472, reward: 1500, rep: 80,  desc: '耸立在地中海咽喉的赫拉克勒斯之柱。' },
  { id: 'stonehenge', name: '巨石阵遗迹',       x: 1278, y: 245, reward: 2200, rep: 100, desc: '不列颠迷雾中的远古天文石环。' },
  { id: 'aurora',     name: '北欧极光峡湾',     x: 1535, y: 112, reward: 3200, rep: 140, desc: '翡翠般的极光在冰封峡湾上空舞动。' },
  { id: 'pyramids',   name: '吉萨大金字塔',     x: 1762, y: 590, reward: 2800, rep: 120, desc: '屹立四千年的法老永恒陵墓。' },
  { id: 'canary',     name: '加那利巨龙血树',   x: 1135, y: 575, reward: 2000, rep: 90,  desc: '分泌赤红树脂的千年奇树，横渡大西洋的绝佳航标。' },
  { id: 'capestorm',  name: '好望角风暴碑',     x: 1580, y: 1245,reward: 4500, rep: 180, desc: '两洋交汇的怒涛之角，勇气者的试金石。' },
  { id: 'baobab',     name: '马达加斯加猴面包林',x: 1862, y: 1085,reward: 4200, rep: 160, desc: '宛如倒插大地的巨树森林。' },
  { id: 'tajmahal',   name: '印度白玉宫殿',     x: 2285, y: 745, reward: 5500, rep: 210, desc: '倒映在静水中的纯白大理石奇迹。' },
  { id: 'angkor',     name: '高棉失落石窟',     x: 2605, y: 830, reward: 6000, rep: 240, desc: '被热带丛林温柔包裹的微笑佛塔。' },
  { id: 'krakatoa',   name: '巽他活火山岛',     x: 2615, y: 1095,reward: 5800, rep: 220, desc: '赤红岩浆照亮夜空的南洋火岛。' },
  { id: 'greatwall',  name: '东方万里长城',     x: 2865, y: 485, reward: 8000, rep: 320, desc: '绵延山脊之上的东方巨龙防线。' },
  { id: 'fuji',       name: '扶桑白雪灵峰',     x: 3115, y: 555, reward: 7500, rep: 300, desc: '云端之上完美对称的圣雪火山。' },
  // New Asian Wonders (2)
  { id: 'halong',     name: '下龙湾海上桂林',   x: 2685, y: 765, reward: 5600, rep: 220, desc: '碧波之上千座石灰岩奇峰拔水而起，如仙境画卷。' },
  { id: 'jeju',       name: '济州玄武火山岛',   x: 2955, y: 585, reward: 6400, rep: 260, desc: '东海碧涛间的黑色火山奇岛，海女与珊瑚礁闻名遐迩。' }
];

// Pirate & Rival Encounters by Region (Rebalanced for richer tactical challenge)
UW.PIRATES = {
  med:   [
    { name: '巴巴里海盗小队',   hp: 130, crew: 48,  cannons: 22, reward: 2400, rep: 75,  cargo: 'wine' },
    { name: '红胡子巡逻舰',     hp: 220, crew: 86,  cannons: 38, reward: 4600, rep: 140, cargo: 'carpet' }
  ],
  north: [
    { name: '北海私掠帆船',     hp: 210, crew: 78,  cannons: 35, reward: 4200, rep: 130, cargo: 'amber' },
    { name: '维京幽灵纵队',     hp: 340, crew: 128, cannons: 56, reward: 7200, rep: 215, cargo: 'iron' }
  ],
  afri:  [
    { name: '黄金海岸掠夺者',   hp: 260, crew: 98,  cannons: 44, reward: 5800, rep: 175, cargo: 'gold' },
    { name: '好望角黑帆舰队',   hp: 400, crew: 150, cannons: 68, reward: 9200, rep: 260, cargo: 'diamond' }
  ],
  ind:   [
    { name: '阿拉伯弯刀快船',   hp: 330, crew: 130, cannons: 54, reward: 7500, rep: 225, cargo: 'pepper' },
    { name: '印度洋猩红舰队',   hp: 490, crew: 185, cannons: 86, reward: 12200,rep: 340, cargo: 'ruby' }
  ],
  sea:   [
    { name: '马六甲海峡海贼',   hp: 400, crew: 165, cannons: 68, reward: 9800, rep: 290, cargo: 'nutmeg' },
    { name: '南洋铁甲霸王船',   hp: 580, crew: 220, cannons: 100,reward: 16000,rep: 430, cargo: 'clove' }
  ],
  east:  [
    { name: '东海倭寇袭扰船',   hp: 460, crew: 190, cannons: 80, reward: 11800,rep: 360, cargo: 'katana' },
    { name: '沧海黑龙巡洋舰',   hp: 700, crew: 270, cannons: 120,reward: 22000,rep: 580, cargo: 'porcelain' }
  ],
  amer:  [
    { name: '加勒比黑胡子快舰', hp: 560, crew: 220, cannons: 96, reward: 15500,rep: 440, cargo: 'rum' },
    { name: '新大陆黄金护航舰', hp: 820, crew: 310, cannons: 138,reward: 26500,rep: 680, cargo: 'silver' }
  ]
};
