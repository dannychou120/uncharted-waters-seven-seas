// Uncharted Waters: Legend of the Seven Seas - World & Game Data
window.UW = window.UW || {};

UW.REGIONS = [
  { id: 'med',   name: '地中海',   color: '#2e6b7e', relicName: '波塞冬的黄金罗盘', relicPort: 'venice',   relicCost: 18000, unlockRep: 0 },
  { id: 'north', name: '北海',     color: '#2c5570', relicName: '维京王的星象仪',   relicPort: 'stockholm',relicCost: 25000, unlockRep: 300 },
  { id: 'afri',  name: '非洲海域', color: '#2b6a6c', relicName: '示巴女王的金印',   relicPort: 'zanzibar', relicCost: 35000, unlockRep: 600 },
  { id: 'ind',   name: '印度洋',   color: '#236e73', relicName: '吠陀星图石板',     relicPort: 'calicut',  relicCost: 48000, unlockRep: 1100 },
  { id: 'sea',   name: '东南亚',   color: '#1e6e68', relicName: '满者伯夷翡翠锚',   relicPort: 'malacca',  relicCost: 65000, unlockRep: 1800 },
  { id: 'east',  name: '东亚海域', color: '#245d78', relicName: '郑和宝船海图卷',   relicPort: 'quanzhou', relicCost: 90000, unlockRep: 2800 }
];

// World Map Coordinates: 2400 x 1400 (Europe/Africa/Asia Old World)
UW.WORLD = { width: 2400, height: 1400 };

// Stylized landmass polygons (hand-tuned for authentic Old World sailing routes)
UW.LANDMASSES = [
  // Iberian Peninsula + Western & Central Europe
  {
    name: '欧洲大陆',
    color: '#c9b386',
    stroke: '#8b6f43',
    points: [
      [250,360],[290,330],[360,330],[420,280],[480,250],[560,220],[630,240],[690,220],
      [770,210],[850,240],[920,280],[960,340],[940,420],[880,450],[820,440],[770,410],
      [730,430],[690,460],[640,440],[600,400],[560,420],[520,460],[470,440],[450,400],
      [390,410],[340,450],[275,455],[240,420]
    ]
  },
  // British Isles
  {
    name: '不列颠群岛',
    color: '#c6af81',
    stroke: '#8b6f43',
    points: [
      [330,190],[375,165],[410,185],[420,245],[380,270],[340,260],[325,225]
    ]
  },
  // Scandinavia
  {
    name: '斯堪的纳维亚',
    color: '#c2ab7e',
    stroke: '#8b6f43',
    points: [
      [530,90],[610,60],[700,75],[735,140],[685,185],[640,170],[605,195],[565,175],[525,140]
    ]
  },
  // Italian Boot (overlay detail)
  {
    name: '亚平宁半岛',
    color: '#cbb589',
    stroke: '#8b6f43',
    points: [
      [560,400],[605,405],[655,465],[685,510],[665,530],[630,500],[590,455]
    ]
  },
  // Africa
  {
    name: '非洲大陆',
    color: '#d4ba83',
    stroke: '#927441',
    points: [
      [270,510],[370,505],[480,520],[570,545],[670,565],[770,575],[855,585],
      [900,660],[940,750],[1000,775],[1040,810],[990,890],[930,970],[865,1070],
      [795,1165],[720,1225],[650,1210],[605,1135],[575,1020],[545,920],[480,860],
      [385,850],[305,810],[255,730],[235,640],[245,560]
    ]
  },
  // Madagascar
  {
    name: '马达加斯加',
    color: '#ceb47f',
    stroke: '#927441',
    points: [
      [970,1010],[1005,1025],[995,1120],[955,1130],[945,1060]
    ]
  },
  // Arabia & Middle East & Asia Mainland
  {
    name: '亚细亚大陆',
    color: '#cbb280',
    stroke: '#8a6d3e',
    points: [
      [875,455],[960,445],[1050,420],[1140,360],[1260,300],[1420,250],[1620,230],
      [1820,250],[1980,290],[2080,360],[2060,460],[1990,530],[1960,610],[1900,680],
      [1820,730],[1755,750],[1705,815],[1675,895],[1635,880],[1615,810],[1570,765],
      [1520,755],[1460,795],[1405,885],[1355,890],[1315,795],[1270,715],[1215,670],
      [1155,675],[1115,635],[1070,695],[1015,735],[945,730],[905,640],[880,555]
    ]
  },
  // Sri Lanka
  {
    name: '锡兰',
    color: '#cbb280',
    stroke: '#8a6d3e',
    points: [[1415,915],[1438,925],[1430,960],[1408,950]]
  },
  // Sumatra
  {
    name: '苏门答腊',
    color: '#c2ab77',
    stroke: '#81673c',
    points: [[1580,930],[1645,980],[1710,1045],[1685,1075],[1615,1015],[1560,960]]
  },
  // Java
  {
    name: '爪哇岛',
    color: '#c2ab77',
    stroke: '#81673c',
    points: [[1710,1085],[1810,1100],[1820,1130],[1715,1120]]
  },
  // Borneo
  {
    name: '婆罗洲',
    color: '#c2ab77',
    stroke: '#81673c',
    points: [[1775,925],[1855,910],[1885,985],[1845,1035],[1775,1015],[1760,965]]
  },
  // Philippines (Luzon & Mindanao)
  {
    name: '吕宋群岛',
    color: '#c6af7c',
    stroke: '#81673c',
    points: [[1935,775],[1975,785],[1985,860],[1945,875],[1925,825]]
  },
  // Taiwan
  {
    name: '台湾岛',
    color: '#c6af7c',
    stroke: '#81673c',
    points: [[1965,670],[1985,680],[1975,725],[1955,715]]
  },
  // Japan
  {
    name: '日本列岛',
    color: '#c9b07d',
    stroke: '#81673c',
    points: [
      [2125,525],[2185,480],[2235,500],[2220,565],[2170,615],[2115,635],[2090,605],[2115,565]
    ]
  }
];

