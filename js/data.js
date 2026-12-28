/* =========================================================
   abyss -深淵のダンジョン- ゲームマスタデータ
   職業10種 / Lv.1〜Lv.100スキル・魔法 / 英霊30体（プロフ＆物語付）
   バイオーム5種（複数背景＆特殊背景） / 雑魚10体 / ボス10体 / 大事なもの / 物語・エンドロール
========================================================= */
window.ABYSS_DATA = {
  newsItems: [],

  jobs: [
    {
      id: "blade",
      name: "ブレイドマスター",
      role: "近接アタッカー",
      desc: "連撃と会心に優れた王道の剣士。軽装と剣を操り手数で圧倒する。",
      lore: "深淵の剣術流派「風刃円舞」を継承する近接剣士。流れるような剣捌きで先手を取る。",
      soundNote: "鋭い金属斬撃音と風切音・リズミカルな連撃SEを主軸とする。",
      equipHint: "物理武器（片手・両手） / 軽装（盾不可）",
      weaponCategory: "physical",
      armorType: "light",
      allowShield: false,
      allowLightShield: false,
      allowHeavyShield: false,
      allowStaff: false,
      baseHp: 125,
      baseMp: 40,
      baseAtk: 24,
      baseDef: 12,
      spd: 1.15,
      skills: ["疾風斬", "乱舞剣"],
      skillTree: [
        {
          lv: 1,
          name: "疾風斬",
          type: "スキル",
          mp: 8,
          desc: "前方へ素早い斬撃を放つ基本剣技。"
        },
        {
          lv: 3,
          name: "乱舞剣",
          type: "スキル",
          mp: 16,
          desc: "周囲の敵を連続で斬り刻む範囲連撃。"
        },
        {
          lv: 8,
          name: "心眼の構え",
          type: "スキル",
          mp: 14,
          desc: "会心率と攻撃速度を一時的に引き上げる。"
        },
        {
          lv: 15,
          name: "絶空・秘剣閃",
          type: "奥義スキル",
          mp: 28,
          desc: "真空の刃で広範囲の敵を一刀両断する。"
        },
        {
          lv: 30,
          name: "旋風烈華",
          type: "スキル",
          mp: 24,
          desc: "渦巻く刃嵐で周囲の群れをまとめて削る。"
        },
        {
          lv: 50,
          name: "神速居合・抜刀",
          type: "奥義スキル",
          mp: 36,
          desc: "瞬時の踏み込みから極限の会心一撃を放つ。"
        },
        {
          lv: 75,
          name: "深淵断ちの剣舞",
          type: "奥義スキル",
          mp: 44,
          desc: "闇を裂く七連続の超高速斬撃。"
        },
        {
          lv: 100,
          name: "天翔・無限剣域",
          type: "極意スキル",
          mp: 55,
          desc: "戦場全域に無数の剣閃を降らせる極限剣技。"
        }
      ]
    },
    {
      id: "berserker",
      name: "バーサーカー",
      role: "近接アタッカー",
      desc: "残HPが減るほど攻撃力が跳ね上がる狂戦士。豪快な範囲攻撃を得意とする。",
      lore: "限界を超えた闘志を力に変える破滅の戦士。傷を恐れない猛攻で敵陣を粉砕する。",
      soundNote: "重低音の打撃SEと咆哮・怒りの鼓動エフェクト音を採用。",
      equipHint: "物理武器（片手・両手） / 重装（盾不可）",
      weaponCategory: "physical",
      armorType: "heavy",
      allowShield: false,
      allowLightShield: false,
      allowHeavyShield: false,
      allowStaff: false,
      baseHp: 145,
      baseMp: 30,
      baseAtk: 28,
      baseDef: 11,
      spd: 1.05,
      skills: ["血気解放", "大旋風"],
      skillTree: [
        {
          lv: 1,
          name: "血気解放",
          type: "スキル",
          mp: 8,
          desc: "闘気を爆発させ重撃を叩き込む。"
        },
        {
          lv: 3,
          name: "大旋風",
          type: "スキル",
          mp: 16,
          desc: "大武器を振り回し周囲の敵を吹き飛ばす。"
        },
        {
          lv: 8,
          name: "修羅の咆哮",
          type: "スキル",
          mp: 14,
          desc: "攻撃力を大幅に高め敵を怯ませる。"
        },
        {
          lv: 15,
          name: "破滅の断頭撃",
          type: "奥義スキル",
          mp: 26,
          desc: "渾身の力で大地ごと砕く必殺一撃。"
        },
        {
          lv: 30,
          name: "ブラッド・クリーブ",
          type: "スキル",
          mp: 22,
          desc: "残HPに応じた追加ダメージの豪打。"
        },
        {
          lv: 50,
          name: "狂戦士の逆鱗",
          type: "スキル",
          mp: 30,
          desc: "攻撃力と移動速度を極限まで高める。"
        },
        {
          lv: 75,
          name: "奈落粉砕撃",
          type: "奥義スキル",
          mp: 42,
          desc: "大地を割る衝撃波で広範囲を薙ぎ払う。"
        },
        {
          lv: 100,
          name: "終末のバーサーク",
          type: "極意スキル",
          mp: 52,
          desc: "全力を解き放つ超重撃の嵐。"
        }
      ]
    },
    {
      id: "pyro",
      name: "パイロマンサー",
      role: "魔力系",
      desc: "灼熱の炎魔法で敵集団を焼き払う魔導士。高い瞬間火力を誇る。",
      lore: "深淵に脈打つ業火の理を操る炎の魔導士。紅蓮の閃光が闇を照らし焼く。",
      soundNote: "爆ぜる炎のパチパチ音と重厚な爆発魔法SEを強調。",
      equipHint: "魔導武器（片手・両手） / 布（盾不可）",
      weaponCategory: "magic",
      armorType: "cloth",
      allowShield: false,
      allowLightShield: false,
      allowHeavyShield: false,
      allowStaff: true,
      baseHp: 95,
      baseMp: 85,
      baseAtk: 30,
      baseDef: 8,
      spd: 1.0,
      skills: ["業火弾", "メテオフレア"],
      skillTree: [
        {
          lv: 1,
          name: "業火弾",
          type: "火魔法",
          mp: 8,
          desc: "高熱の火球を放ち単体〜小範囲を焼く。"
        },
        {
          lv: 3,
          name: "メテオフレア",
          type: "火魔法",
          mp: 16,
          desc: "灼熱の隕石を落とし広範囲を爆炎で包む。"
        },
        {
          lv: 8,
          name: "紅蓮の魔陣",
          type: "火魔法",
          mp: 20,
          desc: "足元に炎陣を展開し継続火傷ダメージを与える。"
        },
        {
          lv: 15,
          name: "終焉の劫火",
          type: "禁呪魔法",
          mp: 34,
          desc: "戦場全体を焼き尽くす極大の炎魔法。"
        },
        {
          lv: 30,
          name: "イグニス・ランス",
          type: "火魔法",
          mp: 26,
          desc: "貫通する灼熱の火槍を放つ。"
        },
        {
          lv: 50,
          name: "サラマンダー・バースト",
          type: "火魔法",
          mp: 38,
          desc: "炎の精霊を呼び出し広範囲爆撃。"
        },
        {
          lv: 75,
          name: "煉獄の業火輪",
          type: "禁呪魔法",
          mp: 48,
          desc: "多重の火柱が敵群を包み込む。"
        },
        {
          lv: 100,
          name: "アビス・インフェルノ",
          type: "極意魔法",
          mp: 60,
          desc: "深淵の業火を極限まで凝縮した超魔法。"
        }
      ]
    },
    {
      id: "frost",
      name: "フロストウィザード",
      role: "魔力系",
      desc: "氷結と減速魔法で戦場を支配する魔導士。安定した範囲制圧が可能。",
      lore: "極寒の魔力を紡ぎ、熱と動きを奪う氷結魔導士。静寂の氷刃が敵を貫く。",
      soundNote: "澄んだ氷晶のチャイム音と冷気の吹雪SEを使用。",
      equipHint: "魔導武器（片手・両手） / 布（盾不可）",
      weaponCategory: "magic",
      armorType: "cloth",
      allowShield: false,
      allowLightShield: false,
      allowHeavyShield: false,
      allowStaff: true,
      baseHp: 100,
      baseMp: 80,
      baseAtk: 27,
      baseDef: 9,
      spd: 1.0,
      skills: ["氷槍", "絶対零域"],
      skillTree: [
        {
          lv: 1,
          name: "氷槍",
          type: "氷魔法",
          mp: 8,
          desc: "鋭い氷の槍を射出し敵の移動を鈍らせる。"
        },
        {
          lv: 3,
          name: "絶対零域",
          type: "氷魔法",
          mp: 16,
          desc: "周囲を凍てつかせ広範囲に氷属性ダメージ。"
        },
        {
          lv: 8,
          name: "氷晶の障壁",
          type: "氷魔法",
          mp: 18,
          desc: "冷気の鎧を纏い被ダメージを軽減する。"
        },
        {
          lv: 15,
          name: "コキュートス",
          type: "禁呪魔法",
          mp: 32,
          desc: "全てを凍結させる極寒の吹雪を呼び起こす。"
        },
        {
          lv: 30,
          name: "ダイアモンド・ダスト",
          type: "氷魔法",
          mp: 26,
          desc: "氷塵の嵐で敵の命中と速度を奪う。"
        },
        {
          lv: 50,
          name: "グレイシャル・ピラー",
          type: "氷魔法",
          mp: 36,
          desc: "巨大な氷柱を突き上げ大ダメージ。"
        },
        {
          lv: 75,
          name: "永久凍土の領域",
          type: "禁呪魔法",
          mp: 46,
          desc: "広域の氷結フィールドを展開する。"
        },
        {
          lv: 100,
          name: "ゼロ・アブソリュート",
          type: "極意魔法",
          mp: 58,
          desc: "深淵の冷気を極限まで高める氷結奥義。"
        }
      ]
    },
    {
      id: "aegis",
      name: "アイギスナイト",
      role: "タンク・防御系",
      desc: "盾と重装を纏い、敵の攻撃を引き受ける守護者。高い耐久と反撃を持つ。",
      lore: "仲間を守る盾となる重装騎士。いかなる猛攻も鋼と信仰で受け止める。",
      soundNote: "重厚な盾の衝突音と金属アーマーの重みあるSE。",
      equipHint: "物理武器（片手時：小盾・大盾可） / 重装",
      weaponCategory: "physical",
      armorType: "heavy",
      allowShield: true,
      allowLightShield: true,
      allowHeavyShield: true,
      allowStaff: false,
      baseHp: 175,
      baseMp: 35,
      baseAtk: 17,
      baseDef: 24,
      spd: 0.92,
      skills: ["聖盾守護", "シールドバッシュ"],
      skillTree: [
        {
          lv: 1,
          name: "聖盾守護",
          type: "防御スキル",
          mp: 8,
          desc: "盾を構え防御力と挑発効果を高める。"
        },
        {
          lv: 3,
          name: "シールドバッシュ",
          type: "スキル",
          mp: 14,
          desc: "大盾で強打し敵を気絶・ノックバックさせる。"
        },
        {
          lv: 8,
          name: "守護者の誓い",
          type: "聖魔法",
          mp: 18,
          desc: "味方全体の被ダメージを肩代わりして軽減。"
        },
        {
          lv: 15,
          name: "不落の聖域",
          type: "奥義スキル",
          mp: 28,
          desc: "鉄壁の結界を展開し反撃ダメージを与える。"
        },
        {
          lv: 30,
          name: "イージス・カウンター",
          type: "防御スキル",
          mp: 22,
          desc: "防御姿勢から強力な反撃打を返す。"
        },
        {
          lv: 50,
          name: "城塞の鉄壁",
          type: "防御スキル",
          mp: 32,
          desc: "被ダメージを大幅に抑え戦線を維持。"
        },
        {
          lv: 75,
          name: "聖光防壁陣",
          type: "聖魔法",
          mp: 42,
          desc: "PT全体に強固な守護結界を付与。"
        },
        {
          lv: 100,
          name: "神盾・アルカディア",
          type: "極意スキル",
          mp: 52,
          desc: "深淵の脅威を退ける絶対の守護陣。"
        }
      ]
    },
    {
      id: "rogue",
      name: "シャドウローグ",
      role: "回避系",
      desc: "高い回避率と素早い動きで翻弄し、急所突きやカウンターを放つ。",
      lore: "闇影に溶け込み、死角から急所を貫く機敏な遊撃手。翻弄の技に長ける。",
      soundNote: "素早いステップ音と短剣の鋭い連撃SE。",
      equipHint: "物理武器（片手・両手） / 軽装（盾不可）",
      weaponCategory: "physical",
      armorType: "light",
      allowShield: false,
      allowLightShield: false,
      allowHeavyShield: false,
      allowStaff: false,
      baseHp: 115,
      baseMp: 45,
      baseAtk: 23,
      baseDef: 11,
      spd: 1.3,
      skills: ["影縫い", "急襲連撃"],
      skillTree: [
        {
          lv: 1,
          name: "影縫い",
          type: "スキル",
          mp: 8,
          desc: "影へ短剣を撃ち込み敵の動きを封じる。"
        },
        {
          lv: 3,
          name: "急襲連撃",
          type: "スキル",
          mp: 15,
          desc: "死角から高速の連続突きを叩き込む。"
        },
        {
          lv: 8,
          name: "幻影分身",
          type: "忍術スキル",
          mp: 16,
          desc: "回避率を大幅に引き上げ反撃態勢をとる。"
        },
        {
          lv: 15,
          name: "無影暗殺陣",
          type: "奥義スキル",
          mp: 28,
          desc: "目にも留まらぬ速度で急所を貫く。"
        },
        {
          lv: 30,
          name: "シャドウ・ステップ",
          type: "忍術スキル",
          mp: 20,
          desc: "残像を残して回避し背後に回り込む。"
        },
        {
          lv: 50,
          name: "クリティカル・エッジ",
          type: "スキル",
          mp: 30,
          desc: "急所を狙う高会心の一撃。"
        },
        {
          lv: 75,
          name: "ファントム・ラッシュ",
          type: "奥義スキル",
          mp: 40,
          desc: "幻影とともに連続の急所攻撃。"
        },
        {
          lv: 100,
          name: "深淵の影法師",
          type: "極意スキル",
          mp: 50,
          desc: "闇そのものとなり不可視の連撃を放つ。"
        }
      ]
    },
    {
      id: "priest",
      name: "セイントプリースト",
      role: "ヒーラー・プリースト系",
      desc: "味方のHP回復や状態異常解除を担う支援の要。長期戦の安定感を高める。",
      lore: "深淵の闇に光の祈りを捧げる聖職者。傷ついた仲間を癒やし前線を支える。",
      soundNote: "柔らかな鐘の音と神聖な光のチャイムSE。",
      equipHint: "魔導武器（片手杖・メイス時：小盾可） / 布",
      weaponCategory: "magic",
      armorType: "cloth",
      allowShield: true,
      allowLightShield: true,
      allowHeavyShield: false,
      allowStaff: true,
      baseHp: 115,
      baseMp: 90,
      baseAtk: 15,
      baseDef: 13,
      spd: 1.0,
      skills: ["聖なる癒やし", "全体治癒"],
      skillTree: [
        {
          lv: 1,
          name: "聖なる癒やし",
          type: "回復魔法",
          mp: 8,
          desc: "光の祈りで味方のHPを回復する基本魔法。"
        },
        {
          lv: 3,
          name: "全体治癒",
          type: "回復魔法",
          mp: 18,
          desc: "パーティー全員のHPを同時に回復する。"
        },
        {
          lv: 8,
          name: "浄化の聖光",
          type: "支援魔法",
          mp: 16,
          desc: "状態異常を解除し防御バフを付与する。"
        },
        {
          lv: 15,
          name: "女神の福音",
          type: "神聖魔法",
          mp: 34,
          desc: "大回復と継続リジェネを戦場にもたらす。"
        },
        {
          lv: 30,
          name: "ホーリー・サークル",
          type: "回復魔法",
          mp: 26,
          desc: "光の円陣で味方のHPを継続回復。"
        },
        {
          lv: 50,
          name: "セイント・ブレッシング",
          type: "支援魔法",
          mp: 36,
          desc: "PT全体の攻防と回復力を引き上げる。"
        },
        {
          lv: 75,
          name: "リザレクション・ライト",
          type: "神聖魔法",
          mp: 48,
          desc: "深淵の呪いを祓い大治癒を施す。"
        },
        {
          lv: 100,
          name: "アルカディアの奇跡",
          type: "極意魔法",
          mp: 60,
          desc: "絶望を払う眩い聖光でPTを完全支援。"
        }
      ]
    },
    {
      id: "reaper",
      name: "ブラッドリーパー",
      role: "吸収系",
      desc: "与えたダメージの一部をHPやMPへ還元する吸血の使い手。粘り強い。",
      lore: "生命力を吸い取り自らの糧とする血の刈り手。過酷な階層でも倒れない。",
      soundNote: "深みのある鎌の斬撃音と生命吸収の波動SE。",
      equipHint: "物理武器（片手・両手） / 軽装（盾不可）",
      weaponCategory: "physical",
      armorType: "light",
      allowShield: false,
      allowLightShield: false,
      allowHeavyShield: false,
      allowStaff: false,
      baseHp: 130,
      baseMp: 50,
      baseAtk: 23,
      baseDef: 13,
      spd: 1.08,
      skills: ["血吸の一撃", "魂刈り"],
      skillTree: [
        {
          lv: 1,
          name: "血吸の一撃",
          type: "吸血スキル",
          mp: 8,
          desc: "敵を切り裂き与ダメージの一部をHP吸収。"
        },
        {
          lv: 3,
          name: "魂刈り",
          type: "闇魔法",
          mp: 16,
          desc: "大鎌を薙ぎ払い広範囲から生命力を奪う。"
        },
        {
          lv: 8,
          name: "鮮血の契約",
          type: "闇魔法",
          mp: 18,
          desc: "吸収効率と攻撃力を一定時間強化する。"
        },
        {
          lv: 15,
          name: "クリムゾンサイズ",
          type: "奥義スキル",
          mp: 30,
          desc: "深紅の斬撃波で敵陣から大量のHP・MPを奪う。"
        },
        {
          lv: 30,
          name: "ソウル・ドレイン",
          type: "闇魔法",
          mp: 24,
          desc: "敵の活力を奪いMPとHPを回復する。"
        },
        {
          lv: 50,
          name: "ブラッド・ハーベスト",
          type: "吸血スキル",
          mp: 34,
          desc: "周囲の敵から生命力をまとめて吸収。"
        },
        {
          lv: 75,
          name: "深淵の血祭",
          type: "闇魔法",
          mp: 44,
          desc: "紅の刃で切り裂き強大な吸収効果を発揮。"
        },
        {
          lv: 100,
          name: "不死王の晩餐",
          type: "極意スキル",
          mp: 55,
          desc: "あらゆる生命力を糧とする極限の刈り取り。"
        }
      ]
    },
    {
      id: "weaver",
      name: "カースウィーバー",
      role: "デバフ系",
      desc: "呪詛や弱体化で敵の防御・行動力を削ぎ、PT全体の火力を引き上げる。",
      lore: "深淵の呪文を織り上げ、強敵の力を削ぐ呪術の紡ぎ手。戦況を静かに支配する。",
      soundNote: "不穏な低音共鳴と呪符が弾ける独特のSE。",
      equipHint: "魔導武器（片手・両手） / 布（盾不可）",
      weaponCategory: "magic",
      armorType: "cloth",
      allowShield: false,
      allowLightShield: false,
      allowHeavyShield: false,
      allowStaff: true,
      baseHp: 105,
      baseMp: 75,
      baseAtk: 21,
      baseDef: 10,
      spd: 1.02,
      skills: ["装甲破砕", "深淵の呪い"],
      skillTree: [
        {
          lv: 1,
          name: "装甲破砕",
          type: "呪詛魔法",
          mp: 8,
          desc: "敵の防御力を低下させる弱体化呪文。"
        },
        {
          lv: 3,
          name: "深淵の呪い",
          type: "呪詛魔法",
          mp: 16,
          desc: "広範囲の敵に攻防低下と継続呪詛ダメージ。"
        },
        {
          lv: 8,
          name: "虚脱の霧",
          type: "呪詛魔法",
          mp: 18,
          desc: "敵の移動・攻撃速度を大きく奪う。"
        },
        {
          lv: 15,
          name: "カタストロフィ",
          type: "禁呪魔法",
          mp: 32,
          desc: "多重の厄災を刻み込み被ダメージを増幅させる。"
        },
        {
          lv: 30,
          name: "ウィーク・カース",
          type: "呪詛魔法",
          mp: 24,
          desc: "敵の攻撃力と耐性を大きく引き下げる。"
        },
        {
          lv: 50,
          name: "ヘックス・ウェーブ",
          type: "呪詛魔法",
          mp: 34,
          desc: "呪いの波動で広範囲の敵を弱体化。"
        },
        {
          lv: 75,
          name: "アビス・デケイ",
          type: "禁呪魔法",
          mp: 46,
          desc: "深淵の腐食力で敵の守りを崩壊させる。"
        },
        {
          lv: 100,
          name: "破滅の呪法陣",
          type: "極意魔法",
          mp: 58,
          desc: "敵全体の能力を極限まで削ぐ禁断の呪い。"
        }
      ]
    },
    {
      id: "summoner",
      name: "サモナー",
      role: "特殊系・召喚",
      desc: "使役霊を呼び出して戦う異色の術師。数と手数で戦況をかき回す。",
      lore: "精霊や使役霊と契約を結ぶ召喚術師。複数の霊体とともに深淵を駆ける。",
      soundNote: "召喚陣の共鳴音と軽快な使役霊のアクションSE。",
      equipHint: "魔導武器（片手・両手） / 布（盾不可）",
      weaponCategory: "magic",
      armorType: "cloth",
      allowShield: false,
      allowLightShield: false,
      allowHeavyShield: false,
      allowStaff: true,
      baseHp: 105,
      baseMp: 75,
      baseAtk: 19,
      baseDef: 10,
      spd: 1.0,
      skills: ["精霊召喚", "使役号令"],
      skillTree: [
        {
          lv: 1,
          name: "精霊召喚",
          type: "召喚魔法",
          mp: 8,
          desc: "光の精霊を呼び出し前方の敵へ追撃させる。"
        },
        {
          lv: 3,
          name: "使役号令",
          type: "召喚魔法",
          mp: 16,
          desc: "召喚霊と味方英霊の攻撃を一斉に放つ。"
        },
        {
          lv: 8,
          name: "契約の共鳴",
          type: "支援魔法",
          mp: 18,
          desc: "味方英霊の全ステータスを一定時間底上げ。"
        },
        {
          lv: 15,
          name: "百鬼夜行陣",
          type: "奥義魔法",
          mp: 32,
          desc: "無数の使役霊を解き放ち戦場を制圧する。"
        },
        {
          lv: 30,
          name: "スピリット・ファング",
          type: "召喚魔法",
          mp: 24,
          desc: "使役獣が素早く飛びかかり連続攻撃。"
        },
        {
          lv: 50,
          name: "アストラル・リンク",
          type: "支援魔法",
          mp: 34,
          desc: "召喚霊の攻撃力と手数を大幅に強化。"
        },
        {
          lv: 75,
          name: "ファントム・レギオン",
          type: "召喚魔法",
          mp: 46,
          desc: "幻霊の群れが敵陣を包囲して攻撃。"
        },
        {
          lv: 100,
          name: "深淵精霊王降臨",
          type: "極意魔法",
          mp: 58,
          desc: "最強の使役霊を顕現させ戦場を支配する。"
        }
      ]
    }
  ],

  // 主人公 2次職(Lv.30)・3次職(Lv.70) 定義マスター
  jobTiers: {
    blade: {
      1: {
        name: "ブレイドマスター",
        reqLv: 1,
        desc: "連撃と会心に優れた王道の剣士。軽装と剣を操り手数で圧倒する。"
      },
      2: {
        name: "ソードマスター",
        reqLv: 30,
        desc: "洗練された剣技で鋭い斬撃波を放つ上級剣士。会心率と手数がさらに向上。"
      },
      3: {
        name: "剣聖",
        reqLv: 70,
        desc: "剣の極致へ至りし神話級の達人。月光のような多層斬撃波で敵陣を両断する。"
      }
    },
    berserker: {
      1: {
        name: "バーサーカー",
        reqLv: 1,
        desc: "残HPが減るほど攻撃力が跳ね上がる狂戦士。豪快な範囲攻撃を得意とする。"
      },
      2: {
        name: "デストロイヤー",
        reqLv: 30,
        desc: "荒々しい闘気で大地ごと砕く破壊の戦士。範囲薙ぎ払いと火力が大幅に強化。"
      },
      3: {
        name: "破壊神",
        reqLv: 70,
        desc: "紅蓮の業火と黄金の雷光を纏う覇王。圧倒的な破壊力で深淵の壁を粉砕する。"
      }
    },
    pyro: {
      1: {
        name: "パイロマンサー",
        reqLv: 1,
        desc: "灼熱の炎魔法で敵集団を焼き払う魔導士。高い瞬間火力を誇る。"
      },
      2: {
        name: "フレイムロード",
        reqLv: 30,
        desc: "螺旋を描く紅蓮の炎を操る上級炎魔導師。火傷ダメージと殲滅力が飛躍。"
      },
      3: {
        name: "紅蓮の覇王",
        reqLv: 70,
        desc: "鳳凰の翼のごとき烈火を解き放つ超越者。戦場全域を灼熱の業火で包み込む。"
      }
    },
    frost: {
      1: {
        name: "フロストウィザード",
        reqLv: 1,
        desc: "氷結と減速魔法で戦場を支配する魔導士。安定した範囲制圧が可能。"
      },
      2: {
        name: "フロストセイジ",
        reqLv: 30,
        desc: "鋭利な氷結晶と冷気の霧を操る氷の賢者。行動阻害とMP効率がさらに向上。"
      },
      3: {
        name: "絶対零度",
        reqLv: 70,
        desc: "すべてを凍てつかせる銀世界の超越者。広域凍結と氷晶特効で戦場を支配する。"
      }
    },
    aegis: {
      1: {
        name: "アイギスナイト",
        reqLv: 1,
        desc: "盾と重装を纏い、敵の攻撃を引き受ける守護者。高い耐久と反撃を持つ。"
      },
      2: {
        name: "パラディン",
        reqLv: 30,
        desc: "黄金の障壁で仲間を守り抜く聖騎士。挑発力と物理・魔法耐性が大幅に強化。"
      },
      3: {
        name: "不落の聖壁",
        reqLv: 70,
        desc: "神話級の守護結界を展開する絶対の盾。PT全体を守りつつ反撃で敵を粉砕する。"
      }
    },
    rogue: {
      1: {
        name: "シャドウローグ",
        reqLv: 1,
        desc: "高い回避率と素早い動きで翻弄し、急所突きやカウンターを放つ。"
      },
      2: {
        name: "ファントム",
        reqLv: 30,
        desc: "影の霧と紫銀の閃光で翻弄する幻影の暗殺者。回避と急所火力がさらに上昇。"
      },
      3: {
        name: "影の暗殺神",
        reqLv: 70,
        desc: "闇そのものとなり不可視の連撃を叩き込む神格。超回避と即死級会心を持つ。"
      }
    },
    priest: {
      1: {
        name: "セイントプリースト",
        reqLv: 1,
        desc: "味方のHP回復や状態異常解除を担う支援の要。長期戦の安定感を高める。"
      },
      2: {
        name: "ハイプリースト",
        reqLv: 30,
        desc: "温かな癒やしの光でPTを支える高司祭。回復量と支援性能が大きく向上。"
      },
      3: {
        name: "大熾天使",
        reqLv: 70,
        desc: "六枚の光の翼で祝福をもたらす聖なる極致。過剰回復の防壁と絶大な治癒力。"
      }
    },
    reaper: {
      1: {
        name: "ブラッドリーパー",
        reqLv: 1,
        desc: "与えたダメージの一部をHPやMPへ還元する吸血の使い手。粘り強い。"
      },
      2: {
        name: "クリムゾンハンター",
        reqLv: 30,
        desc: "真紅の血霧と大鎌で生命を刈る狩人。吸収効率と継戦能力が大幅に強化。"
      },
      3: {
        name: "鮮血の死神",
        reqLv: 70,
        desc: "血月の下で全てを吸収し尽くす夜の支配者。絶大な吸血力と処刑火力を持つ。"
      }
    },
    weaver: {
      1: {
        name: "カースウィーバー",
        reqLv: 1,
        desc: "呪詛や弱体化で敵の防御・行動力を削ぎ、PT全体の火力を引き上げる。"
      },
      2: {
        name: "カースマスター",
        reqLv: 30,
        desc: "紫の呪印と影の茨で敵を縛る呪術師。多重弱体による支援力がさらに向上。"
      },
      3: {
        name: "深淵の語り部",
        reqLv: 70,
        desc: "深淵の星図から厄災を呼び起こす大魔導。敵の弱体数に応じた大爆発を放つ。"
      }
    },
    summoner: {
      1: {
        name: "サモナー",
        reqLv: 1,
        desc: "使役霊を呼び出して戦う異色の術師。数と手数で戦況をかき回す。"
      },
      2: {
        name: "スピリットマスター",
        reqLv: 30,
        desc: "星屑の魔法陣で精霊たちを統率する召喚士。手数と支援性能が大幅に強化。"
      },
      3: {
        name: "精霊王",
        reqLv: 70,
        desc: "多色属性の天球陣を展開し万象を使役する王。複数精霊の同時展開で圧倒する。"
      }
    }
  },

  buildsByRole: {
    近接アタッカー: ["疾風連撃ビルド", "会心突破ビルド", "深淵無双ビルド"],
    魔力系: ["魔力特化ビルド", "詠唱回転ビルド", "災厄魔導ビルド"],
    "タンク・防御系": ["鉄壁守護ビルド", "反撃重装ビルド", "不沈要塞ビルド"],
    回避系: ["幻影回避ビルド", "急所暗殺ビルド", "疾駆カウンタービルド"],
    "ヒーラー・プリースト系": [
      "慈愛治癒ビルド",
      "祈祷支援ビルド",
      "聖光審判ビルド"
    ],
    吸収系: ["血潮吸収ビルド", "不死継戦ビルド", "深淵吸血ビルド"],
    デバフ系: ["弱体呪縛ビルド", "削弱支援ビルド", "混沌呪詛ビルド"],
    "特殊系・召喚": ["群霊使役ビルド", "召喚強化ビルド", "深淵契約ビルド"]
  },

  // 英霊30体（性別・身長・体重・好きなもの・ストーリー設定・Lv.100までスキル/魔法）
  // 英霊40体（★4×10 / ★3×10 / ★2×10 / ★1×10）
  spirits: [
    // ★4 (10体：新規2体＋既存★3から8体昇格)
    {
      id: "sp_401",
      name: "ムサシ＝零",
      star: 4,
      jobId: "blade",
      gender: "男性",
      height: "183cm",
      weight: "72kg",
      favorite: "静寂、刀の手入れ、冷たい湧き水",
      trait: "会心発生時に蒼い斬撃波が追撃し、連撃するほど会心ダメージが上昇",
      bio: "静寂の中で刃を研ぎ澄ます孤高の求道者。無駄のない一閃で深淵の闇を両断する。",
      storySetting:
        "古の剣術を極めるため深淵へ降り、月見回廊で千の刃と向き合い続けた末に魂となった。",
      skills: [
        { lv: 1, name: "零閃・月光斬", type: "固有スキル" },
        { lv: 10, name: "無明二刀流", type: "奥義スキル" },
        { lv: 40, name: "蒼穹断罪波", type: "固有スキル" },
        { lv: 80, name: "天剣・零式極意", type: "極意スキル" }
      ]
    },
    {
      id: "sp_402",
      name: "アザゼル＝シャドウ",
      star: 4,
      jobId: "rogue",
      gender: "男性",
      height: "176cm",
      weight: "61kg",
      favorite: "闇夜の散歩、希少な毒草",
      trait:
        "ヘイトを極限まで抑え、背後・急所からの攻撃時に超高倍率クリティカル",
      bio: "飄々と皮肉を口にしながら闇を駆ける暗殺者。毒草と夜風を愛する。",
      storySetting:
        "尖塔と鎖の影に身を潜め、数多の強敵を音もなく葬った伝説の影。その刃は赤い月の下で煌めく。",
      skills: [
        { lv: 1, name: "影刃・毒牙", type: "固有スキル" },
        { lv: 10, name: "ナイトメア・アサルト", type: "奥義スキル" },
        { lv: 40, name: "紅月暗殺陣", type: "固有スキル" },
        { lv: 80, name: "終焉の影神", type: "極意スキル" }
      ]
    },
    {
      id: "sp_302",
      name: "イフリート＝ゼノ",
      star: 4,
      jobId: "pyro",
      gender: "男性",
      height: "177cm",
      weight: "67kg",
      favorite: "香辛料の効いた焼き菓子",
      trait: "炎魔法の連鎖爆発と高クリティカル火力（紅蓮の覇王）",
      bio: "禁断の業火を極め、溶岩層で魔物を焼き尽くした紅蓮の覇王。",
      storySetting:
        "炎の真理を追い求め深淵の溶岩帯へ至った魔導賢者。業火の渦の中で新たな魔導式を完成させたまま魂となった。",
      skills: [
        { lv: 1, name: "連鎖爆炎", type: "固有魔法" },
        { lv: 10, name: "プロミネンス・ノヴァ", type: "奥義魔法" },
        { lv: 40, name: "紅蓮の業火陣", type: "固有魔法" },
        { lv: 80, name: "太陽の断罪炎", type: "極意魔法" }
      ]
    },
    {
      id: "sp_303",
      name: "ヴァルキリア",
      star: 4,
      jobId: "aegis",
      gender: "女性",
      height: "171cm",
      weight: "58kg",
      favorite: "白蜜のホットミルク",
      trait: "味方全体の被ダメ軽減と挑発・反撃（不落の聖壁）",
      bio: "仲間を逃がすため盾となり続けた不落の聖壁。折れぬ意志が魂に残る。",
      storySetting:
        "聖騎士団の盾を務めた女騎士。奈落の崩落時に仲間を押し上げ、自らは聖盾を構えたまま深淵の底へ消えた。",
      skills: [
        { lv: 1, name: "戦乙女の加護", type: "固有スキル" },
        { lv: 10, name: "エインヘリャルの盾", type: "奥義スキル" },
        { lv: 40, name: "聖槍反撃陣", type: "固有スキル" },
        { lv: 80, name: "天上の守護結界", type: "極意スキル" }
      ]
    },
    {
      id: "sp_304",
      name: "リリス＝ノワール",
      star: 4,
      jobId: "reaper",
      gender: "女性",
      height: "166cm",
      weight: "51kg",
      favorite: "深紅のベリータルト",
      trait: "与ダメHP吸収効率が高く瀕死でも粘り強い（鮮血の死神）",
      bio: "呪われた血を誇り、血の契約で深淵を彷徨い続けた鮮血の死神。",
      storySetting:
        "古の血族の末裔。深淵の生命力を吸うことで永遠に近い時を生き、迷える冒険者の命脈を繋ぐ。",
      skills: [
        { lv: 1, name: "ブラッドローズ", type: "固有魔法" },
        { lv: 10, name: "夜姫の晩餐", type: "奥義魔法" },
        { lv: 40, name: "クリムゾン・ドレイン", type: "固有魔法" },
        { lv: 80, name: "深淵血統の極致", type: "極意魔法" }
      ]
    },
    {
      id: "sp_305",
      name: "オベロン",
      star: 4,
      jobId: "summoner",
      gender: "男性",
      height: "175cm",
      weight: "64kg",
      favorite: "森の果実酒",
      trait: "召喚霊の能力強化と同時展開数の増加（精霊王）",
      bio: "精霊と契約し、深淵の闇に光の使役獣を呼び続けた精霊王。",
      storySetting:
        "精霊界と深淵の境界を守っていた森の王。契約の笛の音色は闇の中でも精霊たちを呼び集める。",
      skills: [
        { lv: 1, name: "妖精王の笛", type: "固有魔法" },
        { lv: 10, name: "幻想森羅召喚", type: "奥義魔法" },
        { lv: 40, name: "精霊軍団の号令", type: "固有魔法" },
        { lv: 80, name: "万象使役・オベロン", type: "極意魔法" }
      ]
    },
    {
      id: "sp_306",
      name: "グラトニー・ラグ",
      star: 4,
      jobId: "berserker",
      gender: "男性",
      height: "191cm",
      weight: "102kg",
      favorite: "豪快な骨付き肉",
      trait: "残HPが少ないほど攻撃力と攻撃速度上昇（破壊神）",
      bio: "戦いの飢えに魅入られ、限界を超えて戦い続けた破壊神。",
      storySetting:
        "荒野の部族を束ねた豪傑。強敵との死闘を求め深淵へ挑み、限界の極みで伝説となった。",
      skills: [
        { lv: 1, name: "暴食の狂撃", type: "固有スキル" },
        { lv: 10, name: "エンドレス・レイジ", type: "奥義スキル" },
        { lv: 40, name: "血戦の猛進", type: "固有スキル" },
        { lv: 80, name: "無尽蔵の破滅撃", type: "極意スキル" }
      ]
    },
    {
      id: "sp_307",
      name: "クリスタリア",
      star: 4,
      jobId: "frost",
      gender: "女性",
      height: "164cm",
      weight: "49kg",
      favorite: "ミントキャンディ",
      trait: "氷結付与率が高く敵の行動速度を奪う（絶対零度）",
      bio: "絶対零度の魔導を極め、氷雪の底で自らを氷漬けにした魔導士。",
      storySetting:
        "氷雪層の奥深くで凍てつく魔導の極致を探求した魔導士。その結晶は今も冷気の力を放つ。",
      skills: [
        { lv: 1, name: "零度氷柱", type: "固有魔法" },
        { lv: 10, name: "永久凍土の棺", type: "奥義魔法" },
        { lv: 40, name: "氷晶の吹雪", type: "固有魔法" },
        { lv: 80, name: "絶対零度の極光", type: "極意魔法" }
      ]
    },
    {
      id: "sp_309",
      name: "セラフィーナ",
      star: 4,
      jobId: "priest",
      gender: "女性",
      height: "162cm",
      weight: "48kg",
      favorite: "カモミールティー",
      trait: "大量回復＋状態異常解除＋蘇生補助（大熾天使）",
      bio: "絶望の中でも祈りを絶やさなかった大熾天使。光が闇を照らす。",
      storySetting:
        "聖堂の祈り手として深淵の傷病者を救い続けた少女。その祈りの光は闇に閉ざされた心を癒やす。",
      skills: [
        { lv: 1, name: "天使の讃美歌", type: "固有魔法" },
        { lv: 10, name: "セラフィム・ブレス", type: "奥義魔法" },
        { lv: 40, name: "浄化と光の翼", type: "固有魔法" },
        { lv: 80, name: "大天使の慈愛光", type: "極意魔法" }
      ]
    },
    {
      id: "sp_310",
      name: "モルガナ",
      star: 4,
      jobId: "weaver",
      gender: "女性",
      height: "169cm",
      weight: "54kg",
      favorite: "ブラックコーヒー",
      trait: "敵の防御・耐性を大きく下げPT総火力を底上げ（深淵の語り部）",
      bio: "深淵の呪詛を研究し尽くした深淵の語り部。知識への執着が魂を繋ぐ。",
      storySetting:
        "禁断の呪術書を紐解いた深淵の魔女。敵の弱点を暴き、味方の攻撃を何倍にも引き出す。",
      skills: [
        { lv: 1, name: "深淵の刻印", type: "固有魔法" },
        { lv: 10, name: "アビス・カース", type: "奥義魔法" },
        { lv: 40, name: "破滅の呪縛糸", type: "固有魔法" },
        { lv: 80, name: "深淵魔女の禁呪", type: "極意魔法" }
      ]
    },

    // ★3 (10体：残留2体＋新規8体)
    {
      id: "sp_301",
      name: "レオンハルト",
      star: 3,
      jobId: "blade",
      gender: "男性",
      height: "182cm",
      weight: "78kg",
      favorite: "鍛えた後の熱い紅茶",
      trait: "連撃ごとに会心率と斬撃ダメージ上昇（ソードマスター）",
      bio: "かつて王都を守った孤高のソードマスター。深淵の門を一人で抑え込み力尽きた。",
      storySetting:
        "アルカディア北方の剣士家門出身。深淵の裂け目から溢れる魔物を食い止めるため単身奈落へ降り、その剣魂が今も英霊として宿る。",
      skills: [
        { lv: 1, name: "剣聖の閃き", type: "固有スキル" },
        { lv: 10, name: "王都守護剣・零式", type: "奥義スキル" },
        { lv: 40, name: "蒼穹連撃刃", type: "固有スキル" },
        { lv: 80, name: "不滅の剣聖極意", type: "極意スキル" }
      ]
    },
    {
      id: "sp_308",
      name: "ファントム・キッド",
      star: 3,
      jobId: "rogue",
      gender: "男性",
      height: "174cm",
      weight: "61kg",
      favorite: "ビターチョコレート",
      trait: "超高回避率と回避成功時の追撃カウンター（ファントム）",
      bio: "闇に紛れて罠と暗殺を極めた義賊ファントム。最期まで笑みを崩さなかった。",
      storySetting:
        "深淵の財宝を狙う怪盗にして義賊。華麗な身軽さと奇襲で、危険な罠さえもすり抜ける。",
      skills: [
        { lv: 1, name: "トリックカード", type: "固有スキル" },
        { lv: 10, name: "ファントム・ミラージュ", type: "奥義スキル" },
        { lv: 40, name: "影渡り急襲", type: "固有スキル" },
        { lv: 80, name: "幻影怪盗の極意", type: "極意スキル" }
      ]
    },
    {
      id: "sp_311",
      name: "アストリッド",
      star: 3,
      jobId: "berserker",
      gender: "女性",
      height: "178cm",
      weight: "69kg",
      favorite: "強い酒、骨付き肉、強敵との殴り合い",
      trait: "敵撃破ごとに闘気が高まり、攻撃力と範囲薙ぎ払いの威力が段階上昇",
      bio: "豪快な笑みで戦場を駆け抜ける姉御肌のデストロイヤー。強敵との殴り合いが何よりの好物。",
      storySetting:
        "マグマ噴き上がる戦場で大戦斧を振るい続け、部族の仲間を守り抜いた歴戦の女傑。",
      skills: [
        { lv: 1, name: "豪斧スマッシュ", type: "固有スキル" },
        { lv: 10, name: "デストロイ・ハウリング", type: "奥義スキル" },
        { lv: 40, name: "岩砕き大旋風", type: "固有スキル" },
        { lv: 80, name: "破滅の戦姫", type: "極意スキル" }
      ]
    },
    {
      id: "sp_312",
      name: "イグニシア",
      star: 3,
      jobId: "pyro",
      gender: "女性",
      height: "166cm",
      weight: "52kg",
      favorite: "暖炉の火、スパイスの効いた紅茶",
      trait: "紅蓮の炎で広範囲を焼き、火傷状態の敵へのダメージが大きく上昇",
      bio: "気品と誇り高き貴族出身のフレイムロード。無礼な振る舞いは業火で焼き払う。",
      storySetting:
        "古代の紅蓮神殿を守護し、蒼と紅の炎を自在に操った高貴なる賢者。",
      skills: [
        { lv: 1, name: "貴婦人の火球", type: "固有魔法" },
        { lv: 10, name: "紅蓮の勅命", type: "奥義魔法" },
        { lv: 40, name: "インフェルノ・ワルツ", type: "固有魔法" },
        { lv: 80, name: "炎帝の裁き", type: "極意魔法" }
      ]
    },
    {
      id: "sp_313",
      name: "グレイス",
      star: 3,
      jobId: "frost",
      gender: "男性",
      height: "180cm",
      weight: "66kg",
      favorite: "古い魔導書、雪の降る静かな夜",
      trait: "氷魔法で敵の移動・攻撃速度を低下させ、MP効率も優れる",
      bio: "感情論を嫌う冷静沈着なフロストセイジ。雪の降る夜に古文書を読むのを好む。",
      storySetting:
        "凍りついた古代図書館で失われた魔導を解読し続け、氷晶と共に眠りについた知性派。",
      skills: [
        { lv: 1, name: "氷晶の分析", type: "固有魔法" },
        { lv: 10, name: "フロスト・カリキュレーション", type: "奥義魔法" },
        { lv: 40, name: "静寂の吹雪", type: "固有魔法" },
        { lv: 80, name: "絶対氷域の理", type: "極意魔法" }
      ]
    },
    {
      id: "sp_314",
      name: "ジークフリート",
      star: 3,
      jobId: "aegis",
      gender: "男性",
      height: "188cm",
      weight: "92kg",
      favorite: "仲間との食事、武具の研磨",
      trait: "高い挑発力と物理・魔法耐性を備え、味方全体の被ダメージを軽減",
      bio: "卑怯を嫌い騎士道を貫く堂々たるパラディン。仲間との食事と武具の研磨が日課。",
      storySetting:
        "崩れゆく古代聖堂で仲間が撤退するまで一歩も引かず、大盾を掲げ続けた忠義の盾。",
      skills: [
        { lv: 1, name: "聖騎士の誓い", type: "固有スキル" },
        { lv: 10, name: "ガーディアン・クロス", type: "奥義スキル" },
        { lv: 40, name: "不屈の城塞陣", type: "固有スキル" },
        { lv: 80, name: "黄金の聖壁", type: "極意スキル" }
      ]
    },
    {
      id: "sp_315",
      name: "エレナ",
      star: 3,
      jobId: "priest",
      gender: "女性",
      height: "162cm",
      weight: "49kg",
      favorite: "ハーブティー、花の手入れ",
      trait: "味方HP低下時に自動回復を優先し、状態異常解除と微弱な防壁も付与",
      bio: "争いを嫌う慈愛深く芯の強いハイプリースト。地下聖域で光る花を育てながら傷を癒やす。",
      storySetting:
        "閉ざされた礼拝堂で負傷した探索者たちを祈りで支え続けた、穏やかな光の守り手。",
      skills: [
        { lv: 1, name: "慈愛の聖光", type: "固有魔法" },
        { lv: 10, name: "サンクチュアリ・ヒール", type: "奥義魔法" },
        { lv: 40, name: "祝福の花弁", type: "固有魔法" },
        { lv: 80, name: "聖母の抱擁", type: "極意魔法" }
      ]
    },
    {
      id: "sp_316",
      name: "ダンテ",
      star: 3,
      jobId: "reaper",
      gender: "男性",
      height: "181cm",
      weight: "68kg",
      favorite: "濃いブラックコーヒー、雨音",
      trait: "与ダメージに応じたHP吸収量が高く、出血中の敵に強力な追撃を与える",
      bio: "孤独を愛するニヒルなクリムゾンハンター。雨音と濃いブラックコーヒーを好む。",
      storySetting:
        "霧深い墓地で赤いランタンを灯し、大鎌一本で数多の魔物を狩り尽くした孤高の狩人。",
      skills: [
        { lv: 1, name: "鮮血の刈り取り", type: "固有スキル" },
        { lv: 10, name: "クリムゾン・サイズ", type: "奥義スキル" },
        { lv: 40, name: "影霧の連撃", type: "固有スキル" },
        { lv: 80, name: "死神の宵闇", type: "極意スキル" }
      ]
    },
    {
      id: "sp_317",
      name: "ノワール",
      star: 3,
      jobId: "weaver",
      gender: "女性",
      height: "169cm",
      weight: "53kg",
      favorite: "骨董品、黒猫、夜の読書",
      trait:
        "複数の弱体（攻防低下・毒・呪い）を同時付与し、敵の戦力を大きく削ぐ",
      bio: "艶やかでミステリアスなカースマスター。骨董品と黒猫を愛し、退屈を何より嫌う。",
      storySetting:
        "地下の呪術室で無数の蝋燭に囲まれながら禁忌の呪印を研究し続けた妖艶な魔女。",
      skills: [
        { lv: 1, name: "紫煙の呪印", type: "固有魔法" },
        { lv: 10, name: "カース・ランタン", type: "奥義魔法" },
        { lv: 40, name: "影茨の束縛", type: "固有魔法" },
        { lv: 80, name: "深淵の蠱惑", type: "極意魔法" }
      ]
    },
    {
      id: "sp_318",
      name: "ルナリア",
      star: 3,
      jobId: "summoner",
      gender: "女性",
      height: "152cm",
      weight: "42kg",
      favorite: "光る石集め、精霊とのおしゃべり",
      trait: "星屑の精霊を複数呼び出し、手数と味方への小支援で戦場を彩る",
      bio: "光る石集めと精霊とのおしゃべりが大好きなスピリットマスター。早起きと説教が苦手。",
      storySetting:
        "発光キノコとクリスタルが輝く地下森林で、精霊たちと楽しく暮らしていた若き召喚士。",
      skills: [
        { lv: 1, name: "星屑の呼び声", type: "固有魔法" },
        { lv: 10, name: "ルナ・フェアリーテイル", type: "奥義魔法" },
        { lv: 40, name: "精霊たちの行進", type: "固有魔法" },
        { lv: 80, name: "天球の精霊舞踏", type: "極意魔法" }
      ]
    },
    // ★2 (10体：1次職・特化)
    {
      id: "sp_201",
      name: "カイル",
      star: 2,
      jobId: "blade",
      gender: "男性",
      height: "176cm",
      weight: "68kg",
      favorite: "ドライフルーツ",
      trait: "剣技のCT短縮と安定した単体火力（前衛アタッカー）",
      bio: "兄を超えることを誓った熱血のブレイドマスター。",
      storySetting:
        "剣士の家系に生まれ、ひたむきな鍛錬で実力を磨いた若き剣士。",
      skills: [
        { lv: 1, name: "烈風二段斬", type: "固有スキル" },
        { lv: 8, name: "ブレイブスラッシュ", type: "スキル" },
        { lv: 45, name: "疾風剣連撃", type: "固有スキル" }
      ]
    },
    {
      id: "sp_202",
      name: "シンシア",
      star: 2,
      jobId: "pyro",
      gender: "女性",
      height: "163cm",
      weight: "50kg",
      favorite: "シナモンロール",
      trait: "火傷付与と燃焼ダメージの継続強化（後方魔力火力）",
      bio: "情熱的な火のパイロマンサー。明るく前向きに敵陣を焼く。",
      storySetting:
        "元気いっぱいの炎術師。小さな火花から大きな炎まで自在に扱う。",
      skills: [
        { lv: 1, name: "フレイムダンス", type: "固有魔法" },
        { lv: 8, name: "イグニッション", type: "魔法" },
        { lv: 45, name: "紅蓮の舞", type: "固有魔法" }
      ]
    },
    {
      id: "sp_203",
      name: "ガウェイン",
      star: 2,
      jobId: "aegis",
      gender: "男性",
      height: "185cm",
      weight: "88kg",
      favorite: "塩むすび",
      trait: "物理防御特化とノックバック耐性（前衛タンク）",
      bio: "寡黙な重装兵アイギスナイト。約束を必ず守る守護の要。",
      storySetting: "重厚な鎧を纏い、揺るがぬ足取りで仲間を守る堅実な戦士。",
      skills: [
        { lv: 1, name: "アイアンウォール", type: "固有スキル" },
        { lv: 8, name: "ヘヴィガード", type: "スキル" },
        { lv: 45, name: "鋼鉄の防陣", type: "固有スキル" }
      ]
    },
    {
      id: "sp_204",
      name: "カーミラ",
      star: 2,
      jobId: "reaper",
      gender: "女性",
      height: "168cm",
      weight: "52kg",
      favorite: "ザクロジュース",
      trait: "撃破時のHP回復と出血シナジー（前衛・吸収アタッカー）",
      bio: "鮮血の美学を追うクールなブラッドリーパー。",
      storySetting: "鋭い一閃で敵を討ち、鮮やかに戦場を舞う吸血の剣士。",
      skills: [
        { lv: 1, name: "スカーレットエッジ", type: "固有スキル" },
        { lv: 8, name: "ドレインスラッシュ", type: "スキル" },
        { lv: 45, name: "紅月の一閃", type: "固有スキル" }
      ]
    },
    {
      id: "sp_205",
      name: "ピコ",
      star: 2,
      jobId: "summoner",
      gender: "女性",
      height: "152cm",
      weight: "43kg",
      favorite: "ハチミツクッキー",
      trait: "小型召喚霊の素早い手数とMP効率（後方召喚・支援）",
      bio: "精霊と心を通わせる陽気なサモナー。",
      storySetting: "小さな精霊たちと仲良しの召喚術師。賑やかな連携で戦う。",
      skills: [
        { lv: 1, name: "もふもふ突撃", type: "固有魔法" },
        { lv: 8, name: "精霊の応援歌", type: "魔法" },
        { lv: 45, name: "精霊ラッシュ", type: "固有魔法" }
      ]
    },
    {
      id: "sp_206",
      name: "ドレッド",
      star: 2,
      jobId: "berserker",
      gender: "男性",
      height: "184cm",
      weight: "86kg",
      favorite: "スモークチーズ",
      trait: "範囲薙ぎ払い強化と怒りスタック（前衛範囲アタッカー）",
      bio: "荒くれ者だが根は仲間思いのバーサーカー。",
      storySetting: "荒々しい振る舞いの裏に熱い義侠心を秘めた闘士。",
      skills: [
        { lv: 1, name: "ワイルドスイング", type: "固有スキル" },
        { lv: 8, name: "ウォークライ", type: "スキル" },
        { lv: 45, name: "豪快薙ぎ払い", type: "固有スキル" }
      ]
    },
    {
      id: "sp_207",
      name: "フリージア",
      star: 2,
      jobId: "frost",
      gender: "女性",
      height: "165cm",
      weight: "50kg",
      favorite: "レモンシャーベット",
      trait: "吹雪魔法の減速効果とMP消費軽減（後方氷結魔導）",
      bio: "冷静沈着なフロストウィザード。",
      storySetting: "落ち着いた判断力で戦況を見極める氷雪の魔導士。",
      skills: [
        { lv: 1, name: "フロストミスト", type: "固有魔法" },
        { lv: 8, name: "アイシクルレイン", type: "魔法" },
        { lv: 45, name: "吹雪の結界", type: "固有魔法" }
      ]
    },
    {
      id: "sp_208",
      name: "影丸",
      star: 2,
      jobId: "rogue",
      gender: "男性",
      height: "172cm",
      weight: "60kg",
      favorite: "緑茶と団子",
      trait: "奇襲ダメージ上昇と移動・回避補助（前衛遊撃・回避）",
      bio: "任務に忠実な忍びのシャドウローグ。",
      storySetting: "静かに闇を駆ける忍び。素早い動きで敵を翻弄する。",
      skills: [
        { lv: 1, name: "苦無連投", type: "固有スキル" },
        { lv: 8, name: "煙玉隠れ", type: "忍術" },
        { lv: 45, name: "影分身斬", type: "固有スキル" }
      ]
    },
    {
      id: "sp_209",
      name: "ロザリア",
      star: 2,
      jobId: "priest",
      gender: "女性",
      height: "160cm",
      weight: "47kg",
      favorite: "ハーブティー",
      trait: "継続HPリジェネと防御バフ付与（後方ヒーラー）",
      bio: "慈愛に満ちた修道女セイントプリースト。",
      storySetting: "穏やかな祈りで味方の心を落ち着かせる癒やし手。",
      skills: [
        { lv: 1, name: "慈愛の祈り", type: "固有魔法" },
        { lv: 8, name: "プロテクション", type: "魔法" },
        { lv: 45, name: "聖なる癒やし波", type: "固有魔法" }
      ]
    },
    {
      id: "sp_210",
      name: "ヴェノム",
      star: 2,
      jobId: "weaver",
      gender: "男性",
      height: "178cm",
      weight: "65kg",
      favorite: "スパイスティー",
      trait: "毒・衰弱ダメージの強化と命中補助（後方デバフ）",
      bio: "薬と呪術に通じたカースウィーバー。",
      storySetting: "調合と呪術を組み合わせ、相手をじわじわと弱らせる。",
      skills: [
        { lv: 1, name: "ポイズンミスト", type: "固有魔法" },
        { lv: 8, name: "ウィークネス", type: "魔法" },
        { lv: 45, name: "猛毒の呪詛", type: "固有魔法" }
      ]
    },

    // ★1 (10体：1次職・熟練)
    {
      id: "sp_101",
      name: "アルト",
      star: 1,
      jobId: "blade",
      gender: "男性",
      height: "173cm",
      weight: "63kg",
      favorite: "パンとスープ",
      trait: "基本攻撃力アップ（前衛・近接アタッカー）",
      bio: "夢を抱いて深淵へ挑んだ新米ブレイドマスター。",
      storySetting: "憧れの冒険者を追って深淵へ踏み出した見習い剣士。",
      skills: [
        { lv: 1, name: "見習い斬り", type: "固有スキル" },
        { lv: 5, name: "気合の一閃", type: "スキル" }
      ]
    },
    {
      id: "sp_102",
      name: "フレイ",
      star: 1,
      jobId: "pyro",
      gender: "女性",
      height: "158cm",
      weight: "46kg",
      favorite: "焼きリンゴ",
      trait: "基本魔力アップと小型火球（後方・炎魔導）",
      bio: "火花の扱いを覚えたばかりのパイロマンサー訓練生。",
      storySetting: "炎の魔法を学び始めたばかりの魔導訓練生。",
      skills: [
        { lv: 1, name: "プチファイア", type: "固有魔法" },
        { lv: 5, name: "ファイアボルト", type: "魔法" }
      ]
    },
    {
      id: "sp_103",
      name: "ボルツ",
      star: 1,
      jobId: "aegis",
      gender: "男性",
      height: "180cm",
      weight: "82kg",
      favorite: "堅焼きパン",
      trait: "基本HP・ガード率アップ（前衛・タンク）",
      bio: "頑丈な体格が自慢のアイギスナイト見習い。",
      storySetting: "丈夫な体を生かして前線に立とうとする新米守護者。",
      skills: [
        { lv: 1, name: "盾構え", type: "固有スキル" },
        { lv: 5, name: "タックル", type: "スキル" }
      ]
    },
    {
      id: "sp_104",
      name: "リーチ",
      star: 1,
      jobId: "reaper",
      gender: "男性",
      height: "175cm",
      weight: "62kg",
      favorite: "干し肉",
      trait: "微量のHP吸収で継戦補助（前衛・近接吸収）",
      bio: "生き延びる執念だけで戦ったブラッドリーパー。",
      storySetting: "過酷な環境を生き抜いてきた流浪の探索者。",
      skills: [
        { lv: 1, name: "かすり吸収", type: "固有スキル" },
        { lv: 5, name: "ライフタップ", type: "魔法" }
      ]
    },
    {
      id: "sp_105",
      name: "ミミ",
      star: 1,
      jobId: "summoner",
      gender: "女性",
      height: "150cm",
      weight: "41kg",
      favorite: "甘いミルク",
      trait: "小さな使い魔を1体呼び出す（後方・召喚支援）",
      bio: "不思議な石を拾った心優しいサモナー少女。",
      storySetting: "光る石との出会いをきっかけに精霊と心を通わせた少女。",
      skills: [
        { lv: 1, name: "ウィスプ召喚", type: "固有魔法" },
        { lv: 5, name: "プチヒール", type: "魔法" }
      ]
    },
    {
      id: "sp_106",
      name: "ゴロ",
      star: 1,
      jobId: "berserker",
      gender: "男性",
      height: "179cm",
      weight: "84kg",
      favorite: "肉団子",
      trait: "攻撃力微増・打たれ強さ少し高め（前衛・重撃）",
      bio: "大きな棍棒を振り回す力自慢のバーサーカー。",
      storySetting: "力任せの豪快な一撃を得意とする新米戦士。",
      skills: [
        { lv: 1, name: "フルスイング", type: "固有スキル" },
        { lv: 5, name: "気迫", type: "スキル" }
      ]
    },
    {
      id: "sp_107",
      name: "ユキ",
      star: 1,
      jobId: "frost",
      gender: "女性",
      height: "157cm",
      weight: "45kg",
      favorite: "温かいココア",
      trait: "氷の矢で敵を少し遅くする（後方・氷魔導）",
      bio: "雪国出身の静かなフロストウィザード見習い。",
      storySetting: "北の雪原からやってきた穏やかな氷魔導の見習い。",
      skills: [
        { lv: 1, name: "スノーアロー", type: "固有魔法" },
        { lv: 5, name: "チルタッチ", type: "魔法" }
      ]
    },
    {
      id: "sp_108",
      name: "コソ",
      star: 1,
      jobId: "rogue",
      gender: "男性",
      height: "169cm",
      weight: "57kg",
      favorite: "ナッツ",
      trait: "回避率微増・探索補助（前衛・遊撃）",
      bio: "抜け目のない探索者シャドウローグ。",
      storySetting: "小さな隙間や罠にも素早く気づく身軽な探索者。",
      skills: [
        { lv: 1, name: "素早い一歩", type: "固有スキル" },
        { lv: 5, name: "不意打ち", type: "スキル" }
      ]
    },
    {
      id: "sp_109",
      name: "ティナ",
      star: 1,
      jobId: "priest",
      gender: "女性",
      height: "156cm",
      weight: "45kg",
      favorite: "ハニーレモン",
      trait: "少量のHP回復で序盤をサポート（後方・回復）",
      bio: "傷ついた仲間を放っておけないセイントプリースト見習い。",
      storySetting: "小さな祈りで仲間の傷を癒やす見習いプリースト。",
      skills: [
        { lv: 1, name: "小さな癒やし", type: "固有魔法" },
        { lv: 5, name: "祝福の光", type: "魔法" }
      ]
    },
    {
      id: "sp_110",
      name: "hex",
      star: 1,
      jobId: "weaver",
      gender: "男性",
      height: "171cm",
      weight: "59kg",
      favorite: "ハーブキャンディ",
      trait: "敵の攻防をわずかに下げる（後方・弱体）",
      bio: "古びた呪符を集めていたカースウィーバー研究員。",
      storySetting: "呪符や魔導文字の研究を続ける若き研究員。",
      skills: [
        { lv: 1, name: "お札貼り", type: "固有魔法" },
        { lv: 5, name: "鈍重の呪い", type: "魔法" }
      ]
    }
  ],

  // 5バイオーム（各複数背景バリエーション＋特殊部屋固定背景）
  biomes: [
    {
      id: "grass",
      name: "草原",
      chapters: "第1〜2章",
      floorColor: "#1a2b22",
      gridColor: "#243b2f",
      accent: "#4ade80",
      imgs: [
        "assets/img/bg_grass_1.webp",
        "assets/img/bg_grass_2.webp",
        "assets/img/bg_grass_3.webp"
      ],
      desc: "深淵の入り口に広がる苔むした地下草原。湿気と魔力を含んだ草木が生い茂り、スライムやゴブリンが徘徊する。",
      lore: "奈落へ堕ちた冒険者が最初に目にする生命の残滓。地上の草木が深淵の魔力を吸って変質した領域。",
      soundNote: "湿った土を踏む足音と微かな風鳴り・草葉が擦れる環境音。"
    },
    {
      id: "waste",
      name: "荒野",
      chapters: "第3〜4章",
      floorColor: "#2b2318",
      gridColor: "#3d3121",
      accent: "#f59e0b",
      imgs: [
        "assets/img/bg_waste_1.webp",
        "assets/img/bg_waste_2.webp",
        "assets/img/bg_waste_3.webp"
      ],
      desc: "乾いた砂塵と崩れた遺跡が続く荒涼の層。視界を遮る砂嵐と岩塊ゴーレムが冒険者の行く手を阻む。",
      lore: "かつて栄えた古代の採掘跡や試練の荒地。砂塵の向こうに朽ちた石像と凶暴な獣が潜む。",
      soundNote: "乾いた砂の擦れる音と遠くで唸る砂嵐の低音SE。"
    },
    {
      id: "ice",
      name: "氷雪",
      chapters: "第5〜6章",
      floorColor: "#172536",
      gridColor: "#21364e",
      accent: "#38bdf8",
      imgs: [
        "assets/img/bg_ice_1.webp",
        "assets/img/bg_ice_2.webp",
        "assets/img/bg_ice_3.webp"
      ],
      desc: "すべてが凍てつく極寒の氷結層。美しい氷晶の裏には冷気を纏う魔獣たちが潜んでいる。",
      lore: "深淵の冷気が結晶化した幻想の氷原。静まり返った銀世界の中で冷気による消耗戦が繰り広げられる。",
      soundNote: "氷が軋む微かな響きと澄んだ冷気の風音。"
    },
    {
      id: "lava",
      name: "溶岩",
      chapters: "第7〜8章",
      floorColor: "#2e1616",
      gridColor: "#421e1e",
      accent: "#f87171",
      imgs: [
        "assets/img/bg_lava_1.webp",
        "assets/img/bg_lava_2.webp",
        "assets/img/bg_lava_3.webp"
      ],
      desc: "灼熱のマグマが脈打つ深部の溶岩層。過酷な熱気の中で鍛えられた凶悪な魔物が牙を剥く。",
      lore: "深淵の心臓部へ近づく灼熱の溶岩回廊。マグマの照り返しと熱波が冒険者の体力を奪う。",
      soundNote: "マグマが煮えたぎる重低音と火花の爆ぜるサウンド。"
    },
    {
      id: "mystic",
      name: "神秘",
      chapters: "第9〜10章",
      floorColor: "#211833",
      gridColor: "#31234d",
      accent: "#c084fc",
      imgs: [
        "assets/img/bg_mystic_1.webp",
        "assets/img/bg_mystic_2.webp",
        "assets/img/bg_mystic_3.webp"
      ],
      desc: "星屑のような魔力粒子が漂う深淵の最奥領域。古の秘宝を守る強大な守護者が眠る。",
      lore: "古の秘宝の気配が色濃く漂う神秘の深淵。幻想的な光と重厚な魔力が交錯する最難関領域。",
      soundNote: "神秘的な共鳴音と空間が震えるような深淵の残響。"
    }
  ],

  specialRoomBgs: {
    monsterHouse: "assets/img/bg_room_monsterhouse.webp",
    treasure: "assets/img/bg_room_treasure.webp",
    fountain: "assets/img/bg_room_fountain.webp",
    boss: "assets/img/bg_room_boss.webp"
  },

  // Step 2-B: 経験値・金策レアモブ全6種（無属性・青/黄オーラ・MH/お宝部屋高率）
  rareMobs: [
    {
      id: "mob_exp_s",
      kind: "exp",
      size: "s",
      name: "蒼輝のスライム（小）",
      hp: 60,
      atk: 4,
      def: 8,
      spd: 1.55,
      evasion: 0.35,
      expMult: 4,
      goldMult: 1,
      stoneDrop: 0,
      auraColor: "#38bdf8",
      img: "assets/img/mob_exp_s.webp",
      desc: "淡い蒼のオーラを纏った希少な経験値魔物（小）。素早く回避が高いが、倒すと大量の経験値を得る。"
    },
    {
      id: "mob_exp_m",
      kind: "exp",
      size: "m",
      name: "蒼輝のウィスプ（中）",
      hp: 110,
      atk: 6,
      def: 12,
      spd: 1.75,
      evasion: 0.42,
      expMult: 10,
      goldMult: 1.5,
      stoneDrop: 1,
      auraColor: "#0ea5e9",
      img: "assets/img/mob_exp_m.webp",
      desc: "青い光の粒子を撒き散らす中型の経験値魔物。逃げ足が非常に速い。"
    },
    {
      id: "mob_exp_l",
      kind: "exp",
      size: "l",
      name: "蒼輝の結晶獣（大）",
      hp: 180,
      atk: 10,
      def: 18,
      spd: 1.9,
      evasion: 0.48,
      expMult: 25,
      goldMult: 2,
      stoneDrop: 2,
      auraColor: "#7dd3fc",
      img: "assets/img/mob_exp_l.webp",
      desc: "深淵の経験が結晶化した大希少魔物。撃破できれば飛躍的な成長をもたらす。"
    },
    {
      id: "mob_gold_s",
      kind: "gold",
      size: "s",
      name: "黄金のコインスライム（小）",
      hp: 45,
      atk: 4,
      def: 26,
      spd: 1.15,
      evasion: 0.08,
      expMult: 1.2,
      goldMult: 5,
      stoneDrop: 0,
      auraColor: "#facc15",
      img: "assets/img/mob_gold_s.webp",
      desc: "金色のオーラを放つ硬い希少魔物（小）。防御が高いがHPは低く、多額のゴールドを落とす。"
    },
    {
      id: "mob_gold_m",
      kind: "gold",
      size: "m",
      name: "黄金のトレジャーゴブリン（中）",
      hp: 75,
      atk: 8,
      def: 38,
      spd: 1.28,
      evasion: 0.12,
      expMult: 1.5,
      goldMult: 12,
      stoneDrop: 2,
      auraColor: "#eab308",
      img: "assets/img/mob_gold_m.webp",
      desc: "財宝を抱えて走る黄金の中型魔物。ゴールドに加えて錬成石も落とす。"
    },
    {
      id: "mob_gold_l",
      kind: "gold",
      size: "l",
      name: "黄金のミミックロード（大）",
      hp: 125,
      atk: 12,
      def: 52,
      spd: 1.35,
      evasion: 0.15,
      expMult: 2.0,
      goldMult: 30,
      stoneDrop: 5,
      auraColor: "#fde047",
      img: "assets/img/mob_gold_l.webp",
      desc: "眩い黄金のオーラを纏った極大の金策魔物。大量のゴールドと錬成石の宝庫。"
    }
  ],

  // Step 2-B: 2次・3次職 固有パッシブ＆特別アクティブ / 極意アクティブ
  jobTierSkills: {
    blade: {
      p2: "連撃の極意：連続ヒットで会心率UP(最大+25%)",
      p3: "斬閃共鳴：会心時、中距離に斬撃波追加",
      a2: "真空・二連斬",
      a3: "天翔・無限剣域"
    },
    berserker: {
      p2: "背水の闘気：HP1%減毎にATK+0.8%",
      p3: "不屈の暴走：撃破で5秒ATK+20%・速度+15%",
      a2: "アビス・スマッシュ",
      a3: "終末の覇王撃"
    },
    pyro: {
      p2: "延焼の理：火傷中の敵への炎ダメ+30%",
      p3: "起爆連鎖：火傷敵撃破で周囲に大爆発",
      a2: "フレイム・ヴォルテクス",
      a3: "インフェルノ・ノヴァ"
    },
    frost: {
      p2: "凍気浸透：攻撃毎に敵の移動・攻速-15%",
      p3: "零度処刑：凍結敵への会心ダメ+50%",
      a2: "アイシクル・プリズン",
      a3: "アブソリュート・ゼロ"
    },
    aegis: {
      p2: "鉄壁の誓い：常時ヘイト+100%・被ダメ-15%",
      p3: "守護反射陣：被弾時DEF比例反撃＆PTバリア",
      a2: "アイアン・タウント",
      a3: "神盾アルカディア"
    },
    rogue: {
      p2: "見切りの歩法：回避+20%・回避時確定反撃",
      p3: "死角の牙：ヘイト極小・背後/奇襲ダメ+40%",
      a2: "シャドウ・リープ",
      a3: "ナイトメア・ダンス"
    },
    priest: {
      p2: "慈愛の祈祷：回復時、対象DEF+15%(5秒)",
      p3: "過剰聖壁：最大HP超過回復分をバリア化",
      a2: "ホーリー・リヴァイブ",
      a3: "セラフィムの奇跡"
    },
    reaper: {
      p2: "渇血の契約：与ダメの10%をHP吸収",
      p3: "処刑の鎌：HP30%以下の敵へ与ダメ+45%",
      a2: "ブラッド・リース",
      a3: "クリムゾン・ハーベスト"
    },
    weaver: {
      p2: "呪詛浸食：敵デバフ1個毎に被ダメ+10%",
      p3: "厄災拡散：デバフ敵撃破で周囲へ全転移",
      a2: "カース・フィールド",
      a3: "アビス・カタストロフィ"
    },
    summoner: {
      p2: "精霊共鳴：召喚霊の攻撃力・耐久+35%",
      p3: "双霊顕現：同時展開数+1体・全体バフ",
      a2: "エレメンタル・レイジ",
      a3: "ロード・オブ・スピリット"
    }
  },

  mobs: [
    {
      id: "mob_grass_01",
      biome: "grass",
      name: "深淵の草スライム",
      hp: 55,
      atk: 9,
      def: 3,
      spd: 0.9,
      img: "assets/img/mob_grass_slime.webp",
      desc: "深淵の養分を吸って膨らんだ粘液生物。群れで迫り鈍足をもたらす。",
      lore: "苔と魔力ゼリーが融合した深淵最下層の粘液魔物。",
      soundNote: "ぷるんとした粘着音と体当たりSE。"
    },
    {
      id: "mob_grass_02",
      biome: "grass",
      name: "腐食ゴブリン兵",
      hp: 75,
      atk: 12,
      def: 5,
      spd: 1.05,
      img: "assets/img/mob_grass_goblin.webp",
      desc: "錆びた刃を振るう好戦的な小型魔物。素早い連撃に注意。",
      lore: "深淵の霧に適応した好戦的なゴブリン。集団で襲いかかる。",
      soundNote: "甲高い鳴き声と錆びた刃の斬撃音。"
    },
    {
      id: "mob_waste_01",
      biome: "waste",
      name: "砂塵のハイエナ",
      hp: 85,
      atk: 15,
      def: 6,
      spd: 1.25,
      img: "assets/img/mob_waste_hyena.webp",
      desc: "荒野の砂煙に紛れて襲いかかる俊敏な獣。急所を狙う。",
      lore: "乾いた荒野を群れで駆け抜ける俊敏な捕食獣。",
      soundNote: "砂を蹴る疾走音と鋭い噛みつきSE。"
    },
    {
      id: "mob_waste_02",
      biome: "waste",
      name: "岩塊ゴーレム",
      hp: 130,
      atk: 16,
      def: 13,
      spd: 0.75,
      img: "assets/img/mob_waste_golem.webp",
      desc: "硬い岩盤で構成された重厚な巨躯。物理防御が非常に高い。",
      lore: "遺跡の石材と魔力核が結びついた重厚な守護巨像。",
      soundNote: "地響きを伴う重打と岩が擦れる音。"
    },
    {
      id: "mob_ice_01",
      biome: "ice",
      name: "霜降りウルフ",
      hp: 105,
      atk: 18,
      def: 8,
      spd: 1.22,
      img: "assets/img/mob_ice_wolf.webp",
      desc: "冷気を纏う氷雪の狼。素早い踏み込みで体温を奪う。",
      lore: "極寒の氷原を狩場とする冷気纏う狼。",
      soundNote: "冷気の鋭い咆哮と氷の砕ける音。"
    },
    {
      id: "mob_ice_02",
      biome: "ice",
      name: "氷晶のスケルトン",
      hp: 120,
      atk: 20,
      def: 10,
      spd: 0.95,
      img: "assets/img/mob_ice_skeleton.webp",
      desc: "凍てついた骸骨の戦士。魔力の残滓でしぶとく立ち上がる。",
      lore: "氷結した亡骸が魔力によって再び動き出した戦士。",
      soundNote: "骨と氷が鳴る乾いた打撃音。"
    },
    {
      id: "mob_lava_01",
      biome: "lava",
      name: "マグマインプ",
      hp: 115,
      atk: 24,
      def: 9,
      spd: 1.18,
      img: "assets/img/mob_lava_imp.webp",
      desc: "溶岩の熱気から生まれた小悪魔。激しい炎の攻撃を放つ。",
      lore: "溶岩の気泡から生まれる小さな炎の小悪魔。",
      soundNote: "火弾が弾ける音と甲高い笑い声。"
    },
    {
      id: "mob_lava_02",
      biome: "lava",
      name: "黒曜のヘルハウンド",
      hp: 165,
      atk: 28,
      def: 13,
      spd: 1.1,
      img: "assets/img/mob_lava_hound.webp",
      desc: "黒曜石の装甲と灼熱の牙を持つ猛犬。高い攻撃力を誇る。",
      lore: "黒曜石の体表と灼熱の息吹を持つ溶岩層の猛犬。",
      soundNote: "低い唸り声と灼熱の突進SE。"
    },
    {
      id: "mob_mystic_01",
      biome: "mystic",
      name: "星屑のウィスプ",
      hp: 140,
      atk: 27,
      def: 12,
      spd: 1.15,
      img: "assets/img/mob_mystic_wisp.webp",
      desc: "深淵の魔力が凝縮した浮遊霊。幻惑的な動きで惑わす。",
      lore: "星屑のように煌めく魔力の塊。近づく者を惑わせる。",
      soundNote: "幻想的なベル音と魔力弾のSE。"
    },
    {
      id: "mob_mystic_02",
      biome: "mystic",
      name: "深淵のガーディアン",
      hp: 220,
      atk: 32,
      def: 18,
      spd: 0.9,
      img: "assets/img/mob_mystic_guardian.webp",
      desc: "禁断の領域を守る古の番人。高い耐久と重圧を放つ。",
      lore: "秘宝の領域へと続く道を護る古の重装番人。",
      soundNote: "重々しい警鐘音と重圧の衝撃SE。"
    }
  ],

  bosses: [
    {
      chapter: 1,
      id: "boss_01",
      biome: "grass",
      name: "深淵の門番・グリードベア",
      hp: 420,
      atk: 22,
      def: 12,
      img: "assets/img/boss_01.webp",
      keyItem: "門番の爪痕の護符",
      desc: "奈落へ落ちた冒険者を最初に阻む巨大獣。生き残れるかの試練。",
      lore: "深淵の入り口に君臨する巨獣。数多の探索者を退けてきた。",
      soundNote: "重厚なボス出現ドラムと獣の咆哮。"
    },
    {
      chapter: 2,
      id: "boss_02",
      biome: "grass",
      name: "砂塵の処刑人・ヴァルザク",
      hp: 680,
      atk: 30,
      def: 16,
      img: "assets/img/boss_02.webp",
      keyItem: "処刑人の断罪の鎖",
      desc: "かつて秘宝を求め荒野で倒れた罪人の亡霊。",
      lore: "荒野の砂嵐とともに現れる鎖の処刑人。",
      soundNote: "鎖が鳴る不気味なSEと重低音。"
    },
    {
      chapter: 3,
      id: "boss_03",
      biome: "waste",
      name: "白銀の監視者・フレイヤ＝アイス",
      hp: 980,
      atk: 38,
      def: 20,
      img: "assets/img/boss_03.webp",
      keyItem: "白銀の凍晶の栞",
      desc: "寒気とともに記憶を奪う氷の魔導人形。",
      lore: "氷雪の深部で静かに侵入者を監視する魔導人形。",
      soundNote: "澄んだ氷晶の共鳴と冷気爆発。"
    },
    {
      chapter: 4,
      id: "boss_04",
      biome: "waste",
      name: "灼熱の鍛冶神・イグニス",
      hp: 1350,
      atk: 48,
      def: 25,
      img: "assets/img/boss_04.webp",
      keyItem: "鍛冶神の紅蓮の金敷片",
      desc: "深淵の武具を打ち続けて狂気に堕ちた巨躯。",
      lore: "溶岩の熱で魔剣を打ち続けた狂気の鍛冶神。",
      soundNote: "金敷を打つ重低音と灼熱の爆炎。"
    },
    {
      chapter: 5,
      id: "boss_05",
      biome: "ice",
      name: "星詠みの幻影・ルミナス",
      hp: 1800,
      atk: 58,
      def: 28,
      img: "assets/img/boss_05.webp",
      keyItem: "星詠みの幻鏡の欠片",
      desc: "恋人の幻を見せ、心を折ろうとする精神干渉の支配者。",
      lore: "記憶と幻影を操り、心の弱さを突く神秘の支配者。",
      soundNote: "神秘的なハープ音と幻影の残響。"
    },
    {
      chapter: 6,
      id: "boss_06",
      biome: "ice",
      name: "奈落の重装騎士・クロノス",
      hp: 2400,
      atk: 70,
      def: 36,
      img: "assets/img/boss_06.webp",
      keyItem: "重装騎士の誓約の紋章",
      desc: "かつて深淵に挑み、英霊すら届かなかった堕ちた騎士。",
      lore: "深淵の呪いに呑まれた誇り高き古の騎士。",
      soundNote: "重鎧の足音と大剣の衝撃SE。"
    },
    {
      chapter: 7,
      id: "boss_07",
      biome: "lava",
      name: "深淵の妖精女王・ティターニア",
      hp: 3100,
      atk: 84,
      def: 40,
      img: "assets/img/boss_07.webp",
      keyItem: "妖精女王の月露の雫",
      desc: "深淵の理と異形の生態系を束ねる女王。",
      lore: "氷と神秘の狭間を統べる妖精の女王。",
      soundNote: "妖精の鈴音と氷光の波動SE。"
    },

    {
      chapter: 8,
      id: "boss_08",
      biome: "lava",
      name: "劫火の竜・アビスドラゴン",
      hp: 4000,
      atk: 102,
      def: 48,
      img: "assets/img/boss_08.webp",
      keyItem: "劫火竜の逆鱗の火種",
      desc: "深淵の最深部手前を守る圧倒的火力の古竜。",
      lore: "溶岩の業火を纏い、すべてを灰燼に帰す古の竜。",
      soundNote: "竜の咆哮と劫火の轟音。"
    },
    {
      chapter: 9,
      id: "boss_09",
      biome: "mystic",
      name: "忘却の司祭・ノクス",
      hp: 5200,
      atk: 122,
      def: 56,
      img: "assets/img/boss_09.webp",
      keyItem: "忘却司祭の銀の鈴",
      desc: "秘宝の封印を守る闇の司祭。主人公の覚悟を問う。",
      lore: "深淵の封印を司る沈黙の司祭。",
      soundNote: "銀の鈴の音色と深淵の呪文詠唱。"
    },
    {
      chapter: 10,
      id: "boss_10",
      biome: "mystic",
      name: "深淵の主・アビスコア",
      hp: 7000,
      atk: 148,
      def: 68,
      img: "assets/img/boss_10.webp",
      keyItem: "深淵の主の核石",
      desc: "恋人を救う「古の秘宝」の鍵を握る深淵の最奥なる主。",
      lore: "深淵の奈落そのものを体現する最奥の主。",
      soundNote: "深淵の鼓動と圧倒的な重低音。"
    }
  ],

  keyItemLore: {
    恋人の写真: {
      subtitle: "初期所持・胸元の写真",
      story:
        "不治の病に冒された恋人の笑顔が写る一枚の写真。深淵の奈落へ落ちても決して手放さなかった、私の戦う理由そのもの。"
    },
    門番の爪痕の護符: {
      subtitle: "第1章ボス撃破で獲得",
      story:
        "深淵の門番・グリードベアの鋭い爪痕が刻まれた護符。最初の試練を乗り越えた証。"
    },
    処刑人の断罪の鎖: {
      subtitle: "第2章ボス撃破で獲得",
      story:
        "砂塵の処刑人・ヴァルザクが振るっていた断罪の鎖。過去の怨念を断ち切る重みを持つ。"
    },
    白銀の凍晶の栞: {
      subtitle: "第3章ボス撃破で獲得",
      story:
        "白銀の監視者・フレイヤ＝アイスが抱いていた凍晶の栞。極寒の記憶を静かに閉じ込めている。"
    },
    鍛冶神の紅蓮の金敷片: {
      subtitle: "第4章ボス撃破で獲得",
      story:
        "灼熱の鍛冶神・イグニスの金敷から欠けた紅蓮の破片。今も微かな熱を帯びている。"
    },
    星詠みの幻鏡の欠片: {
      subtitle: "第5章ボス撃破で獲得",
      story:
        "星詠みの幻影・ルミナスが映し出した鏡の欠片。幻に惑わされぬ強い意志を示す。"
    },
    重装騎士の誓約の紋章: {
      subtitle: "第6章ボス撃破で獲得",
      story:
        "奈落の重装騎士・クロノスが遺した誓約の紋章。折れぬ騎士道の記憶が宿る。"
    },
    妖精女王の月露の雫: {
      subtitle: "第7章ボス撃破で獲得",
      story:
        "深淵の妖精女王・ティターニアから託された月露の雫。清らかな魔力が揺らめく。"
    },
    劫火竜の逆鱗の火種: {
      subtitle: "第8章ボス撃破で獲得",
      story:
        "劫火の竜・アビスドラゴンの逆鱗に宿る火種。決して消えない深淵の炎。"
    },
    忘却司祭の銀の鈴: {
      subtitle: "第9章ボス撃破で獲得",
      story:
        "忘却の司祭・ノクスが鳴らしていた銀の鈴。最奥の封印へと続く扉の鍵。"
    },
    深淵の主の核石: {
      subtitle: "第10章ラスボス撃破で獲得",
      story:
        "深淵の主・アビスコアの中心にあった核石。深淵の理を貫いた者だけが手にできる。"
    },
    古の秘宝: {
      subtitle: "第10章エンディングで獲得",
      story:
        "万病を癒やすと語り継がれる伝説の秘宝。愛する恋人を救うための希望の光。"
    }
  },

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
    {
      id: "hp_pot_1",
      name: "初級HP回復薬",
      type: "hp",
      power: 90,
      price: 60,
      minChapter: 1,
      rareDaily: false
    },
    {
      id: "hp_pot_2",
      name: "中級HP回復薬",
      type: "hp",
      power: 260,
      price: 180,
      minChapter: 2,
      rareDaily: false
    },
    {
      id: "hp_pot_3",
      name: "上級HP回復薬",
      type: "hp",
      power: 720,
      price: 480,
      minChapter: 4,
      rareDaily: false
    },
    {
      id: "hp_pot_max",
      name: "全回復HP秘薬",
      type: "hp",
      power: 999999,
      price: 1200,
      minChapter: 6,
      rareDaily: true,
      dailyLimit: 2
    },
    {
      id: "mp_pot_1",
      name: "初級MP回復薬",
      type: "mp",
      power: 45,
      price: 60,
      minChapter: 1,
      rareDaily: false
    },
    {
      id: "mp_pot_2",
      name: "中級MP回復薬",
      type: "mp",
      power: 140,
      price: 180,
      minChapter: 2,
      rareDaily: false
    },
    {
      id: "mp_pot_3",
      name: "上級MP回復薬",
      type: "mp",
      power: 380,
      price: 480,
      minChapter: 4,
      rareDaily: false
    },
    {
      id: "mp_pot_max",
      name: "全回復MP秘薬",
      type: "mp",
      power: 999999,
      price: 1200,
      minChapter: 6,
      rareDaily: true,
      dailyLimit: 2
    },
    {
      id: "rev_pot_1",
      name: "初級復活薬",
      type: "revive",
      power: 0.45,
      reviveRate: 60,
      price: 150,
      minChapter: 1,
      rareDaily: false
    },
    {
      id: "rev_pot_2",
      name: "中級復活薬",
      type: "revive",
      power: 0.75,
      reviveRate: 80,
      price: 400,
      minChapter: 3,
      rareDaily: false
    },
    {
      id: "rev_pot_3",
      name: "上級復活薬",
      type: "revive",
      power: 1.0,
      reviveRate: 100,
      price: 950,
      minChapter: 5,
      rareDaily: true,
      dailyLimit: 2
    }
  ],

  prologueStory: [
    {
      speaker: "語り部",
      img: "assets/img/story_01.webp",
      text: "地上世界アルカディアの最果てには、あらゆる魔力と記憶が沈む巨大な竪穴――『深淵の奈落』が口を開けている。そこは一度落ちれば二度と戻れないと恐れられる、未知と死の領域だ。"
    },
    {
      speaker: "語り部",
      img: "assets/img/story_01.webp",
      text: "かつてその名を知らぬ者はいなかったS級冒険者。数々の魔物を退け、困難な依頼を乗り越え、栄光と喝采をその手に集めてきた戦士の姿がそこにあった。"
    },
    {
      speaker: "主人公",
      img: "assets/img/story_02.webp",
      text: "どんな強敵も、どんな窮地も、私の技と覚悟で切り拓いてきた。……あの頃までは、この力がどこまでも続くとすら思っていたのに。"
    },
    {
      speaker: "語り部",
      img: "assets/img/story_02.webp",
      text: "だが栄光の頂点にいた冒険者を、容赦ない絶望が襲う。愛する恋人が、現代のいかなる医術や魔導でも癒やせない『不治の病』に冒されてしまったのだ。"
    },
    {
      speaker: "主人公",
      img: "assets/img/story_03.webp",
      text: "穏やかに微笑んでいたはずなのに……どうして、こんな時に。私に力があるというのに、大切な人の病ひとつ救えないなんて……！"
    },
    {
      speaker: "語り部",
      img: "assets/img/story_03.webp",
      text: "絶望の淵で主人公が縋ったのは、万病を癒やすと語り継がれる伝説の『古の秘宝』。望みは薄いと知りながらも、恋人を救うため最果ての祭壇へと足を踏み出す。"
    },
    {
      speaker: "主人公",
      img: "assets/img/story_03.webp",
      text: "秘宝さえ手に入れば、きっと救える。……待っていて、必ず持ち帰るから！"
    },
    {
      speaker: "語り部",
      img: "assets/img/story_03.webp",
      text: "秘宝を目前にしたその瞬間――足元の岩盤が轟音とともに崩れ去る。光も帰路も閉ざされた『深淵の奈落』へと、主人公は真っ逆さまに堕ちていった。"
    },
    {
      speaker: "語り部",
      img: "assets/img/story_04.webp",
      text: "武器や物資の多くを失い、闇と静寂に包まれた奈落の底。それでも懐には、病に倒れる前、二人で笑い合った『恋人の写真』が一枚だけ残されていた。"
    },
    {
      speaker: "主人公",
      img: "assets/img/story_04.webp",
      text: "写真が無事だった……これがあれば、絶対に迷わない。ここで終わるわけにはいかない。秘宝を掴み、深淵の底から必ず地上へ戻ってみせる！"
    },
    {
      speaker: "語り部",
      img: "assets/img/story_04.webp",
      text: "愛する人を救うため、S級冒険者は再び刃を握る。――これは、絶望の奈落で希望を繋ぐ深淵の物語。"
    }
  ],

  chapterClearStories: {
    1: [
      {
        speaker: "語り部",
        img: "assets/img/story_05.webp",
        text: "深淵の入り口に広がる苔むした地下草原。最初の門番グリードベアを打ち倒したことで、奈落の奥へと続く新たな道が静かに開かれた。"
      },
      {
        speaker: "主人公",
        img: "assets/img/story_05.webp",
        text: "堕ちた直後は、闇の深さと空気の重さに息が詰まりそうだった。……それでも最初の門番を越えて、ようやく深淵の歩幅が掴めてきた気がする。"
      },
      {
        speaker: "語り部",
        img: "assets/img/story_05.webp",
        text: "草原の獣たちは、奈落に落ちた命の残滓を吸って肥大化した存在。ここを生き延びたことは、単なる力試しではなく『深淵で生き残る覚悟』の証明でもあった。"
      },
      {
        speaker: "主人公",
        img: "assets/img/story_05.webp",
        text: "恋人の顔を思い浮かべるたび、胸が締め付けられる。でも、立ち止まって嘆いていても時間は進まない。私は私のやるべきことをやるだけだ。"
      },
      {
        speaker: "語り部",
        img: "assets/img/story_05.webp",
        text: "湿った草木の匂いが薄れるにつれ、乾いた砂塵と崩れた古遺跡の気配が漂い始める。ここから先は、より過酷な試練と選別が待っている。"
      },
      {
        speaker: "主人公",
        img: "assets/img/story_05.webp",
        text: "次は荒野の層か。どんな試練が待ち受けていようと、この歩みは止めない。"
      }
    ],
    2: [
      {
        speaker: "語り部",
        img: "assets/img/story_06.webp",
        text: "砂嵐吹きすさぶ荒野の層。かつて秘宝を求めて倒れた処刑人ヴァルザクの亡霊を鎮め、冒険者は乾いた大地の試練を乗り越えた。"
      },
      {
        speaker: "主人公",
        img: "assets/img/story_06.webp",
        text: "荒野には、途中で力尽きた者たちの痕跡があまりにも多かった。……この人たちも、誰かのため、あるいは何かを求めてここまで来たのだろう。"
      },
      {
        speaker: "語り部",
        img: "assets/img/story_06.webp",
        text: "罪人を断罪していた処刑人の亡霊は、秘宝を求める旅人を過去の罪人と重ねて襲いかかった。だが主人公の揺るがぬ意志が、その執念を静かに解き放つ。"
      },
      {
        speaker: "主人公",
        img: "assets/img/story_06.webp",
        text: "同じ末路は絶対に辿らない。懐の写真の温もりを確かめながら、私はまだ先へ行く。"
      },
      {
        speaker: "語り部",
        img: "assets/img/story_06.webp",
        text: "荒野の乾いた熱気が薄れるにつれ、周囲の空気は急激に冷え込み、白銀の氷雪が視界を覆い始めていく。"
      },
      {
        speaker: "主人公",
        img: "assets/img/story_06.webp",
        text: "空気が急に冷えてきた……次の氷雪の層が近い。気を引き締めて進もう。"
      }
    ],
    3: [
      {
        speaker: "語り部",
        img: "assets/img/story_07.webp",
        text: "すべてが凍てつく氷雪の層。冷気とともに記憶や誓いをも奪おうとする監視者フレイヤ＝アイスを退け、凍てついた静寂の奥へと道がつながる。"
      },
      {
        speaker: "主人公",
        img: "assets/img/story_07.webp",
        text: "肌に刺さるような冷気だけじゃない……心の奥にある大切な記憶まで凍らせようとするような、奇妙な重さがある層だった。"
      },
      {
        speaker: "語り部",
        img: "assets/img/story_07.webp",
        text: "過去の栄光や後悔に囚われた者ほど、氷の監視者に心を絡め取られる。しかし主人公の胸にあったのは、失われた栄光ではなく、今なお守りたい未来への想いだった。"
      },
      {
        speaker: "主人公",
        img: "assets/img/story_07.webp",
        text: "冷たい風がどれほど吹こうと、大切な記憶だけは絶対に凍らせない。私の心は、まだ冷えきってはいないから。"
      },
      {
        speaker: "語り部",
        img: "assets/img/story_07.webp",
        text: "氷の結晶が砕け散る先から、今度は大地の奥底で脈打つ灼熱の鼓動と赤黒い光が立ち上ってくる。"
      },
      {
        speaker: "主人公",
        img: "assets/img/story_07.webp",
        text: "次は溶岩の層か。激しい熱と戦いの気配がする……慎重に、けれど確実に前へ進もう。"
      }
    ],
    4: [
      {
        speaker: "語り部",
        img: "assets/img/story_08.webp",
        text: "灼熱のマグマが渦巻く溶岩層。狂気に呑まれた鍛冶神イグニスを打ち倒したことで、過酷な熱の試練は一つの区切りを迎えた。"
      },
      {
        speaker: "主人公",
        img: "assets/img/story_08.webp",
        text: "すさまじい熱気と、力に取り憑かれた執念だった。……あの鍛冶神も、最初は誰かのために強い武具を打っていたのかもしれない。"
      },
      {
        speaker: "語り部",
        img: "assets/img/story_08.webp",
        text: "極限の力を追い求めるあまり、自らの身体すら紅蓮の炉と化してしまった鍛冶神。その猛攻を退けたことで、主人公の刃と覚悟はさらに研ぎ澄まされていく。"
      },
      {
        speaker: "主人公",
        img: "assets/img/story_08.webp",
        text: "力に呑まれず、自分の意志で立ち上がる。……それが私にできる唯一の戦い方だ。"
      },
      {
        speaker: "語り部",
        img: "assets/img/story_08.webp",
        text: "灼熱の炉を抜けた先に広がるのは、星屑のような魔力粒子が舞う幻想的かつ危険な神秘の領域。"
      },
      {
        speaker: "主人公",
        img: "assets/img/story_08.webp",
        text: "ようやく深淵の中心部に近づいてきた気がする。……もう少しだけ待っていて、必ず辿り着くから。"
      }
    ],
    5: [
      {
        speaker: "語り部",
        img: "assets/img/story_09.webp",
        text: "星屑が舞う神秘の層で、星詠みの幻影ルミナスが甘美な夢を見せる。だが主人公は偽りの安らぎを拒み、現実の戦いを勝ち抜いた。"
      },
      {
        speaker: "主人公",
        img: "assets/img/story_09.webp",
        text: "幻の中で穏やかに微笑む恋人の姿は、あまりにも鮮やかで、心が揺らぎそうになった。……けれど、私が求めているのは夢の中の幻じゃない。"
      },
      {
        speaker: "語り部",
        img: "assets/img/story_09.webp",
        text: "『苦しみも戦いも手放し、美しい夢の中に留まれ』という誘惑は、深淵の中でも特に鋭い刃となって心を試す。それでも主人公は現実の苦難と向き合い続けた。"
      },
      {
        speaker: "主人公",
        img: "assets/img/story_09.webp",
        text: "偽りの幸福に逃げることはしない。現実の大切な人を救うために、私は『古の秘宝』を手に入れる。"
      },
      {
        speaker: "語り部",
        img: "assets/img/story_09.webp",
        text: "幻惑を打ち砕いた冒険者の前に、かつて英霊たちをも阻んだ重厚な騎士の気配が色濃く迫ってくる。"
      },
      {
        speaker: "主人公",
        img: "assets/img/story_09.webp",
        text: "立ちふさがる壁がどれほど高くても、私の決意は揺がない。次へ行く！"
      }
    ],
    6: [
      {
        speaker: "語り部",
        img: "assets/img/story_10.webp",
        text: "奈落の重装騎士クロノスを打ち倒したことで、かつて深淵に挑み散っていった誇り高き戦士の魂が静かに鎮まっていく。"
      },
      {
        speaker: "主人公",
        img: "assets/img/story_10.webp",
        text: "重い一撃だった……けれど、その剣筋には『仲間を救いたい』という強い想いが確かに残っていたように感じる。"
      },
      {
        speaker: "語り部",
        img: "assets/img/story_10.webp",
        text: "秘宝を求めて深淵へ挑み、志半ばで堕ちた騎士の無念。主人公はその重みを受け止めながらも、自らの歩みを止めることはなかった。"
      },
      {
        speaker: "主人公",
        img: "assets/img/story_10.webp",
        text: "この深淵には、多くの想いが沈んでいる。……その重さを背負ってでも、私は最後まで諦めない。"
      },
      {
        speaker: "語り部",
        img: "assets/img/story_10.webp",
        text: "重装騎士の領域を越えると、冷気と神秘の魔力が交錯する深淵のさらなる奥域が広がり始める。"
      },
      {
        speaker: "主人公",
        img: "assets/img/story_10.webp",
        text: "深淵の理が、より濃くなってきた。……ここを越えれば、さらに奥の試練が待っている。"
      }
    ],
    7: [
      {
        speaker: "語り部",
        img: "assets/img/story_11.webp",
        text: "深淵の異質な理を束ねる妖精女王ティターニア。その試練を乗り越えたことで、主人公の歩みは深淵の理そのものをも打ち破りつつあった。"
      },
      {
        speaker: "主人公",
        img: "assets/img/story_11.webp",
        text: "『深淵の理に溶け込めば、もう傷つくことはない』と女王は言った。……でも、私の帰る場所は地上にある。"
      },
      {
        speaker: "語り部",
        img: "assets/img/story_11.webp",
        text: "美しくも冷徹な深淵の生態系を統べる女王。その試練を退けたことは、主人公が深淵に飲まれず『自分自身の意志』を貫き通した証となった。"
      },
      {
        speaker: "主人公",
        img: "assets/img/story_11.webp",
        text: "大切な人が待っている場所へ帰るために、私は私であり続けなければならない。"
      },
      {
        speaker: "語り部",
        img: "assets/img/story_11.webp",
        text: "女王の領域を抜けた先には、再び燃え盛る劫火と魔力が渦巻く最深部手前の戦場が待ち受けている。"
      },
      {
        speaker: "主人公",
        img: "assets/img/story_11.webp",
        text: "秘宝の気配が、すぐ近くで脈打っている……！ 絶対に逃がさない。"
      }
    ],
    8: [
      {
        speaker: "語り部",
        img: "assets/img/story_12.webp",
        text: "すべてを焼き尽くす劫火の古竜アビスドラゴン。激しい炎の嵐を退けたことで、深淵の最奥へと通じる道が目前に迫る。"
      },
      {
        speaker: "主人公",
        img: "assets/img/story_12.webp",
        text: "すべてを灰に変えるほどの劫火だった。……それでも、大切な人を救いたいという想いは、どんな炎にも焼き尽くされなかった。"
      },
      {
        speaker: "語り部",
        img: "assets/img/story_12.webp",
        text: "悠久の時の中で深淵の魔力を糧に肥大化した古竜。多くの挑戦者がその前に散った最後の大きな壁を、主人公は自らの力で切り拓いた。"
      },
      {
        speaker: "主人公",
        img: "assets/img/story_12.webp",
        text: "どんな強大な存在が立ちはだかろうと、私の心は折れない。あと少し、あと少しだけなんだ。"
      },
      {
        speaker: "語り部",
        img: "assets/img/story_12.webp",
        text: "古竜を討ち果たした冒険者の前に、静寂と忘却を司る司祭の気配が深淵の最奥から漂ってくる。"
      },
      {
        speaker: "主人公",
        img: "assets/img/story_12.webp",
        text: "次は忘却の司祭か……どんな言葉で惑わされようと、私は絶対に忘れない。"
      }
    ],
    9: [
      {
        speaker: "語り部",
        img: "assets/img/story_13.webp",
        text: "『苦しみも記憶も忘れれば楽になれる』と囁く忘却の司祭ノクス。主人公はその誘惑を振り払い、大切な記憶を守り抜いて勝利を掴んだ。"
      },
      {
        speaker: "主人公",
        img: "assets/img/story_13.webp",
        text: "忘れることなんて、絶対にできない。一緒に過ごした時間も、この痛みも、すべてが私をここまで連れてきてくれたんだから！"
      },
      {
        speaker: "語り部",
        img: "assets/img/story_13.webp",
        text: "想いを抱くからこそ人は傷つき、苦しむ。だがその想いこそが、絶望の奈落で前へ進む力となる。主人公はその答えを戦いの中で示した。"
      },
      {
        speaker: "主人公",
        img: "assets/img/story_13.webp",
        text: "懐の写真が、まるで私の背中を押してくれているようだ。……行くよ、最後の戦いだ。"
      },
      {
        speaker: "語り部",
        img: "assets/img/story_13.webp",
        text: "忘却の闇を打ち破った先に広がるのは、ついに辿り着いた最奥の聖域――『深淵の主』の待つ場所だった。"
      },
      {
        speaker: "主人公",
        img: "assets/img/story_13.webp",
        text: "ついにここまで来た……！ 絶対に『古の秘宝』を手に入れてみせる。"
      }
    ]
  },

  endingStory: [
    {
      speaker: "深淵の主・アビスコア",
      img: "assets/img/story_13.webp",
      text: "……ようこそ、地上の栄光を背負いし迷い人よ。数多の剣も、数多の呪文も、数多の祈りも、すべてこの奈落の底へと沈んできた。"
    },
    {
      speaker: "深淵の主・アビスコア",
      img: "assets/img/story_13.webp",
      text: "お前が求める『古の秘宝』とは、ただの万能の薬ではない。己が抱える痛みと執着を、この深淵の重みに耐え抜いて証明した者にのみ開かれる扉の鍵だ。"
    },
    {
      speaker: "主人公",
      img: "assets/img/story_14.webp",
      text: "痛みも、絶望も、この深淵で何度も味わってきた。……それでも私は、大切な人を救うという想いだけは一度も手放さなかった！"
    },
    {
      speaker: "深淵の主・アビスコア",
      img: "assets/img/story_14.webp",
      text: "願うことは易く、貫くことは苛烈。……恋人を救いたいと願うその火が、本物の炎か、それともただの儚い妄執か。この最奥の場で試してやろう！"
    },
    {
      speaker: "語り部",
      img: "assets/img/story_14.webp",
      text: "深淵の主アビスコアの言葉とともに、最奥の聖域が凄まじい魔力と重圧に包まれる。だが主人公は怯むことなく刃を構え、英霊たちの記憶とともに最後の一撃を放った。"
    },
    {
      speaker: "主人公",
      img: "assets/img/story_14.webp",
      text: "行くぞ……！ 絶対に負けない、絶対にここで終わらない！"
    },
    {
      speaker: "深淵の主・アビスコア",
      img: "assets/img/story_14.webp",
      text: "……見事だ。絶望の底でなお、人の想いがこれほどの光を放つとはな。……秘宝の封印は解かれた。お前の覚悟、確かに受け取ったぞ……！"
    },
    {
      speaker: "語り部",
      img: "assets/img/story_14.webp",
      text: "深淵の主が静かに光へと溶け去った瞬間、奈落の最奥に穏やかな静寂が訪れ、まばゆい輝きとともに伝説の『古の秘宝』が姿を現す。"
    },
    {
      speaker: "主人公",
      img: "assets/img/story_14.webp",
      text: "ついに……手に入れたんだ。『古の秘宝』だ！ 長かった……本当に長かったけれど、これで恋人を救える……！"
    },
    {
      speaker: "語り部",
      img: "assets/img/story_15.webp",
      text: "秘宝から放たれる温かな光は、深淵の傷と疲れを癒やし、懐に残された『恋人の写真』をも優しく照らし出す。"
    },
    {
      speaker: "主人公",
      img: "assets/img/story_15.webp",
      text: "写真の中の笑顔に、ようやく胸を張って会いに行ける。……待っていて、今すぐ地上へ戻って、必ず君を救ってみせるから！"
    },
    {
      speaker: "語り部",
      img: "assets/img/story_15.webp",
      text: "伝説の秘宝を手にし、愛する人を救う確かな希望を繋いだことで、S級冒険者の深淵の旅はひとつの大きな結末を迎えた。"
    },
    {
      speaker: "語り部",
      img: "assets/img/story_15.webp",
      text: "しかし『深淵の奈落』の底は果てしなく、さらなる魔力と強敵が潜む未知の領域が今も暗闇の奥で脈打ち続けている。"
    },
    {
      speaker: "主人公",
      img: "assets/img/story_15.webp",
      text: "まずは地上へ帰り、大切な人を救う。……そしてまた必要とあらば、私は何度でもこの深淵の限界に挑み続けよう！"
    }
  ]
};
