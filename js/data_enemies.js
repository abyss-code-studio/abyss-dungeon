/* =========================================================
   abyss -深淵のダンジョン- 敵キャラクターマスタデータ（v3.0 完全数値版）
   ボス10体（発狂パッシブ＋通常1＋スキル4） / 雑魚10種 / レアモブ6種
========================================================= */
(function () {
  if (!window.ABYSS_DATA) {
    window.ABYSS_DATA = {};
  }
  window.ABYSS_DATA.rareMobs = [
  {
    "id": "mob_exp_s",
    "kind": "exp",
    "size": "s",
    "elem": "none",
    "weakElem": "none",
    "name": "蒼輝のスライム（小）",
    "hp": 60,
    "atk": 4,
    "def": 8,
    "spd": 1.55,
    "evasion": 0.35,
    "expMult": 4,
    "goldMult": 1,
    "stoneDrop": 0,
    "auraColor": "#38bdf8",
    "img": "assets/img/mob_exp_s.webp",
    "passive": "高速・高回避(35%)・EXP×4 / G×1",
    "normalAttack": {
      "name": "蒼光打",
      "elem": "none",
      "scale": "S",
      "shape": "single",
      "fxId": "fx_norm_phys",
      "desc": "【無】ATK100%近接打撃。"
    },
    "skills": [
      {
        "name": "蒼輝パルス",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 2.6,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_m_exp_1",
        "desc": "【無】ATK110%単体攻撃。"
      },
      {
        "name": "高速回避ステップ",
        "type": "特殊",
        "category": "special",
        "elem": "none",
        "ct": 5.0,
        "scale": "S",
        "shape": "circle",
        "fxId": "fx_m_exp_2",
        "desc": "【無/バフ】4秒間、自身回避率+15%。"
      }
    ],
    "desc": "淡い蒼のオーラを纏った希少な経験値魔物（小）。回避率35%・SPD1.55と素早いが、倒すとEXP×4を得る。"
  },
  {
    "id": "mob_exp_m",
    "kind": "exp",
    "size": "m",
    "elem": "none",
    "weakElem": "none",
    "name": "蒼輝のウィスプ（中）",
    "hp": 110,
    "atk": 6,
    "def": 12,
    "spd": 1.75,
    "evasion": 0.42,
    "expMult": 10,
    "goldMult": 1.5,
    "stoneDrop": 1,
    "auraColor": "#0ea5e9",
    "img": "assets/img/mob_exp_m.webp",
    "passive": "高速・高回避(42%)・EXP×10 / G×1.5 / 錬成石+1",
    "normalAttack": {
      "name": "蒼光打",
      "elem": "none",
      "scale": "S",
      "shape": "single",
      "fxId": "fx_norm_phys",
      "desc": "【無】ATK100%近接打撃。"
    },
    "skills": [
      {
        "name": "蒼輝パルス",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 2.6,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_m_exp_1",
        "desc": "【無】ATK110%単体攻撃。"
      },
      {
        "name": "高速回避ステップ",
        "type": "特殊",
        "category": "special",
        "elem": "none",
        "ct": 5.0,
        "scale": "S",
        "shape": "circle",
        "fxId": "fx_m_exp_2",
        "desc": "【無/バフ】4秒間、自身回避率+15%。"
      }
    ],
    "desc": "青い光の粒子を撒き散らす中型の経験値魔物。回避率42%・SPD1.75。撃破でEXP×10・G×1.5・錬成石+1。"
  },
  {
    "id": "mob_exp_l",
    "kind": "exp",
    "size": "l",
    "elem": "none",
    "weakElem": "none",
    "name": "蒼輝の結晶獣（大）",
    "hp": 180,
    "atk": 10,
    "def": 18,
    "spd": 1.9,
    "evasion": 0.48,
    "expMult": 25,
    "goldMult": 2,
    "stoneDrop": 2,
    "auraColor": "#7dd3fc",
    "img": "assets/img/mob_exp_l.webp",
    "passive": "高速・高回避(48%)・EXP×25 / G×2 / 錬成石+2",
    "normalAttack": {
      "name": "蒼光打",
      "elem": "none",
      "scale": "S",
      "shape": "single",
      "fxId": "fx_norm_phys",
      "desc": "【無】ATK100%近接打撃。"
    },
    "skills": [
      {
        "name": "蒼輝パルス",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 2.6,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_m_exp_1",
        "desc": "【無】ATK110%単体攻撃。"
      },
      {
        "name": "高速回避ステップ",
        "type": "特殊",
        "category": "special",
        "elem": "none",
        "ct": 5.0,
        "scale": "S",
        "shape": "circle",
        "fxId": "fx_m_exp_2",
        "desc": "【無/バフ】4秒間、自身回避率+15%。"
      }
    ],
    "desc": "深淵の経験が結晶化した大希少魔物。回避率48%・SPD1.90。撃破でEXP×25・G×2・錬成石+2。"
  },
  {
    "id": "mob_gold_s",
    "kind": "gold",
    "size": "s",
    "elem": "none",
    "weakElem": "none",
    "name": "黄金のコインスライム（小）",
    "hp": 45,
    "atk": 4,
    "def": 26,
    "spd": 1.15,
    "evasion": 0.08,
    "expMult": 1.2,
    "goldMult": 5,
    "stoneDrop": 0,
    "auraColor": "#facc15",
    "img": "assets/img/mob_gold_s.webp",
    "passive": "高防御(DEF26)・G×5 / EXP×1.2",
    "normalAttack": {
      "name": "金貨打",
      "elem": "none",
      "scale": "S",
      "shape": "single",
      "fxId": "fx_norm_phys",
      "desc": "【無】ATK100%近接打撃。"
    },
    "skills": [
      {
        "name": "財宝投げ",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 3.0,
        "scale": "S",
        "shape": "scatter",
        "fxId": "fx_m_gld_1",
        "desc": "【無】小円3発・ATK115%投擲。"
      },
      {
        "name": "黄金の硬化",
        "type": "特殊",
        "category": "special",
        "elem": "none",
        "ct": 5.5,
        "scale": "S",
        "shape": "circle",
        "fxId": "fx_m_gld_2",
        "desc": "【無/バフ】5秒間、自身DEF+25%。"
      }
    ],
    "desc": "金色のオーラを放つ硬い希少魔物（小）。DEF26と硬いがHP45と低く、撃破でG×5・EXP×1.2。"
  },
  {
    "id": "mob_gold_m",
    "kind": "gold",
    "size": "m",
    "elem": "none",
    "weakElem": "none",
    "name": "黄金のトレジャーゴブリン（中）",
    "hp": 75,
    "atk": 8,
    "def": 38,
    "spd": 1.28,
    "evasion": 0.12,
    "expMult": 1.5,
    "goldMult": 12,
    "stoneDrop": 2,
    "auraColor": "#eab308",
    "img": "assets/img/mob_gold_m.webp",
    "passive": "高防御(DEF38)・G×12 / EXP×1.5 / 錬成石+2",
    "normalAttack": {
      "name": "金貨打",
      "elem": "none",
      "scale": "S",
      "shape": "single",
      "fxId": "fx_norm_phys",
      "desc": "【無】ATK100%近接打撃。"
    },
    "skills": [
      {
        "name": "財宝投げ",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 3.0,
        "scale": "S",
        "shape": "scatter",
        "fxId": "fx_m_gld_1",
        "desc": "【無】小円3発・ATK115%投擲。"
      },
      {
        "name": "黄金の硬化",
        "type": "特殊",
        "category": "special",
        "elem": "none",
        "ct": 5.5,
        "scale": "S",
        "shape": "circle",
        "fxId": "fx_m_gld_2",
        "desc": "【無/バフ】5秒間、自身DEF+25%。"
      }
    ],
    "desc": "財宝を抱えて走る黄金の中型魔物。DEF38・HP75。撃破でG×12・EXP×1.5・錬成石+2。"
  },
  {
    "id": "mob_gold_l",
    "kind": "gold",
    "size": "l",
    "elem": "none",
    "weakElem": "none",
    "name": "黄金のミミックロード（大）",
    "hp": 125,
    "atk": 12,
    "def": 52,
    "spd": 1.35,
    "evasion": 0.15,
    "expMult": 2.0,
    "goldMult": 30,
    "stoneDrop": 5,
    "auraColor": "#fde047",
    "img": "assets/img/mob_gold_l.webp",
    "passive": "超高防御(DEF52)・G×30 / EXP×2 / 錬成石+5",
    "normalAttack": {
      "name": "金貨打",
      "elem": "none",
      "scale": "S",
      "shape": "single",
      "fxId": "fx_norm_phys",
      "desc": "【無】ATK100%近接打撃。"
    },
    "skills": [
      {
        "name": "財宝投げ",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 3.0,
        "scale": "S",
        "shape": "scatter",
        "fxId": "fx_m_gld_1",
        "desc": "【無】小円3発・ATK115%投擲。"
      },
      {
        "name": "黄金の硬化",
        "type": "特殊",
        "category": "special",
        "elem": "none",
        "ct": 5.5,
        "scale": "S",
        "shape": "circle",
        "fxId": "fx_m_gld_2",
        "desc": "【無/バフ】5秒間、自身DEF+25%。"
      }
    ],
    "desc": "眩い黄金のオーラを纏った極大の金策魔物。DEF52・HP125。撃破でG×30・EXP×2・錬成石+5。"
  }
];
  window.ABYSS_DATA.mobs = [
  {
    "id": "mob_grass_01",
    "biome": "grass",
    "elem": "grass",
    "weakElem": "fire",
    "name": "深淵の草スライム",
    "hp": 55,
    "atk": 9,
    "def": 3,
    "spd": 0.9,
    "img": "assets/img/mob_grass_slime.webp",
    "passive": "死後粘液：撃破時周囲に減速(4秒)。",
    "normalAttack": {
      "name": "粘液打",
      "elem": "none",
      "scale": "S",
      "shape": "single",
      "fxId": "fx_norm_phys",
      "desc": "【草】ATK100%近接打撃。"
    },
    "skills": [
      {
        "name": "粘液アタック",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 2.4,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_m_g1_1",
        "desc": "【草】ATK110%＋減速(3秒)。"
      },
      {
        "name": "鈍足粘液散布",
        "type": "特殊",
        "category": "special",
        "elem": "none",
        "ct": 5.0,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_m_g1_2",
        "desc": "【草】周囲ATK90%＋減速(4秒)。"
      }
    ],
    "desc": "深淵の養分を吸って膨らんだ粘液生物。弱点：火(×1.25)。死後に鈍足粘液(移動/攻速-25%・4秒)を残す。",
    "lore": "苔と魔力ゼリーが融合した深淵最下層の粘液魔物。",
    "soundNote": "ぷるんとした粘着音と体当たりSE。"
  },
  {
    "id": "mob_grass_02",
    "biome": "grass",
    "elem": "grass",
    "weakElem": "fire",
    "name": "腐食ゴブリン兵",
    "hp": 75,
    "atk": 12,
    "def": 5,
    "spd": 1.05,
    "img": "assets/img/mob_grass_goblin.webp",
    "passive": "群れの好戦：周囲同種でATK+10%。",
    "normalAttack": {
      "name": "錆び刃",
      "elem": "none",
      "scale": "S",
      "shape": "single",
      "fxId": "fx_norm_phys",
      "desc": "【草】ATK100%近接斬撃。"
    },
    "skills": [
      {
        "name": "腐食斬撃",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 2.5,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_m_g2_1",
        "desc": "【草】ATK115%＋防破(5秒)。"
      },
      {
        "name": "好戦の雄叫び",
        "type": "特殊",
        "category": "special",
        "elem": "none",
        "ct": 6.0,
        "scale": "S",
        "shape": "circle",
        "fxId": "fx_m_g2_2",
        "desc": "【無/バフ】自身ATK+15%(5秒)。"
      }
    ],
    "desc": "錆びた刃を振るう好戦的な小型魔物。弱点：火(×1.25)。DEF低下(DEF-10%・5秒)を付与。",
    "lore": "深淵の霧に適応した好戦的なゴブリン。集団で襲いかかる。",
    "soundNote": "甲高い鳴き声と錆びた刃の斬撃音。"
  },
  {
    "id": "mob_waste_01",
    "biome": "waste",
    "elem": "waste",
    "weakElem": "ice",
    "name": "砂塵のハイエナ",
    "hp": 85,
    "atk": 15,
    "def": 6,
    "spd": 1.25,
    "img": "assets/img/mob_waste_hyena.webp",
    "passive": "急所狙い：後衛優先・会心+15%。",
    "normalAttack": {
      "name": "噛みつき",
      "elem": "none",
      "scale": "S",
      "shape": "single",
      "fxId": "fx_norm_phys",
      "desc": "【荒】ATK100%近接噛みつき。"
    },
    "skills": [
      {
        "name": "砂塵噛みつき",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 2.4,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_m_w1_1",
        "desc": "【荒】ATK120%単体噛みつき。"
      },
      {
        "name": "砂煙ステップ",
        "type": "特殊",
        "category": "special",
        "elem": "none",
        "ct": 5.0,
        "scale": "S",
        "shape": "line",
        "fxId": "fx_m_w1_2",
        "desc": "【荒】直線ATK110%突進。"
      }
    ],
    "desc": "荒野の砂煙に紛れて襲いかかる俊敏な獣。弱点：氷(×1.25)。急所狙い(会心率+15%)。",
    "lore": "乾いた荒野を群れで駆け抜ける俊敏な捕食獣。",
    "soundNote": "砂を蹴る疾走音と鋭い噛みつきSE。"
  },
  {
    "id": "mob_waste_02",
    "biome": "waste",
    "elem": "waste",
    "weakElem": "ice",
    "name": "岩塊ゴーレム",
    "hp": 130,
    "atk": 16,
    "def": 13,
    "spd": 0.75,
    "img": "assets/img/mob_waste_golem.webp",
    "passive": "岩盤の体：物理被ダメ-15%。",
    "normalAttack": {
      "name": "岩拳",
      "elem": "none",
      "scale": "S",
      "shape": "single",
      "fxId": "fx_norm_phys",
      "desc": "【荒】ATK100%重打撃。"
    },
    "skills": [
      {
        "name": "メガトンパンチ",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 3.2,
        "scale": "M",
        "shape": "single",
        "fxId": "fx_m_w2_1",
        "desc": "【荒】ATK135%＋ノックバック。"
      },
      {
        "name": "岩盤踏みつけ",
        "type": "特殊",
        "category": "special",
        "elem": "none",
        "ct": 5.8,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_m_w2_2",
        "desc": "【荒】ATK125%周囲打撃。"
      }
    ],
    "desc": "硬い岩盤で構成された重厚な巨躯。弱点：氷(×1.25)。物理被ダメ-15%と高防御。",
    "lore": "遺跡の石材と魔力核が結びついた重厚な守護巨像。",
    "soundNote": "地響きを伴う重打と岩が擦れる音。"
  },
  {
    "id": "mob_ice_01",
    "biome": "ice",
    "elem": "ice",
    "weakElem": "fire",
    "name": "霜降りウルフ",
    "hp": 105,
    "atk": 18,
    "def": 8,
    "spd": 1.22,
    "img": "assets/img/mob_ice_wolf.webp",
    "passive": "凍てつく牙：攻撃時25%減速(5秒)。",
    "normalAttack": {
      "name": "冷気噛",
      "elem": "ice",
      "scale": "S",
      "shape": "single",
      "fxId": "fx_norm_phys",
      "desc": "【氷】ATK100%冷気噛みつき。"
    },
    "skills": [
      {
        "name": "氷狼突進",
        "type": "通常",
        "category": "normal",
        "elem": "ice",
        "ct": 3.0,
        "scale": "M",
        "shape": "line",
        "fxId": "fx_m_i1_1",
        "desc": "【氷】直線ATK125%＋減速(5秒)。"
      },
      {
        "name": "凍気の遠吠え",
        "type": "特殊",
        "category": "special",
        "elem": "ice",
        "ct": 5.5,
        "scale": "M",
        "shape": "cone",
        "fxId": "fx_m_i1_2",
        "desc": "【氷】前方扇状ATK110%＋減速(5秒)。"
      }
    ],
    "desc": "冷気を纏う氷雪の狼。弱点：火(×1.25)。直線突進と攻速低下(-15%・5秒)。",
    "lore": "極寒の氷原を狩場とする冷気纏う狼。",
    "soundNote": "冷気の鋭い咆哮と氷の砕ける音。"
  },
  {
    "id": "mob_ice_02",
    "biome": "ice",
    "elem": "ice",
    "weakElem": "fire",
    "name": "氷晶のスケルトン",
    "hp": 120,
    "atk": 20,
    "def": 10,
    "spd": 0.95,
    "img": "assets/img/mob_ice_skeleton.webp",
    "passive": "氷の骨盾：HP50%以下で被ダメ-25%(6秒)。",
    "normalAttack": {
      "name": "氷剣",
      "elem": "ice",
      "scale": "S",
      "shape": "single",
      "fxId": "fx_norm_phys",
      "desc": "【氷】ATK100%氷剣斬撃。"
    },
    "skills": [
      {
        "name": "氷刃斬り",
        "type": "通常",
        "category": "normal",
        "elem": "ice",
        "ct": 2.6,
        "scale": "S",
        "shape": "cone",
        "fxId": "fx_m_i2_1",
        "desc": "【氷】前方扇状ATK120%斬撃。"
      },
      {
        "name": "氷の骨盾展開",
        "type": "特殊",
        "category": "special",
        "elem": "ice",
        "ct": 7.0,
        "scale": "S",
        "shape": "circle",
        "fxId": "fx_m_i2_2",
        "desc": "【氷/バフ】自身被ダメ-20%(5秒)。"
      }
    ],
    "desc": "凍てついた骸骨の戦士。弱点：火/聖(×1.25)。HP50%以下で軽減盾(被ダメ-25%・6秒)。",
    "lore": "氷結した亡骸が魔力によって再び動き出した戦士。",
    "soundNote": "骨と氷が鳴る乾いた打撃音。"
  },
  {
    "id": "mob_lava_01",
    "biome": "lava",
    "elem": "lava",
    "weakElem": "ice",
    "name": "マグマインプ",
    "hp": 115,
    "atk": 24,
    "def": 9,
    "spd": 1.18,
    "img": "assets/img/mob_lava_imp.webp",
    "passive": "炎の体：火被ダメ-20%。",
    "normalAttack": {
      "name": "小火球",
      "elem": "fire",
      "scale": "S",
      "shape": "single",
      "fxId": "fx_norm_magic",
      "desc": "【火】ATK100%遠距離火球。"
    },
    "skills": [
      {
        "name": "火傷火球",
        "type": "通常",
        "category": "normal",
        "elem": "fire",
        "ct": 2.8,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_m_l1_1",
        "desc": "【火】ATK120%＋火傷1層(6秒)。"
      },
      {
        "name": "溶岩スパーク",
        "type": "特殊",
        "category": "special",
        "elem": "fire",
        "ct": 5.5,
        "scale": "M",
        "shape": "scatter",
        "fxId": "fx_m_l1_2",
        "desc": "【火】小円3発・ATK110%＋火傷。"
      }
    ],
    "desc": "溶岩の熱気から生まれた小悪魔。弱点：氷(×1.25)。火耐性(×0.8)。火傷火球(6秒)を放つ。",
    "lore": "溶岩の気泡から生まれる小さな炎の小悪魔。",
    "soundNote": "火弾が弾ける音と甲高い笑い声。"
  },
  {
    "id": "mob_lava_02",
    "biome": "lava",
    "elem": "lava",
    "weakElem": "ice",
    "name": "黒曜のヘルハウンド",
    "hp": 165,
    "atk": 28,
    "def": 13,
    "spd": 1.1,
    "img": "assets/img/mob_lava_hound.webp",
    "passive": "灼熱の昂ぶり：HP30%以下ATK+25%。",
    "normalAttack": {
      "name": "灼熱牙",
      "elem": "fire",
      "scale": "S",
      "shape": "single",
      "fxId": "fx_norm_phys",
      "desc": "【火】ATK100%近接噛みつき。"
    },
    "skills": [
      {
        "name": "黒曜突進",
        "type": "通常",
        "category": "normal",
        "elem": "fire",
        "ct": 3.0,
        "scale": "M",
        "shape": "line",
        "fxId": "fx_m_l2_1",
        "desc": "【火】直線ATK135%＋火傷1層(6秒)。"
      },
      {
        "name": "火炎ブレス",
        "type": "特殊",
        "category": "special",
        "elem": "fire",
        "ct": 5.5,
        "scale": "M",
        "shape": "cone",
        "fxId": "fx_m_l2_2",
        "desc": "【火】前方扇状ATK125%＋火傷1層(6秒)。"
      }
    ],
    "desc": "黒曜石の装甲と灼熱の牙を持つ猛犬。弱点：氷(×1.25)。HP30%以下でATK+25%。",
    "lore": "黒曜石の体表と灼熱の息吹を持つ溶岩層の猛犬。",
    "soundNote": "低い唸り声と灼熱の突進SE。"
  },
  {
    "id": "mob_mystic_01",
    "biome": "mystic",
    "elem": "holy",
    "weakElem": "dark",
    "name": "星屑のウィスプ",
    "hp": 140,
    "atk": 27,
    "def": 12,
    "spd": 1.15,
    "img": "assets/img/mob_mystic_wisp.webp",
    "passive": "星屑の揺らぎ：回避率25%。",
    "normalAttack": {
      "name": "星光弾",
      "elem": "holy",
      "scale": "S",
      "shape": "single",
      "fxId": "fx_norm_magic",
      "desc": "【聖】ATK100%遠距離魔力弾。"
    },
    "skills": [
      {
        "name": "MP削り星弾",
        "type": "通常",
        "category": "normal",
        "elem": "holy",
        "ct": 3.0,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_m_m1_1",
        "desc": "【聖】ATK115%＋MP-10。"
      },
      {
        "name": "幻惑フラッシュ",
        "type": "特殊",
        "category": "special",
        "elem": "holy",
        "ct": 5.8,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_m_m1_2",
        "desc": "【聖】周囲ATK105%＋減速(4秒)。"
      }
    ],
    "desc": "深淵の魔力が凝縮した浮遊霊。弱点：闇(×1.25)。回避率25%・MP削り(-10)星弾。",
    "lore": "星屑のように煌めく魔力の塊。近づく者を惑わせる。",
    "soundNote": "幻想的なベル音と魔力弾のSE。"
  },
  {
    "id": "mob_mystic_02",
    "biome": "mystic",
    "elem": "dark",
    "weakElem": "holy",
    "name": "深淵のガーディアン",
    "hp": 220,
    "atk": 32,
    "def": 18,
    "spd": 0.9,
    "img": "assets/img/mob_mystic_guardian.webp",
    "passive": "重装の加護：状態異常時間-20%。",
    "normalAttack": {
      "name": "重槍",
      "elem": "dark",
      "scale": "S",
      "shape": "single",
      "fxId": "fx_norm_phys",
      "desc": "【闇】ATK100%重槍突き。"
    },
    "skills": [
      {
        "name": "重圧パルス",
        "type": "特殊",
        "category": "special",
        "elem": "dark",
        "ct": 4.8,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_m_m2_1",
        "desc": "【闇/予兆1.5s】周囲ATK180%＋気絶(1.0秒)。",
        "telegraph": 1.5,
        "telegraphShape": "circle"
      },
      {
        "name": "守護者の薙ぎ",
        "type": "通常",
        "category": "normal",
        "elem": "dark",
        "ct": 3.6,
        "scale": "M",
        "shape": "cone",
        "fxId": "fx_m_m2_2",
        "desc": "【闇】前方扇状ATK135%＋防破(5秒)。"
      }
    ],
    "desc": "禁断の領域を守る古の番人。弱点：聖(×1.25)。1.5秒予兆のATK180%重圧パルス。",
    "lore": "秘宝の領域へと続く道を護る古の重装番人。",
    "soundNote": "重々しい警鐘音と重圧の衝撃SE。"
  }
];
  window.ABYSS_DATA.bosses = [
  {
    "chapter": 1,
    "id": "boss_01",
    "biome": "grass",
    "elem": "grass",
    "weakElem": "fire",
    "name": "深淵の門番・グリードベア",
    "hp": 420,
    "atk": 22,
    "def": 12,
    "img": "assets/img/boss_01.webp",
    "keyItem": "門番の爪痕の護符",
    "passive": "門番の激昂：HP50%以下で発狂（ATK×1.2・SPD×1.15）",
    "enrage": {
      "hpRatio": 0.5,
      "atkMult": 1.2,
      "spdMult": 1.15,
      "desc": "HP50%以下で発狂（ATK×1.2・SPD×1.15）"
    },
    "resist": "凍結0.8s・気絶0.5s（解除後5s免疫）／ 火傷係数0.5・毒係数0.6",
    "normalAttack": {
      "name": "熊爪",
      "elem": "none",
      "scale": "S",
      "shape": "single",
      "fxId": "fx_b_01_norm",
      "desc": "【草】ATK100%熊爪攻撃。"
    },
    "skills": [
      {
        "name": "門番の連爪",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 2.5,
        "scale": "S",
        "shape": "multihit",
        "fxId": "fx_b_01_1",
        "desc": "【草】ATK110%×2連撃。"
      },
      {
        "name": "威嚇の咆哮",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 5.0,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_b_01_2",
        "desc": "【草】周囲ATK120%＋防破(5秒)。"
      },
      {
        "name": "突進タックル",
        "type": "特殊",
        "category": "special",
        "elem": "none",
        "ct": 6.0,
        "scale": "M",
        "shape": "line",
        "fxId": "fx_b_01_3",
        "desc": "【草/直線予兆1.3s】直線ATK165%＋ノックバック。",
        "telegraph": 1.3,
        "telegraphShape": "line"
      },
      {
        "name": "大地叩きつけ",
        "type": "奥義",
        "category": "ult",
        "elem": "none",
        "ct": 7.5,
        "scale": "L",
        "shape": "circle",
        "fxId": "fx_b_01_4",
        "desc": "【草/円予兆1.5s】広域ATK185%＋気絶(1.0秒)。",
        "telegraph": 1.5,
        "telegraphShape": "circle"
      }
    ],
    "desc": "奈落へ落ちた冒険者を最初に阻む巨大獣。弱点：火(×1.25)。生き残れるかの試練。",
    "lore": "深淵の入り口に君臨する巨獣。数多の探索者を退けてきた。",
    "soundNote": "重厚なボス出現ドラムと獣の咆哮。"
  },
  {
    "chapter": 2,
    "id": "boss_02",
    "biome": "grass",
    "elem": "grass",
    "weakElem": "fire",
    "name": "砂塵の処刑人・ヴァルザク",
    "hp": 680,
    "atk": 30,
    "def": 16,
    "img": "assets/img/boss_02.webp",
    "keyItem": "処刑人の断罪の鎖",
    "passive": "処刑人の怨念：HP50%以下で発狂（ATK×1.2・SPD×1.15）",
    "enrage": {
      "hpRatio": 0.5,
      "atkMult": 1.2,
      "spdMult": 1.15,
      "desc": "HP50%以下で発狂（ATK×1.2・SPD×1.15）"
    },
    "resist": "凍結0.8s・気絶0.5s（解除後5s免疫）／ 火傷係数0.5・毒係数0.6",
    "normalAttack": {
      "name": "鎖鞭",
      "elem": "none",
      "scale": "S",
      "shape": "single",
      "fxId": "fx_b_02_norm",
      "desc": "【無】ATK100%鎖鞭攻撃。"
    },
    "skills": [
      {
        "name": "断罪の鎖",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 2.8,
        "scale": "M",
        "shape": "line",
        "fxId": "fx_b_02_1",
        "desc": "【無】直線ATK130%＋減速(4秒)。"
      },
      {
        "name": "砂塵の呪縛",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 5.2,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_b_02_2",
        "desc": "【無】周囲ATK125%＋防破(5秒)。"
      },
      {
        "name": "処刑人の薙ぎ",
        "type": "特殊",
        "category": "special",
        "elem": "none",
        "ct": 6.0,
        "scale": "M",
        "shape": "cone",
        "fxId": "fx_b_02_3",
        "desc": "【無/扇予兆1.3s】前方扇状ATK170%＋ノックバック。",
        "telegraph": 1.3,
        "telegraphShape": "cone"
      },
      {
        "name": "処刑旋風",
        "type": "奥義",
        "category": "ult",
        "elem": "none",
        "ct": 7.5,
        "scale": "L",
        "shape": "circle",
        "fxId": "fx_b_02_4",
        "desc": "【無/円予兆1.5s】広域ATK195%＋防破(6秒)。",
        "telegraph": 1.5,
        "telegraphShape": "circle"
      }
    ],
    "desc": "かつて秘宝を求め荒野で倒れた罪人の亡霊。弱点：火(×1.25)。",
    "lore": "荒野の砂嵐とともに現れる鎖の処刑人。",
    "soundNote": "鎖が鳴る不気味なSEと重低音。"
  },
  {
    "chapter": 3,
    "id": "boss_03",
    "biome": "waste",
    "elem": "waste",
    "weakElem": "ice",
    "name": "白銀の監視者・フレイヤ＝アイス",
    "hp": 980,
    "atk": 38,
    "def": 20,
    "img": "assets/img/boss_03.webp",
    "keyItem": "白銀の凍晶の栞",
    "passive": "凍てつく監視：HP50%以下で発狂（ATK×1.2・SPD×1.15）",
    "enrage": {
      "hpRatio": 0.5,
      "atkMult": 1.2,
      "spdMult": 1.15,
      "desc": "HP50%以下で発狂（ATK×1.2・SPD×1.15）"
    },
    "resist": "凍結0.8s・気絶0.5s（解除後5s免疫）／ 火傷係数0.5・毒係数0.6",
    "normalAttack": {
      "name": "氷弾",
      "elem": "ice",
      "scale": "S",
      "shape": "single",
      "fxId": "fx_b_03_norm",
      "desc": "【氷】ATK100%氷弾攻撃。"
    },
    "skills": [
      {
        "name": "凍晶の矢",
        "type": "通常",
        "category": "normal",
        "elem": "ice",
        "ct": 2.6,
        "scale": "S",
        "shape": "line",
        "fxId": "fx_b_03_1",
        "desc": "【氷】直線ATK135%＋減速(4秒)。"
      },
      {
        "name": "氷鏡の障壁",
        "type": "通常",
        "category": "normal",
        "elem": "ice",
        "ct": 6.0,
        "scale": "S",
        "shape": "circle",
        "fxId": "fx_b_03_2",
        "desc": "【氷/バフ】自身6秒間被ダメ-25%。"
      },
      {
        "name": "冷気ブレス",
        "type": "特殊",
        "category": "special",
        "elem": "ice",
        "ct": 6.2,
        "scale": "M",
        "shape": "cone",
        "fxId": "fx_b_03_3",
        "desc": "【氷/扇予兆1.4s】前方扇状ATK165%＋減速(5秒)。",
        "telegraph": 1.4,
        "telegraphShape": "cone"
      },
      {
        "name": "白銀凍結陣",
        "type": "奥義",
        "category": "ult",
        "elem": "ice",
        "ct": 8.0,
        "scale": "L",
        "shape": "scatter",
        "fxId": "fx_b_03_4",
        "desc": "【氷/散布予兆1.6s】小円5発ATK190%＋凍結(1.2秒)。",
        "telegraph": 1.6,
        "telegraphShape": "scatter"
      }
    ],
    "desc": "寒気とともに記憶を奪う氷の魔導人形。弱点：氷(×1.25)。",
    "lore": "氷雪の深部で静かに侵入者を監視する魔導人形。",
    "soundNote": "澄んだ氷晶の共鳴と冷気爆発。"
  },
  {
    "chapter": 4,
    "id": "boss_04",
    "biome": "waste",
    "elem": "waste",
    "weakElem": "ice",
    "name": "灼熱の鍛冶神・イグニス",
    "hp": 1350,
    "atk": 48,
    "def": 25,
    "img": "assets/img/boss_04.webp",
    "keyItem": "鍛冶神の紅蓮の金敷片",
    "passive": "炉心の暴走：HP50%以下で発狂（ATK×1.2・SPD×1.15）",
    "enrage": {
      "hpRatio": 0.5,
      "atkMult": 1.2,
      "spdMult": 1.15,
      "desc": "HP50%以下で発狂（ATK×1.2・SPD×1.15）"
    },
    "resist": "凍結0.8s・気絶0.5s（解除後5s免疫）／ 火傷係数0.5・毒係数0.6",
    "normalAttack": {
      "name": "鎚打",
      "elem": "fire",
      "scale": "S",
      "shape": "single",
      "fxId": "fx_b_04_norm",
      "desc": "【火】ATK100%鎚打攻撃。"
    },
    "skills": [
      {
        "name": "紅蓮の鎚",
        "type": "通常",
        "category": "normal",
        "elem": "fire",
        "ct": 2.8,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_b_04_1",
        "desc": "【火】単体ATK140%＋火傷1層(6秒)。"
      },
      {
        "name": "火の粉撒き",
        "type": "通常",
        "category": "normal",
        "elem": "fire",
        "ct": 5.0,
        "scale": "M",
        "shape": "cone",
        "fxId": "fx_b_04_2",
        "desc": "【火】前方扇状ATK130%＋火傷1層(6秒)。"
      },
      {
        "name": "溶岩噴出",
        "type": "特殊",
        "category": "special",
        "elem": "fire",
        "ct": 6.5,
        "scale": "M",
        "shape": "scatter",
        "fxId": "fx_b_04_3",
        "desc": "【火/散布予兆1.4s】小円5発ATK175%＋火傷1層。",
        "telegraph": 1.4,
        "telegraphShape": "scatter"
      },
      {
        "name": "炉心爆発",
        "type": "奥義",
        "category": "ult",
        "elem": "fire",
        "ct": 8.0,
        "scale": "L",
        "shape": "circle",
        "fxId": "fx_b_04_4",
        "desc": "【火/円予兆1.6s】広域ATK210%＋火傷2層(6秒)。",
        "telegraph": 1.6,
        "telegraphShape": "circle"
      }
    ],
    "desc": "深淵の武具を打ち続けて狂気に堕ちた巨躯。弱点：氷(×1.25)。",
    "lore": "溶岩の熱で魔剣を打ち続けた狂気の鍛冶神。",
    "soundNote": "金敷を打つ重低音と灼熱の爆炎。"
  },
  {
    "chapter": 5,
    "id": "boss_05",
    "biome": "ice",
    "elem": "ice",
    "weakElem": "fire",
    "name": "星詠みの幻影・ルミナス",
    "hp": 1800,
    "atk": 58,
    "def": 28,
    "img": "assets/img/boss_05.webp",
    "keyItem": "星詠みの幻鏡の欠片",
    "passive": "星詠みの幻惑：HP50%以下で発狂（ATK×1.2・SPD×1.15）",
    "enrage": {
      "hpRatio": 0.5,
      "atkMult": 1.2,
      "spdMult": 1.15,
      "desc": "HP50%以下で発狂（ATK×1.2・SPD×1.15）"
    },
    "resist": "凍結0.8s・気絶0.5s（解除後5s免疫）／ 火傷係数0.5・毒係数0.6",
    "normalAttack": {
      "name": "星弾",
      "elem": "holy",
      "scale": "S",
      "shape": "single",
      "fxId": "fx_b_05_norm",
      "desc": "【聖】ATK100%星弾攻撃。"
    },
    "skills": [
      {
        "name": "幻惑星光",
        "type": "通常",
        "category": "normal",
        "elem": "holy",
        "ct": 2.6,
        "scale": "S",
        "shape": "chain",
        "fxId": "fx_b_05_1",
        "desc": "【聖】連鎖ATK135%＋減速(4秒)。"
      },
      {
        "name": "星屑の霧",
        "type": "通常",
        "category": "normal",
        "elem": "holy",
        "ct": 5.5,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_b_05_2",
        "desc": "【聖】周囲ATK125%＋MP-12。"
      },
      {
        "name": "光線プリズム",
        "type": "特殊",
        "category": "special",
        "elem": "holy",
        "ct": 6.2,
        "scale": "M",
        "shape": "line",
        "fxId": "fx_b_05_3",
        "desc": "【聖/直線予兆1.4s】直線ATK180%＋MP-15。",
        "telegraph": 1.4,
        "telegraphShape": "line"
      },
      {
        "name": "鏡界の審判",
        "type": "奥義",
        "category": "ult",
        "elem": "holy",
        "ct": 8.0,
        "scale": "L",
        "shape": "scatter",
        "fxId": "fx_b_05_4",
        "desc": "【聖/散布予兆1.5s】小円6発ATK205%＋MP-15。",
        "telegraph": 1.5,
        "telegraphShape": "scatter"
      }
    ],
    "desc": "恋人の幻を見せ、心を折ろうとする精神干渉の支配者。弱点：火(×1.25)。",
    "lore": "記憶と幻影を操り、心の弱さを突く神秘の支配者。",
    "soundNote": "神秘的なハープ音と幻影の残響。"
  },
  {
    "chapter": 6,
    "id": "boss_06",
    "biome": "ice",
    "elem": "ice",
    "weakElem": "fire",
    "name": "奈落の重装騎士・クロノス",
    "hp": 2400,
    "atk": 70,
    "def": 36,
    "img": "assets/img/boss_06.webp",
    "keyItem": "重装騎士の誓約の紋章",
    "passive": "堕ちた誓約：HP50%以下で発狂（ATK×1.2・SPD×1.15）",
    "enrage": {
      "hpRatio": 0.5,
      "atkMult": 1.2,
      "spdMult": 1.15,
      "desc": "HP50%以下で発狂（ATK×1.2・SPD×1.15）"
    },
    "resist": "凍結0.8s・気絶0.5s（解除後5s免疫）／ 火傷係数0.5・毒係数0.6",
    "normalAttack": {
      "name": "大剣",
      "elem": "dark",
      "scale": "S",
      "shape": "single",
      "fxId": "fx_b_06_norm",
      "desc": "【闇】ATK100%大剣攻撃。"
    },
    "skills": [
      {
        "name": "重装大剣斬",
        "type": "通常",
        "category": "normal",
        "elem": "dark",
        "ct": 2.8,
        "scale": "M",
        "shape": "cone",
        "fxId": "fx_b_06_1",
        "desc": "【闇】前方扇状ATK145%＋防破(5秒)。"
      },
      {
        "name": "黒鉄の構え",
        "type": "通常",
        "category": "normal",
        "elem": "dark",
        "ct": 6.0,
        "scale": "S",
        "shape": "circle",
        "fxId": "fx_b_06_2",
        "desc": "【闇/バフ】自身6秒間被ダメ-25%。"
      },
      {
        "name": "奈落突き",
        "type": "特殊",
        "category": "special",
        "elem": "dark",
        "ct": 6.2,
        "scale": "M",
        "shape": "line",
        "fxId": "fx_b_06_3",
        "desc": "【闇/直線予兆1.4s】直線ATK185%＋防破(6秒)。",
        "telegraph": 1.4,
        "telegraphShape": "line"
      },
      {
        "name": "誓約の断罪波",
        "type": "奥義",
        "category": "ult",
        "elem": "dark",
        "ct": 8.0,
        "scale": "L",
        "shape": "circle",
        "fxId": "fx_b_06_4",
        "desc": "【闇/円予兆1.6s】広域ATK220%＋気絶(1.2秒)。",
        "telegraph": 1.6,
        "telegraphShape": "circle"
      }
    ],
    "desc": "かつて深淵に挑み、英霊すら届かなかった堕ちた騎士。弱点：火(×1.25)。",
    "lore": "深淵の呪いに呑まれた誇り高き古の騎士。",
    "soundNote": "重鎧の足音と大剣の衝撃SE。"
  },
  {
    "chapter": 7,
    "id": "boss_07",
    "biome": "lava",
    "elem": "lava",
    "weakElem": "ice",
    "name": "深淵の妖精女王・ティターニア",
    "hp": 3100,
    "atk": 84,
    "def": 40,
    "img": "assets/img/boss_07.webp",
    "keyItem": "妖精女王の月露の雫",
    "passive": "女王の逆鱗：HP50%以下で発狂（ATK×1.2・SPD×1.15）",
    "enrage": {
      "hpRatio": 0.5,
      "atkMult": 1.2,
      "spdMult": 1.15,
      "desc": "HP50%以下で発狂（ATK×1.2・SPD×1.15）"
    },
    "resist": "凍結0.8s・気絶0.5s（解除後5s免疫）／ 火傷係数0.5・毒係数0.6",
    "normalAttack": {
      "name": "月弾",
      "elem": "dark",
      "scale": "S",
      "shape": "single",
      "fxId": "fx_b_07_norm",
      "desc": "【闇】ATK100%月弾攻撃。"
    },
    "skills": [
      {
        "name": "月露の魔弾",
        "type": "通常",
        "category": "normal",
        "elem": "dark",
        "ct": 2.5,
        "scale": "S",
        "shape": "chain",
        "fxId": "fx_b_07_1",
        "desc": "【闇】連鎖ATK135%＋毒1層(8秒)。"
      },
      {
        "name": "毒鱗粉の風",
        "type": "通常",
        "category": "normal",
        "elem": "dark",
        "ct": 5.2,
        "scale": "M",
        "shape": "cone",
        "fxId": "fx_b_07_2",
        "desc": "【闇】前方扇状ATK135%＋毒1層(8秒)。"
      },
      {
        "name": "妖精の茨",
        "type": "特殊",
        "category": "special",
        "elem": "dark",
        "ct": 6.2,
        "scale": "M",
        "shape": "line",
        "fxId": "fx_b_07_3",
        "desc": "【闇/直線予兆1.4s】直線ATK180%＋減速(5秒)。",
        "telegraph": 1.4,
        "telegraphShape": "line"
      },
      {
        "name": "妖精の審判陣",
        "type": "奥義",
        "category": "ult",
        "elem": "dark",
        "ct": 8.0,
        "scale": "L",
        "shape": "scatter",
        "fxId": "fx_b_07_4",
        "desc": "【闇/散布予兆1.5s】小円6発ATK215%＋毒2層。",
        "telegraph": 1.5,
        "telegraphShape": "scatter"
      }
    ],
    "desc": "深淵の理と異形の生態系を束ねる女王。弱点：氷(×1.25)。",
    "lore": "氷と神秘の狭間を統べる妖精の女王。",
    "soundNote": "妖精の鈴音と氷光の波動SE。"
  },
  {
    "chapter": 8,
    "id": "boss_08",
    "biome": "lava",
    "elem": "lava",
    "weakElem": "ice",
    "name": "劫火の竜・アビスドラゴン",
    "hp": 4000,
    "atk": 102,
    "def": 48,
    "img": "assets/img/boss_08.webp",
    "keyItem": "劫火竜の逆鱗の火種",
    "passive": "古竜の覇気：HP50%以下で発狂（ATK×1.2・SPD×1.15）",
    "enrage": {
      "hpRatio": 0.5,
      "atkMult": 1.2,
      "spdMult": 1.15,
      "desc": "HP50%以下で発狂（ATK×1.2・SPD×1.15）"
    },
    "resist": "凍結0.8s・気絶0.5s（解除後5s免疫）／ 火傷係数0.5・毒係数0.6",
    "normalAttack": {
      "name": "竜爪",
      "elem": "fire",
      "scale": "S",
      "shape": "single",
      "fxId": "fx_b_08_norm",
      "desc": "【火】ATK100%竜爪攻撃。"
    },
    "skills": [
      {
        "name": "竜爪連撃",
        "type": "通常",
        "category": "normal",
        "elem": "fire",
        "ct": 2.6,
        "scale": "M",
        "shape": "multihit",
        "fxId": "fx_b_08_1",
        "desc": "【火】ATK120%×2連撃＋火傷1層。"
      },
      {
        "name": "翼の烈風",
        "type": "通常",
        "category": "normal",
        "elem": "fire",
        "ct": 5.0,
        "scale": "M",
        "shape": "cone",
        "fxId": "fx_b_08_2",
        "desc": "【火】前方扇状ATK140%＋ノックバック。"
      },
      {
        "name": "メテオフォール",
        "type": "特殊",
        "category": "special",
        "elem": "fire",
        "ct": 6.5,
        "scale": "M",
        "shape": "scatter",
        "fxId": "fx_b_08_3",
        "desc": "【火/散布予兆1.5s】小円6発ATK190%＋火傷2層。",
        "telegraph": 1.5,
        "telegraphShape": "scatter"
      },
      {
        "name": "劫火ブレス",
        "type": "奥義",
        "category": "ult",
        "elem": "fire",
        "ct": 8.2,
        "scale": "L",
        "shape": "cone",
        "fxId": "fx_b_08_4",
        "desc": "【火/扇予兆1.6s】広域扇ATK235%＋火傷3層(6秒)。",
        "telegraph": 1.6,
        "telegraphShape": "cone"
      }
    ],
    "desc": "深淵の最深部手前を守る圧倒的火力の古竜。弱点：氷(×1.25)。",
    "lore": "溶岩の業火を纏い、すべてを灰燼に帰す古の竜。",
    "soundNote": "竜の咆哮と劫火の轟音。"
  },
  {
    "chapter": 9,
    "id": "boss_09",
    "biome": "mystic",
    "elem": "dark",
    "weakElem": "holy",
    "name": "忘却の司祭・ノクス",
    "hp": 5200,
    "atk": 122,
    "def": 56,
    "img": "assets/img/boss_09.webp",
    "keyItem": "忘却司祭の銀の鈴",
    "passive": "忘却の深淵：HP50%以下で発狂（ATK×1.2・SPD×1.15）",
    "enrage": {
      "hpRatio": 0.5,
      "atkMult": 1.2,
      "spdMult": 1.15,
      "desc": "HP50%以下で発狂（ATK×1.2・SPD×1.15）"
    },
    "resist": "凍結0.8s・気絶0.5s（解除後5s免疫）／ 火傷係数0.5・毒係数0.6",
    "normalAttack": {
      "name": "呪弾",
      "elem": "dark",
      "scale": "S",
      "shape": "single",
      "fxId": "fx_b_09_norm",
      "desc": "【闇】ATK100%呪弾攻撃。"
    },
    "skills": [
      {
        "name": "忘却の呪音",
        "type": "通常",
        "category": "normal",
        "elem": "dark",
        "ct": 2.7,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_b_09_1",
        "desc": "【闇】周囲ATK140%＋防破(6秒)＆MP-15。"
      },
      {
        "name": "銀鈴の共鳴",
        "type": "通常",
        "category": "normal",
        "elem": "dark",
        "ct": 5.5,
        "scale": "M",
        "shape": "chain",
        "fxId": "fx_b_09_2",
        "desc": "【闇】連鎖ATK145%＋毒1層(8秒)。"
      },
      {
        "name": "虚無のレーザー",
        "type": "特殊",
        "category": "special",
        "elem": "dark",
        "ct": 6.5,
        "scale": "M",
        "shape": "line",
        "fxId": "fx_b_09_3",
        "desc": "【闇/直線予兆1.5s】直線ATK195%＋MP-20。",
        "telegraph": 1.5,
        "telegraphShape": "line"
      },
      {
        "name": "終末の鐘鳴",
        "type": "奥義",
        "category": "ult",
        "elem": "dark",
        "ct": 8.2,
        "scale": "L",
        "shape": "circle",
        "fxId": "fx_b_09_4",
        "desc": "【闇/円予兆1.6s】広域ATK240%＋毒2層(8秒)。",
        "telegraph": 1.6,
        "telegraphShape": "circle"
      }
    ],
    "desc": "秘宝の封印を守る闇の司祭。弱点：聖(×1.25)。主人公の覚悟を問う。",
    "lore": "深淵の封印を司る沈黙の司祭。",
    "soundNote": "銀の鈴の音色と深淵の呪文詠唱。"
  },
  {
    "chapter": 10,
    "id": "boss_10",
    "biome": "mystic",
    "elem": "dark",
    "weakElem": "holy",
    "name": "深淵の主・アビスコア",
    "hp": 7000,
    "atk": 148,
    "def": 68,
    "img": "assets/img/boss_10.webp",
    "keyItem": "深淵の主の核石",
    "passive": "深淵の理：HP50%以下で発狂（ATK×1.2・SPD×1.15）",
    "enrage": {
      "hpRatio": 0.5,
      "atkMult": 1.2,
      "spdMult": 1.15,
      "desc": "HP50%以下で発狂（ATK×1.2・SPD×1.15）"
    },
    "resist": "凍結0.8s・気絶0.5s（解除後5s免疫）／ 火傷係数0.5・毒係数0.6",
    "normalAttack": {
      "name": "触手",
      "elem": "dark",
      "scale": "S",
      "shape": "single",
      "fxId": "fx_b_10_norm",
      "desc": "【闇】ATK100%触手攻撃。"
    },
    "skills": [
      {
        "name": "深淵の脈動",
        "type": "通常",
        "category": "normal",
        "elem": "dark",
        "ct": 2.6,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_b_10_1",
        "desc": "【闇】周囲ATK145%＋毒1層＆防破(6秒)。"
      },
      {
        "name": "虚空の閃光",
        "type": "特殊",
        "category": "special",
        "elem": "dark",
        "ct": 5.8,
        "scale": "M",
        "shape": "line",
        "fxId": "fx_b_10_2",
        "desc": "【闇/直線予兆1.4s】直線ATK195%＋防破(6秒)。",
        "telegraph": 1.4,
        "telegraphShape": "line"
      },
      {
        "name": "奈落の流星群",
        "type": "特殊",
        "category": "special",
        "elem": "dark",
        "ct": 7.0,
        "scale": "L",
        "shape": "scatter",
        "fxId": "fx_b_10_3",
        "desc": "【闇/散布予兆1.6s】小円7発ATK225%＋火傷/毒。",
        "telegraph": 1.6,
        "telegraphShape": "scatter"
      },
      {
        "name": "アビス・ノヴァ",
        "type": "奥義",
        "category": "ult",
        "elem": "dark",
        "ct": 8.5,
        "scale": "L",
        "shape": "circle",
        "fxId": "fx_b_10_4",
        "desc": "【闇/円予兆1.7s】全域ATK260%＋気絶(1.0秒)。",
        "telegraph": 1.7,
        "telegraphShape": "circle"
      }
    ],
    "desc": "恋人を救う「古の秘宝」の鍵を握る深淵の最奥なる主。弱点：聖(×1.25)。",
    "lore": "深淵の奈落そのものを体現する最奥の主。",
    "soundNote": "深淵の鼓動と圧倒的な重低音。"
  }
];
})();