// Goods Catalog
UW.GOODS = [
  // Food & Necessities
  { id: 'wine',      name: '葡萄酒',   cat: '嗜好品', base: 140, icon: '🍷' },
  { id: 'olive',     name: '橄榄油',   cat: '食料',   base: 110, icon: '🫒' },
  { id: 'wheat',     name: '小麦',     cat: '食料',   base: 70,  icon: '🌾' },
  { id: 'fish',      name: '咸鱼干',   cat: '食料',   base: 80,  icon: '🐟' },
  // Textiles
  { id: 'wool',      name: '羊毛织物', cat: '纺织',   base: 180, icon: '🧶' },
  { id: 'velvet',    name: '天鹅绒',   cat: '纺织',   base: 320, icon: '🧣' },
  { id: 'cotton',    name: '印花棉布', cat: '纺织',   base: 210, icon: '🧵' },
  { id: 'silk',      name: '中国丝绸', cat: '纺织',   base: 560, icon: '👘' },
  // Crafts & Metals
  { id: 'glass',     name: '威尼斯玻璃', cat: '工艺', base: 360, icon: '🏺' },
  { id: 'iron',      name: '瑞典铁矿', cat: '工业',   base: 190, icon: '⛏️' },
  { id: 'musket',    name: '火绳枪',   cat: '武具',   base: 420, icon: '🔫' },
  { id: 'carpet',    name: '波斯地毯', cat: '工艺',   base: 440, icon: '🪞' },
  { id: 'porcelain', name: '青花瓷器', cat: '工艺',   base: 640, icon: '🫖' },
  { id: 'katana',    name: '日本太刀', cat: '武具',   base: 580, icon: '⚔️' },
  // Spices & Luxury
  { id: 'coffee',    name: '摩卡咖啡', cat: '嗜好品', base: 290, icon: '☕' },
  { id: 'tea',       name: '武夷名茶', cat: '嗜好品', base: 490, icon: '🍵' },
  { id: 'pepper',    name: '黑胡椒',   cat: '香料',   base: 380, icon: '🌶️' },
  { id: 'clove',     name: '丁香',     cat: '香料',   base: 520, icon: '🌿' },
  { id: 'nutmeg',    name: '肉豆蔻',   cat: '香料',   base: 540, icon: '🌰' },
  // Treasures & Gems
  { id: 'amber',     name: '波罗的海琥珀', cat: '珠宝', base: 410, icon: '🟠' },
  { id: 'ivory',     name: '象牙',     cat: '贵重',   base: 460, icon: '🦷' },
  { id: 'gold',      name: '黄金砂',   cat: '贵重',   base: 680, icon: '🪙' },
  { id: 'diamond',   name: '钻石原石', cat: '珠宝',   base: 760, icon: '💎' },
  { id: 'pearl',     name: '南海珍珠', cat: '珠宝',   base: 620, icon: '🦪' },
  { id: 'jade',      name: '翡翠玉石', cat: '珠宝',   base: 660, icon: '💚' }
];

