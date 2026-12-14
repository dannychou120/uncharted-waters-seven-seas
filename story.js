// Uncharted Waters: Legend of the Seven Seas v2.0 - Story Campaign, Bosses, Contracts & Sea Dilemmas
window.UW = window.UW || {};

UW.CHAPTERS = [
  {
    regionId: 'med',
    chapterNo: 1,
    title: '第一章 · 地中海的黄金封锁',
    bossName: '西班牙无敌提督 · 巴尔德斯',
    bossShip: '太阳王号重装旗舰',
    bossPortrait: '🦅',
    triggerPort: 'lisbon',
    targetPort: 'venice',
    reqShare: 20, // Need >= 20% share at targetPort (or beat patrol) to unlock Boss Challenge
    bossStats: { hp: 240, crew: 95, cannons: 36, reward: 6500, rep: 280, lootGood: 'velvet' },
    bossSkill: { name: '皇家链弹齐射', desc: '装填双联链弹，下回合造成高额重击并拉远距离！', mult: 1.75 },
    introDialogue: {
      speaker: '里斯本老港督 · 阿尔梅达',
      portrait: '🧔',
      text: '「年轻的船长，地中海已不再平静！西班牙提督巴尔德斯正用铁血手段封锁威尼斯航线，所有不向他纳贡的商船都会被击沉。\n\n若你想夺取地中海霸者之证【波塞冬的黄金罗盘】，必须先在『威尼斯』站稳脚跟（商业占有率达到 20%），然后向巴尔德斯发出海上决战战书！」',
      choices: [
        { label: '⚔️ 立誓打破封锁！（势力 +30，获得 1,500G 军资赞助）', effect: { gold: 1500, rep: 30, morale: 10 }, reply: '港督大喜：「好志气！这 1,500 金币拿去扩充货舱与火炮，威尼斯见真章！」' },
        { label: '🧭 先低调经商积蓄力量（获得 20 箱葡萄酒免费起手货）', effect: { cargo: { id: 'wine', qty: 20 }, rep: 10 }, reply: '港督点头：「审时度势乃大商之道，这批葡萄酒算我送你的顺风礼。」' }
      ]
    },
    victoryDialogue: {
      speaker: '巴尔德斯（战败）',
      portrait: '🦅',
      text: '「可恶……我西班牙皇家舰队竟然败在一支新生商船队手里！拿去吧，这是地中海霸者之证【波塞冬的黄金罗盘】。北海的克利福德东印度公司可不会像我这么仁慈！」',
      choices: [
        { label: '👑 展现王者风范释放俘虏（势力 +150，威尼斯占有率 +15%）', effect: { rep: 150, portShare: { port: 'venice', val: 15 } }, reply: '你的仁义传遍地中海，威尼斯议会主动将 15% 商业份额赠予你！' },
        { label: '💰 彻底搜刮太阳王号金库（额外掠夺 5,000 金币）', effect: { gold: 5000, morale: 8 }, reply: '船员们从太阳王号底舱搬出整整五大箱金币，士气高涨！' }
      ]
    }
  },
  {
    regionId: 'north',
    chapterNo: 2,
    title: '第二章 · 北海雾都铁幕',
    bossName: '北海总督 · 克利福德勋爵',
    bossShip: '黑狮号巡洋战舰',
    bossPortrait: '🦁',
    triggerPort: 'london',
    targetPort: 'stockholm',
    reqShare: 20,
    bossStats: { hp: 360, crew: 135, cannons: 54, reward: 10500, rep: 380, lootGood: 'amber' },
    bossSkill: { name: '铁幕重炮齐鸣', desc: '黑狮号全舰装填穿甲实心弹，下回合将发动毁灭齐射！', mult: 1.85 },
    introDialogue: {
      speaker: '阿姆斯特丹密使 · 范德梅',
      portrait: '🎩',
      text: '「欢迎来到北海，船长！克利福德勋爵的武装舰队垄断了波罗的海的铁矿与琥珀。\n\n想夺取【维京王的星象仪】，请前往『斯德哥尔摩』建立至少 20% 的商业占有率，逼迫黑狮号现身决战！」',
      choices: [
        { label: '🤝 接受荷兰商盟暗中资助（获得 2,500G 经费）', effect: { gold: 2500, rep: 40 }, reply: '范德梅微笑：「祝你早日掀翻克利福德的铁幕！」' },
        { label: '🔥 拒绝牵制，靠自己杀出血路（全舰士气满格，势力 +80）', effect: { morale: 25, rep: 80 }, reply: '水手们齐声呐喊，士气如虹！' }
      ]
    },
    victoryDialogue: {
      speaker: '克利福德勋爵（战败）',
      portrait: '🦁',
      text: '「不可思议的战术……【维京王的星象仪】归你了。去吧，往南越过黄金海岸与好望角，非洲的血帆海盗王正在等着吞噬你的舰队！」',
      choices: [
        { label: '📜 接管北海航运特许状（斯德哥尔摩占有率 +20%）', effect: { portShare: { port: 'stockholm', val: 20 }, rep: 120 }, reply: '波罗的海航线彻底向你的舰队敞开！' },
        { label: '💣 缴获黑狮号军火库（获得 30 箱火绳枪 + 3,000G）', effect: { gold: 3000, cargo: { id: 'musket', qty: 30 } }, reply: '满载精良火绳枪，运往非洲或东方必将暴赚！' }
      ]
    }
  },
  {
    regionId: 'afri',
    chapterNo: 3,
    title: '第三章 · 好望角血帆传说',
    bossName: '血帆海盗王 · 卡里姆',
    bossShip: '猩红死神号',
    bossPortrait: '🏴‍☠️',
    triggerPort: 'capetown',
    targetPort: 'zanzibar',
    reqShare: 20,
    bossStats: { hp: 460, crew: 175, cannons: 68, reward: 15000, rep: 480, lootGood: 'diamond' },
    bossSkill: { name: '血帆狂潮冲锋', desc: '海盗王下令全速撞击接舷，下回合白刃与炮火双重爆发！', mult: 1.9 },
    introDialogue: {
      speaker: '桑给巴尔老酋长',
      portrait: '👑',
      text: '「远道而来的航海家，血帆海盗王卡里姆霸占了东非航道，连好望角的灯塔都不敢在夜里点亮。\n\n在『桑给巴尔』投资达到 20% 占有率，即可引出猩红死神号，夺回【示巴女王的金印】！」',
      choices: [
        { label: '⚔️ 为东非海域除害！（获赠 15 箱黄金砂起手贸易）', effect: { cargo: { id: 'gold', qty: 15 }, rep: 60 }, reply: '老酋长双手奉上金砂：「愿海风护佑勇士的帆影！」' },
        { label: '🍞 先补给远洋舰队（粮水各 +120）', effect: { food: 120, water: 120, morale: 15 }, reply: '港口送来满满一船热带水果与清甜淡水！' }
      ]
    },
    victoryDialogue: {
      speaker: '血帆卡里姆（落水投降）',
      portrait: '🏴‍☠️',
      text: '「哈哈哈哈！痛快！七海之上终于有人在炮火中压过我！【示巴女王的金印】属于真正的海上王者！」',
      choices: [
        { label: '💎 没收海盗王藏宝图（直接获得 9,000 金币）', effect: { gold: 9000 }, reply: '你按图索骥掘出了好望角海盗密窖！' },
        { label: '⚓ 收编精锐海盗水手（水手 +35，势力 +180）', effect: { crew: 35, rep: 180 }, reply: '几十名身经百战的老水手宣誓效忠于你！' }
      ]
    }
  },
  {
    regionId: 'ind',
    chapterNo: 4,
    title: '第四章 · 香料帝国的鸿门宴',
    bossName: '印度洋大总管 · 伍丁',
    bossShip: '天方夜谭黄金舰',
    bossPortrait: '👳',
    triggerPort: 'calicut',
    targetPort: 'calicut',
    reqShare: 25,
    bossStats: { hp: 580, crew: 210, cannons: 86, reward: 22000, rep: 600, lootGood: 'pepper' },
    bossSkill: { name: '希腊火油齐射', desc: '黄金舰点燃猛火油弹，下回合将对我方船体造成剧烈灼烧！', mult: 1.95 },
    introDialogue: {
      speaker: '卡利卡特香料行会首领',
      portrait: '🌶️',
      text: '「阿拉伯大亨伍丁控制了从亚丁到卡利卡特的每一粒黑胡椒。他放出狠话：谁敢在『卡利卡特』拿下 25% 占有率，就用希腊火油烧光谁的船队！」',
      choices: [
        { label: '🔥 偏要虎口拔牙！（势力 +100，士气 +15）', effect: { rep: 100, morale: 15 }, reply: '全舰摩拳擦掌，准备在香料之都掀起商业与炮火风暴！' }
      ]
    },
    victoryDialogue: {
      speaker: '大总管伍丁（致敬）',
      portrait: '👳',
      text: '「你既有商人的精明，又有统帅的胆魄。【吠陀星图石板】理应由你掌管，印度洋的香料航线从此向你敞开！」',
      choices: [
        { label: '🌶️ 签署永久香料特许协议（卡利卡特占有率 +25%，+6,000G）', effect: { portShare: { port: 'calicut', val: 25 }, gold: 6000 }, reply: '卡利卡特成为你源源不断的印钞机！' }
      ]
    }
  },
  {
    regionId: 'sea',
    chapterNo: 5,
    title: '第五章 · 马六甲季风风暴',
    bossName: '南洋铁血总督 · 库恩',
    bossShip: '铁甲霸王船',
    bossPortrait: '⚓',
    triggerPort: 'malacca',
    targetPort: 'malacca',
    reqShare: 25,
    bossStats: { hp: 720, crew: 250, cannons: 108, reward: 30000, rep: 750, lootGood: 'nutmeg' },
    bossSkill: { name: '铁甲全舷毁灭炮', desc: '铁甲霸王船展开双层重炮阵，下回合火力翻倍！', mult: 2.0 },
    introDialogue: {
      speaker: '马六甲华商领袖 · 林道乾',
      portrait: '🐉',
      text: '「库恩的武装商团在马六甲海峡设卡收税，连东亚来的宝船都要避让三分。在『马六甲』拿下 25% 占有率后，便可向铁甲霸王船下战书，夺取【满者伯夷翡翠锚】！」',
      choices: [
        { label: '🤝 与南洋华商结盟（获得 4,000G 军费 + 粮水补给）', effect: { gold: 4000, food: 120, water: 120 }, reply: '林道乾拱手：「盼望你早日肃清海峡！」' }
      ]
    },
    victoryDialogue: {
      speaker: '总督库恩（撤退）',
      portrait: '⚓',
      text: '「马六甲失守了……【满者伯夷翡翠锚】交给你。不过前面就是东亚海域，黑龙舰队绝不会让你轻易拿到最后一枚霸者之证！」',
      choices: [
        { label: '🏆 接收马六甲关税权（马六甲占有率 +25%，+10,000G）', effect: { portShare: { port: 'malacca', val: 25 }, gold: 10000 }, reply: '马六甲海峡正式易主，远东大门洞开！' }
      ]
    }
  },
  {
    regionId: 'east',
    chapterNo: 6,
    title: '终章 · 沧海黑龙决战',
    bossName: '东海黑龙提督 · 来岛通总',
    bossShip: '沧海黑龙无敌巨舰',
    bossPortrait: '🐲',
    triggerPort: 'quanzhou',
    targetPort: 'quanzhou',
    reqShare: 30,
    bossStats: { hp: 920, crew: 310, cannons: 135, reward: 50000, rep: 1200, lootGood: 'porcelain' },
    bossSkill: { name: '黑龙怒涛灭世炮', desc: '黑龙巨舰全炮门赤红蓄力，下回合释放终极毁灭齐射！务必规避！', mult: 2.15 },
    introDialogue: {
      speaker: '泉州老船政 · 郑氏后人',
      portrait: '🏮',
      text: '「终于等到你了，跨越半个地球的船长！最后一枚霸者之证【郑和宝船海图卷】就在泉州，但东海黑龙舰队封锁了刺桐港外海。\n\n在『泉州』达成 30% 商业占有率，建造最强舰队与之一决雌雄吧！」',
      choices: [
        { label: '🐲 准备迎接七海终极决战！（势力 +200，士气全满）', effect: { rep: 200, morale: 30 }, reply: '老船政目送你离去：「去书写属于你的大航海终章吧！」' }
      ]
    },
    victoryDialogue: {
      speaker: '黑龙提督（折服）',
      portrait: '🐲',
      text: '「壮哉！纵横七海的真正霸主诞生了！请收下【郑和宝船海图卷】，从此四海之内，万帆皆听你号令！」',
      choices: [
        { label: '👑 登基七海霸主！（势力 +1000，+30,000G）', effect: { rep: 1000, gold: 30000 }, reply: '钟声响彻全球 24 座港口，你的传奇永载史册！' }
      ]
    }
  }
];

