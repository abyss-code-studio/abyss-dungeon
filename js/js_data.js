const ABYSS_DATA = {
  // 主人公（固定枠・ステータス参照用）
  protagonist: {
    id: "hero_protagonist",
    name: "主人公",
    job: "深淵の導き手",
    rarity: 5,
    image: "images/hero_m_blade.png",
    baseStats: { hp: 180, mp: 60, atk: 36, def: 28, mag: 24, spd: 22 },
    growth: { hp: 30, mp: 8, atk: 7, def: 6, mag: 5, spd: 3 },
    skillsByLevel: [
      { level: 1, name: "導きの閃光", type: "スキル", desc: "前衛の士気を高め単体に斬撃を行う" },
      { level: 2, name: "深淵共鳴", type: "魔法", desc: "パーティー全体の魔力・攻撃力を小上昇" },
      { level: 4, name: "原点回帰の剣", type: "魔法剣", desc: "深淵の理を貫く強力な一閃を放つ" }
    ]
  },

  // 職業ごとのレベル別スキル・魔法設定
  jobSkillsByLevel: {
    "深淵の導き手": [
      { level: 1, name: "ブレイク・スラッシュ", type: "スキル", desc: "敵単体に物理ダメージ（威力135%）" },
      { level: 3, name: "タクティカル・ガード", type: "スキル", desc: "味方全体の被ダメージを軽減" },
      { level: 5, name: "アビス・レクイエム", type: "魔法", desc: "敵全体に深淵の魔力攻撃" }
    ],
    "剣士": [
      { level: 1, name: "斬撃連舞", type: "スキル", desc: "敵単体に物理ダメージ（威力130%）" },
      { level: 2, name: "ソニック・エッジ", type: "スキル", desc: "素早い連撃で追加ダメージ" },
      { level: 3, name: "鉄壁の構え", type: "スキル", desc: "自身の防御力を3ターン上昇" },
      { level: 5, name: "深淵裂き", type: "魔法剣", desc: "闇と刃の衝撃で範囲物理ダメージ" }
    ],
    "魔導士": [
      { level: 1, name: "アビス・スパーク", type: "魔法", desc: "敵単体に魔力依存の属性魔法ダメージ" },
      { level: 2, name: "フロスト・ランス", type: "魔法", desc: "冷気の槍で単体魔法ダメージ＋減速" },
      { level: 3, name: "マナ・ドレイン", type: "魔法", desc: "敵に魔法ダメージを与え自身のMPを回復" },
      { level: 5, name: "星界崩壊", type: "魔法", desc: "敵全体に強力な深淵魔法ダメージ" }
    ],
    "守護騎士": [
      { level: 1, name: "ガーディアン・スラム", type: "スキル", desc: "盾撃でダメージを与え挑発状態を付与" },
      { level: 2, name: "アイギス・ウォール", type: "スキル", desc: "自身の防御力を大きく高める" },
      { level: 3, name: "聖域の盾", type: "スキル", desc: "味方全体の被ダメージを軽減" },
      { level: 5, name: "不滅の誓い", type: "魔法", desc: "味方全体のHPを回復し防御強化" }
    ],
    "影紡ぎ": [
      { level: 1, name: "シャドウ・ストライク", type: "スキル", desc: "急所を突く高クリティカル物理攻撃" },
      { level: 2, name: "ダガー・ステップ", type: "スキル", desc: "回避率を高めつつ連続攻撃" },
      { level: 3, name: "霧隠れ", type: "スキル", desc: "回避率と行動速度を上昇" },
      { level: 5, name: "宵闇の死神", type: "魔法", desc: "影の刃で連続攻撃を行う奥義" }
    ]
  },

  // 英霊ごとのレベル別スキル・魔法設定
  heroes: [
    {
      id: "hero_kael",
      name: "カエル",
      job: "剣士",
      rarity: 3,
      image: "images/hero_m_blade.png",
      baseStats: { hp: 160, mp: 45, atk: 34, def: 24, mag: 14, spd: 20 },
      growth: { hp: 28, mp: 6, atk: 7, def: 5, mag: 2, spd: 3 },
      skillsByLevel: [
        { level: 1, name: "蒼穹一閃", type: "スキル", desc: "素早い踏み込みから鋭い斬撃を放つ" },
        { level: 2, name: "心眼の剣", type: "スキル", desc: "会心率を上昇させ次の攻撃を強化" },
        { level: 4, name: "深淵断ち", type: "魔法", desc: "魔力を込めた斬撃波で敵を貫く" }
      ]
    },
    {
      id: "hero_lyra",
      name: "リラ",
      job: "魔導士",
      rarity: 4,
      image: "images/sp_301.png",
      baseStats: { hp: 120, mp: 95, atk: 16, def: 15, mag: 42, spd: 22 },
      growth: { hp: 18, mp: 16, atk: 2, def: 3, mag: 9, spd: 3 },
      skillsByLevel: [
        { level: 1, name: "ルーン・ボルト", type: "魔法", desc: "魔導弾を放ち単体に魔法ダメージ" },
        { level: 2, name: "霊薬の祈り", type: "魔法", desc: "味方1人のHPを中回復する" },
        { level: 4, name: "アビス・ノヴァ", type: "魔法", desc: "深淵の魔力で敵全体を焼き払う" }
      ]
    },
    {
      id: "hero_garrick",
      name: "ガリック",
      job: "守護騎士",
      rarity: 3,
      image: "images/sp_302.png",
      baseStats: { hp: 210, mp: 50, atk: 26, def: 38, mag: 12, spd: 14 },
      growth: { hp: 38, mp: 7, atk: 5, def: 8, mag: 2, spd: 2 },
      skillsByLevel: [
        { level: 1, name: "バスティオン", type: "スキル", desc: "重厚な盾で前衛を守り抜く" },
        { level: 2, name: "鉄槌撃", type: "スキル", desc: "気絶を狙う重打を与える" },
        { level: 4, name: "光輝の結界", type: "魔法", desc: "味方全体の防御力を大きく引き上げる" }
      ]
    },
    {
      id: "hero_nyx",
      name: "ニクス",
      job: "影紡ぎ",
      rarity: 5,
      image: "images/sp_303.png",
      baseStats: { hp: 145, mp: 75, atk: 40, def: 19, mag: 28, spd: 34 },
      growth: { hp: 22, mp: 11, atk: 8, def: 4, mag: 6, spd: 6 },
      skillsByLevel: [
        { level: 1, name: "影縫い", type: "スキル", desc: "影から現れ素早く先制攻撃を行う" },
        { level: 2, name: "宵闇の舞", type: "スキル", desc: "2回連続で斬撃を加える" },
        { level: 4, name: "奈落の帳", type: "魔法", desc: "闇の霧を纏い敵全体の命中と防御を下げる" }
      ]
    }
  ],

  // 装備アイテム一覧
  equipments: [
    { id: "eq_iron_sword", name: "深淵鉄の剣", slot: "weapon", bonus: { atk: 12, mag: 2 }, forgeCostBase: 40 },
    { id: "eq_star_staff", name: "星詠みの杖", slot: "weapon", bonus: { atk: 3, mag: 16 }, forgeCostBase: 45 },
    { id: "eq_mithril_armor", name: "ミスリル軽鎧", slot: "armor", bonus: { hp: 45, def: 12 }, forgeCostBase: 40 },
    { id: "eq_abyss_robe", name: "深淵魔導衣", slot: "armor", bonus: { mp: 30, def: 8, mag: 10 }, forgeCostBase: 45 }
  ],

  // 英霊商店ラインナップ
  shopItems: [
    { id: "shop_soul_5", name: "英霊の魂 ×5", desc: "英霊の義で使用する魂を5個獲得", costType: "gold", cost: 120, grant: { soul: 5 } },
    { id: "shop_stone_50", name: "深淵石 ×50", desc: "英霊の義や強化に使える深淵石を獲得", costType: "gold", cost: 200, grant: { stone: 50 } },
    { id: "shop_eq_sword", name: "深淵鉄の剣（追加）", desc: "装備・鍛冶で使える剣を1本入手", costType: "stone", cost: 60, grant: { equipId: "eq_iron_sword" } },
    { id: "shop_eq_robe", name: "深淵魔導衣（追加）", desc: "装備・鍛冶で使える魔導衣を1着入手", costType: "stone", cost: 80, grant: { equipId: "eq_abyss_robe" } }
  ],

  // 図鑑：魔物
  zukanMonsters: [
    { id: "mon_slime", name: "深淵スライム", hp: 60, atk: 12, desc: "深淵の魔力を帯びた粘体魔物。第1層から出現。" },
    { id: "mon_wraith", name: "彷徨う亡霊", hp: 95, atk: 18, desc: "古の探索者の思念が形を持った魔物。" },
    { id: "mon_gargoyle", name: "黒曜ガーゴイル", hp: 140, atk: 24, desc: "硬質な石肌を持つ中堅の魔物。" }
  ],

  // 図鑑：ボス
  zukanBosses: [
    { id: "boss_sentinel", name: "深淵の門番・ヴァルガ", hp: 380, atk: 36, desc: "第1層の深部を護る巨躯の守護ボス。" },
    { id: "boss_sovereign", name: "宵闇の君主・ノクス", hp: 650, atk: 52, desc: "深淵の理を操る強大な上位ボス。" }
  ],

  // 図鑑：深淵階層
  zukanFloors: [
    { floor: 1, name: "第1層：忘却の回廊", desc: "朽ちた石柱が並ぶ入口層。基本操作と探索に最適。" },
    { floor: 2, name: "第2層：魔導の残響", desc: "魔力の渦が漂う層。強力な魔物が出現し始める。" },
    { floor: 3, name: "第3層：奈落の祭壇", desc: "深淵の気配が濃密な危険領域。" }
  ],

  // 図鑑：バイオーム
  zukanBiomes: [
    {
      id: "bio_ruins",
      name: "忘却の石廊バイオーム",
      env: "寒冷・乾いた石造",
      desc: "古の遺跡が連なる深淵上層エリア。比較的視界が良く、基礎資源を安定して集められる。"
    },
    {
      id: "bio_mana_rift",
      name: "魔導渦潮バイオーム",
      env: "高魔力・浮遊粒子",
      desc: "凝縮された魔力が渦巻く中層エリア。魔法特性の魔物が現れやすく、深淵石の反応が強い。"
    },
    {
      id: "bio_abyss_core",
      name: "宵闇深淵バイオーム",
      env: "極暗・重圧空間",
      desc: "光の届かぬ最深部環境。強大なボスや希少な魂の残滓が潜む高難度バイオーム。"
    }
  ]
};