// 24 Iconic Ports (carefully placed on coastlines!)
UW.PORTS = [
  // Mediterranean
  { id: 'lisbon',    name: '里斯本',     region: 'med',   x: 242, y: 418, dev: 65, goods: ['wine','olive','wheat','musket'],       specialties: ['wine','olive'],      desc: '葡萄牙王国首都，大航海时代的起点，港口终日帆影如云。' },
  { id: 'seville',   name: '塞维利亚',   region: 'med',   x: 278, y: 458, dev: 70, goods: ['wine','musket','wool','olive'],        specialties: ['musket'],            desc: '西班牙黄金之港，皇家海军与远洋商队的集结地。' },
  { id: 'genoa',     name: '热那亚',     region: 'med',   x: 548, y: 418, dev: 68, goods: ['velvet','wine','glass','iron'],        specialties: ['velvet'],            desc: '地中海金融与造船重镇，银行家与航海家的摇篮。' },
  { id: 'venice',    name: '威尼斯',     region: 'med',   x: 618, y: 412, dev: 82, goods: ['glass','velvet','wine','pepper'],      specialties: ['glass'],             desc: '亚得里亚海明珠，以精美玻璃工艺与东方香料贸易闻名天下。' },
  { id: 'alexandria',name: '亚历山大',   region: 'med',   x: 822, y: 565, dev: 72, goods: ['cotton','carpet','coffee','wheat'],    specialties: ['cotton'],            desc: '古老的尼罗河门户，连接红海与地中海的贸易枢纽。' },
  { id: 'istanbul',  name: '伊斯坦布尔', region: 'med',   x: 865, y: 448, dev: 78, goods: ['carpet','velvet','coffee','musket'],   specialties: ['carpet'],            desc: '横跨欧亚的帝国都城，大巴扎里汇聚天下奇珍。' },

  // North Sea
  { id: 'london',    name: '伦敦',       region: 'north', x: 398, y: 262, dev: 75, goods: ['wool','iron','musket','fish'],         specialties: ['wool'],              desc: '泰晤士河畔的雾都，正崛起为北海最强大的海洋商贸中心。' },
  { id: 'amsterdam', name: '阿姆斯特丹', region: 'north', x: 472, y: 242, dev: 80, goods: ['wool','glass','fish','amber'],         specialties: ['fish'],              desc: '“海上马车夫”的核心港，证券与航运业冠绝全欧。' },
  { id: 'hamburg',   name: '汉堡',       region: 'north', x: 542, y: 218, dev: 66, goods: ['iron','amber','wheat','wool'],         specialties: ['iron'],              desc: '汉萨同盟的骄傲，坚固的北海商船多出自此地船坞。' },
  { id: 'stockholm', name: '斯德哥尔摩', region: 'north', x: 682, y: 185, dev: 60, goods: ['iron','amber','fish','wheat'],         specialties: ['amber','iron'],      desc: '波罗的海北岸的群岛之城，盛产优质铁矿与金色琥珀。' },

  // Africa
  { id: 'stgeorge',  name: '圣乔治',     region: 'afri',  x: 378, y: 855, dev: 42, goods: ['gold','ivory','fish','wheat'],         specialties: ['gold','ivory'],      desc: '几内亚湾的黄金海岸要塞，商人们用欧洲货换取闪耀沙金。' },
  { id: 'capetown',  name: '开普敦',     region: 'afri',  x: 685, y: 1226,dev: 50, goods: ['diamond','ivory','wine','fish'],       specialties: ['diamond'],           desc: '好望角旁的补给重镇，绕过此处便可驶入辽阔的印度洋。' },
  { id: 'sofala',    name: '索法拉',     region: 'afri',  x: 878, y: 1068,dev: 45, goods: ['gold','ivory','diamond','cotton'],     specialties: ['gold'],              desc: '东非古老的黄金输出港，满载象牙与金砂的帆船由此北上。' },
  { id: 'zanzibar',  name: '桑给巴尔',   region: 'afri',  x: 965, y: 928, dev: 54, goods: ['clove','ivory','gold','cotton'],       specialties: ['clove','ivory'],     desc: '印度洋西岸的香料岛，海风里永远飘散着浓郁的丁香气息。' },

  // Indian Ocean
  { id: 'aden',      name: '亚丁',       region: 'ind',   x: 1002,y: 742, dev: 58, goods: ['coffee','carpet','cotton','pepper'],   specialties: ['coffee'],            desc: '扼守红海咽喉的贸易古城，正宗摩卡咖啡从这里流向世界。' },
  { id: 'hormuz',    name: '霍尔木兹',   region: 'ind',   x: 1126,y: 632, dev: 66, goods: ['carpet','pearl','coffee','musket'],    specialties: ['pearl','carpet'],    desc: '波斯湾入口的富庶明珠，地毯与波斯珍珠交易兴盛。' },
  { id: 'goa',       name: '果阿',       region: 'ind',   x: 1320,y: 805, dev: 62, goods: ['pepper','cotton','diamond','coffee'],  specialties: ['pepper'],            desc: '印度西岸的黄金贸易据点，香料舰队在此集结装货。' },
  { id: 'calicut',   name: '卡利卡特',   region: 'ind',   x: 1358,y: 892, dev: 72, goods: ['pepper','cotton','clove','diamond'],   specialties: ['pepper','cotton'],   desc: '“香料之都”，达·伽马与郑和船队都曾在此留下足迹。' },

  // Southeast Asia
  { id: 'malacca',   name: '马六甲',     region: 'sea',   x: 1630,y: 895, dev: 76, goods: ['nutmeg','clove','pepper','pearl'],     specialties: ['nutmeg','clove'],    desc: '东西方航道的十字路口，季风交汇处万商云集。' },
  { id: 'batavia',   name: '巴达维亚',   region: 'sea',   x: 1730,y: 1082,dev: 68, goods: ['nutmeg','clove','coffee','pepper'],    specialties: ['nutmeg'],            desc: '爪哇岛北岸的香料转运中心，仓库里堆满珍贵的肉豆蔻。' },
  { id: 'manila',    name: '马尼拉',     region: 'sea',   x: 1922,y: 820, dev: 64, goods: ['pearl','jade','silk','pepper'],        specialties: ['pearl'],             desc: '吕宋岛良港，东方丝瓷与南海珍珠在此交汇。' },

  // East Asia
  { id: 'quanzhou',  name: '泉州',       region: 'east',  x: 1918,y: 672, dev: 84, goods: ['porcelain','silk','tea','jade'],       specialties: ['porcelain','tea'],   desc: '东方第一大港“刺桐城”，青花瓷与武夷茶令整个欧洲疯狂。' },
  { id: 'hangzhou',  name: '杭州',       region: 'east',  x: 1966,y: 595, dev: 86, goods: ['silk','tea','porcelain','jade'],       specialties: ['silk','jade'],       desc: '人间天堂，天底下最华贵的丝绸与玉器皆产自此地。' },
  { id: 'nagasaki',  name: '长崎',       region: 'east',  x: 2095,y: 602, dev: 74, goods: ['katana','porcelain','tea','pearl'],    specialties: ['katana'],            desc: '扶桑对外通商窗口，名匠锻造的日本太刀举世无双。' }
];

