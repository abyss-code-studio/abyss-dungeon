/* =========================================================
   abyss -深淵のダンジョン- 主人公10職業マスタデータ（v3.0 完全数値版）
   10職業（パッシブ4種＋通常1＋スキル8種） / jobTiers / jobTierSkills / buildsByRole
========================================================= */
(function () {
  if (!window.ABYSS_DATA) {
    window.ABYSS_DATA = {};
  }
  window.ABYSS_DATA.jobs = [
  {
    "id": "blade",
    "name": "ブレイドマスター",
    "role": "近接アタッカー",
    "desc": "連撃と会心に優れた王道の剣士。軽装と剣を操り手数で圧倒する。",
    "lore": "深淵の剣術流派「風刃円舞」を継承する近接剣士。流れるような剣捌きで先手を取る。",
    "soundNote": "鋭い金属斬撃音と風切音・リズミカルな連撃SEを主軸とする。",
    "equipHint": "物理武器（片手・両手） / 軽装（盾不可）",
    "weaponCategory": "physical",
    "armorType": "light",
    "allowShield": false,
    "allowLightShield": false,
    "allowHeavyShield": false,
    "allowStaff": false,
    "baseHp": 125,
    "baseMp": 40,
    "baseAtk": 24,
    "baseDef": 12,
    "spd": 1.15,
    "skills": [
      "疾風斬",
      "乱舞剣"
    ],
    "normalAttack": {
      "name": "通常攻撃",
      "elem": "none",
      "scale": "S",
      "shape": "single",
      "fxId": "fx_norm_phys",
      "desc": "【無】ATK100%単体物理攻撃。"
    },
    "passives": [
      {
        "lv": 1,
        "name": "風刃の構え",
        "desc": "常時、攻撃速度+8%・移動速度+5%。"
      },
      {
        "lv": 30,
        "name": "連撃の極意",
        "desc": "連続ヒットごとに会心率+5%（最大+25%・上限75%）。"
      },
      {
        "lv": 50,
        "name": "研ぎ澄まされし刃",
        "desc": "常時、防御貫通+10%（上限70%）。"
      },
      {
        "lv": 70,
        "name": "斬閃共鳴",
        "desc": "会心発生時、前方直線へATK80%の斬撃波を追加発動。"
      }
    ],
    "skillTree": [
      {
        "lv": 1,
        "name": "疾風斬",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "mp": 8,
        "ct": 3.0,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_h_blade_1",
        "desc": "【無】ATK145%単体斬撃。命中時に会心率+5%(4秒)。"
      },
      {
        "lv": 3,
        "name": "乱舞剣",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "mp": 16,
        "ct": 4.5,
        "scale": "M",
        "shape": "multihit",
        "fxId": "fx_h_blade_2",
        "desc": "【無】周囲へATK85%×3連撃（計255%）。"
      },
      {
        "lv": 8,
        "name": "心眼の構え",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "mp": 14,
        "ct": 8.0,
        "scale": "S",
        "shape": "circle",
        "fxId": "fx_h_blade_3",
        "desc": "【無/バフ】6秒間、自身の会心率+20%・攻速+15%。"
      },
      {
        "lv": 15,
        "name": "絶空・秘剣閃",
        "type": "特殊",
        "category": "special",
        "elem": "none",
        "mp": 28,
        "ct": 9.5,
        "scale": "M",
        "shape": "cone",
        "fxId": "fx_h_blade_4",
        "desc": "【無】前方扇状へATK340%斬撃＋防御20%貫通。"
      },
      {
        "lv": 30,
        "name": "旋風烈華",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "mp": 24,
        "ct": 6.5,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_h_blade_5",
        "desc": "【無】周囲円形へATK110%×3連撃（計330%）。"
      },
      {
        "lv": 50,
        "name": "神速居合・抜刀",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "mp": 36,
        "ct": 10.5,
        "scale": "M",
        "shape": "line",
        "fxId": "fx_h_blade_6",
        "desc": "【無】直線貫通ATK420%斬撃＋会心率+25%補正。"
      },
      {
        "lv": 75,
        "name": "深淵断ちの剣舞",
        "type": "特殊",
        "category": "special",
        "elem": "none",
        "mp": 44,
        "ct": 12.0,
        "scale": "M",
        "shape": "multihit",
        "fxId": "fx_h_blade_7",
        "desc": "【無】周囲へATK75%×7連撃（計525%）。"
      },
      {
        "lv": 100,
        "name": "天翔・無限剣域",
        "type": "奥義",
        "category": "ult",
        "elem": "none",
        "mp": 0,
        "ct": 15.0,
        "scale": "L",
        "shape": "scatter",
        "fxId": "fx_h_blade_8",
        "desc": "【無】全域へATK95%×7連撃（計665%）＋必中・防御30%貫通。"
      }
    ]
  },
  {
    "id": "berserker",
    "name": "バーサーカー",
    "role": "近接アタッカー",
    "desc": "残HPが減るほど攻撃力が跳ね上がる狂戦士。豪快な範囲攻撃を得意とする。",
    "lore": "限界を超えた闘志を力に変える破滅の戦士。傷を恐れない猛攻で敵陣を粉砕する。",
    "soundNote": "重低音の打撃SEと咆哮・怒りの鼓動エフェクト音を採用。",
    "equipHint": "物理武器（片手・両手） / 重装（盾不可）",
    "weaponCategory": "physical",
    "armorType": "heavy",
    "allowShield": false,
    "allowLightShield": false,
    "allowHeavyShield": false,
    "allowStaff": false,
    "baseHp": 145,
    "baseMp": 30,
    "baseAtk": 28,
    "baseDef": 11,
    "spd": 1.05,
    "skills": [
      "血気解放",
      "大旋風"
    ],
    "normalAttack": {
      "name": "通常攻撃",
      "elem": "none",
      "scale": "S",
      "shape": "single",
      "fxId": "fx_norm_phys",
      "desc": "【無】ATK100%単体物理攻撃。"
    },
    "passives": [
      {
        "lv": 1,
        "name": "闘争本能",
        "desc": "常時、最大HP+10%・基本ATK+5%。"
      },
      {
        "lv": 30,
        "name": "背水の闘気",
        "desc": "自身HP1%減少ごとにATK+0.8%。"
      },
      {
        "lv": 50,
        "name": "剛腕の衝撃",
        "desc": "常時、範囲攻撃（M/L）の与ダメージ+15%。"
      },
      {
        "lv": 70,
        "name": "不屈の暴走",
        "desc": "敵撃破時に5秒間、ATK+20%・攻速+15%。"
      }
    ],
    "skillTree": [
      {
        "lv": 1,
        "name": "血気解放",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "mp": 8,
        "ct": 3.5,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_h_ber_1",
        "desc": "【無】ATK160%重撃。自身HP10%減毎に威力+8%加算。"
      },
      {
        "lv": 3,
        "name": "大旋風",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "mp": 16,
        "ct": 5.0,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_h_ber_2",
        "desc": "【無】周囲円形へATK230%打撃＋ノックバック。"
      },
      {
        "lv": 8,
        "name": "修羅の咆哮",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "mp": 14,
        "ct": 9.0,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_h_ber_3",
        "desc": "【無/バフ】8秒間ATK+25%。周囲に気絶(1.2秒/ボス0.5秒)。"
      },
      {
        "lv": 15,
        "name": "破滅の断頭撃",
        "type": "特殊",
        "category": "special",
        "elem": "none",
        "mp": 26,
        "ct": 10.0,
        "scale": "M",
        "shape": "cone",
        "fxId": "fx_h_ber_4",
        "desc": "【無】前方扇状へATK380%重撃＋防破(DEF-25%/6秒・ボス-15%)。"
      },
      {
        "lv": 30,
        "name": "ブラッド・クリーブ",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "mp": 22,
        "ct": 7.0,
        "scale": "M",
        "shape": "cone",
        "fxId": "fx_h_ber_5",
        "desc": "【無】前方扇状ATK310%斬撃。失HP1%毎威力+0.8%。"
      },
      {
        "lv": 50,
        "name": "狂戦士の逆鱗",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "mp": 30,
        "ct": 12.0,
        "scale": "S",
        "shape": "circle",
        "fxId": "fx_h_ber_6",
        "desc": "【無/バフ】8秒間、自身ATK+35%・攻速+20%・被ダメ+10%。"
      },
      {
        "lv": 75,
        "name": "奈落粉砕撃",
        "type": "特殊",
        "category": "special",
        "elem": "none",
        "mp": 42,
        "ct": 12.5,
        "scale": "M",
        "shape": "line",
        "fxId": "fx_h_ber_7",
        "desc": "【無】直線貫通ATK510%衝撃波＋防破(6秒)。"
      },
      {
        "lv": 100,
        "name": "終末のバーサーク",
        "type": "奥義",
        "category": "ult",
        "elem": "none",
        "mp": 0,
        "ct": 16.0,
        "scale": "L",
        "shape": "circle",
        "fxId": "fx_h_ber_8",
        "desc": "【無】極大円形へATK680%重撃＋HP15%吸収。"
      }
    ]
  },
  {
    "id": "pyro",
    "name": "パイロマンサー",
    "role": "魔力系",
    "desc": "灼熱の炎魔法で敵集団を焼き払う魔導士。高い瞬間火力を誇る。",
    "lore": "深淵に脈打つ業火の理を操る炎の魔導士。紅蓮の閃光が闇を照らし焼く。",
    "soundNote": "爆ぜる炎のパチパチ音と重厚な爆発魔法SEを強調。",
    "equipHint": "魔導武器（片手・両手） / 布（盾不可）",
    "weaponCategory": "magic",
    "armorType": "cloth",
    "allowShield": false,
    "allowLightShield": false,
    "allowHeavyShield": false,
    "allowStaff": true,
    "baseHp": 95,
    "baseMp": 85,
    "baseAtk": 30,
    "baseDef": 8,
    "spd": 1.0,
    "skills": [
      "業火弾",
      "メテオフレア"
    ],
    "normalAttack": {
      "name": "通常攻撃",
      "elem": "fire",
      "scale": "S",
      "shape": "single",
      "fxId": "fx_norm_magic",
      "desc": "【火】魔力100%単体魔力弾。"
    },
    "passives": [
      {
        "lv": 1,
        "name": "炎の素養",
        "desc": "常時、火属性与ダメージ+10%。"
      },
      {
        "lv": 30,
        "name": "延焼の理",
        "desc": "火傷状態の敵への炎属性ダメージ+30%。"
      },
      {
        "lv": 50,
        "name": "紅蓮の詠唱",
        "desc": "常時、スキルCT-10%。"
      },
      {
        "lv": 70,
        "name": "起爆連鎖",
        "desc": "火傷状態の敵を撃破時、周囲円形へ魔力90%の炎爆発。"
      }
    ],
    "skillTree": [
      {
        "lv": 1,
        "name": "業火弾",
        "type": "通常",
        "category": "normal",
        "elem": "fire",
        "mp": 8,
        "ct": 3.0,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_h_pyro_1",
        "desc": "【火】魔力155%火球＋火傷1層(6秒/ボス係数0.5)。"
      },
      {
        "lv": 3,
        "name": "メテオフレア",
        "type": "通常",
        "category": "normal",
        "elem": "fire",
        "mp": 16,
        "ct": 5.5,
        "scale": "M",
        "shape": "scatter",
        "fxId": "fx_h_pyro_2",
        "desc": "【火】小円5発散布・計魔力260%爆炎＋火傷1層(6秒)。"
      },
      {
        "lv": 8,
        "name": "紅蓮の魔陣",
        "type": "通常",
        "category": "normal",
        "elem": "fire",
        "mp": 20,
        "ct": 8.5,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_h_pyro_3",
        "desc": "【火】周囲円形へ魔力220%＋火傷2層(6秒)。"
      },
      {
        "lv": 15,
        "name": "終焉の劫火",
        "type": "特殊",
        "category": "special",
        "elem": "fire",
        "mp": 34,
        "ct": 10.5,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_h_pyro_4",
        "desc": "【火】広域円形へ魔力390%炎ダメ。火傷敵へ威力+30%。"
      },
      {
        "lv": 30,
        "name": "イグニス・ランス",
        "type": "通常",
        "category": "normal",
        "elem": "fire",
        "mp": 26,
        "ct": 6.5,
        "scale": "M",
        "shape": "line",
        "fxId": "fx_h_pyro_5",
        "desc": "【火】直線貫通魔力320%火槍＋防御20%貫通。"
      },
      {
        "lv": 50,
        "name": "サラマンダー・バースト",
        "type": "通常",
        "category": "normal",
        "elem": "fire",
        "mp": 38,
        "ct": 10.0,
        "scale": "M",
        "shape": "cone",
        "fxId": "fx_h_pyro_6",
        "desc": "【火】前方扇状へ魔力440%爆撃＋火傷2層(6秒)。"
      },
      {
        "lv": 75,
        "name": "煉獄の業火輪",
        "type": "特殊",
        "category": "special",
        "elem": "fire",
        "mp": 48,
        "ct": 12.5,
        "scale": "M",
        "shape": "scatter",
        "fxId": "fx_h_pyro_7",
        "desc": "【火】多重炎柱6発・計魔力540%＋火傷3層(6秒)。"
      },
      {
        "lv": 100,
        "name": "アビス・インフェルノ",
        "type": "奥義",
        "category": "ult",
        "elem": "fire",
        "mp": 0,
        "ct": 16.0,
        "scale": "L",
        "shape": "scatter",
        "fxId": "fx_h_pyro_8",
        "desc": "【火】全域メテオ8発・計魔力700%＋火傷3層(8秒)。"
      }
    ]
  },
  {
    "id": "frost",
    "name": "フロストウィザード",
    "role": "魔力系",
    "desc": "氷結と減速魔法で戦場を支配する魔導士。安定した範囲制圧が可能。",
    "lore": "極寒の魔力を紡ぎ、熱と動きを奪う氷結魔導士。静寂の氷刃が敵を貫く。",
    "soundNote": "澄んだ氷晶のチャイム音と冷気の吹雪SEを使用。",
    "equipHint": "魔導武器（片手・両手） / 布（盾不可）",
    "weaponCategory": "magic",
    "armorType": "cloth",
    "allowShield": false,
    "allowLightShield": false,
    "allowHeavyShield": false,
    "allowStaff": true,
    "baseHp": 100,
    "baseMp": 80,
    "baseAtk": 27,
    "baseDef": 9,
    "spd": 1.0,
    "skills": [
      "氷槍",
      "絶対零域"
    ],
    "normalAttack": {
      "name": "通常攻撃",
      "elem": "ice",
      "scale": "S",
      "shape": "single",
      "fxId": "fx_norm_magic",
      "desc": "【氷】魔力100%単体魔力弾。"
    },
    "passives": [
      {
        "lv": 1,
        "name": "冷気の素養",
        "desc": "常時、氷属性与ダメージ+10%。"
      },
      {
        "lv": 30,
        "name": "凍気浸透",
        "desc": "攻撃命中ごとに敵へ減速（移動/攻速-15%・5秒）。"
      },
      {
        "lv": 50,
        "name": "氷晶の理",
        "desc": "常時、スキルMP消費量-15%。"
      },
      {
        "lv": 70,
        "name": "零度処刑",
        "desc": "凍結状態の敵への会心ダメージ+50%（上限350%）。"
      }
    ],
    "skillTree": [
      {
        "lv": 1,
        "name": "氷槍",
        "type": "通常",
        "category": "normal",
        "elem": "ice",
        "mp": 8,
        "ct": 3.0,
        "scale": "S",
        "shape": "line",
        "fxId": "fx_h_frost_1",
        "desc": "【氷】直線魔力150%氷槍＋減速(5秒)。"
      },
      {
        "lv": 3,
        "name": "絶対零域",
        "type": "通常",
        "category": "normal",
        "elem": "ice",
        "mp": 16,
        "ct": 5.5,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_h_frost_2",
        "desc": "【氷】周囲円形へ魔力240%＋減速(5秒)・30%凍結(2秒)。"
      },
      {
        "lv": 8,
        "name": "氷晶の障壁",
        "type": "通常",
        "category": "normal",
        "elem": "ice",
        "mp": 18,
        "ct": 10.0,
        "scale": "S",
        "shape": "circle",
        "fxId": "fx_h_frost_3",
        "desc": "【氷/バフ】8秒間、自身被ダメ-20%＋最大HP10%結界。"
      },
      {
        "lv": 15,
        "name": "コキュートス",
        "type": "特殊",
        "category": "special",
        "elem": "ice",
        "mp": 32,
        "ct": 10.5,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_h_frost_4",
        "desc": "【氷】広域円形へ魔力360%＋確定凍結(2.0秒/ボス0.8秒)。"
      },
      {
        "lv": 30,
        "name": "ダイアモンド・ダスト",
        "type": "通常",
        "category": "normal",
        "elem": "ice",
        "mp": 26,
        "ct": 7.0,
        "scale": "M",
        "shape": "scatter",
        "fxId": "fx_h_frost_5",
        "desc": "【氷】氷晶5発散布・計魔力290%＋減速(6秒)。"
      },
      {
        "lv": 50,
        "name": "グレイシャル・ピラー",
        "type": "通常",
        "category": "normal",
        "elem": "ice",
        "mp": 36,
        "ct": 10.0,
        "scale": "M",
        "shape": "line",
        "fxId": "fx_h_frost_6",
        "desc": "【氷】直線貫通魔力410%氷柱。凍結敵へ会心ダメ+50%。"
      },
      {
        "lv": 75,
        "name": "永久凍土の領域",
        "type": "特殊",
        "category": "special",
        "elem": "ice",
        "mp": 46,
        "ct": 12.5,
        "scale": "M",
        "shape": "cone",
        "fxId": "fx_h_frost_7",
        "desc": "【氷】前方扇状へ魔力510%＋凍結(2.0秒)＆減速(6秒)。"
      },
      {
        "lv": 100,
        "name": "ゼロ・アブソリュート",
        "type": "奥義",
        "category": "ult",
        "elem": "ice",
        "mp": 0,
        "ct": 16.0,
        "scale": "L",
        "shape": "scatter",
        "fxId": "fx_h_frost_8",
        "desc": "【氷】全域氷柱8発・計魔力660%＋凍結(2.5秒)＋防破(6秒)。"
      }
    ]
  },
  {
    "id": "aegis",
    "name": "アイギスナイト",
    "role": "タンク・防御系",
    "desc": "盾と重装を纏い、敵の攻撃を引き受ける守護者。高い耐久と反撃を持つ。",
    "lore": "仲間を守る盾となる重装騎士。いかなる猛攻も鋼と信仰で受け止める。",
    "soundNote": "重厚な盾の衝突音と金属アーマーの重みあるSE。",
    "equipHint": "物理武器（片手時：小盾・大盾可） / 重装",
    "weaponCategory": "physical",
    "armorType": "heavy",
    "allowShield": true,
    "allowLightShield": true,
    "allowHeavyShield": true,
    "allowStaff": false,
    "baseHp": 175,
    "baseMp": 35,
    "baseAtk": 17,
    "baseDef": 24,
    "spd": 0.92,
    "skills": [
      "聖盾守護",
      "シールドバッシュ"
    ],
    "normalAttack": {
      "name": "通常攻撃",
      "elem": "none",
      "scale": "S",
      "shape": "single",
      "fxId": "fx_norm_phys",
      "desc": "【無】ATK100%単体物理攻撃。"
    },
    "passives": [
      {
        "lv": 1,
        "name": "守護の心得",
        "desc": "常時、DEF+12%・ヘイト+50%。"
      },
      {
        "lv": 30,
        "name": "鉄壁の誓い",
        "desc": "常時、ヘイト+100%・受けるダメージ-15%。"
      },
      {
        "lv": 50,
        "name": "不屈の聖鎧",
        "desc": "常時、PT全員のDEF+10%。"
      },
      {
        "lv": 70,
        "name": "守護反射陣",
        "desc": "被弾時にDEF80%相当の聖属性反撃＋PTへ最大HP5%結界(4秒)。"
      }
    ],
    "skillTree": [
      {
        "lv": 1,
        "name": "聖盾守護",
        "type": "通常",
        "category": "normal",
        "elem": "holy",
        "mp": 8,
        "ct": 6.0,
        "scale": "S",
        "shape": "circle",
        "fxId": "fx_h_aegis_1",
        "desc": "【聖/バフ】6秒間、自身DEF+30%・被ダメ-15%・ヘイト+100%。"
      },
      {
        "lv": 3,
        "name": "シールドバッシュ",
        "type": "通常",
        "category": "normal",
        "elem": "holy",
        "mp": 14,
        "ct": 5.0,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_h_aegis_2",
        "desc": "【聖】DEF180%盾強打＋気絶(1.2秒/ボス0.5秒)・ヘイト+50%。"
      },
      {
        "lv": 8,
        "name": "守護者の誓い",
        "type": "通常",
        "category": "normal",
        "elem": "holy",
        "mp": 18,
        "ct": 10.0,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_h_aegis_3",
        "desc": "【聖/バフ】8秒間、PT全員被ダメ-20%・自身DEF+20%。"
      },
      {
        "lv": 15,
        "name": "不落の聖域",
        "type": "特殊",
        "category": "special",
        "elem": "holy",
        "mp": 28,
        "ct": 12.0,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_h_aegis_4",
        "desc": "【聖/結界】8秒間、PT全体に最大HP15%結界＋反撃DEF100%。"
      },
      {
        "lv": 30,
        "name": "イージス・カウンター",
        "type": "通常",
        "category": "normal",
        "elem": "holy",
        "mp": 22,
        "ct": 7.5,
        "scale": "M",
        "shape": "cone",
        "fxId": "fx_h_aegis_5",
        "desc": "【聖】前方扇状DEF220%打撃＋6秒間被弾時DEF140%反撃。"
      },
      {
        "lv": 50,
        "name": "城塞の鉄壁",
        "type": "通常",
        "category": "normal",
        "elem": "holy",
        "mp": 32,
        "ct": 12.0,
        "scale": "S",
        "shape": "circle",
        "fxId": "fx_h_aegis_6",
        "desc": "【聖/バフ】8秒間、自身DEF+50%・被ダメ-30%・ヘイト+150%。"
      },
      {
        "lv": 75,
        "name": "聖光防壁陣",
        "type": "特殊",
        "category": "special",
        "elem": "holy",
        "mp": 42,
        "ct": 13.0,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_h_aegis_7",
        "desc": "【聖/結界】10秒間、PT全体に最大HP25%結界＋DEF+20%。"
      },
      {
        "lv": 100,
        "name": "神盾・アルカディア",
        "type": "奥義",
        "category": "ult",
        "elem": "holy",
        "mp": 0,
        "ct": 16.0,
        "scale": "L",
        "shape": "circle",
        "fxId": "fx_h_aegis_8",
        "desc": "【聖/極意】8秒間、PT全員被ダメ-50%軽減＋被弾時DEF200%反撃。"
      }
    ]
  },
  {
    "id": "rogue",
    "name": "シャドウローグ",
    "role": "回避系",
    "desc": "高い回避率と素早い動きで翻弄し、急所突きやカウンターを放つ。",
    "lore": "闇影に溶け込み、死角から急所を貫く機敏な遊撃手。翻弄の技に長ける。",
    "soundNote": "素早いステップ音と短剣の鋭い連撃SE。",
    "equipHint": "物理武器（片手・両手） / 軽装（盾不可）",
    "weaponCategory": "physical",
    "armorType": "light",
    "allowShield": false,
    "allowLightShield": false,
    "allowHeavyShield": false,
    "allowStaff": false,
    "baseHp": 115,
    "baseMp": 45,
    "baseAtk": 23,
    "baseDef": 11,
    "spd": 1.3,
    "skills": [
      "影縫い",
      "急襲連撃"
    ],
    "normalAttack": {
      "name": "通常攻撃",
      "elem": "none",
      "scale": "S",
      "shape": "single",
      "fxId": "fx_norm_phys",
      "desc": "【無】ATK100%単体物理攻撃。"
    },
    "passives": [
      {
        "lv": 1,
        "name": "疾風の脚",
        "desc": "常時、移動速度+10%・回避率+8%（上限65%）。"
      },
      {
        "lv": 30,
        "name": "見切りの歩法",
        "desc": "常時、回避率+20%・回避成功時にATK120%確定反撃。"
      },
      {
        "lv": 50,
        "name": "急所見抜き",
        "desc": "常時、会心ダメージ+25%（上限350%）。"
      },
      {
        "lv": 70,
        "name": "死角の牙",
        "desc": "常時、ヘイト発生量-60%・会心率+15%。"
      }
    ],
    "skillTree": [
      {
        "lv": 1,
        "name": "影縫い",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "mp": 8,
        "ct": 3.5,
        "scale": "S",
        "shape": "line",
        "fxId": "fx_h_rogue_1",
        "desc": "【無】直線ATK140%短剣投擲＋減速(5秒)。"
      },
      {
        "lv": 3,
        "name": "急襲連撃",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "mp": 15,
        "ct": 4.5,
        "scale": "S",
        "shape": "multihit",
        "fxId": "fx_h_rogue_2",
        "desc": "【無】ATK90%×3連撃（計270%）・ヘイト-40%。"
      },
      {
        "lv": 8,
        "name": "幻影分身",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "mp": 16,
        "ct": 9.0,
        "scale": "S",
        "shape": "circle",
        "fxId": "fx_h_rogue_3",
        "desc": "【無/バフ】6秒間、回避率+25%(上限65%)・攻速+15%。"
      },
      {
        "lv": 15,
        "name": "無影暗殺陣",
        "type": "特殊",
        "category": "special",
        "elem": "none",
        "mp": 28,
        "ct": 9.5,
        "scale": "M",
        "shape": "multihit",
        "fxId": "fx_h_rogue_4",
        "desc": "【無】ATK175%×2連撃（計350%）・会心率+30%。"
      },
      {
        "lv": 30,
        "name": "シャドウ・ステップ",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "mp": 20,
        "ct": 6.5,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_h_rogue_5",
        "desc": "【無】ATK310%奇襲撃＋会心率+20%。"
      },
      {
        "lv": 50,
        "name": "クリティカル・エッジ",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "mp": 30,
        "ct": 8.5,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_h_rogue_6",
        "desc": "【無】ATK390%急所撃＋会心ダメ+50%。"
      },
      {
        "lv": 75,
        "name": "ファントム・ラッシュ",
        "type": "特殊",
        "category": "special",
        "elem": "none",
        "mp": 40,
        "ct": 11.5,
        "scale": "M",
        "shape": "multihit",
        "fxId": "fx_h_rogue_7",
        "desc": "【無】ATK85%×6連撃（計510%）＋1.0秒不死。"
      },
      {
        "lv": 100,
        "name": "深淵の影法師",
        "type": "奥義",
        "category": "ult",
        "elem": "none",
        "mp": 0,
        "ct": 15.0,
        "scale": "L",
        "shape": "multihit",
        "fxId": "fx_h_rogue_8",
        "desc": "【無】1.5秒不死＋ATK105%×6連撃（計630%）＋確定会心。"
      }
    ]
  },
  {
    "id": "priest",
    "name": "セイントプリースト",
    "role": "ヒーラー・プリースト系",
    "desc": "味方のHP回復や状態異常解除を担う支援の要。長期戦の安定感を高める。",
    "lore": "深淵の闇に光の祈りを捧げる聖職者。傷ついた仲間を癒やし前線を支える。",
    "soundNote": "柔らかな鐘の音と神聖な光のチャイムSE。",
    "equipHint": "魔導武器（片手杖・メイス時：小盾可） / 布",
    "weaponCategory": "magic",
    "armorType": "cloth",
    "allowShield": true,
    "allowLightShield": true,
    "allowHeavyShield": false,
    "allowStaff": true,
    "baseHp": 115,
    "baseMp": 90,
    "baseAtk": 15,
    "baseDef": 13,
    "spd": 1.0,
    "skills": [
      "聖なる癒やし",
      "全体治癒"
    ],
    "normalAttack": {
      "name": "通常攻撃",
      "elem": "holy",
      "scale": "S",
      "shape": "single",
      "fxId": "fx_norm_magic",
      "desc": "【聖】魔力100%単体魔力弾。"
    },
    "passives": [
      {
        "lv": 1,
        "name": "聖光の加護",
        "desc": "常時、与回復量+12%。"
      },
      {
        "lv": 30,
        "name": "慈愛の祈祷",
        "desc": "回復魔法の対象にDEF+15%（5秒）を付与。"
      },
      {
        "lv": 50,
        "name": "聖女の祈り",
        "desc": "常時、MP自然回復量+20%。"
      },
      {
        "lv": 70,
        "name": "過剰聖壁",
        "desc": "最大HPを超過した回復分を最大HP20%まで結界化（6秒）。"
      }
    ],
    "skillTree": [
      {
        "lv": 1,
        "name": "聖なる癒やし",
        "type": "通常",
        "category": "normal",
        "elem": "holy",
        "mp": 8,
        "ct": 3.5,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_h_priest_1",
        "desc": "【聖/回復】最傷の味方1人のHPを魔力200%相当回復。"
      },
      {
        "lv": 3,
        "name": "全体治癒",
        "type": "通常",
        "category": "normal",
        "elem": "holy",
        "mp": 18,
        "ct": 6.0,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_h_priest_2",
        "desc": "【聖/回復】PT全員のHPを魔力140%相当回復。"
      },
      {
        "lv": 8,
        "name": "浄化の聖光",
        "type": "通常",
        "category": "normal",
        "elem": "holy",
        "mp": 16,
        "ct": 8.5,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_h_priest_3",
        "desc": "【聖/支援】PT全員の異常1種解除＋5秒間DEF+15%。"
      },
      {
        "lv": 15,
        "name": "女神の福音",
        "type": "特殊",
        "category": "special",
        "elem": "holy",
        "mp": 34,
        "ct": 11.0,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_h_priest_4",
        "desc": "【聖/回復】PT全員魔力220%回復＋リジェネ(HP4%/6秒)。"
      },
      {
        "lv": 30,
        "name": "ホーリー・サークル",
        "type": "通常",
        "category": "normal",
        "elem": "holy",
        "mp": 26,
        "ct": 9.0,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_h_priest_5",
        "desc": "【聖/回復】8秒間、PT全員へリジェネ(毎秒HP5%)。"
      },
      {
        "lv": 50,
        "name": "セイント・ブレッシング",
        "type": "通常",
        "category": "normal",
        "elem": "holy",
        "mp": 36,
        "ct": 12.0,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_h_priest_6",
        "desc": "【聖/バフ】10秒間、PT全員のATK+15%・DEF+20%。"
      },
      {
        "lv": 75,
        "name": "リザレクション・ライト",
        "type": "特殊",
        "category": "special",
        "elem": "holy",
        "mp": 48,
        "ct": 14.0,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_h_priest_7",
        "desc": "【聖/蘇生】戦闘不能の味方1人をHP100%即蘇生＋全異常解除。"
      },
      {
        "lv": 100,
        "name": "アルカディアの奇跡",
        "type": "奥義",
        "category": "ult",
        "elem": "holy",
        "mp": 0,
        "ct": 16.0,
        "scale": "L",
        "shape": "circle",
        "fxId": "fx_h_priest_8",
        "desc": "【聖/極意】PT全員HP100%全回復＋全異常解除＋最大HP20%結界(6秒)。"
      }
    ]
  },
  {
    "id": "reaper",
    "name": "ブラッドリーパー",
    "role": "吸収系",
    "desc": "与えたダメージの一部をHPやMPへ還元する吸血の使い手。粘り強い。",
    "lore": "生命力を吸い取り自らの糧とする血の刈り手。過酷な階層でも倒れない。",
    "soundNote": "深みのある鎌の斬撃音と生命吸収の波動SE。",
    "equipHint": "物理武器（片手・両手） / 軽装（盾不可）",
    "weaponCategory": "physical",
    "armorType": "light",
    "allowShield": false,
    "allowLightShield": false,
    "allowHeavyShield": false,
    "allowStaff": false,
    "baseHp": 130,
    "baseMp": 50,
    "baseAtk": 23,
    "baseDef": 13,
    "spd": 1.08,
    "skills": [
      "血吸の一撃",
      "魂刈り"
    ],
    "normalAttack": {
      "name": "通常攻撃",
      "elem": "none",
      "scale": "S",
      "shape": "single",
      "fxId": "fx_norm_phys",
      "desc": "【無】ATK100%単体物理攻撃。"
    },
    "passives": [
      {
        "lv": 1,
        "name": "血の渇望",
        "desc": "与ダメージの5%を常時HP吸収。"
      },
      {
        "lv": 30,
        "name": "渇血の契約",
        "desc": "与ダメージの10%を常時HP吸収（P1と加算で計15%）。"
      },
      {
        "lv": 50,
        "name": "鮮血の刃",
        "desc": "常時、闇属性与ダメージ+15%。"
      },
      {
        "lv": 70,
        "name": "処刑の鎌",
        "desc": "HP30%以下の敵への与ダメージ+45%。"
      }
    ],
    "skillTree": [
      {
        "lv": 1,
        "name": "血吸の一撃",
        "type": "通常",
        "category": "normal",
        "elem": "dark",
        "mp": 8,
        "ct": 3.0,
        "scale": "S",
        "shape": "drain",
        "fxId": "fx_h_reaper_1",
        "desc": "【闇】ATK150%斬撃＋HP12%吸収。"
      },
      {
        "lv": 3,
        "name": "魂刈り",
        "type": "通常",
        "category": "normal",
        "elem": "dark",
        "mp": 16,
        "ct": 5.0,
        "scale": "M",
        "shape": "cone",
        "fxId": "fx_h_reaper_2",
        "desc": "【闇】前方扇状ATK230%斬撃＋HP15%吸収。"
      },
      {
        "lv": 8,
        "name": "鮮血の契約",
        "type": "通常",
        "category": "normal",
        "elem": "dark",
        "mp": 18,
        "ct": 10.0,
        "scale": "S",
        "shape": "circle",
        "fxId": "fx_h_reaper_3",
        "desc": "【闇/バフ】8秒間、自身ATK+20%・HP吸収効率+10%。"
      },
      {
        "lv": 15,
        "name": "クリムゾンサイズ",
        "type": "特殊",
        "category": "special",
        "elem": "dark",
        "mp": 30,
        "ct": 9.5,
        "scale": "M",
        "shape": "cone",
        "fxId": "fx_h_reaper_4",
        "desc": "【闇】前方扇状ATK340%斬撃＋HP18%・MP5%吸収。"
      },
      {
        "lv": 30,
        "name": "ソウル・ドレイン",
        "type": "通常",
        "category": "normal",
        "elem": "dark",
        "mp": 24,
        "ct": 7.0,
        "scale": "M",
        "shape": "drain",
        "fxId": "fx_h_reaper_5",
        "desc": "【闇】範囲ATK290%＋HP15%・MP10%吸収。"
      },
      {
        "lv": 50,
        "name": "ブラッド・ハーベスト",
        "type": "通常",
        "category": "normal",
        "elem": "dark",
        "mp": 34,
        "ct": 10.0,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_h_reaper_6",
        "desc": "【闇】周囲円形ATK420%＋HP30%以下敵へ威力+45%。"
      },
      {
        "lv": 75,
        "name": "深淵の血祭",
        "type": "特殊",
        "category": "special",
        "elem": "dark",
        "mp": 44,
        "ct": 12.0,
        "scale": "M",
        "shape": "drain",
        "fxId": "fx_h_reaper_7",
        "desc": "【闇】広域ATK520%斬撃＋HP22%吸収。"
      },
      {
        "lv": 100,
        "name": "不死王の晩餐",
        "type": "奥義",
        "category": "ult",
        "elem": "dark",
        "mp": 0,
        "ct": 16.0,
        "scale": "L",
        "shape": "drain",
        "fxId": "fx_h_reaper_8",
        "desc": "【闇】全域ATK650%吸血斬(HP25%吸収)＋2秒不死。"
      }
    ]
  },
  {
    "id": "weaver",
    "name": "カースウィーバー",
    "role": "デバフ系",
    "desc": "呪詛や弱体化で敵の防御・行動力を削ぎ、PT全体の火力を引き上げる。",
    "lore": "深淵の呪文を織り上げ、強敵の力を削ぐ呪術の紡ぎ手。戦況を静かに支配する。",
    "soundNote": "不穏な低音共鳴と呪符が弾ける独特のSE。",
    "equipHint": "魔導武器（片手・両手） / 布（盾不可）",
    "weaponCategory": "magic",
    "armorType": "cloth",
    "allowShield": false,
    "allowLightShield": false,
    "allowHeavyShield": false,
    "allowStaff": true,
    "baseHp": 105,
    "baseMp": 75,
    "baseAtk": 21,
    "baseDef": 10,
    "spd": 1.02,
    "skills": [
      "装甲破砕",
      "深淵の呪い"
    ],
    "normalAttack": {
      "name": "通常攻撃",
      "elem": "dark",
      "scale": "S",
      "shape": "single",
      "fxId": "fx_norm_magic",
      "desc": "【闇】魔力100%単体魔力弾。"
    },
    "passives": [
      {
        "lv": 1,
        "name": "呪符の知識",
        "desc": "付与する状態異常の持続時間+1.5秒。"
      },
      {
        "lv": 30,
        "name": "呪詛浸食",
        "desc": "敵のデバフ1個ごとにPTの与ダメージ+10%。"
      },
      {
        "lv": 50,
        "name": "闇の共鳴",
        "desc": "常時、闇属性与ダメージ+15%。"
      },
      {
        "lv": 70,
        "name": "厄災拡散",
        "desc": "デバフ中の敵を撃破時、周囲の敵へ全デバフを転移。"
      }
    ],
    "skillTree": [
      {
        "lv": 1,
        "name": "装甲破砕",
        "type": "通常",
        "category": "normal",
        "elem": "dark",
        "mp": 8,
        "ct": 3.5,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_h_weaver_1",
        "desc": "【闇】魔力135%＋防破(DEF-25%/6秒・ボス-15%)。"
      },
      {
        "lv": 3,
        "name": "深淵の呪い",
        "type": "通常",
        "category": "normal",
        "elem": "dark",
        "mp": 16,
        "ct": 5.5,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_h_weaver_2",
        "desc": "【闇】周囲円形魔力190%＋毒/呪い1層(8秒)。"
      },
      {
        "lv": 8,
        "name": "虚脱の霧",
        "type": "通常",
        "category": "normal",
        "elem": "dark",
        "mp": 18,
        "ct": 8.5,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_h_weaver_3",
        "desc": "【闇】周囲円形魔力140%＋減速(6秒)。"
      },
      {
        "lv": 15,
        "name": "カタストロフィ",
        "type": "特殊",
        "category": "special",
        "elem": "dark",
        "mp": 32,
        "ct": 10.5,
        "scale": "M",
        "shape": "chain",
        "fxId": "fx_h_weaver_4",
        "desc": "【闇】3体連鎖魔力310%。敵デバフ1個毎威力+15%。"
      },
      {
        "lv": 30,
        "name": "ウィーク・カース",
        "type": "通常",
        "category": "normal",
        "elem": "dark",
        "mp": 24,
        "ct": 7.5,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_h_weaver_5",
        "desc": "【闇】魔力210%＋防破(6秒)＆減速(6秒)。"
      },
      {
        "lv": 50,
        "name": "ヘックス・ウェーブ",
        "type": "通常",
        "category": "normal",
        "elem": "dark",
        "mp": 34,
        "ct": 10.0,
        "scale": "M",
        "shape": "cone",
        "fxId": "fx_h_weaver_6",
        "desc": "【闇】前方扇状魔力360%＋防破(6秒)＋毒1層(8秒)。"
      },
      {
        "lv": 75,
        "name": "アビス・デケイ",
        "type": "特殊",
        "category": "special",
        "elem": "dark",
        "mp": 46,
        "ct": 12.5,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_h_weaver_7",
        "desc": "【闇】広域円形魔力450%＋防破(8秒)＋毒2層(8秒)。"
      },
      {
        "lv": 100,
        "name": "破滅の呪法陣",
        "type": "奥義",
        "category": "ult",
        "elem": "dark",
        "mp": 0,
        "ct": 16.0,
        "scale": "L",
        "shape": "scatter",
        "fxId": "fx_h_weaver_8",
        "desc": "【闇】全域呪陣6発・計魔力600%＋防破＆毒3層(8秒)。"
      }
    ]
  },
  {
    "id": "summoner",
    "name": "サモナー",
    "role": "特殊系・召喚",
    "desc": "使役霊を呼び出して戦う異色の術師。数と手数で戦況をかき回す。",
    "lore": "精霊や使役霊と契約を結ぶ召喚術師。複数の霊体とともに深淵を駆ける。",
    "soundNote": "召喚陣の共鳴音と軽快な使役霊のアクションSE。",
    "equipHint": "魔導武器（片手・両手） / 布（盾不可）",
    "weaponCategory": "magic",
    "armorType": "cloth",
    "allowShield": false,
    "allowLightShield": false,
    "allowHeavyShield": false,
    "allowStaff": true,
    "baseHp": 105,
    "baseMp": 75,
    "baseAtk": 19,
    "baseDef": 10,
    "spd": 1.0,
    "skills": [
      "精霊召喚",
      "使役号令"
    ],
    "normalAttack": {
      "name": "通常攻撃",
      "elem": "none",
      "scale": "S",
      "shape": "single",
      "fxId": "fx_norm_magic",
      "desc": "【無】魔力100%単体魔力弾。"
    },
    "passives": [
      {
        "lv": 1,
        "name": "精霊の絆",
        "desc": "常時、スキル与ダメージ+10%・MP+10%。"
      },
      {
        "lv": 30,
        "name": "精霊共鳴",
        "desc": "常時、スキル与ダメージ+20%・DEF+10%。"
      },
      {
        "lv": 50,
        "name": "契約の輪",
        "desc": "常時、PT全員の攻撃速度+10%。"
      },
      {
        "lv": 70,
        "name": "双霊顕現",
        "desc": "常時、PT全員のATK+12%・会心率+8%・召喚ユニット同時展開数+1。"
      }
    ],
    "skillTree": [
      {
        "lv": 1,
        "name": "精霊召喚",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "mp": 8,
        "ct": 4.0,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_h_sum_1",
        "desc": "【無/召喚】魔力155%精霊弾＋自身のATK+8%(6秒)＋ウィスプ常駐召喚(10秒)。",
        "summonId": "summon_wisp",
        "summonDuration": 10
      },
      {
        "lv": 3,
        "name": "使役号令",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "mp": 16,
        "ct": 6.0,
        "scale": "M",
        "shape": "chain",
        "fxId": "fx_h_sum_2",
        "desc": "【無/召喚】3体連鎖魔力240%精霊一斉攻撃。"
      },
      {
        "lv": 8,
        "name": "契約の共鳴",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "mp": 18,
        "ct": 10.0,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_h_sum_3",
        "desc": "【無/バフ】8秒間、PT全員のATK+20%・DEF+15%。"
      },
      {
        "lv": 15,
        "name": "百鬼夜行陣",
        "type": "特殊",
        "category": "special",
        "elem": "none",
        "mp": 32,
        "ct": 10.5,
        "scale": "M",
        "shape": "scatter",
        "fxId": "fx_h_sum_4",
        "desc": "【無/召喚】使役霊5発突撃・計魔力350%＋アストラル・ウルフ常駐召喚(12秒)。",
        "summonId": "summon_fang",
        "summonDuration": 12
      },
      {
        "lv": 30,
        "name": "スピリット・ファング",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "mp": 24,
        "ct": 7.0,
        "scale": "S",
        "shape": "multihit",
        "fxId": "fx_h_sum_5",
        "desc": "【無/召喚】魔力105%×3連撃（計315%）。"
      },
      {
        "lv": 50,
        "name": "アストラル・リンク",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "mp": 34,
        "ct": 12.0,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_h_sum_6",
        "desc": "【無/バフ】10秒間、PT全員と召喚ユニットのATK+30%・攻速+15%。"
      },
      {
        "lv": 75,
        "name": "ファントム・レギオン",
        "type": "特殊",
        "category": "special",
        "elem": "none",
        "mp": 46,
        "ct": 12.5,
        "scale": "M",
        "shape": "cone",
        "fxId": "fx_h_sum_7",
        "desc": "【無/召喚】前方扇状へ幻霊群魔力520%ダメージ。"
      },
      {
        "lv": 100,
        "name": "深淵精霊王降臨",
        "type": "奥義",
        "category": "ult",
        "elem": "none",
        "mp": 0,
        "ct": 16.0,
        "scale": "L",
        "shape": "scatter",
        "fxId": "fx_h_sum_8",
        "desc": "【無/召喚】全域精霊王7発・計魔力660%＋PT全員ATK/DEF+25%(10秒)＋精霊王常駐召喚(15秒)。",
        "summonId": "summon_spirit_king",
        "summonDuration": 15
      }
    ]
  }
];
  window.ABYSS_DATA.jobTiers = {
  "blade": {
    "1": {
      "name": "ブレイドマスター",
      "reqLv": 1,
      "desc": "連撃と会心に優れた王道の剣士。軽装と剣を操り手数で圧倒する。"
    },
    "2": {
      "name": "ソードマスター",
      "reqLv": 30,
      "desc": "洗練された剣技で鋭い斬撃波を放つ上級剣士。会心率と手数がさらに向上。"
    },
    "3": {
      "name": "剣聖",
      "reqLv": 70,
      "desc": "剣の極致へ至りし神話級の達人。月光のような多層斬撃波で敵陣を両断する。"
    }
  },
  "berserker": {
    "1": {
      "name": "バーサーカー",
      "reqLv": 1,
      "desc": "残HPが減るほど攻撃力が跳ね上がる狂戦士。豪快な範囲攻撃を得意とする。"
    },
    "2": {
      "name": "デストロイヤー",
      "reqLv": 30,
      "desc": "荒々しい闘気で大地ごと砕く破壊の戦士。範囲薙ぎ払いと火力が大幅に強化。"
    },
    "3": {
      "name": "破壊神",
      "reqLv": 70,
      "desc": "紅蓮の業火と黄金の雷光を纏う覇王。圧倒的な破壊力で深淵の壁を粉砕する。"
    }
  },
  "pyro": {
    "1": {
      "name": "パイロマンサー",
      "reqLv": 1,
      "desc": "灼熱の炎魔法で敵集団を焼き払う魔導士。高い瞬間火力を誇る。"
    },
    "2": {
      "name": "フレイムロード",
      "reqLv": 30,
      "desc": "螺旋を描く紅蓮の炎を操る上級炎魔導師。火傷ダメージと殲滅力が飛躍。"
    },
    "3": {
      "name": "紅蓮の覇王",
      "reqLv": 70,
      "desc": "鳳凰の翼のごとき烈火を解き放つ超越者。戦場全域を灼熱の業火で包み込む。"
    }
  },
  "frost": {
    "1": {
      "name": "フロストウィザード",
      "reqLv": 1,
      "desc": "氷結と減速魔法で戦場を支配する魔導士。安定した範囲制圧が可能。"
    },
    "2": {
      "name": "フロストセイジ",
      "reqLv": 30,
      "desc": "鋭利な氷結晶と冷気の霧を操る氷の賢者。行動阻害とMP効率がさらに向上。"
    },
    "3": {
      "name": "絶対零度",
      "reqLv": 70,
      "desc": "すべてを凍てつかせる銀世界の超越者。広域凍結と氷晶特効で戦場を支配する。"
    }
  },
  "aegis": {
    "1": {
      "name": "アイギスナイト",
      "reqLv": 1,
      "desc": "盾と重装を纏い、敵の攻撃を引き受ける守護者。高い耐久と反撃を持つ。"
    },
    "2": {
      "name": "パラディン",
      "reqLv": 30,
      "desc": "黄金の障壁で仲間を守り抜く聖騎士。挑発力と物理・魔法耐性が大幅に強化。"
    },
    "3": {
      "name": "不落の聖壁",
      "reqLv": 70,
      "desc": "神話級の守護結界を展開する絶対の盾。PT全体を守りつつ反撃で敵を粉砕する。"
    }
  },
  "rogue": {
    "1": {
      "name": "シャドウローグ",
      "reqLv": 1,
      "desc": "高い回避率と素早い動きで翻弄し、急所突きやカウンターを放つ。"
    },
    "2": {
      "name": "ファントム",
      "reqLv": 30,
      "desc": "影の霧と紫銀の閃光で翻弄する幻影の暗殺者。回避と急所火力がさらに上昇。"
    },
    "3": {
      "name": "影の暗殺神",
      "reqLv": 70,
      "desc": "闇そのものとなり不可視の連撃を叩き込む神格。超回避と即死級会心を持つ。"
    }
  },
  "priest": {
    "1": {
      "name": "セイントプリースト",
      "reqLv": 1,
      "desc": "味方のHP回復や状態異常解除を担う支援の要。長期戦の安定感を高める。"
    },
    "2": {
      "name": "ハイプリースト",
      "reqLv": 30,
      "desc": "温かな癒やしの光でPTを支える高司祭。回復量と支援性能が大きく向上。"
    },
    "3": {
      "name": "大熾天使",
      "reqLv": 70,
      "desc": "六枚の光の翼で祝福をもたらす聖なる極致。過剰回復の防壁と絶大な治癒力。"
    }
  },
  "reaper": {
    "1": {
      "name": "ブラッドリーパー",
      "reqLv": 1,
      "desc": "与えたダメージの一部をHPやMPへ還元する吸血の使い手。粘り強い。"
    },
    "2": {
      "name": "クリムゾンハンター",
      "reqLv": 30,
      "desc": "真紅の血霧と大鎌で生命を刈る狩人。吸収効率と継戦能力が大幅に強化。"
    },
    "3": {
      "name": "鮮血の死神",
      "reqLv": 70,
      "desc": "血月の下で全てを吸収し尽くす夜の支配者。絶大な吸血力と処刑火力を持つ。"
    }
  },
  "weaver": {
    "1": {
      "name": "カースウィーバー",
      "reqLv": 1,
      "desc": "呪詛や弱体化で敵の防御・行動力を削ぎ、PT全体の火力を引き上げる。"
    },
    "2": {
      "name": "カースマスター",
      "reqLv": 30,
      "desc": "紫の呪印と影の茨で敵を縛る呪術師。多重弱体による支援力がさらに向上。"
    },
    "3": {
      "name": "深淵の語り部",
      "reqLv": 70,
      "desc": "深淵の星図から厄災を呼び起こす大魔導。敵の弱体数に応じた大爆発を放つ。"
    }
  },
  "summoner": {
    "1": {
      "name": "サモナー",
      "reqLv": 1,
      "desc": "使役霊を呼び出して戦う異色の術師。数と手数で戦況をかき回す。"
    },
    "2": {
      "name": "スピリットマスター",
      "reqLv": 30,
      "desc": "星屑の魔法陣で精霊たちを統率する召喚士。手数と支援性能が大幅に強化。"
    },
    "3": {
      "name": "精霊王",
      "reqLv": 70,
      "desc": "多色属性の天球陣を展開し万象を使役する王。複数精霊の同時展開で圧倒する。"
    }
  }
};
  window.ABYSS_DATA.jobTierSkills = {
  "blade": {
    "t2Passive": {
      "name": "連撃の極意",
      "desc": "連続ヒットごとに会心率+5%（最大+25%・上限75%）。"
    },
    "t3Passive": {
      "name": "斬閃共鳴",
      "desc": "会心発生時、前方直線へATK80%の斬撃波を追加発動。"
    },
    "t2Active": {
      "name": "真空・二連斬",
      "type": "通常",
      "category": "normal",
      "elem": "none",
      "mp": 22,
      "ct": 7.0,
      "scale": "M",
      "shape": "multihit",
      "fxId": "fx_h_blade_5",
      "desc": "【無】防御20%貫通のATK145%×2連撃（計290%）。"
    },
    "t3Active": {
      "name": "天翔・無限剣域",
      "type": "奥義",
      "category": "ult",
      "elem": "none",
      "mp": 0,
      "ct": 15.0,
      "scale": "L",
      "shape": "scatter",
      "fxId": "fx_h_blade_8",
      "desc": "【無】全域へATK95%×7連撃（計665%）＋必中・防御30%貫通。"
    }
  },
  "berserker": {
    "t2Passive": {
      "name": "背水の闘気",
      "desc": "自身HP1%減少ごとにATK+0.8%。"
    },
    "t3Passive": {
      "name": "不屈の暴走",
      "desc": "敵撃破時に5秒間、ATK+20%・攻速+15%。"
    },
    "t2Active": {
      "name": "アビス・スマッシュ",
      "type": "通常",
      "category": "normal",
      "elem": "none",
      "mp": 22,
      "ct": 7.5,
      "scale": "M",
      "shape": "circle",
      "fxId": "fx_h_ber_5",
      "desc": "【無】周囲へATK310%薙ぎ払い＋防御破砕(DEF-25%/6秒・ボス-15%)。"
    },
    "t3Active": {
      "name": "終末のバーサーク",
      "type": "奥義",
      "category": "ult",
      "elem": "none",
      "mp": 0,
      "ct": 16.0,
      "scale": "L",
      "shape": "circle",
      "fxId": "fx_h_ber_8",
      "desc": "【無】極大円形へATK680%重撃＋HP15%吸収。"
    }
  },
  "pyro": {
    "t2Passive": {
      "name": "延焼の理",
      "desc": "火傷状態の敵への炎属性ダメージ+30%。"
    },
    "t3Passive": {
      "name": "起爆連鎖",
      "desc": "火傷状態の敵を撃破時、周囲円形へ魔力90%の炎爆発。"
    },
    "t2Active": {
      "name": "フレイム・ヴォルテクス",
      "type": "通常",
      "category": "normal",
      "elem": "fire",
      "mp": 26,
      "ct": 7.5,
      "scale": "M",
      "shape": "circle",
      "fxId": "fx_h_pyro_5",
      "desc": "【火】魔力300%の炎柱＋火傷2層(毎秒HP1.5%/6秒・ボス係数0.5)。"
    },
    "t3Active": {
      "name": "アビス・インフェルノ",
      "type": "奥義",
      "category": "ult",
      "elem": "fire",
      "mp": 0,
      "ct": 16.0,
      "scale": "L",
      "shape": "scatter",
      "fxId": "fx_h_pyro_8",
      "desc": "【火】全域メテオ8発・計魔力700%＋火傷3層(8秒)。"
    }
  },
  "frost": {
    "t2Passive": {
      "name": "凍気浸透",
      "desc": "攻撃命中ごとに敵へ減速（移動/攻速-15%・5秒）。"
    },
    "t3Passive": {
      "name": "零度処刑",
      "desc": "凍結状態の敵への会心ダメージ+50%（上限350%）。"
    },
    "t2Active": {
      "name": "アイシクル・プリズン",
      "type": "通常",
      "category": "normal",
      "elem": "ice",
      "mp": 26,
      "ct": 8.0,
      "scale": "M",
      "shape": "circle",
      "fxId": "fx_h_frost_5",
      "desc": "【氷】敵群へ魔力290%＋確定凍結(2.0秒/ボス0.8秒)。"
    },
    "t3Active": {
      "name": "ゼロ・アブソリュート",
      "type": "奥義",
      "category": "ult",
      "elem": "ice",
      "mp": 0,
      "ct": 16.0,
      "scale": "L",
      "shape": "scatter",
      "fxId": "fx_h_frost_8",
      "desc": "【氷】全域氷柱8発・計魔力660%＋凍結(2.5秒)＋防破(6秒)。"
    }
  },
  "aegis": {
    "t2Passive": {
      "name": "鉄壁の誓い",
      "desc": "常時、ヘイト+100%・受けるダメージ-15%。"
    },
    "t3Passive": {
      "name": "守護反射陣",
      "desc": "被弾時にDEF80%相当の聖属性反撃＋PTへ最大HP5%結界(4秒)。"
    },
    "t2Active": {
      "name": "アイアン・タウント",
      "type": "通常",
      "category": "normal",
      "elem": "holy",
      "mp": 22,
      "ct": 8.0,
      "scale": "M",
      "shape": "circle",
      "fxId": "fx_h_aegis_5",
      "desc": "【聖/バフ】6秒間、強制挑発(ヘイト+200%)＋最大HP18%ガード結界。"
    },
    "t3Active": {
      "name": "神盾・アルカディア",
      "type": "奥義",
      "category": "ult",
      "elem": "holy",
      "mp": 0,
      "ct": 16.0,
      "scale": "L",
      "shape": "circle",
      "fxId": "fx_h_aegis_8",
      "desc": "【聖/極意】8秒間、PT全員被ダメ-50%軽減＋被弾時DEF200%反撃。"
    }
  },
  "rogue": {
    "t2Passive": {
      "name": "見切りの歩法",
      "desc": "常時、回避率+20%・回避成功時にATK120%確定反撃。"
    },
    "t3Passive": {
      "name": "死角の牙",
      "desc": "常時、ヘイト発生量-60%・会心率+15%。"
    },
    "t2Active": {
      "name": "シャドウ・リープ",
      "type": "通常",
      "category": "normal",
      "elem": "none",
      "mp": 20,
      "ct": 6.5,
      "scale": "S",
      "shape": "single",
      "fxId": "fx_h_rogue_5",
      "desc": "【無】敵背後へ瞬移しATK290%の急所突き(会心率+30%)。"
    },
    "t3Active": {
      "name": "深淵の影法師",
      "type": "奥義",
      "category": "ult",
      "elem": "none",
      "mp": 0,
      "ct": 15.0,
      "scale": "L",
      "shape": "multihit",
      "fxId": "fx_h_rogue_8",
      "desc": "【無】1.5秒不死＋ATK105%×6連撃（計630%）＋確定会心。"
    }
  },
  "priest": {
    "t2Passive": {
      "name": "慈愛の祈祷",
      "desc": "回復魔法の対象にDEF+15%（5秒）を付与。"
    },
    "t3Passive": {
      "name": "過剰聖壁",
      "desc": "最大HPを超過した回復分を最大HP20%まで結界化（6秒）。"
    },
    "t2Active": {
      "name": "ホーリー・リヴァイブ",
      "type": "特殊",
      "category": "special",
      "elem": "holy",
      "mp": 32,
      "ct": 10.0,
      "scale": "S",
      "shape": "single",
      "fxId": "fx_h_priest_7",
      "desc": "【聖/蘇生】味方1人をHP100%で即蘇生＋全状態異常解除。"
    },
    "t3Active": {
      "name": "アルカディアの奇跡",
      "type": "奥義",
      "category": "ult",
      "elem": "holy",
      "mp": 0,
      "ct": 16.0,
      "scale": "L",
      "shape": "circle",
      "fxId": "fx_h_priest_8",
      "desc": "【聖/極意】PT全員HP100%全回復＋全異常解除＋最大HP20%結界(6秒)。"
    }
  },
  "reaper": {
    "t2Passive": {
      "name": "渇血の契約",
      "desc": "与ダメージの10%を常時HP吸収（P1と加算で計15%）。"
    },
    "t3Passive": {
      "name": "処刑の鎌",
      "desc": "HP30%以下の敵への与ダメージ+45%。"
    },
    "t2Active": {
      "name": "ブラッド・リース",
      "type": "通常",
      "category": "normal",
      "elem": "dark",
      "mp": 24,
      "ct": 7.5,
      "scale": "M",
      "shape": "drain",
      "fxId": "fx_h_reaper_5",
      "desc": "【闇】広範囲へATK300%＋与ダメのHP18%・MP8%吸収。"
    },
    "t3Active": {
      "name": "不死王の晩餐",
      "type": "奥義",
      "category": "ult",
      "elem": "dark",
      "mp": 0,
      "ct": 16.0,
      "scale": "L",
      "shape": "drain",
      "fxId": "fx_h_reaper_8",
      "desc": "【闇】全域ATK650%吸血斬(HP25%吸収)＋2秒不死。"
    }
  },
  "weaver": {
    "t2Passive": {
      "name": "呪詛浸食",
      "desc": "敵のデバフ1個ごとにPTの与ダメージ+10%。"
    },
    "t3Passive": {
      "name": "厄災拡散",
      "desc": "デバフ中の敵を撃破時、周囲の敵へ全デバフを転移。"
    },
    "t2Active": {
      "name": "カース・フィールド",
      "type": "通常",
      "category": "normal",
      "elem": "dark",
      "mp": 24,
      "ct": 8.0,
      "scale": "M",
      "shape": "circle",
      "fxId": "fx_h_weaver_5",
      "desc": "【闇】範囲へ魔力280%＋ATK/DEF-25%(6秒・ボス-15%)。"
    },
    "t3Active": {
      "name": "破滅の呪法陣",
      "type": "奥義",
      "category": "ult",
      "elem": "dark",
      "mp": 0,
      "ct": 16.0,
      "scale": "L",
      "shape": "scatter",
      "fxId": "fx_h_weaver_8",
      "desc": "【闇】全域呪陣6発・計魔力600%＋防破＆毒3層(8秒)。"
    }
  },
  "summoner": {
    "t2Passive": {
      "name": "精霊共鳴",
      "desc": "常時、スキル与ダメージ+20%・DEF+10%。"
    },
    "t3Passive": {
      "name": "双霊顕現",
      "desc": "常時、PT全員のATK+12%・会心率+8%・召喚ユニット同時展開数+1。"
    },
    "t2Active": {
      "name": "エレメンタル・レイジ",
      "type": "通常",
      "category": "normal",
      "elem": "none",
      "mp": 24,
      "ct": 7.5,
      "scale": "M",
      "shape": "scatter",
      "fxId": "fx_h_sum_5",
      "desc": "【無/召喚】全召喚霊が一斉突撃し魔力330%相当ダメージ。"
    },
    "t3Active": {
      "name": "深淵精霊王降臨",
      "type": "奥義",
      "category": "ult",
      "elem": "none",
      "mp": 0,
      "ct": 16.0,
      "scale": "L",
      "shape": "scatter",
      "fxId": "fx_h_sum_8",
      "summonId": "summon_spirit_king",
      "summonDuration": 15,
      "desc": "【無/召喚】全域精霊王7発・計魔力660%＋PT全員ATK/DEF+25%(10秒)＋精霊王常駐召喚(15秒)。"
    }
  }
};
  window.ABYSS_DATA.buildsByRole = {
  "近接アタッカー": [
    "疾風連撃ビルド",
    "会心突破ビルド",
    "深淵無双ビルド"
  ],
  "魔力系": [
    "魔力特化ビルド",
    "詠唱回転ビルド",
    "災厄魔導ビルド"
  ],
  "タンク・防御系": [
    "鉄壁守護ビルド",
    "反撃重装ビルド",
    "不沈要塞ビルド"
  ],
  "回避系": [
    "幻影回避ビルド",
    "急所暗殺ビルド",
    "疾駆カウンタービルド"
  ],
  "ヒーラー・プリースト系": [
    "慈愛治癒ビルド",
    "祈祷支援ビルド",
    "聖光審判ビルド"
  ],
  "吸収系": [
    "血潮吸収ビルド",
    "不死継戦ビルド",
    "深淵吸血ビルド"
  ],
  "デバフ系": [
    "弱体呪縛ビルド",
    "削弱支援ビルド",
    "混沌呪詛ビルド"
  ],
  "特殊系・召喚": [
    "群霊使役ビルド",
    "召喚強化ビルド",
    "深淵契約ビルド"
  ]
};
})();