// Interactive Sea Dilemma Events (triggers while sailing!)
UW.SEA_DILEMMAS = [
  {
    id: 'noble_castaway',
    title: '🆘 海上漂流木筏',
    speaker: '落难的威尼斯千金 · 碧翠丝',
    portrait: '👩',
    text: '瞭望手发现一块漂浮的残破木筏，上面竟是一名衣着华贵的威尼斯贵族小姐与两名护卫！救起他们会消耗不少淡水与粮食，且可能耽误航期。',
    choices: [
      { label: '⛵ 立刻救上船并悉心照料（粮水各 -25，获赠家族谢礼 +2,600G，势力 +60）', effect: { food: -25, water: -25, gold: 2600, rep: 60, morale: 10 }, reply: '碧翠丝感激涕零，当场取下随身宝石袋作为谢礼，全舰水手赞叹船长仁义！' },
      { label: '📦 只丢下一桶淡水便继续赶路（淡水 -10，势力 -10）', effect: { water: -10, rep: -10 }, reply: '你留下了淡水与坐标信号弹，继续全速航行。' }
    ]
  },
  {
    id: 'smuggler_offer',
    title: '🕵️ 深夜无灯走私船',
    speaker: '神秘黑市船长',
    portrait: '🎭',
    text: '夜雾中一艘挂着黑布帆的快船靠了过来：「船长，我有 20 箱刚从东方弄来的顶级丝绸，只需 3,000 金币半价甩卖！但海军巡逻舰可能就在附近……」',
    choices: [
      { label: '💰 富贵险中求！3,000G 买下 20 箱丝绸（50% 概率触发海军/海盗截击！）', riskCombat: 0.45, reqGold: 3000, effect: { gold: -3000, cargo: { id: 'silk', qty: 20 } }, reply: '成交！满满 20 箱顶级中国丝绸搬入底舱！' },
      { label: '🛡️ 拒绝黑市交易，稳健航行（势力 +20）', effect: { rep: 20 }, reply: '走私船冷哼一声消失在夜雾中。' }
    ]
  },
  {
    id: 'ghost_ship',
    title: '👻 迷雾中的幽灵大帆船',
    speaker: '大副（声音发颤）',
    portrait: '☠️',
    text: '浓雾散开，一艘帆布破烂、甲板空无一人的百年沉船竟缓缓漂在前方！船长室的门半掩着，隐约透出黄金光泽……但船体随时可能解体沉没。',
    choices: [
      { label: '🔦 亲自带队登船搜宝！（高回报：+4,500G 与势力 +90，但船体受损 -25、水手惊恐士气 -12）', effect: { gold: 4500, rep: 90, hp: -25, morale: -12 }, reply: '你抢在幽灵船下沉前一秒抱出古代金币箱，但暗礁划伤了龙骨！' },
      { label: '🔔 鸣钟祈福，远远绕开（士气 +8）', effect: { morale: 8 }, reply: '水手们松了口气，觉得船长明智稳重。' }
    ]
  },
  {
    id: 'mutiny_whisper',
    title: '⚠️ 底层甲板的骚动',
    speaker: '水手长',
    portrait: '😠',
    text: '连续多日远洋航行让水手们怨声载道，底舱有人鼓动大家分掉货舱里的朗姆酒并要求加薪！',
    choices: [
      { label: '🍻 豪爽发放 800G 远洋奖金并加餐（金币 -800，士气 +25）', reqGold: 800, effect: { gold: -800, morale: 25 }, reply: '甲板顿时爆发出欢呼声：「船长万岁！」' },
      { label: '⚔️ 铁腕镇压带头闹事者（水手 -4，士气 -8，势力 +25）', effect: { crew: -4, morale: -8, rep: 25 }, reply: '骚乱被迅速平息，但也折损了几名人手。' }
    ]
  },
  {
    id: 'storm_cargo',
    title: '🌪️ 突袭飓风的抉择',
    speaker: '舵手',
    portrait: '⛈️',
    text: '一道十米高的巨浪正朝船尾扑来！船身吃水太重，要么顶着巨浪硬扛，要么立刻向海神祈祷并全速转向迎浪！',
    choices: [
      { label: '🧭 亲自掌舵切入浪峰！（考验运气：船体 -18，但获得极佳顺风 + 势力 +45）', effect: { hp: -18, rep: 45, morale: 10 }, reply: '你教科书般的操舵让舰队冲破巨浪，全舰敬佩不已！' },
      { label: '⚓ 降帆稳舵慢慢熬过（粮水各 -20，船体无损）', effect: { food: -20, water: -20 }, reply: '虽然多耗费了几日补给，但舰船毫发无伤。' }
    ]
  },
  {
    id: 'whale_pod',
    title: '🐋 蓝鲸群伴航奇观',
    speaker: '瞭望手',
    portrait: '🔭',
    text: '十几头巨大的蓝鲸跃出海面与你的旗舰并肩游行，水花在阳光下折射出双彩虹！',
    choices: [
      { label: '📖 停船绘入航海图谱（士气 +18，势力 +55，赏金 +1,200G）', effect: { morale: 18, rep: 55, gold: 1200 }, reply: '这幅珍贵的海洋生物手绘将在地理公会引起轰动！' }
    ]
  }
];