// Ship Blueprints
UW.SHIPS = [
  { id: 'caravel',   name: '轻型卡拉维尔', price: 4500,  maxHp: 120, speed: 68, cargo: 80,  cannons: 16, maxCrew: 45,  minCrew: 12, desc: '轻快灵活的探险帆船，逆风性能极佳。' },
  { id: 'fluyte',    name: '荷兰福禄特商船', price: 11000, maxHp: 180, speed: 60, cargo: 180, cannons: 20, maxCrew: 60,  minCrew: 16, desc: '专为远洋贸易设计的巨腹商船，载货量惊人。' },
  { id: 'carrack',   name: '卡拉克大帆船', price: 18500, maxHp: 260, speed: 58, cargo: 150, cannons: 38, maxCrew: 95,  minCrew: 25, desc: '攻守兼备的远洋主力船，能抗住大洋风暴与海盗。' },
  { id: 'galleon',   name: '西班牙盖伦舰', price: 32000, maxHp: 380, speed: 62, cargo: 170, cannons: 64, maxCrew: 140, minCrew: 35, desc: '威震七海的重装战舰，侧舷齐射威力毁天灭地。' },
  { id: 'junk',      name: '东亚郑和宝船', price: 48000, maxHp: 460, speed: 66, cargo: 280, cannons: 60, maxCrew: 160, minCrew: 40, desc: '水密隔舱巨舰，兼具惊人航速、海量货舱与厚重船体。' },
  { id: 'manowar',   name: '皇家无敌战列舰', price: 75000, maxHp: 620, speed: 64, cargo: 200, cannons: 100,maxCrew: 220, minCrew: 55, desc: '七海终极霸主旗舰，百门重炮令一切海盗闻风丧胆。' }
];

