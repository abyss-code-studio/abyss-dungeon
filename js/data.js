/* =========================================================
   abyss -深淵のダンジョン- ゲームマスタデータ
   職業10種 / 英霊30体 / バイオーム5種 / 雑魚10体 / ボス10体 / 装備・アイテム / 物語
========================================================= */
window.ABYSS_DATA = {
  jobs: [
    { id: "blade", name: "ブレイドマスター", role: "近接アタッカー", desc: "連撃と会心に優れた王道の剣士。軽装と剣を操り手数で圧倒する。", equipHint: "片手剣・両手剣 / 軽装（杖不可）", armorType: "light", allowShield: false, allowStaff: false, baseHp: 125, baseMp: 40, baseAtk: 24, baseDef: 12, spd: 1.15, skills: ["疾風斬", "乱舞剣"] },
    { id: "berserker", name: "バーサーカー", role: "近接アタッカー", desc: "残HPが減るほど攻撃力が跳ね上がる狂戦士。豪快な範囲攻撃を得意とする。", equipHint: "両手斧・大剣 / 軽装・重装（杖不可）", armorType: "heavy", allowShield: false, allowStaff: false, baseHp: 145, baseMp: 30, baseAtk: 28, baseDef: 11, spd: 1.05, skills: ["血気解放", "大旋風"] },
    { id: "pyro", name: "パイロマンサー", role: "魔力系", desc: "灼熱の炎魔法で敵集団を焼き払う魔導士。高い瞬間火力を誇る。", equipHint: "杖 / 後衛布", armorType: "cloth", allowShield: false, allowStaff: true, baseHp: 95, baseMp: 85, baseAtk: 30, baseDef: 8, spd: 1.0, skills: ["業火弾", "メテオフレア"] },
    { id: "frost", name: "フロストウィザード", role: "魔力系", desc: "氷結と減速魔法で戦場を支配する魔導士。安定した範囲制圧が可能。", equipHint: "杖 / 後衛布", armorType: "cloth", allowShield: false, allowStaff: true, baseHp: 100, baseMp: 80, baseAtk: 27, baseDef: 9, spd: 1.0, skills: ["氷槍", "絶対零域"] },
    { id: "aegis", name: "アイギスナイト", role: "タンク・防御系", desc: "盾と重装を纏い、敵の攻撃を引き受ける守護者。高い耐久と反撃を持つ。", equipHint: "片手剣・槍・盾 / 重装", armorType: "heavy", allowShield: true, allowStaff: false, baseHp: 175, baseMp: 35, baseAtk: 17, baseDef: 24, spd: 0.92, skills: ["聖盾守護", "シールドバッシュ"] },
    { id: "rogue", name: "シャドウローグ", role: "回避系", desc: "高い回避率と素早い動きで翻弄し、急所突きやカウンターを放つ。", equipHint: "短剣・双剣 / 軽装", armorType: "light", allowShield: false, allowStaff: false, baseHp: 115, baseMp: 45, baseAtk: 23, baseDef: 11, spd: 1.3, skills: ["影縫い", "急襲連撃"] },
    { id: "priest", name: "セイントプリースト", role: "ヒーラー・プリースト系", desc: "味方のHP回復や状態異常解除を担う支援の要。長期戦の安定感を高める。", equipHint: "杖・メイス / 後衛布（一部重装可）", armorType: "cloth", allowShield: false, allowStaff: true, baseHp: 115, baseMp: 90, baseAtk: 15, baseDef: 13, spd: 1.0, skills: ["聖なる癒やし", "全体治癒"] },
    { id: "reaper", name: "ブラッドリーパー", role: "吸収系", desc: "与えたダメージの一部をHPやMPへ還元する吸血の使い手。粘り強い。", equipHint: "鎌・大剣 / 軽装", armorType: "light", allowShield: false, allowStaff: false, baseHp: 130, baseMp: 50, baseAtk: 23, baseDef: 13, spd: 1.08, skills: ["血吸の一撃", "魂刈り"] },
    { id: "weaver", name: "カースウィーバー", role: "デバフ系", desc: "呪詛や弱体化で敵の防御・行動力を削ぎ、PT全体の火力を引き上げる。", equipHint: "魔導書・杖 / 後衛布", armorType: "cloth", allowShield: false, allowStaff: true, baseHp: 105, baseMp: 75, baseAtk: 21, baseDef: 10, spd: 1.02, skills: ["装甲破砕", "深淵の呪い"] },
    { id: "summoner", name: "サモナー", role: "特殊系・召喚", desc: "使役霊を呼び出して戦う異色の術師。数と手数で戦況をかき回す。", equipHint: "杖・召喚具 / 後衛布", armorType: "cloth", allowShield: false, allowStaff: true, baseHp: 105, baseMp: 75, baseAtk: 19, baseDef: 10, spd: 1.0, skills: ["精霊召喚", "使役号令"] }
  ],

  buildsByRole: {
    "近接アタッカー": ["疾風連撃ビルド", "会心突破ビルド", "深淵無双ビルド"],
    "魔力系": ["魔力特化ビルド", "詠唱回転ビルド", "災厄魔導ビルド"],
    "タンク・防御系": ["鉄壁守護ビルド", "反撃重装ビルド", "不沈要塞ビルド"],
    "回避系": ["幻影回避ビルド", "急所暗殺ビルド", "疾駆カウンタービルド"],
    "ヒーラー・プリースト系": ["慈愛治癒ビルド", "祈祷支援ビルド", "聖光審判ビルド"],
    "吸収系": ["血潮吸収ビルド", "不死継戦ビルド", "深淵吸血ビルド"],
    "デバフ系": ["弱体呪縛ビルド", "削弱支援ビルド", "混沌呪詛ビルド"],
    "特殊系・召喚": ["群霊使役ビルド", "召喚強化ビルド", "深淵契約ビルド"]
  },

  // 英霊30体（★3: 10体 / ★2: 10体 / ★1: 10体）
  spirits: [
    // ★3 (10体)
    { id: "sp_301", name: "レオンハルト", star: 3, jobId: "blade", trait: "連撃ごとに会心率と斬撃ダメージ上昇", bio: "かつて王都を守った孤高の剣聖。深淵の門を一人で抑え込み力尽きた。" },
    { id: "sp_302", name: "イフリート＝ゼノ", star: 3, jobId: "pyro", trait: "炎魔法の連鎖爆発と高クリティカル火力", bio: "禁断の業火を操り、溶岩層で魔物を焼き尽くした放浪の賢者。" },
    { id: "sp_303", name: "ヴァルキリア", star: 3, jobId: "aegis", trait: "味方全体の被ダメ軽減と挑発・反撃", bio: "仲間を逃がすため盾となり続けた聖女騎士。折れぬ意志が魂に残る。" },
    { id: "sp_304", name: "リリス＝ノワール", star: 3, jobId: "reaper", trait: "与ダメHP吸収効率が高く瀕死でも粘り強い", bio: "呪われた血を誇り、血の契約で深淵を彷徨い続けた吸血の貴婦人。" },
    { id: "sp_305", name: "オベロン", star: 3, jobId: "summoner", trait: "召喚霊の能力強化と同時展開数の増加", bio: "精霊と契約し、深淵の闇に光の使役獣を呼び続けた森の王。" },
    { id: "sp_306", name: "グラトニー・ラグ", star: 3, jobId: "berserker", trait: "残HPが少ないほど攻撃力と攻撃速度上昇", bio: "戦いの飢えに魅入られ、限界を超えて戦い続けた狂戦士の長。" },
    { id: "sp_307", name: "クリスタリア", star: 3, jobId: "frost", trait: "氷結付与率が高く敵の行動速度を奪う", bio: "絶対零度の魔導を極め、氷雪の底で自らを氷漬けにした魔導士。" },
    { id: "sp_308", name: "ファントム・キッド", star: 3, jobId: "rogue", trait: "超高回避率と回避成功時の追撃カウンター", bio: "闇に紛れて罠と暗殺を極めた義賊。最期まで笑みを崩さなかった。" },
    { id: "sp_309", name: "セラフィーナ", star: 3, jobId: "priest", trait: "大量回復＋状態異常解除＋蘇生補助", bio: "絶望の中でも祈りを絶やさなかった癒やし手。光が闇を照らす。" },
    { id: "sp_310", name: "モルガナ", star: 3, jobId: "weaver", trait: "敵の防御・耐性を大きく下げPT総火力を底上げ", bio: "深淵の呪詛を研究し尽くした魔女。知識への執着が魂を繋ぐ。" },

    // ★2 (10体)
    { id: "sp_201", name: "カイル", star: 2, jobId: "blade", trait: "剣技のCT短縮と安定した単体火力", bio: "兄を超えることを誓った熱血剣士。" },
    { id: "sp_202", name: "シンシア", star: 2, jobId: "pyro", trait: "火傷付与と燃焼ダメージの継続強化", bio: "情熱的な火の使い手。明るく前向き。" },
    { id: "sp_203", name: "ガウェイン", star: 2, jobId: "aegis", trait: "物理防御特化とノックバック耐性", bio: "寡黙な重装兵。約束を必ず守る男。" },
    { id: "sp_204", name: "カーミラ", star: 2, jobId: "reaper", trait: "撃破時のHP回復と出血シナジー", bio: "鮮血の美学を追うクールな剣士。" },
    { id: "sp_205", name: "ピコ", star: 2, jobId: "summoner", trait: "小型召喚霊の素早い手数とMP効率", bio: "動物と心を通わせる陽気な使い手。" },
    { id: "sp_206", name: "ドレッド", star: 2, jobId: "berserker", trait: "範囲薙ぎ払い強化と怒りスタック", bio: "荒くれ者だが根は仲間思いの戦士。" },
    { id: "sp_207", name: "フリージア", star: 2, jobId: "frost", trait: "吹雪魔法の減速効果とMP消費軽減", bio: "冷静沈着な氷の魔導士。" },
    { id: "sp_208", name: "影丸", star: 2, jobId: "rogue", trait: "奇襲ダメージ上昇と移動・回避補助", bio: "任務に忠実な忍びの末裔。" },
    { id: "sp_209", name: "ロザリア", star: 2, jobId: "priest", trait: "継続HPリジェネと防御バフ付与", bio: "慈愛に満ちた修道女。" },
    { id: "sp_210", name: "ヴェノム", star: 2, jobId: "weaver", trait: "毒・衰弱ダメージの強化と命中補助", bio: "薬と呪術に通じたミステリアスな術師。" },

    // ★1 (10体)
    { id: "sp_101", name: "アルト", star: 1, jobId: "blade", trait: "基本攻撃力アップ", bio: "夢を抱いて深淵へ挑んだ新米剣士。" },
    { id: "sp_102", name: "フレイ", star: 1, jobId: "pyro", trait: "基本魔力アップと小型火球", bio: "火花の扱いを覚えたばかりの訓練生。" },
    { id: "sp_103", name: "ボルツ", star: 1, jobId: "aegis", trait: "基本HP・ガード率アップ", bio: "頑丈な体格が自慢の門番志望。" },
    { id: "sp_104", name: "リーチ", star: 1, jobId: "reaper", trait: "微量のHP吸収で継戦補助", bio: "生き延びる執念だけで戦った流浪人。" },
    { id: "sp_105", name: "ミミ", star: 1, jobId: "summoner", trait: "小さな使い魔を1体呼び出す", bio: "不思議な石を拾った心優しい少女。" },
    { id: "sp_106", name: "ゴロ", star: 1, jobId: "berserker", trait: "攻撃力微増・打たれ強さ少し高め", bio: "大きな棍棒を振り回す力自慢。" },
    { id: "sp_107", name: "ユキ", star: 1, jobId: "frost", trait: "氷の矢で敵を少し遅くする", bio: "雪国出身の静かな魔導見習い。" },
    { id: "sp_108", name: "コソ", star: 1, jobId: "rogue", trait: "回避率微増・探索補助", bio: "抜け目のない探索者。" },
    { id: "sp_109", name: "ティナ", star: 1, jobId: "priest", trait: "少量のHP回復で序盤をサポート", bio: "傷ついた仲間を放っておけない見習い僧。" },
    { id: "sp_110", name: "hex", star: 1, jobId: "weaver", trait: "敵の攻防をわずかに下げる", bio: "古びた呪符を集めていた研究員。" }
  ],

  biomes: [
    { id: "grass", name: "草原", floorColor: "#1a2b22", gridColor: "#243b2f", accent: "#4ade80", imgPrefix: "bg_grass" },
    { id: "waste", name: "荒野", floorColor: "#2b2318", gridColor: "#3d3121", accent: "#f59e0b", imgPrefix: "bg_waste" },
    { id: "ice", name: "氷雪", floorColor: "#172536", gridColor: "#21364e", accent: "#38bdf8", imgPrefix: "bg_ice" },
    { id: "lava", name: "溶岩", floorColor: "#2e1616", gridColor: "#421e1e", accent: "#f87171", imgPrefix: "bg_lava" },
    { id: "mystic", name: "神秘", floorColor: "#211833", gridColor: "#31234d", accent: "#c084fc", imgPrefix: "bg_mystic" }
  ],

  // 雑魚敵10体（5バイオーム × 各2体）
  mobs: [
    { id: "mob_grass_01", biome: "grass", name: "深淵の草スライム", hp: 55, atk: 9, def: 3, spd: 0.9, img: "assets/img/mob_grass_01.png", desc: "深淵の養分を吸って膨らんだ粘液生物。群れで迫り鈍足をもたらす。" },
    { id: "mob_grass_02", biome: "grass", name: "腐食ゴブリン兵", hp: 75, atk: 12, def: 5, spd: 1.05, img: "assets/img/mob_grass_02.png", desc: "錆びた刃を振るう好戦的な小型魔物。素早い連撃に注意。" },
    { id: "mob_waste_01", biome: "waste", name: "砂塵のハイエナ", hp: 85, atk: 15, def: 6, spd: 1.25, img: "assets/img/mob_waste_01.png", desc: "荒野の砂煙に紛れて襲いかかる俊敏な獣。急所を狙う。" },
    { id: "mob_waste_02", biome: "waste", name: "岩塊ゴーレム", hp: 130, atk: 16, def: 13, spd: 0.75, img: "assets/img/mob_waste_02.png", desc: "硬い岩盤で構成された重厚な巨躯。物理防御が非常に高い。" },
    { id: "mob_ice_01", biome: "ice", name: "霜降りウルフ", hp: 105, atk: 18, def: 8, spd: 1.22, img: "assets/img/mob_ice_01.png", desc: "冷気を纏う氷雪の狼。素早い踏み込みで体温を奪う。" },
    { id: "mob_ice_02", biome: "ice", name: "氷晶のスケルトン", hp: 120, atk: 20, def: 10, spd: 0.95, img: "assets/img/mob_ice_02.png", desc: "凍てついた骸骨の戦士。魔力の残滓でしぶとく立ち上がる。" },
    { id: "mob_lava_01", biome: "lava", name: "マグマインプ", hp: 115, atk: 24, def: 9, spd: 1.18, img: "assets/img/mob_lava_01.png", desc: "溶岩の熱気から生まれた小悪魔。激しい炎の攻撃を放つ。" },
    { id: "mob_lava_02", biome: "lava", name: "黒曜のヘルハウンド", hp: 165, atk: 28, def: 13, spd: 1.1, img: "assets/img/mob_lava_02.png", desc: "黒曜石の装甲と灼熱の牙を持つ猛犬。高い攻撃力を誇る。" },
    { id: "mob_mystic_01", biome: "mystic", name: "星屑のウィスプ", hp: 140, atk: 27, def: 12, spd: 1.15, img: "assets/img/mob_mystic_01.png", desc: "深淵の魔力が凝縮した浮遊霊。幻惑的な動きで惑わす。" },
    { id: "mob_mystic_02", biome: "mystic", name: "深淵のガーディアン", hp: 220, atk: 32, def: 18, spd: 0.9, img: "assets/img/mob_mystic_02.png", desc: "禁断の領域を守る古の番人。高い耐久と重圧を放つ。" }
  ],

  // ボス敵10体（第1章〜第10章）
  bosses: [
    { chapter: 1, id: "boss_01", biome: "grass", name: "深淵の門番・グリードベア", hp: 420, atk: 22, def: 12, img: "assets/img/boss_01.png", desc: "奈落へ落ちた冒険者を最初に阻む巨大獣。生き残れるかの試練。" },
    { chapter: 2, id: "boss_02", biome: "waste", name: "砂塵の処刑人・ヴァルザク", hp: 680, atk: 30, def: 16, img: "assets/img/boss_02.png", desc: "かつて秘宝を求め荒野で倒れた罪人の亡霊。" },
    { chapter: 3, id: "boss_03", biome: "ice", name: "白銀の監視者・フレイヤ＝アイス", hp: 980, atk: 38, def: 20, img: "assets/img/boss_03.png", desc: "寒気とともに記憶を奪う氷の魔導人形。" },
    { chapter: 4, id: "boss_04", biome: "lava", name: "灼熱の鍛冶神・イグニス", hp: 1350, atk: 48, def: 25, img: "assets/img/boss_04.png", desc: "深淵の武具を打ち続けて狂気に堕ちた巨躯。" },
    { chapter: 5, id: "boss_05", biome: "mystic", name: "星詠みの幻影・ルミナス", hp: 1800, atk: 58, def: 28, img: "assets/img/boss_05.png", desc: "恋人の幻を見せ、心を折ろうとする精神干渉の支配者。" },
    { chapter: 6, id: "boss_06", biome: "waste", name: "奈落の重装騎士・クロノス", hp: 2400, atk: 70, def: 36, img: "assets/img/boss_06.png", desc: "かつて深淵に挑み、英霊すら届かなかった堕ちた騎士。" },
    { chapter: 7, id: "boss_07", biome: "ice", name: "深淵の妖精女王・ティターニア", hp: 3100, atk: 84, def: 40, img: "assets/img/boss_07.png", desc: "深淵の理と異形の生態系を束ねる女王。" },
    { chapter: 8, id: "boss_08", biome: "lava", name: "劫火の竜・アビスドラゴン", hp: 4000, atk: 102, def: 48, img: "assets/img/boss_08.png", desc: "深淵の最深部手前を守る圧倒的火力の古竜。" },
    { chapter: 9, id: "boss_09", biome: "mystic", name: "忘却の司祭・ノクス", hp: 5200, atk: 122, def: 56, img: "assets/img/boss_09.png", desc: "秘宝の封印を守る闇の司祭。主人公の覚悟を問う。" },
    { chapter: 10, id: "boss_10", biome: "mystic", name: "深淵の主・アビスコア", hp: 7000, atk: 148, def: 68, img: "assets/img/boss_10.png", desc: "恋人を救う「古の秘宝」の鍵を握る深淵の最奥なる主。" }
  ],

  equipSlots: ["頭", "鎧", "腕", "腰", "足", "武器", "盾"],

  rarities: [
    { key: "common", name: "コモン", color: "#cbd5e1", mult: 1.0 },
    { key: "uncommon", name: "アンコモン", color: "#4ade80", mult: 1.25 },
    { key: "rare", name: "レア", color: "#60a5fa", mult: 1.6 },
    { key: "epic", name: "エピック", color: "#c084fc", mult: 2.1 },
    { key: "legendary", name: "レジェンダリー", color: "#fb923c", mult: 2.8 },
    { key: "mythic", name: "ミシック", color: "#ff3b5c", mult: 3.6 }
  ],

  consumables: [
    { id: "hp_pot_1", name: "初級HP回復薬", type: "hp", power: 80, price: 60 },
    { id: "hp_pot_2", name: "中級HP回復薬", type: "hp", power: 220, price: 180 },
    { id: "hp_pot_3", name: "上級HP回復薬", type: "hp", power: 600, price: 480 },
    { id: "hp_pot_max", name: "全回復HP秘薬", type: "hp", power: 999999, price: 1200 },
    { id: "mp_pot_1", name: "初級MP回復薬", type: "mp", power: 40, price: 60 },
    { id: "mp_pot_2", name: "中級MP回復薬", type: "mp", power: 120, price: 180 },
    { id: "mp_pot_3", name: "上級MP回復薬", type: "mp", power: 320, price: 480 },
    { id: "mp_pot_max", name: "全回復MP秘薬", type: "mp", power: 999999, price: 1200 },
    { id: "rev_pot_1", name: "初級復活薬", type: "revive", power: 0.4, reviveRate: 60, price: 150 },
    { id: "rev_pot_2", name: "中級復活薬", type: "revive", power: 0.7, reviveRate: 80, price: 400 },
    { id: "rev_pot_3", name: "上級復活薬", type: "revive", power: 1.0, reviveRate: 100, price: 950 }
  ],

  prologueStory: [
    { speaker: "語り部", text: "不治の病に冒された恋人を救うため、万病を癒やす「古の秘宝」を求めて最果ての地へ辿り着いたS級冒険者。" },
    { speaker: "主人公", text: "あと少し……この秘宝さえ手に入れば、きっと君を救える。必ず戻ってくるから……！" },
    { speaker: "語り部", text: "だが秘宝を目前にした瞬間、足元が崩れ「深淵の奈落」へと堕ちてしまう。懐に残るのは恋人の写真一枚。前へ進むしかない。" }
  ]
};
