window.ABYSS_DATA = {
  biomes: [
    { name: "草原", chapter: 1, floor: 1, desc: "深淵の入口に広がる始まりの緑地。基本の魔物が出現する。" },
    { name: "荒野", chapter: 1, floor: 3, desc: "乾いた岩肌と砂塵が舞う階層。硬質な甲殻種が増える。" },
    { name: "氷雪", chapter: 2, floor: 5, desc: "冷気が立ち込める凍てつく回廊。魔力干渉が強まる。" },
    { name: "溶岩", chapter: 2, floor: 8, desc: "灼熱のマグマが脈打つ深部。攻撃力の高い炎系魔物が潜む。" },
    { name: "神秘", chapter: 3, floor: 10, desc: "星屑と古の刻印が漂う領域。深淵の核心へと続く。" }
  ],
  defaultMembers: [
    {
      id: "hero",
      name: "主人公",
      role: "先導者",
      rarity: "SSR",
      portrait: "images/hero_m_blade.png",
      baseHp: 120,
      baseMp: 50,
      baseAtk: 24,
      baseDef: 16,
      hp: 120,
      maxHp: 120,
      mp: 50,
      maxMp: 50
    },
    {
      id: "sp_301",
      name: "レオンハルト",
      role: "剣聖",
      rarity: "SR",
      portrait: "images/sp_301.png",
      baseHp: 110,
      baseMp: 40,
      baseAtk: 28,
      baseDef: 14,
      hp: 110,
      maxHp: 110,
      mp: 40,
      maxMp: 40
    },
    {
      id: "sp_309",
      name: "セラフィーナ",
      role: "癒やし手",
      rarity: "SR",
      portrait: "images/sp_309.png",
      baseHp: 85,
      baseMp: 90,
      baseAtk: 14,
      baseDef: 12,
      hp: 85,
      maxHp: 85,
      mp: 90,
      maxMp: 90
    },
    {
      id: "sp_307",
      name: "クリスタリア",
      role: "氷魔導士",
      rarity: "SR",
      portrait: "images/sp_307.png",
      baseHp: 80,
      baseMp: 85,
      baseAtk: 26,
      baseDef: 10,
      hp: 80,
      maxHp: 80,
      mp: 85,
      maxMp: 85
    },
    {
      id: "sp_304",
      name: "ヴァルキリア",
      role: "戦乙女",
      rarity: "SSR",
      portrait: "images/sp_304.png",
      baseHp: 115,
      baseMp: 55,
      baseAtk: 25,
      baseDef: 18,
      hp: 115,
      maxHp: 115,
      mp: 55,
      maxMp: 55
    }
  ],
  summonPool: [
    {
      id: "sp_301",
      name: "レオンハルト",
      role: "剣聖",
      rarity: "SR",
      portrait: "images/sp_301.png",
      baseHp: 110,
      baseMp: 40,
      baseAtk: 28,
      baseDef: 14
    },
    {
      id: "sp_309",
      name: "セラフィーナ",
      role: "癒やし手",
      rarity: "SR",
      portrait: "images/sp_309.png",
      baseHp: 85,
      baseMp: 90,
      baseAtk: 14,
      baseDef: 12
    },
    {
      id: "sp_307",
      name: "クリスタリア",
      role: "氷魔導士",
      rarity: "SR",
      portrait: "images/sp_307.png",
      baseHp: 80,
      baseMp: 85,
      baseAtk: 26,
      baseDef: 10
    },
    {
      id: "sp_304",
      name: "ヴァルキリア",
      role: "戦乙女",
      rarity: "SSR",
      portrait: "images/sp_304.png",
      baseHp: 115,
      baseMp: 55,
      baseAtk: 25,
      baseDef: 18
    },
    {
      id: "sp_305",
      name: "アークメイジ",
      role: "深淵賢者",
      rarity: "SSR",
      portrait: "images/sp_305.png",
      baseHp: 92,
      baseMp: 105,
      baseAtk: 31,
      baseDef: 13
    }
  ],
  enemies: [
    { name: "深淵スライム", biome: "草原", hp: 45, atk: 12, desc: "草原回廊に棲む粘液魔物。群れで現れることがある。" },
    { name: "荒野ゴブリン", biome: "荒野", hp: 70, atk: 18, desc: "粗末な刃物を操る好戦的な小型魔物。" },
    { name: "霜降りウルフ", biome: "氷雪", hp: 95, atk: 24, desc: "氷雪の闇に溶け込む俊敏な獣。" },
    { name: "マグマゴーレム", biome: "溶岩", hp: 140, atk: 32, desc: "溶岩の熱核を宿す巨岩の番人。" },
    { name: "アビスウォッチャー", biome: "神秘", hp: 180, atk: 38, desc: "深淵の理を監視する異形の観測者。" }
  ],
  equipCatalog: {
    weapon: [
      { id: "w_iron_blade", name: "鉄の深淵剣", atk: 8, hp: 10, mp: 0, def: 0 },
      { id: "w_abyss_edge", name: "深淵の魔導剣", atk: 16, hp: 20, mp: 10, def: 2 }
    ],
    armor: [
      { id: "a_leather_coat", name: "旅人の革鎧", atk: 0, hp: 25, mp: 5, def: 7 },
      { id: "a_mythril_plate", name: "ミスリル重装鎧", atk: 2, hp: 50, mp: 10, def: 15 }
    ],
    accessory: [
      { id: "c_mana_ring", name: "魔力の指輪", atk: 3, hp: 10, mp: 20, def: 2 },
      { id: "c_guardian_charm", name: "守護の護符", atk: 2, hp: 30, mp: 15, def: 8 }
    ]
  }
};