// Recruitable Officers (航海士)
UW.OFFICERS = [
  { id: 'ferdinand', name: '费尔南多', role: '航海长', port: 'lisbon',    cost: 1200, bonus: 'speed',   val: 0.12, icon: '🧭', bio: '经验老到的葡萄牙领航员，航速 +12%。' },
  { id: 'elena',     name: '艾莲娜',   role: '会计长', port: 'venice',    cost: 2000, bonus: 'trade',   val: 0.10, icon: '⚖️', bio: '威尼斯商行继承人，买卖利润额外 +10%。' },
  { id: 'hans',      name: '汉斯',     role: '炮术长', port: 'amsterdam', cost: 2500, bonus: 'cannon',  val: 0.20, icon: '💣', bio: '北海退役海军炮官，舰队炮击伤害 +20%。' },
  { id: 'tarik',     name: '塔里克',   role: '冲锋队长',port: 'alexandria',cost: 2800, bonus: 'melee',   val: 0.25, icon: '🗡️', bio: '沙漠出身的传奇剑客，接舷白刃战力 +25%。' },
  { id: 'dr_chen',   name: '陈济世',   role: '随船医官',port: 'quanzhou',  cost: 3500, bonus: 'supply',  val: 0.25, icon: '🩺', bio: '精通草药的明朝医官，粮食淡水消耗 -25%。' },
  { id: 'shizuka',   name: '静香',     role: '瞭望参谋',port: 'nagasaki',  cost: 3200, bonus: 'vision',  val: 0.45, icon: '🔭', bio: '目力惊人的扶桑女忍者，迷雾探索视野 +45%。' },
  { id: 'raj',       name: '拉吉夫',   role: '船匠大师',port: 'calicut',   cost: 3000, bonus: 'repair',  val: 0.35, icon: '🔨', bio: '印度造船世家传人，海上每日自动修复船体。' }
];

// World Wonders & Discoveries (探索发现物)
UW.DISCOVERIES = [
  { id: 'gibraltar', name: '直布罗陀巨岩',     x: 292, y: 472, reward: 1500, rep: 80,  desc: '耸立在地中海咽喉的赫拉克勒斯之柱。' },
  { id: 'stonehenge',name: '巨石阵遗迹',       x: 358, y: 245, reward: 2200, rep: 100, desc: '不列颠迷雾中的远古天文石环。' },
  { id: 'aurora',    name: '北欧极光峡湾',     x: 615, y: 112, reward: 3200, rep: 140, desc: '翡翠般的极光在冰封峡湾上空舞动。' },
  { id: 'pyramids',  name: '吉萨大金字塔',     x: 842, y: 590, reward: 2800, rep: 120, desc: '屹立四千年的法老永恒陵墓。' },
  { id: 'canary',    name: '加那利巨龙血树',   x: 215, y: 575, reward: 2000, rep: 90,  desc: '分泌赤红树脂的千年奇树。' },
  { id: 'capestorm', name: '好望角风暴碑',     x: 660, y: 1245,reward: 4500, rep: 180, desc: '两洋交汇的怒涛之角，勇气者的试金石。' },
  { id: 'baobab',    name: '马达加斯加猴面包林',x: 942, y: 1085,reward: 4200, rep: 160, desc: '宛如倒插大地的巨树森林。' },
  { id: 'tajmahal',  name: '印度白玉宫殿',     x: 1365,y: 745, reward: 5500, rep: 210, desc: '倒映在静水中的纯白大理石奇迹。' },
  { id: 'angkor',    name: '高棉失落石窟',     x: 1685,y: 830, reward: 6000, rep: 240, desc: '被热带丛林温柔包裹的微笑佛塔。' },
  { id: 'krakatoa',  name: '巽他活火山岛',     x: 1695,y: 1095,reward: 5800, rep: 220, desc: '赤红岩浆照亮夜空的南洋火岛。' },
  { id: 'greatwall', name: '东方万里长城',     x: 1945,y: 485, reward: 8000, rep: 320, desc: '绵延山脊之上的东方巨龙防线。' },
  { id: 'fuji',      name: '扶桑白雪灵峰',     x: 2195,y: 555, reward: 7500, rep: 300, desc: '云端之上完美对称的圣雪火山。' }
];

// Pirate & Rival Encounters by Region
UW.PIRATES = {
  med:   [
    { name: '巴巴里海盗小队',   hp: 110, crew: 40,  cannons: 18, reward: 2200, rep: 70,  cargo: 'wine' },
    { name: '红胡子巡逻舰',     hp: 190, crew: 75,  cannons: 32, reward: 4200, rep: 130, cargo: 'carpet' }
  ],
  north: [
    { name: '北海私掠帆船',     hp: 180, crew: 65,  cannons: 30, reward: 3800, rep: 120, cargo: 'amber' },
    { name: '维京幽灵纵队',     hp: 290, crew: 110, cannons: 48, reward: 6500, rep: 200, cargo: 'iron' }
  ],
  afri:  [
    { name: '黄金海岸掠夺者',   hp: 220, crew: 85,  cannons: 36, reward: 5200, rep: 160, cargo: 'gold' },
    { name: '好望角黑帆舰队',   hp: 340, crew: 130, cannons: 58, reward: 8200, rep: 240, cargo: 'diamond' }
  ],
  ind:   [
    { name: '阿拉伯弯刀快船',   hp: 280, crew: 115, cannons: 46, reward: 6800, rep: 210, cargo: 'pepper' },
    { name: '印度洋猩红舰队',   hp: 420, crew: 160, cannons: 74, reward: 11000,rep: 320, cargo: 'pearl' }
  ],
  sea:   [
    { name: '马六甲海峡海贼',   hp: 340, crew: 145, cannons: 58, reward: 8800, rep: 270, cargo: 'nutmeg' },
    { name: '南洋铁甲霸王船',   hp: 490, crew: 190, cannons: 86, reward: 14500,rep: 400, cargo: 'clove' }
  ],
  east:  [
    { name: '东海倭寇袭扰船',   hp: 390, crew: 165, cannons: 68, reward: 10500,rep: 340, cargo: 'katana' },
    { name: '沧海黑龙无敌舰',   hp: 600, crew: 240, cannons: 105,reward: 20000,rep: 550, cargo: 'porcelain' }
  ]
};
