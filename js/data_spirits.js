/* =========================================================
   abyss -深淵のダンジョン- 全40英霊マスタデータ（v3.0 完全数値版）
   ★4×10 / ★3×10 / ★2×10 / ★1×10（パッシブ1〜4種 ＋ スキル8種）
========================================================= */
(function () {
  if (!window.ABYSS_DATA) {
    window.ABYSS_DATA = {};
  }
  window.ABYSS_DATA.spirits = [
  {
    "id": "sp_401",
    "name": "ムサシ＝零",
    "star": 4,
    "jobId": "blade",
    "gender": "男性",
    "height": "183cm",
    "weight": "72kg",
    "favorite": "静寂、刀の手入れ、冷たい湧き水",
    "trait": "斬撃ダメ+12% / 連撃毎会心ダメ+5%(最大+35%) / 防御貫通+15% / 会心時に前方直線へATK80%追撃波",
    "bio": "静寂の中で刃を研ぎ澄ます孤高の求道者。無駄のない一閃で深淵の闇を両断する。",
    "storySetting": "古の剣術を極めるため深淵へ降り、月見回廊で千の刃と向き合い続けた末に魂となった。",
    "passives": [
      {
        "lv": 1,
        "desc": "斬撃ダメ+12%"
      },
      {
        "lv": 30,
        "desc": "連撃毎会心ダメ+5%(最大+35%)"
      },
      {
        "lv": 50,
        "desc": "防御貫通+15%"
      },
      {
        "lv": 70,
        "desc": "会心時に前方直線へATK80%追撃波"
      }
    ],
    "skills": [
      {
        "lv": 1,
        "name": "零閃・月光斬",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 3.5,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_sp_401_1",
        "desc": "【無】ATK170%単体斬撃＋会心率+15%。"
      },
      {
        "lv": 3,
        "name": "居合・霞払い",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 4.5,
        "scale": "M",
        "shape": "cone",
        "fxId": "fx_sp_401_2",
        "desc": "【無】前方扇状ATK220%斬撃。"
      },
      {
        "lv": 8,
        "name": "静寂の構え",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 8.5,
        "scale": "S",
        "shape": "circle",
        "fxId": "fx_sp_401_3",
        "desc": "【無/バフ】6秒間、自身会心率+25%・攻速+15%。"
      },
      {
        "lv": 15,
        "name": "無明二刀流",
        "type": "特殊",
        "category": "special",
        "elem": "none",
        "ct": 8.5,
        "scale": "M",
        "shape": "multihit",
        "fxId": "fx_sp_401_4",
        "desc": "【無】ATK100%×3連撃（計300%）＋防御15%貫通。"
      },
      {
        "lv": 30,
        "name": "蒼穹断罪波",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 7.0,
        "scale": "M",
        "shape": "line",
        "fxId": "fx_sp_401_5",
        "desc": "【無】直線貫通ATK320%斬撃波＋防御20%貫通。"
      },
      {
        "lv": 50,
        "name": "月影・五連閃",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 9.5,
        "scale": "M",
        "shape": "multihit",
        "fxId": "fx_sp_401_6",
        "desc": "【無】ATK85%×5連撃（計425%）＋会心率+20%。"
      },
      {
        "lv": 75,
        "name": "零式・無双剣域",
        "type": "特殊",
        "category": "special",
        "elem": "none",
        "ct": 11.5,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_401_7",
        "desc": "【無】周囲円形ATK490%＋防御25%貫通。"
      },
      {
        "lv": 100,
        "name": "天剣・零式極意",
        "type": "奥義",
        "category": "ult",
        "elem": "none",
        "ct": 14.0,
        "scale": "L",
        "shape": "scatter",
        "fxId": "fx_sp_401_8",
        "desc": "【無】全域5発・計ATK550%＋確定会心。"
      }
    ]
  },
  {
    "id": "sp_402",
    "name": "アザゼル＝シャドウ",
    "star": 4,
    "jobId": "rogue",
    "gender": "男性",
    "height": "176cm",
    "weight": "61kg",
    "favorite": "闇夜の散歩、希少な毒草",
    "trait": "回避率+15% / ヘイト-60%・会心ダメ+30% / 毒敵へ与ダメ+20% / 回避時ATK130%確定反撃",
    "bio": "飄々と皮肉を口にしながら闇を駆ける暗殺者。毒草と夜風を愛する。",
    "storySetting": "尖塔と鎖の影に身を潜め、数多の強敵を音もなく葬った伝説の影。その刃は赤い月の下で煌めく。",
    "passives": [
      {
        "lv": 1,
        "desc": "回避率+15%"
      },
      {
        "lv": 30,
        "desc": "ヘイト-60%・会心ダメ+30%"
      },
      {
        "lv": 50,
        "desc": "毒敵へ与ダメ+20%"
      },
      {
        "lv": 70,
        "desc": "回避時ATK130%確定反撃"
      }
    ],
    "skills": [
      {
        "lv": 1,
        "name": "影刃・毒牙",
        "type": "通常",
        "category": "normal",
        "elem": "dark",
        "ct": 3.5,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_sp_402_1",
        "desc": "【闇】ATK155%斬撃＋毒1層(8秒)。"
      },
      {
        "lv": 3,
        "name": "闇夜の連投",
        "type": "通常",
        "category": "normal",
        "elem": "dark",
        "ct": 4.5,
        "scale": "S",
        "shape": "line",
        "fxId": "fx_sp_402_2",
        "desc": "【闇】直線ATK95%×2連撃（計190%）。"
      },
      {
        "lv": 8,
        "name": "影霧の隠れ身",
        "type": "通常",
        "category": "normal",
        "elem": "dark",
        "ct": 9.0,
        "scale": "S",
        "shape": "circle",
        "fxId": "fx_sp_402_3",
        "desc": "【闇/バフ】6秒間、回避率+25%・会心率+20%。"
      },
      {
        "lv": 15,
        "name": "ナイトメア・アサルト",
        "type": "特殊",
        "category": "special",
        "elem": "dark",
        "ct": 8.5,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_sp_402_4",
        "desc": "【闇】ATK330%奇襲＋会心率+30%・ヘイト-60%。"
      },
      {
        "lv": 30,
        "name": "紅月暗殺陣",
        "type": "通常",
        "category": "normal",
        "elem": "dark",
        "ct": 7.5,
        "scale": "M",
        "shape": "multihit",
        "fxId": "fx_sp_402_5",
        "desc": "【闇】周囲ATK110%×3連撃（計330%）＋毒1層(8秒)。"
      },
      {
        "lv": 50,
        "name": "毒霧の刃舞",
        "type": "通常",
        "category": "normal",
        "elem": "dark",
        "ct": 9.5,
        "scale": "M",
        "shape": "cone",
        "fxId": "fx_sp_402_6",
        "desc": "【闇】前方扇状ATK390%＋毒2層(8秒)。"
      },
      {
        "lv": 75,
        "name": "深淵の暗殺劇",
        "type": "特殊",
        "category": "special",
        "elem": "dark",
        "ct": 11.5,
        "scale": "M",
        "shape": "multihit",
        "fxId": "fx_sp_402_7",
        "desc": "【闇】ATK120%×4連撃（計480%）＋1.0秒不死。"
      },
      {
        "lv": 100,
        "name": "終焉の影神",
        "type": "奥義",
        "category": "ult",
        "elem": "dark",
        "ct": 14.0,
        "scale": "L",
        "shape": "multihit",
        "fxId": "fx_sp_402_8",
        "desc": "【闇】1.5秒不死＋ATK120%×5連撃（計600%）＋確定会心。"
      }
    ]
  },
  {
    "id": "sp_302",
    "name": "イフリート＝ゼノ",
    "star": 4,
    "jobId": "pyro",
    "gender": "男性",
    "height": "177cm",
    "weight": "67kg",
    "favorite": "香辛料の効いた焼き菓子",
    "trait": "火与ダメ+20% / 火傷敵へ会心率+20% / スキルCT-12% / 火傷敵撃破で周囲へ魔力80%爆発",
    "bio": "禁断の業火を極め、溶岩層で魔物を焼き尽くした紅蓮の覇王。",
    "storySetting": "炎の真理を追い求め深淵の溶岩帯へ至った魔導賢者。業火の渦の中で新たな魔導式を完成させたまま魂となった。",
    "passives": [
      {
        "lv": 1,
        "desc": "火与ダメ+20%"
      },
      {
        "lv": 30,
        "desc": "火傷敵へ会心率+20%"
      },
      {
        "lv": 50,
        "desc": "スキルCT-12%"
      },
      {
        "lv": 70,
        "desc": "火傷敵撃破で周囲へ魔力80%爆発"
      }
    ],
    "skills": [
      {
        "lv": 1,
        "name": "連鎖爆炎",
        "type": "通常",
        "category": "normal",
        "elem": "fire",
        "ct": 3.5,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_sp_302_1",
        "desc": "【火】魔力165%爆炎＋火傷1層(6秒)。"
      },
      {
        "lv": 3,
        "name": "業火の槍",
        "type": "通常",
        "category": "normal",
        "elem": "fire",
        "ct": 5.0,
        "scale": "M",
        "shape": "line",
        "fxId": "fx_sp_302_2",
        "desc": "【火】直線貫通魔力230%＋火傷1層(6秒)。"
      },
      {
        "lv": 8,
        "name": "灼熱の魔力解放",
        "type": "通常",
        "category": "normal",
        "elem": "fire",
        "ct": 9.0,
        "scale": "S",
        "shape": "circle",
        "fxId": "fx_sp_302_3",
        "desc": "【火/バフ】8秒間、自身ATK+25%・会心率+15%。"
      },
      {
        "lv": 15,
        "name": "プロミネンス・ノヴァ",
        "type": "特殊",
        "category": "special",
        "elem": "fire",
        "ct": 9.5,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_302_4",
        "desc": "【火】広域円形魔力360%＋火傷2層(6秒)。"
      },
      {
        "lv": 30,
        "name": "紅蓮の業火陣",
        "type": "通常",
        "category": "normal",
        "elem": "fire",
        "ct": 8.0,
        "scale": "M",
        "shape": "scatter",
        "fxId": "fx_sp_302_5",
        "desc": "【火】小円5発・計魔力330%＋火傷2層(6秒)。"
      },
      {
        "lv": 50,
        "name": "覇王の火炎波",
        "type": "通常",
        "category": "normal",
        "elem": "fire",
        "ct": 9.5,
        "scale": "M",
        "shape": "cone",
        "fxId": "fx_sp_302_6",
        "desc": "【火】前方扇状魔力420%＋火傷2層(6秒)。"
      },
      {
        "lv": 75,
        "name": "煉獄メテオストーム",
        "type": "特殊",
        "category": "special",
        "elem": "fire",
        "ct": 12.0,
        "scale": "M",
        "shape": "scatter",
        "fxId": "fx_sp_302_7",
        "desc": "【火】小円6発・計魔力510%＋火傷3層(6秒)。"
      },
      {
        "lv": 100,
        "name": "太陽の断罪炎",
        "type": "奥義",
        "category": "ult",
        "elem": "fire",
        "ct": 14.5,
        "scale": "L",
        "shape": "scatter",
        "fxId": "fx_sp_302_8",
        "desc": "【火】全域7発・計魔力620%。火傷敵へ威力+30%。"
      }
    ]
  },
  {
    "id": "sp_303",
    "name": "ヴァルキリア",
    "star": 4,
    "jobId": "aegis",
    "gender": "女性",
    "height": "171cm",
    "weight": "58kg",
    "favorite": "白蜜のホットミルク",
    "trait": "常時ヘイト+100%・被ダメ-15% / PT全員被ダメ-10% / 常時DEF+15% / 被弾時DEF60%聖反撃",
    "bio": "仲間を逃がすため盾となり続けた不落の聖壁。折れぬ意志が魂に残る。",
    "storySetting": "聖騎士団の盾を務めた女騎士。奈落の崩落時に仲間を押し上げ、自らは聖盾を構えたまま深淵の底へ消えた。",
    "passives": [
      {
        "lv": 1,
        "desc": "常時ヘイト+100%・被ダメ-15%"
      },
      {
        "lv": 30,
        "desc": "PT全員被ダメ-10%"
      },
      {
        "lv": 50,
        "desc": "常時DEF+15%"
      },
      {
        "lv": 70,
        "desc": "被弾時DEF60%聖反撃"
      }
    ],
    "skills": [
      {
        "lv": 1,
        "name": "戦乙女の加護",
        "type": "通常",
        "category": "normal",
        "elem": "holy",
        "ct": 7.0,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_303_1",
        "desc": "【聖/バフ】6秒間、PT全員DEF+20%・自身ヘイト+100%。"
      },
      {
        "lv": 3,
        "name": "聖槍突き",
        "type": "通常",
        "category": "normal",
        "elem": "holy",
        "ct": 4.5,
        "scale": "S",
        "shape": "line",
        "fxId": "fx_sp_303_2",
        "desc": "【聖】直線DEF170%聖打撃＋気絶(1.0秒)。"
      },
      {
        "lv": 8,
        "name": "聖騎士の鼓舞",
        "type": "通常",
        "category": "normal",
        "elem": "holy",
        "ct": 9.0,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_303_3",
        "desc": "【聖/バフ】8秒間、PT全員ATK+15%・DEF+15%。"
      },
      {
        "lv": 15,
        "name": "エインヘリャルの盾",
        "type": "特殊",
        "category": "special",
        "elem": "holy",
        "ct": 10.5,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_303_4",
        "desc": "【聖/結界】8秒間、PT全体最大HP18%結界＋被ダメ-20%。"
      },
      {
        "lv": 30,
        "name": "聖槍反撃陣",
        "type": "通常",
        "category": "normal",
        "elem": "holy",
        "ct": 8.0,
        "scale": "M",
        "shape": "cone",
        "fxId": "fx_sp_303_5",
        "desc": "【聖】前方扇状DEF240%＋6秒間被弾時DEF150%反撃。"
      },
      {
        "lv": 50,
        "name": "不落の聖光壁",
        "type": "通常",
        "category": "normal",
        "elem": "holy",
        "ct": 11.0,
        "scale": "S",
        "shape": "circle",
        "fxId": "fx_sp_303_6",
        "desc": "【聖/バフ】8秒間、自身DEF+45%・被ダメ-30%。"
      },
      {
        "lv": 75,
        "name": "ヴァルハラ・イージス",
        "type": "特殊",
        "category": "special",
        "elem": "holy",
        "ct": 12.5,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_303_7",
        "desc": "【聖/結界】8秒間、PT全体最大HP22%結界＋反撃DEF120%。"
      },
      {
        "lv": 100,
        "name": "天上の守護結界",
        "type": "奥義",
        "category": "ult",
        "elem": "holy",
        "ct": 15.0,
        "scale": "L",
        "shape": "circle",
        "fxId": "fx_sp_303_8",
        "desc": "【聖/結界】8秒間、PT全員被ダメ-45%＋最大HP25%結界。"
      }
    ]
  },
  {
    "id": "sp_304",
    "name": "リリス＝ノワール",
    "star": 4,
    "jobId": "reaper",
    "gender": "女性",
    "height": "166cm",
    "weight": "51kg",
    "favorite": "深紅のベリータルト",
    "trait": "常時HP12%吸収 / HP30%以下でATK+25% / 闇与ダメ+15% / HP30%以下でHP吸収+8%",
    "bio": "呪われた血を誇り、血の契約で深淵を彷徨い続けた鮮血の死神。",
    "storySetting": "古の血族の末裔。深淵の生命力を吸うことで永遠に近い時を生き、迷える冒険者の命脈を繋ぐ。",
    "passives": [
      {
        "lv": 1,
        "desc": "常時HP12%吸収"
      },
      {
        "lv": 30,
        "desc": "HP30%以下でATK+25%"
      },
      {
        "lv": 50,
        "desc": "闇与ダメ+15%"
      },
      {
        "lv": 70,
        "desc": "HP30%以下でHP吸収+8%"
      }
    ],
    "skills": [
      {
        "lv": 1,
        "name": "ブラッドローズ",
        "type": "通常",
        "category": "normal",
        "elem": "dark",
        "ct": 3.5,
        "scale": "S",
        "shape": "drain",
        "fxId": "fx_sp_304_1",
        "desc": "【闇】ATK165%斬撃＋HP15%吸収。"
      },
      {
        "lv": 3,
        "name": "紅蓮の薔薇鞭",
        "type": "通常",
        "category": "normal",
        "elem": "dark",
        "ct": 5.0,
        "scale": "M",
        "shape": "cone",
        "fxId": "fx_sp_304_2",
        "desc": "【闇】前方扇状ATK225%＋HP14%吸収。"
      },
      {
        "lv": 8,
        "name": "血族の誇り",
        "type": "通常",
        "category": "normal",
        "elem": "dark",
        "ct": 9.0,
        "scale": "S",
        "shape": "circle",
        "fxId": "fx_sp_304_3",
        "desc": "【闇/バフ】8秒間、自身ATK+25%・攻速+15%。"
      },
      {
        "lv": 15,
        "name": "夜姫の晩餐",
        "type": "特殊",
        "category": "special",
        "elem": "dark",
        "ct": 9.5,
        "scale": "M",
        "shape": "drain",
        "fxId": "fx_sp_304_4",
        "desc": "【闇】広域ATK330%＋HP20%吸収。"
      },
      {
        "lv": 30,
        "name": "クリムゾン・ドレイン",
        "type": "通常",
        "category": "normal",
        "elem": "dark",
        "ct": 7.5,
        "scale": "M",
        "shape": "drain",
        "fxId": "fx_sp_304_5",
        "desc": "【闇】範囲ATK310%＋HP18%・MP8%吸収。"
      },
      {
        "lv": 50,
        "name": "鮮血の円舞曲",
        "type": "通常",
        "category": "normal",
        "elem": "dark",
        "ct": 9.5,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_304_6",
        "desc": "【闇】周囲円形ATK410%＋HP18%吸収。"
      },
      {
        "lv": 75,
        "name": "吸血姫の処刑鎌",
        "type": "特殊",
        "category": "special",
        "elem": "dark",
        "ct": 12.0,
        "scale": "M",
        "shape": "cone",
        "fxId": "fx_sp_304_7",
        "desc": "【闇】前方扇状ATK490%＋HP30%以下敵へ威力+40%。"
      },
      {
        "lv": 100,
        "name": "深淵血統の極致",
        "type": "奥義",
        "category": "ult",
        "elem": "dark",
        "ct": 14.5,
        "scale": "L",
        "shape": "drain",
        "fxId": "fx_sp_304_8",
        "desc": "【闇】全域ATK560%＋HP25%吸収＋2秒不死。"
      }
    ]
  },
  {
    "id": "sp_305",
    "name": "オベロン",
    "star": 4,
    "jobId": "summoner",
    "gender": "男性",
    "height": "175cm",
    "weight": "64kg",
    "favorite": "森の果実酒",
    "trait": "スキル与ダメ+15% / PT全員MP自然回復+15% / スキル与ダメ+20% / PT全員ATK+12%・攻速+10%",
    "bio": "精霊と契約し、深淵の闇に光の使役獣を呼び続けた精霊王。",
    "storySetting": "精霊界と深淵の境界を守っていた森の王。契約の笛の音色は闇の中でも精霊たちを呼び集める。",
    "passives": [
      {
        "lv": 1,
        "desc": "スキル与ダメ+15%"
      },
      {
        "lv": 30,
        "desc": "PT全員MP自然回復+15%"
      },
      {
        "lv": 50,
        "desc": "スキル与ダメ+20%"
      },
      {
        "lv": 70,
        "desc": "PT全員ATK+12%・攻速+10%"
      }
    ],
    "skills": [
      {
        "lv": 1,
        "name": "妖精王の笛",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 4.0,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_sp_305_1",
        "desc": "【無/召喚】魔力155%精霊弾＋自身ATK+10%(6秒)。"
      },
      {
        "lv": 3,
        "name": "森の精霊弾",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 5.0,
        "scale": "M",
        "shape": "chain",
        "fxId": "fx_sp_305_2",
        "desc": "【無/召喚】3体連鎖魔力215%精霊攻撃。"
      },
      {
        "lv": 8,
        "name": "妖精の祝福歌",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 9.0,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_305_3",
        "desc": "【無/バフ】8秒間、PT全員ATK+18%・DEF+15%。"
      },
      {
        "lv": 15,
        "name": "幻想森羅召喚",
        "type": "特殊",
        "category": "special",
        "elem": "none",
        "ct": 10.0,
        "scale": "M",
        "shape": "scatter",
        "fxId": "fx_sp_305_4",
        "desc": "【無/召喚】上位精霊5発・計魔力340%。",
        "summonId": "summon_fairy_lord",
        "summonDuration": 12
      },
      {
        "lv": 30,
        "name": "精霊軍団の号令",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 8.5,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_305_5",
        "desc": "【無/バフ】8秒間、PT全員ATK+25%・攻速+15%。"
      },
      {
        "lv": 50,
        "name": "アストラル・ストーム",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 9.5,
        "scale": "M",
        "shape": "cone",
        "fxId": "fx_sp_305_6",
        "desc": "【無/召喚】前方扇状魔力410%精霊嵐。"
      },
      {
        "lv": 75,
        "name": "精霊王の裁き",
        "type": "特殊",
        "category": "special",
        "elem": "none",
        "ct": 12.0,
        "scale": "M",
        "shape": "scatter",
        "fxId": "fx_sp_305_7",
        "desc": "【無/召喚】小円6発・計魔力500%＋防破(6秒)。"
      },
      {
        "lv": 100,
        "name": "万象使役・オベロン",
        "type": "奥義",
        "category": "ult",
        "elem": "none",
        "ct": 15.0,
        "scale": "L",
        "shape": "scatter",
        "fxId": "fx_sp_305_8",
        "desc": "【無/召喚】全域7発・計魔力580%＋PT全員ATK/DEF+25%(10秒)。",
        "summonId": "summon_spirit_king",
        "summonDuration": 15
      }
    ]
  },
  {
    "id": "sp_306",
    "name": "グラトニー・ラグ",
    "star": 4,
    "jobId": "berserker",
    "gender": "男性",
    "height": "191cm",
    "weight": "102kg",
    "favorite": "豪快な骨付き肉",
    "trait": "HP1%減毎ATK+0.8% / 撃破時5秒ATK+20% / 範囲与ダメ+15% / 最大HP+15%・HP1%減毎攻速+0.3%",
    "bio": "戦いの飢えに魅入られ、限界を超えて戦い続けた破壊神。",
    "storySetting": "荒野の部族を束ねた豪傑。強敵との死闘を求め深淵へ挑み、限界の極みで伝説となった。",
    "passives": [
      {
        "lv": 1,
        "desc": "HP1%減毎ATK+0.8%"
      },
      {
        "lv": 30,
        "desc": "撃破時5秒ATK+20%"
      },
      {
        "lv": 50,
        "desc": "範囲与ダメ+15%"
      },
      {
        "lv": 70,
        "desc": "最大HP+15%・HP1%減毎攻速+0.3%"
      }
    ],
    "skills": [
      {
        "lv": 1,
        "name": "暴食の狂撃",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 3.5,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_sp_306_1",
        "desc": "【無】ATK175%重撃。失HP1%毎威力+0.8%。"
      },
      {
        "lv": 3,
        "name": "豪腕薙ぎ払い",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 5.0,
        "scale": "M",
        "shape": "cone",
        "fxId": "fx_sp_306_2",
        "desc": "【無】前方扇状ATK235%＋ノックバック。"
      },
      {
        "lv": 8,
        "name": "飢餓の雄叫び",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 9.0,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_306_3",
        "desc": "【無/バフ】6秒間ATK+25%＋周囲気絶(1.0秒)。"
      },
      {
        "lv": 15,
        "name": "エンドレス・レイジ",
        "type": "特殊",
        "category": "special",
        "elem": "none",
        "ct": 9.5,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_306_4",
        "desc": "【無】周囲円形ATK350%＋防破(6秒)。"
      },
      {
        "lv": 30,
        "name": "血戦の猛進",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 8.0,
        "scale": "M",
        "shape": "line",
        "fxId": "fx_sp_306_5",
        "desc": "【無】直線貫通ATK320%＋6秒間ATK+25%・攻速+20%。"
      },
      {
        "lv": 50,
        "name": "破壊神の鉄槌",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 9.5,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_306_6",
        "desc": "【無】周囲円形ATK430%＋防破(6秒)。"
      },
      {
        "lv": 75,
        "name": "暴食の大地割り",
        "type": "特殊",
        "category": "special",
        "elem": "none",
        "ct": 12.0,
        "scale": "M",
        "shape": "line",
        "fxId": "fx_sp_306_7",
        "desc": "【無】直線貫通ATK510%＋HP12%吸収。"
      },
      {
        "lv": 100,
        "name": "無尽蔵の破滅撃",
        "type": "奥義",
        "category": "ult",
        "elem": "none",
        "ct": 14.5,
        "scale": "L",
        "shape": "circle",
        "fxId": "fx_sp_306_8",
        "desc": "【無】極大円形ATK610%重撃＋HP15%吸収。"
      }
    ]
  },
  {
    "id": "sp_307",
    "name": "クリスタリア",
    "star": 4,
    "jobId": "frost",
    "gender": "女性",
    "height": "164cm",
    "weight": "49kg",
    "favorite": "ミントキャンディ",
    "trait": "氷与ダメ+15% / 凍結敵へ会心ダメ+50% / スキルCT-10% / 攻撃時敵へ減速(5秒)",
    "bio": "絶対零度の魔導を極め、氷雪の底で自らを氷漬けにした魔導士。",
    "storySetting": "氷雪層の奥深くで凍てつく魔導の極致を探求した魔導士。その結晶は今も冷気の力を放つ。",
    "passives": [
      {
        "lv": 1,
        "desc": "氷与ダメ+15%"
      },
      {
        "lv": 30,
        "desc": "凍結敵へ会心ダメ+50%"
      },
      {
        "lv": 50,
        "desc": "スキルCT-10%"
      },
      {
        "lv": 70,
        "desc": "攻撃時敵へ減速(5秒)"
      }
    ],
    "skills": [
      {
        "lv": 1,
        "name": "零度氷柱",
        "type": "通常",
        "category": "normal",
        "elem": "ice",
        "ct": 3.5,
        "scale": "S",
        "shape": "line",
        "fxId": "fx_sp_307_1",
        "desc": "【氷】直線魔力160%＋減速(5秒)。"
      },
      {
        "lv": 3,
        "name": "氷晶の礫",
        "type": "通常",
        "category": "normal",
        "elem": "ice",
        "ct": 5.0,
        "scale": "M",
        "shape": "scatter",
        "fxId": "fx_sp_307_2",
        "desc": "【氷】小円4発・計魔力225%＋減速(5秒)。"
      },
      {
        "lv": 8,
        "name": "銀世界の加護",
        "type": "通常",
        "category": "normal",
        "elem": "ice",
        "ct": 9.5,
        "scale": "S",
        "shape": "circle",
        "fxId": "fx_sp_307_3",
        "desc": "【氷/バフ】8秒間、自身被ダメ-20%・最大HP12%結界。"
      },
      {
        "lv": 15,
        "name": "永久凍土の棺",
        "type": "特殊",
        "category": "special",
        "elem": "ice",
        "ct": 10.0,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_307_4",
        "desc": "【氷】広域円形魔力340%＋確定凍結(2.0秒/ボス0.8秒)。"
      },
      {
        "lv": 30,
        "name": "氷晶の吹雪",
        "type": "通常",
        "category": "normal",
        "elem": "ice",
        "ct": 8.0,
        "scale": "M",
        "shape": "cone",
        "fxId": "fx_sp_307_5",
        "desc": "【氷】前方扇状魔力300%＋減速(6秒)。"
      },
      {
        "lv": 50,
        "name": "クリスタル・ランス",
        "type": "通常",
        "category": "normal",
        "elem": "ice",
        "ct": 9.5,
        "scale": "M",
        "shape": "line",
        "fxId": "fx_sp_307_6",
        "desc": "【氷】直線貫通魔力410%。凍結敵へ会心ダメ+50%。"
      },
      {
        "lv": 75,
        "name": "氷結地獄の門",
        "type": "特殊",
        "category": "special",
        "elem": "ice",
        "ct": 12.0,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_307_7",
        "desc": "【氷】広域円形魔力490%＋凍結(2.0秒)＆減速(6秒)。"
      },
      {
        "lv": 100,
        "name": "絶対零度の極光",
        "type": "奥義",
        "category": "ult",
        "elem": "ice",
        "ct": 15.0,
        "scale": "L",
        "shape": "scatter",
        "fxId": "fx_sp_307_8",
        "desc": "【氷】全域7発・計魔力590%＋凍結(2.5秒)＆防破(6秒)。"
      }
    ]
  },
  {
    "id": "sp_309",
    "name": "セラフィーナ",
    "star": 4,
    "jobId": "priest",
    "gender": "女性",
    "height": "162cm",
    "weight": "48kg",
    "favorite": "カモミールティー",
    "trait": "与回復量+25% / 超過回復を最大HP20%結界化(6秒) / PT全員DEF+10% / 回復対象へDEF+15%(5秒)",
    "bio": "絶望の中でも祈りを絶やさなかった大熾天使。光が闇を照らす。",
    "storySetting": "聖堂の祈り手として深淵の傷病者を救い続けた少女。その祈りの光は闇に閉ざされた心を癒やす。",
    "passives": [
      {
        "lv": 1,
        "desc": "与回復量+25%"
      },
      {
        "lv": 30,
        "desc": "超過回復を最大HP20%結界化(6秒)"
      },
      {
        "lv": 50,
        "desc": "PT全員DEF+10%"
      },
      {
        "lv": 70,
        "desc": "回復対象へDEF+15%(5秒)"
      }
    ],
    "skills": [
      {
        "lv": 1,
        "name": "天使の讃美歌",
        "type": "通常",
        "category": "normal",
        "elem": "holy",
        "ct": 4.0,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_sp_309_1",
        "desc": "【聖/回復】最傷味方1人HP魔力220%回復＋DEF+15%(5秒)。"
      },
      {
        "lv": 3,
        "name": "聖光の矢",
        "type": "通常",
        "category": "normal",
        "elem": "holy",
        "ct": 4.5,
        "scale": "S",
        "shape": "line",
        "fxId": "fx_sp_309_2",
        "desc": "【聖】直線魔力170%聖ダメージ。"
      },
      {
        "lv": 8,
        "name": "癒やしの羽根",
        "type": "通常",
        "category": "normal",
        "elem": "holy",
        "ct": 8.5,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_309_3",
        "desc": "【聖/回復】6秒間、PT全員へリジェネ(毎秒HP4%)。"
      },
      {
        "lv": 15,
        "name": "セラフィム・ブレス",
        "type": "特殊",
        "category": "special",
        "elem": "holy",
        "ct": 10.0,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_309_4",
        "desc": "【聖/回復】PT全員魔力180%回復＋異常1種解除＋リジェネ(6秒)。"
      },
      {
        "lv": 30,
        "name": "浄化と光の翼",
        "type": "通常",
        "category": "normal",
        "elem": "holy",
        "ct": 9.0,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_309_5",
        "desc": "【聖/支援】PT全員全異常解除＋8秒間DEF+20%。"
      },
      {
        "lv": 50,
        "name": "大熾天使の祝福",
        "type": "通常",
        "category": "normal",
        "elem": "holy",
        "ct": 11.0,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_309_6",
        "desc": "【聖/バフ】10秒間、PT全員ATK+18%・DEF+20%。"
      },
      {
        "lv": 75,
        "name": "天使の蘇生光",
        "type": "特殊",
        "category": "special",
        "elem": "holy",
        "ct": 13.5,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_sp_309_7",
        "desc": "【聖/蘇生】戦闘不能味方1人HP100%蘇生＋最大HP15%結界。"
      },
      {
        "lv": 100,
        "name": "大天使の慈愛光",
        "type": "奥義",
        "category": "ult",
        "elem": "holy",
        "ct": 15.5,
        "scale": "L",
        "shape": "circle",
        "fxId": "fx_sp_309_8",
        "desc": "【聖/回復】PT全員HP100%全回復＋戦闘不能1人HP100%蘇生。"
      }
    ]
  },
  {
    "id": "sp_310",
    "name": "モルガナ",
    "star": 4,
    "jobId": "weaver",
    "gender": "女性",
    "height": "169cm",
    "weight": "54kg",
    "favorite": "ブラックコーヒー",
    "trait": "状態異常持続+2秒 / 敵デバフ1個毎PT与ダメ+10% / 闇与ダメ+15% / デバフ敵撃破で周囲へ全転移",
    "bio": "深淵の呪詛を研究し尽くした深淵の語り部。知識への執着が魂を繋ぐ。",
    "storySetting": "禁断の呪術書を紐解いた深淵の魔女。敵の弱点を暴き、味方の攻撃を何倍にも引き出す。",
    "passives": [
      {
        "lv": 1,
        "desc": "状態異常持続+2秒"
      },
      {
        "lv": 30,
        "desc": "敵デバフ1個毎PT与ダメ+10%"
      },
      {
        "lv": 50,
        "desc": "闇与ダメ+15%"
      },
      {
        "lv": 70,
        "desc": "デバフ敵撃破で周囲へ全転移"
      }
    ],
    "skills": [
      {
        "lv": 1,
        "name": "深淵の刻印",
        "type": "通常",
        "category": "normal",
        "elem": "dark",
        "ct": 3.5,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_sp_310_1",
        "desc": "【闇】魔力150%＋防破(6秒)。"
      },
      {
        "lv": 3,
        "name": "呪詛の連鎖",
        "type": "通常",
        "category": "normal",
        "elem": "dark",
        "ct": 5.0,
        "scale": "M",
        "shape": "chain",
        "fxId": "fx_sp_310_2",
        "desc": "【闇】3体連鎖魔力195%＋毒1層(8秒)。"
      },
      {
        "lv": 8,
        "name": "魔女の囁き",
        "type": "通常",
        "category": "normal",
        "elem": "dark",
        "ct": 8.5,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_310_3",
        "desc": "【闇】周囲円形魔力160%＋減速(6秒)。"
      },
      {
        "lv": 15,
        "name": "アビス・カース",
        "type": "特殊",
        "category": "special",
        "elem": "dark",
        "ct": 9.5,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_310_4",
        "desc": "【闇】広域円形魔力260%＋毒2層(8秒)＋防破(6秒)。"
      },
      {
        "lv": 30,
        "name": "破滅の呪縛糸",
        "type": "通常",
        "category": "normal",
        "elem": "dark",
        "ct": 8.0,
        "scale": "M",
        "shape": "line",
        "fxId": "fx_sp_310_5",
        "desc": "【闇】直線貫通魔力280%＋減速(5秒)＋毒1層(8秒)。"
      },
      {
        "lv": 50,
        "name": "絶望の黒霧",
        "type": "通常",
        "category": "normal",
        "elem": "dark",
        "ct": 10.0,
        "scale": "M",
        "shape": "cone",
        "fxId": "fx_sp_310_6",
        "desc": "【闇】前方扇状魔力380%＋防破(6秒)＋毒2層(8秒)。"
      },
      {
        "lv": 75,
        "name": "カオス・カタストロフィ",
        "type": "特殊",
        "category": "special",
        "elem": "dark",
        "ct": 12.0,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_310_7",
        "desc": "【闇】広域円形魔力460%。敵デバフ1個毎威力+15%。"
      },
      {
        "lv": 100,
        "name": "深淵魔女の禁呪",
        "type": "奥義",
        "category": "ult",
        "elem": "dark",
        "ct": 15.0,
        "scale": "L",
        "shape": "scatter",
        "fxId": "fx_sp_310_8",
        "desc": "【闇】全域6発・計魔力560%＋防破＆毒3層(8秒)。"
      }
    ]
  },
  {
    "id": "sp_301",
    "name": "レオンハルト",
    "star": 3,
    "jobId": "blade",
    "gender": "男性",
    "height": "182cm",
    "weight": "78kg",
    "favorite": "鍛えた後の熱い紅茶",
    "trait": "斬撃ダメ+10% / 連撃毎会心率+4%(最大+20%) / 防御貫通+10%",
    "bio": "かつて王都を守った孤高のソードマスター。深淵の門を一人で抑え込み力尽きた。",
    "storySetting": "アルカディア北方の剣士家門出身。深淵の裂け目から溢れる魔物を食い止めるため単身奈落へ降り、その剣魂が今も英霊として宿る。",
    "passives": [
      {
        "lv": 1,
        "desc": "斬撃ダメ+10%"
      },
      {
        "lv": 30,
        "desc": "連撃毎会心率+4%(最大+20%)"
      },
      {
        "lv": 50,
        "desc": "防御貫通+10%"
      }
    ],
    "skills": [
      {
        "lv": 1,
        "name": "剣聖の閃き",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 3.5,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_sp_301_1",
        "desc": "【無】ATK155%＋会心率+10%。"
      },
      {
        "lv": 3,
        "name": "王都払い",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 4.8,
        "scale": "M",
        "shape": "cone",
        "fxId": "fx_sp_301_2",
        "desc": "【無】前方扇状ATK205%。"
      },
      {
        "lv": 8,
        "name": "騎士の覚悟",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 8.5,
        "scale": "S",
        "shape": "circle",
        "fxId": "fx_sp_301_3",
        "desc": "【無/バフ】6秒間ATK+20%・DEF+15%。"
      },
      {
        "lv": 15,
        "name": "王都守護剣・零式",
        "type": "特殊",
        "category": "special",
        "elem": "none",
        "ct": 8.5,
        "scale": "M",
        "shape": "multihit",
        "fxId": "fx_sp_301_4",
        "desc": "【無】ATK90%×3連撃(計270%)＋DEF+15%(4秒)。"
      },
      {
        "lv": 30,
        "name": "蒼穹連撃刃",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 7.0,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_301_5",
        "desc": "【無】周囲ATK100%×3連撃(計300%)。"
      },
      {
        "lv": 50,
        "name": "閃光抜刀",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 9.5,
        "scale": "M",
        "shape": "line",
        "fxId": "fx_sp_301_6",
        "desc": "【無】直線貫通ATK380%＋会心率+20%。"
      },
      {
        "lv": 75,
        "name": "剣聖の五連舞",
        "type": "特殊",
        "category": "special",
        "elem": "none",
        "ct": 11.5,
        "scale": "M",
        "shape": "multihit",
        "fxId": "fx_sp_301_7",
        "desc": "【無】ATK90%×5連撃(計450%)。"
      },
      {
        "lv": 100,
        "name": "不滅の剣聖極意",
        "type": "奥義",
        "category": "ult",
        "elem": "none",
        "ct": 14.0,
        "scale": "L",
        "shape": "circle",
        "fxId": "fx_sp_301_8",
        "desc": "【無】全域ATK500%＋防御20%貫通。"
      }
    ]
  },
  {
    "id": "sp_308",
    "name": "ファントム・キッド",
    "star": 3,
    "jobId": "rogue",
    "gender": "男性",
    "height": "174cm",
    "weight": "61kg",
    "favorite": "ビターチョコレート",
    "trait": "回避率+20% / 回避時ATK110%確定反撃 / 会心ダメ+20%",
    "bio": "闇に紛れて罠と暗殺を極めた義賊ファントム。最期まで笑みを崩さなかった。",
    "storySetting": "深淵の財宝を狙う怪盗にして義賊。華麗な身軽さと奇襲で、危険な罠さえもすり抜ける。",
    "passives": [
      {
        "lv": 1,
        "desc": "回避率+20%"
      },
      {
        "lv": 30,
        "desc": "回避時ATK110%確定反撃"
      },
      {
        "lv": 50,
        "desc": "会心ダメ+20%"
      }
    ],
    "skills": [
      {
        "lv": 1,
        "name": "トリックカード",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 3.5,
        "scale": "S",
        "shape": "line",
        "fxId": "fx_sp_308_1",
        "desc": "【無】直線ATK145%投擲。"
      },
      {
        "lv": 3,
        "name": "二枚刃の奇襲",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 4.5,
        "scale": "S",
        "shape": "multihit",
        "fxId": "fx_sp_308_2",
        "desc": "【無】ATK95%×2連撃(計190%)。"
      },
      {
        "lv": 8,
        "name": "煙幕ステップ",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 8.5,
        "scale": "S",
        "shape": "circle",
        "fxId": "fx_sp_308_3",
        "desc": "【無/バフ】6秒間回避率+20%・攻速+15%。"
      },
      {
        "lv": 15,
        "name": "ファントム・ミラージュ",
        "type": "特殊",
        "category": "special",
        "elem": "none",
        "ct": 9.0,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_sp_308_4",
        "desc": "【無】6秒回避+25%＋ATK240%奇襲。"
      },
      {
        "lv": 30,
        "name": "影渡り急襲",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 7.0,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_sp_308_5",
        "desc": "【無】ATK290%＋会心率+20%。"
      },
      {
        "lv": 50,
        "name": "カードストーム",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 9.0,
        "scale": "M",
        "shape": "cone",
        "fxId": "fx_sp_308_6",
        "desc": "【無】前方扇状ATK350%。"
      },
      {
        "lv": 75,
        "name": "怪盗の四連閃",
        "type": "特殊",
        "category": "special",
        "elem": "none",
        "ct": 11.5,
        "scale": "M",
        "shape": "multihit",
        "fxId": "fx_sp_308_7",
        "desc": "【無】ATK110%×4連撃(計440%)。"
      },
      {
        "lv": 100,
        "name": "幻影怪盗の極意",
        "type": "奥義",
        "category": "ult",
        "elem": "none",
        "ct": 14.0,
        "scale": "L",
        "shape": "multihit",
        "fxId": "fx_sp_308_8",
        "desc": "【無】0.8秒不死＋ATK95%×5連撃(計475%)。"
      }
    ]
  },
  {
    "id": "sp_311",
    "name": "アストリッド",
    "star": 3,
    "jobId": "berserker",
    "gender": "女性",
    "height": "178cm",
    "weight": "69kg",
    "favorite": "強い酒、骨付き肉、強敵との殴り合い",
    "trait": "範囲与ダメ+10% / 撃破時5秒ATK+15% / 最大HP+12%",
    "bio": "豪快な笑みで戦場を駆け抜ける姉御肌のデストロイヤー。強敵との殴り合いが何よりの好物。",
    "storySetting": "マグマ噴き上がる戦場で大戦斧を振るい続け、部族の仲間を守り抜いた歴戦の女傑。",
    "passives": [
      {
        "lv": 1,
        "desc": "範囲与ダメ+10%"
      },
      {
        "lv": 30,
        "desc": "撃破時5秒ATK+15%"
      },
      {
        "lv": 50,
        "desc": "最大HP+12%"
      }
    ],
    "skills": [
      {
        "lv": 1,
        "name": "豪斧スマッシュ",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 3.5,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_sp_311_1",
        "desc": "【無】ATK165%＋防破(6秒)。"
      },
      {
        "lv": 3,
        "name": "戦姫の薙ぎ",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 5.0,
        "scale": "M",
        "shape": "cone",
        "fxId": "fx_sp_311_2",
        "desc": "【無】前方扇状ATK215%。"
      },
      {
        "lv": 8,
        "name": "闘魂注入",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 8.5,
        "scale": "S",
        "shape": "circle",
        "fxId": "fx_sp_311_3",
        "desc": "【無/バフ】6秒間ATK+25%。"
      },
      {
        "lv": 15,
        "name": "デストロイ・ハウリング",
        "type": "特殊",
        "category": "special",
        "elem": "none",
        "ct": 9.0,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_311_4",
        "desc": "【無/バフ】6秒ATK+25%＋周囲気絶(1.2秒)。"
      },
      {
        "lv": 30,
        "name": "岩砕き大旋風",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 7.0,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_311_5",
        "desc": "【無】周囲ATK290%＋ノックバック。"
      },
      {
        "lv": 50,
        "name": "大地裂き",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 9.5,
        "scale": "M",
        "shape": "line",
        "fxId": "fx_sp_311_6",
        "desc": "【無】直線貫通ATK380%＋防破(6秒)。"
      },
      {
        "lv": 75,
        "name": "紅蓮の戦斧撃",
        "type": "特殊",
        "category": "special",
        "elem": "none",
        "ct": 11.5,
        "scale": "M",
        "shape": "cone",
        "fxId": "fx_sp_311_7",
        "desc": "【無】前方扇状ATK450%。"
      },
      {
        "lv": 100,
        "name": "破滅の戦姫",
        "type": "奥義",
        "category": "ult",
        "elem": "none",
        "ct": 14.0,
        "scale": "L",
        "shape": "circle",
        "fxId": "fx_sp_311_8",
        "desc": "【無】全域ATK510%超重撃。"
      }
    ]
  },
  {
    "id": "sp_312",
    "name": "イグニシア",
    "star": 3,
    "jobId": "pyro",
    "gender": "女性",
    "height": "166cm",
    "weight": "52kg",
    "favorite": "暖炉の火、スパイスの効いた紅茶",
    "trait": "火与ダメ+15% / 火傷敵へ与ダメ+25% / スキルCT-8%",
    "bio": "気品と誇り高き貴族出身のフレイムロード。無礼な振る舞いは業火で焼き払う。",
    "storySetting": "古代の紅蓮神殿を守護し、蒼と紅の炎を自在に操った高貴なる賢者。",
    "passives": [
      {
        "lv": 1,
        "desc": "火与ダメ+15%"
      },
      {
        "lv": 30,
        "desc": "火傷敵へ与ダメ+25%"
      },
      {
        "lv": 50,
        "desc": "スキルCT-8%"
      }
    ],
    "skills": [
      {
        "lv": 1,
        "name": "貴婦人の火球",
        "type": "通常",
        "category": "normal",
        "elem": "fire",
        "ct": 3.5,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_sp_312_1",
        "desc": "【火】魔力155%＋火傷1層(6秒)。"
      },
      {
        "lv": 3,
        "name": "紅蓮の線炎",
        "type": "通常",
        "category": "normal",
        "elem": "fire",
        "ct": 5.0,
        "scale": "M",
        "shape": "line",
        "fxId": "fx_sp_312_2",
        "desc": "【火】直線貫通魔力210%＋火傷1層。"
      },
      {
        "lv": 8,
        "name": "高貴なる魔力",
        "type": "通常",
        "category": "normal",
        "elem": "fire",
        "ct": 9.0,
        "scale": "S",
        "shape": "circle",
        "fxId": "fx_sp_312_3",
        "desc": "【火/バフ】8秒間ATK+20%。"
      },
      {
        "lv": 15,
        "name": "紅蓮の勅命",
        "type": "特殊",
        "category": "special",
        "elem": "fire",
        "ct": 9.5,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_312_4",
        "desc": "【火】広域円形魔力310%・火傷敵へ+25%。"
      },
      {
        "lv": 30,
        "name": "インフェルノ・ワルツ",
        "type": "通常",
        "category": "normal",
        "elem": "fire",
        "ct": 7.5,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_312_5",
        "desc": "【火】周囲魔力270%＋火傷2層(6秒)。"
      },
      {
        "lv": 50,
        "name": "鳳凰の炎扇",
        "type": "通常",
        "category": "normal",
        "elem": "fire",
        "ct": 9.5,
        "scale": "M",
        "shape": "cone",
        "fxId": "fx_sp_312_6",
        "desc": "【火】前方扇状魔力370%＋火傷2層。"
      },
      {
        "lv": 75,
        "name": "炎帝の火柱群",
        "type": "特殊",
        "category": "special",
        "elem": "fire",
        "ct": 12.0,
        "scale": "M",
        "shape": "scatter",
        "fxId": "fx_sp_312_7",
        "desc": "【火】小円5発・計魔力450%＋火傷2層。"
      },
      {
        "lv": 100,
        "name": "炎帝の裁き",
        "type": "奥義",
        "category": "ult",
        "elem": "fire",
        "ct": 14.0,
        "scale": "L",
        "shape": "scatter",
        "fxId": "fx_sp_312_8",
        "desc": "【火】全域6発・計魔力520%＋火傷3層(6秒)。"
      }
    ]
  },
  {
    "id": "sp_313",
    "name": "グレイス",
    "star": 3,
    "jobId": "frost",
    "gender": "男性",
    "height": "180cm",
    "weight": "66kg",
    "favorite": "古い魔導書、雪の降る静かな夜",
    "trait": "MP消費-15% / 氷攻撃時敵へ減速(5秒) / 氷与ダメ+15%",
    "bio": "感情論を嫌う冷静沈着なフロストセイジ。雪の降る夜に古文書を読むのを好む。",
    "storySetting": "凍りついた古代図書館で失われた魔導を解読し続け、氷晶と共に眠りについた知性派。",
    "passives": [
      {
        "lv": 1,
        "desc": "MP消費-15%"
      },
      {
        "lv": 30,
        "desc": "氷攻撃時敵へ減速(5秒)"
      },
      {
        "lv": 50,
        "desc": "氷与ダメ+15%"
      }
    ],
    "skills": [
      {
        "lv": 1,
        "name": "氷晶の分析",
        "type": "通常",
        "category": "normal",
        "elem": "ice",
        "ct": 3.5,
        "scale": "S",
        "shape": "line",
        "fxId": "fx_sp_313_1",
        "desc": "【氷】直線魔力150%＋減速(5秒)。"
      },
      {
        "lv": 3,
        "name": "冷気の理",
        "type": "通常",
        "category": "normal",
        "elem": "ice",
        "ct": 5.0,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_313_2",
        "desc": "【氷】周囲魔力205%＋減速(5秒)。"
      },
      {
        "lv": 8,
        "name": "静謐の氷壁",
        "type": "通常",
        "category": "normal",
        "elem": "ice",
        "ct": 9.0,
        "scale": "S",
        "shape": "circle",
        "fxId": "fx_sp_313_3",
        "desc": "【氷/バフ】8秒間自身被ダメ-20%・結界10%。"
      },
      {
        "lv": 15,
        "name": "フロスト・カリキュレーション",
        "type": "特殊",
        "category": "special",
        "elem": "ice",
        "ct": 9.5,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_313_4",
        "desc": "【氷】範囲魔力280%＋40%凍結(2秒)。"
      },
      {
        "lv": 30,
        "name": "静寂の吹雪",
        "type": "通常",
        "category": "normal",
        "elem": "ice",
        "ct": 7.5,
        "scale": "M",
        "shape": "cone",
        "fxId": "fx_sp_313_5",
        "desc": "【氷】前方扇状魔力260%＋減速(6秒)。"
      },
      {
        "lv": 50,
        "name": "古文書の氷雨",
        "type": "通常",
        "category": "normal",
        "elem": "ice",
        "ct": 9.5,
        "scale": "M",
        "shape": "scatter",
        "fxId": "fx_sp_313_6",
        "desc": "【氷】小円5発・計魔力360%＋減速(6秒)。"
      },
      {
        "lv": 75,
        "name": "賢者の絶対氷槍",
        "type": "特殊",
        "category": "special",
        "elem": "ice",
        "ct": 12.0,
        "scale": "M",
        "shape": "line",
        "fxId": "fx_sp_313_7",
        "desc": "【氷】直線貫通魔力430%＋凍結(2秒)。"
      },
      {
        "lv": 100,
        "name": "絶対氷域の理",
        "type": "奥義",
        "category": "ult",
        "elem": "ice",
        "ct": 14.0,
        "scale": "L",
        "shape": "scatter",
        "fxId": "fx_sp_313_8",
        "desc": "【氷】全域6発・計魔力480%＋確定凍結(2秒)。"
      }
    ]
  },
  {
    "id": "sp_314",
    "name": "ジークフリート",
    "star": 3,
    "jobId": "aegis",
    "gender": "男性",
    "height": "188cm",
    "weight": "92kg",
    "favorite": "仲間との食事、武具の研磨",
    "trait": "常時ヘイト+80%・被ダメ-12% / PT全員DEF+8% / 常時DEF+12%",
    "bio": "卑怯を嫌い騎士道を貫く堂々たるパラディン。仲間との食事と武具の研磨が日課。",
    "storySetting": "崩れゆく古代聖堂で仲間が撤退するまで一歩も引かず、大盾を掲げ続けた忠義の盾。",
    "passives": [
      {
        "lv": 1,
        "desc": "常時ヘイト+80%・被ダメ-12%"
      },
      {
        "lv": 30,
        "desc": "PT全員DEF+8%"
      },
      {
        "lv": 50,
        "desc": "常時DEF+12%"
      }
    ],
    "skills": [
      {
        "lv": 1,
        "name": "聖騎士の誓い",
        "type": "通常",
        "category": "normal",
        "elem": "holy",
        "ct": 6.5,
        "scale": "S",
        "shape": "circle",
        "fxId": "fx_sp_314_1",
        "desc": "【聖/バフ】6秒間自身DEF+25%・ヘイト+100%。"
      },
      {
        "lv": 3,
        "name": "忠義の盾打",
        "type": "通常",
        "category": "normal",
        "elem": "holy",
        "ct": 5.0,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_sp_314_2",
        "desc": "【聖】DEF155%＋ヘイト+50%。"
      },
      {
        "lv": 8,
        "name": "騎士道の号令",
        "type": "通常",
        "category": "normal",
        "elem": "holy",
        "ct": 9.0,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_314_3",
        "desc": "【聖/バフ】6秒間PT全員DEF+15%。"
      },
      {
        "lv": 15,
        "name": "ガーディアン・クロス",
        "type": "特殊",
        "category": "special",
        "elem": "holy",
        "ct": 9.0,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_sp_314_4",
        "desc": "【聖】DEF170%盾強打＋気絶(1.2秒)。"
      },
      {
        "lv": 30,
        "name": "不屈の城塞陣",
        "type": "通常",
        "category": "normal",
        "elem": "holy",
        "ct": 10.0,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_314_5",
        "desc": "【聖/バフ】8秒間PT全員被ダメ-15%・DEF+15%。"
      },
      {
        "lv": 50,
        "name": "聖堂の薙ぎ盾",
        "type": "通常",
        "category": "normal",
        "elem": "holy",
        "ct": 8.5,
        "scale": "M",
        "shape": "cone",
        "fxId": "fx_sp_314_6",
        "desc": "【聖】前方扇状DEF260%＋ノックバック。"
      },
      {
        "lv": 75,
        "name": "騎士団の防壁",
        "type": "特殊",
        "category": "special",
        "elem": "holy",
        "ct": 12.0,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_314_7",
        "desc": "【聖/結界】8秒間PT全体最大HP16%結界。"
      },
      {
        "lv": 100,
        "name": "黄金の聖壁",
        "type": "奥義",
        "category": "ult",
        "elem": "holy",
        "ct": 14.5,
        "scale": "L",
        "shape": "circle",
        "fxId": "fx_sp_314_8",
        "desc": "【聖/結界】8秒間PT全体最大HP20%結界＋反撃DEF100%。"
      }
    ]
  },
  {
    "id": "sp_315",
    "name": "エレナ",
    "star": 3,
    "jobId": "priest",
    "gender": "女性",
    "height": "162cm",
    "weight": "49kg",
    "favorite": "ハーブティー、花の手入れ",
    "trait": "与回復量+20% / 回復対象へ最大HP8%結界(5秒) / MP自然回復+15%",
    "bio": "争いを嫌う慈愛深く芯の強いハイプリースト。地下聖域で光る花を育てながら傷を癒やす。",
    "storySetting": "閉ざされた礼拝堂で負傷した探索者たちを祈りで支え続けた、穏やかな光の守り手。",
    "passives": [
      {
        "lv": 1,
        "desc": "与回復量+20%"
      },
      {
        "lv": 30,
        "desc": "回復対象へ最大HP8%結界(5秒)"
      },
      {
        "lv": 50,
        "desc": "MP自然回復+15%"
      }
    ],
    "skills": [
      {
        "lv": 1,
        "name": "慈愛の聖光",
        "type": "通常",
        "category": "normal",
        "elem": "holy",
        "ct": 3.5,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_sp_315_1",
        "desc": "【聖/回復】味方1人HP魔力190%回復。"
      },
      {
        "lv": 3,
        "name": "光花の祈り",
        "type": "通常",
        "category": "normal",
        "elem": "holy",
        "ct": 4.8,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_sp_315_2",
        "desc": "【聖】魔力155%聖ダメージ。"
      },
      {
        "lv": 8,
        "name": "礼拝堂の癒やし",
        "type": "通常",
        "category": "normal",
        "elem": "holy",
        "ct": 8.5,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_315_3",
        "desc": "【聖/回復】PT全員HP魔力125%回復。"
      },
      {
        "lv": 15,
        "name": "サンクチュアリ・ヒール",
        "type": "特殊",
        "category": "special",
        "elem": "holy",
        "ct": 9.5,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_315_4",
        "desc": "【聖/回復】PT全員魔力150%回復＋リジェネ(HP3%/5秒)。"
      },
      {
        "lv": 30,
        "name": "祝福の花弁",
        "type": "通常",
        "category": "normal",
        "elem": "holy",
        "ct": 8.5,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_315_5",
        "desc": "【聖/支援】PT異常1種解除＋5秒間DEF+15%。"
      },
      {
        "lv": 50,
        "name": "聖域の賛歌",
        "type": "通常",
        "category": "normal",
        "elem": "holy",
        "ct": 10.5,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_315_6",
        "desc": "【聖/バフ】8秒間PT全員ATK+15%・DEF+15%。"
      },
      {
        "lv": 75,
        "name": "慈愛の蘇生花",
        "type": "特殊",
        "category": "special",
        "elem": "holy",
        "ct": 13.0,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_sp_315_7",
        "desc": "【聖/蘇生】戦闘不能味方1人HP80%蘇生。"
      },
      {
        "lv": 100,
        "name": "聖母の抱擁",
        "type": "奥義",
        "category": "ult",
        "elem": "holy",
        "ct": 14.5,
        "scale": "L",
        "shape": "circle",
        "fxId": "fx_sp_315_8",
        "desc": "【聖/回復】PT全員魔力260%回復＋最大HP15%結界(6秒)。"
      }
    ]
  },
  {
    "id": "sp_316",
    "name": "ダンテ",
    "star": 3,
    "jobId": "reaper",
    "gender": "男性",
    "height": "181cm",
    "weight": "68kg",
    "favorite": "濃いブラックコーヒー、雨音",
    "trait": "常時HP10%吸収 / HP30%以下敵へ与ダメ+30% / 闇与ダメ+12%",
    "bio": "孤独を愛するニヒルなクリムゾンハンター。雨音と濃いブラックコーヒーを好む。",
    "storySetting": "霧深い墓地で赤いランタンを灯し、大鎌一本で数多の魔物を狩り尽くした孤高の狩人。",
    "passives": [
      {
        "lv": 1,
        "desc": "常時HP10%吸収"
      },
      {
        "lv": 30,
        "desc": "HP30%以下敵へ与ダメ+30%"
      },
      {
        "lv": 50,
        "desc": "闇与ダメ+12%"
      }
    ],
    "skills": [
      {
        "lv": 1,
        "name": "鮮血の刈り取り",
        "type": "通常",
        "category": "normal",
        "elem": "dark",
        "ct": 3.5,
        "scale": "S",
        "shape": "drain",
        "fxId": "fx_sp_316_1",
        "desc": "【闇】ATK155%＋HP12%吸収。"
      },
      {
        "lv": 3,
        "name": "ランタン・スラッシュ",
        "type": "通常",
        "category": "normal",
        "elem": "dark",
        "ct": 5.0,
        "scale": "M",
        "shape": "cone",
        "fxId": "fx_sp_316_2",
        "desc": "【闇】前方扇状ATK210%＋HP10%吸収。"
      },
      {
        "lv": 8,
        "name": "狩人の集中",
        "type": "通常",
        "category": "normal",
        "elem": "dark",
        "ct": 8.5,
        "scale": "S",
        "shape": "circle",
        "fxId": "fx_sp_316_3",
        "desc": "【闇/バフ】6秒間ATK+20%・会心率+15%。"
      },
      {
        "lv": 15,
        "name": "クリムゾン・サイズ",
        "type": "特殊",
        "category": "special",
        "elem": "dark",
        "ct": 9.0,
        "scale": "M",
        "shape": "drain",
        "fxId": "fx_sp_316_4",
        "desc": "【闇】範囲ATK300%＋HP16%吸収。"
      },
      {
        "lv": 30,
        "name": "影霧の連撃",
        "type": "通常",
        "category": "normal",
        "elem": "dark",
        "ct": 7.0,
        "scale": "M",
        "shape": "multihit",
        "fxId": "fx_sp_316_5",
        "desc": "【闇】ATK105%×3連撃(計315%)＋HP10%吸収。"
      },
      {
        "lv": 50,
        "name": "墓地の断罪鎌",
        "type": "通常",
        "category": "normal",
        "elem": "dark",
        "ct": 9.5,
        "scale": "M",
        "shape": "line",
        "fxId": "fx_sp_316_6",
        "desc": "【闇】直線貫通ATK380%＋HP15%吸収。"
      },
      {
        "lv": 75,
        "name": "鮮血の処刑舞",
        "type": "特殊",
        "category": "special",
        "elem": "dark",
        "ct": 11.5,
        "scale": "M",
        "shape": "drain",
        "fxId": "fx_sp_316_7",
        "desc": "【闇】周囲ATK440%＋HP18%吸収。"
      },
      {
        "lv": 100,
        "name": "死神の宵闇",
        "type": "奥義",
        "category": "ult",
        "elem": "dark",
        "ct": 14.0,
        "scale": "L",
        "shape": "drain",
        "fxId": "fx_sp_316_8",
        "desc": "【闇】全域ATK490%＋HP20%吸収。"
      }
    ]
  },
  {
    "id": "sp_317",
    "name": "ノワール",
    "star": 3,
    "jobId": "weaver",
    "gender": "女性",
    "height": "169cm",
    "weight": "53kg",
    "favorite": "骨董品、黒猫、夜の読書",
    "trait": "デバフ持続+2秒 / 毒敵へPT与ダメ+10% / 闇与ダメ+12%",
    "bio": "艶やかでミステリアスなカースマスター。骨董品と黒猫を愛し、退屈を何より嫌う。",
    "storySetting": "地下の呪術室で無数の蝋燭に囲まれながら禁忌の呪印を研究し続けた妖艶な魔女。",
    "passives": [
      {
        "lv": 1,
        "desc": "デバフ持続+2秒"
      },
      {
        "lv": 30,
        "desc": "毒敵へPT与ダメ+10%"
      },
      {
        "lv": 50,
        "desc": "闇与ダメ+12%"
      }
    ],
    "skills": [
      {
        "lv": 1,
        "name": "紫煙の呪印",
        "type": "通常",
        "category": "normal",
        "elem": "dark",
        "ct": 3.5,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_sp_317_1",
        "desc": "【闇】魔力140%＋防破(6秒)。"
      },
      {
        "lv": 3,
        "name": "黒猫の呪縛",
        "type": "通常",
        "category": "normal",
        "elem": "dark",
        "ct": 5.0,
        "scale": "M",
        "shape": "chain",
        "fxId": "fx_sp_317_2",
        "desc": "【闇】3体連鎖魔力185%＋毒1層(8秒)。"
      },
      {
        "lv": 8,
        "name": "蝋燭の幻霧",
        "type": "通常",
        "category": "normal",
        "elem": "dark",
        "ct": 8.5,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_317_3",
        "desc": "【闇】周囲魔力155%＋減速(5秒)。"
      },
      {
        "lv": 15,
        "name": "カース・ランタン",
        "type": "特殊",
        "category": "special",
        "elem": "dark",
        "ct": 9.5,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_317_4",
        "desc": "【闇】範囲魔力240%＋毒1層(8秒)＋防破(6秒)。"
      },
      {
        "lv": 30,
        "name": "影茨の束縛",
        "type": "通常",
        "category": "normal",
        "elem": "dark",
        "ct": 7.5,
        "scale": "M",
        "shape": "line",
        "fxId": "fx_sp_317_5",
        "desc": "【闇】直線貫通魔力260%＋減速(5秒)＋毒1層(8秒)。"
      },
      {
        "lv": 50,
        "name": "禁忌の呪波",
        "type": "通常",
        "category": "normal",
        "elem": "dark",
        "ct": 9.5,
        "scale": "M",
        "shape": "cone",
        "fxId": "fx_sp_317_6",
        "desc": "【闇】前方扇状魔力350%＋毒2層(8秒)。"
      },
      {
        "lv": 75,
        "name": "魔女の厄災陣",
        "type": "特殊",
        "category": "special",
        "elem": "dark",
        "ct": 12.0,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_317_7",
        "desc": "【闇】広域魔力410%＋防破(6秒)＋毒2層。"
      },
      {
        "lv": 100,
        "name": "深淵の蠱惑",
        "type": "奥義",
        "category": "ult",
        "elem": "dark",
        "ct": 14.5,
        "scale": "L",
        "shape": "scatter",
        "fxId": "fx_sp_317_8",
        "desc": "【闇】全域6発・計魔力460%＋防破＆毒3層(8秒)。"
      }
    ]
  },
  {
    "id": "sp_318",
    "name": "ルナリア",
    "star": 3,
    "jobId": "summoner",
    "gender": "女性",
    "height": "152cm",
    "weight": "42kg",
    "favorite": "光る石集め、精霊とのおしゃべり",
    "trait": "スキル与ダメ+15% / 攻速+12% / MP自然回復+10%",
    "bio": "光る石集めと精霊とのおしゃべりが大好きなスピリットマスター。早起きと説教が苦手。",
    "storySetting": "発光キノコとクリスタルが輝く地下森林で、精霊たちと楽しく暮らしていた若き召喚士。",
    "passives": [
      {
        "lv": 1,
        "desc": "スキル与ダメ+15%"
      },
      {
        "lv": 30,
        "desc": "攻速+12%"
      },
      {
        "lv": 50,
        "desc": "MP自然回復+10%"
      }
    ],
    "skills": [
      {
        "lv": 1,
        "name": "星屑の呼び声",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 4.0,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_sp_318_1",
        "desc": "【無/召喚】魔力145%精霊弾。"
      },
      {
        "lv": 3,
        "name": "キノコ精霊弾",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 5.0,
        "scale": "M",
        "shape": "chain",
        "fxId": "fx_sp_318_2",
        "desc": "【無/召喚】3体連鎖魔力200%。",
        "summonId": "summon_mushroom",
        "summonDuration": 10
      },
      {
        "lv": 8,
        "name": "精霊のおしゃべり",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 8.5,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_318_3",
        "desc": "【無/バフ】6秒間PT全員ATK+15%・攻速+10%。"
      },
      {
        "lv": 15,
        "name": "ルナ・フェアリーテイル",
        "type": "特殊",
        "category": "special",
        "elem": "none",
        "ct": 9.5,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_318_4",
        "desc": "【無/召喚】魔力280%弾＋PT魔力60%回復。",
        "summonId": "summon_mushroom",
        "summonDuration": 12
      },
      {
        "lv": 30,
        "name": "精霊たちの行進",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 7.5,
        "scale": "S",
        "shape": "multihit",
        "fxId": "fx_sp_318_5",
        "desc": "【無/召喚】魔力100%×3連撃(計300%)。"
      },
      {
        "lv": 50,
        "name": "クリスタル精霊波",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 9.5,
        "scale": "M",
        "shape": "cone",
        "fxId": "fx_sp_318_6",
        "desc": "【無/召喚】前方扇状魔力360%。"
      },
      {
        "lv": 75,
        "name": "星屑パレード",
        "type": "特殊",
        "category": "special",
        "elem": "none",
        "ct": 12.0,
        "scale": "M",
        "shape": "scatter",
        "fxId": "fx_sp_318_7",
        "desc": "【無/召喚】小円5発・計魔力430%。"
      },
      {
        "lv": 100,
        "name": "天球の精霊舞踏",
        "type": "奥義",
        "category": "ult",
        "elem": "none",
        "ct": 14.5,
        "scale": "L",
        "shape": "scatter",
        "fxId": "fx_sp_318_8",
        "desc": "【無/召喚】全域6発・計魔力490%＋PT全員ATK/DEF+18%(8秒)。",
        "summonId": "summon_mushroom",
        "summonDuration": 15
      }
    ]
  },
  {
    "id": "sp_201",
    "name": "カイル",
    "star": 2,
    "jobId": "blade",
    "gender": "男性",
    "height": "176cm",
    "weight": "68kg",
    "favorite": "ドライフルーツ",
    "trait": "スキルCT-10% / 単体攻撃力+12%",
    "bio": "兄を超えることを誓った熱血のブレイドマスター。",
    "storySetting": "剣士の家系に生まれ、ひたむきな鍛錬で実力を磨いた若き剣士。",
    "passives": [
      {
        "lv": 1,
        "desc": "スキルCT-10%"
      },
      {
        "lv": 30,
        "desc": "単体攻撃力+12%"
      }
    ],
    "skills": [
      {
        "lv": 1,
        "name": "烈風二段斬",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 3.5,
        "scale": "S",
        "shape": "multihit",
        "fxId": "fx_sp_201_1",
        "desc": "【無】ATK80%×2連撃。"
      },
      {
        "lv": 3,
        "name": "ブレイブスラッシュ",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 5.0,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_sp_201_2",
        "desc": "【無】ATK210%＋ノックバック。"
      },
      {
        "lv": 8,
        "name": "闘志の構え",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 8.5,
        "scale": "S",
        "shape": "circle",
        "fxId": "fx_sp_201_3",
        "desc": "【無/バフ】6秒間ATK+18%。"
      },
      {
        "lv": 15,
        "name": "烈風払い",
        "type": "特殊",
        "category": "special",
        "elem": "none",
        "ct": 9.0,
        "scale": "M",
        "shape": "cone",
        "fxId": "fx_sp_201_4",
        "desc": "【無】前方扇状ATK260%。"
      },
      {
        "lv": 30,
        "name": "疾風剣連撃",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 7.5,
        "scale": "M",
        "shape": "multihit",
        "fxId": "fx_sp_201_5",
        "desc": "【無】ATK95%×3連撃。"
      },
      {
        "lv": 50,
        "name": "真っ直ぐ一閃",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 9.5,
        "scale": "M",
        "shape": "line",
        "fxId": "fx_sp_201_6",
        "desc": "【無】直線貫通ATK340%。"
      },
      {
        "lv": 75,
        "name": "熱血四連斬",
        "type": "特殊",
        "category": "special",
        "elem": "none",
        "ct": 11.5,
        "scale": "M",
        "shape": "multihit",
        "fxId": "fx_sp_201_7",
        "desc": "【無】ATK100%×4連撃。"
      },
      {
        "lv": 100,
        "name": "兄超えの秘剣",
        "type": "奥義",
        "category": "ult",
        "elem": "none",
        "ct": 14.0,
        "scale": "L",
        "shape": "circle",
        "fxId": "fx_sp_201_8",
        "desc": "【無】全域ATK450%＋防御15%貫通。"
      }
    ]
  },
  {
    "id": "sp_202",
    "name": "シンシア",
    "star": 2,
    "jobId": "pyro",
    "gender": "女性",
    "height": "163cm",
    "weight": "50kg",
    "favorite": "シナモンロール",
    "trait": "火与ダメ+10% / 火傷敵へ与ダメ+15%",
    "bio": "情熱的な火のパイロマンサー。明るく前向きに敵陣を焼く。",
    "storySetting": "元気いっぱいの炎術師。小さな火花から大きな炎まで自在に扱う。",
    "passives": [
      {
        "lv": 1,
        "desc": "火与ダメ+10%"
      },
      {
        "lv": 30,
        "desc": "火傷敵へ与ダメ+15%"
      }
    ],
    "skills": [
      {
        "lv": 1,
        "name": "フレイムダンス",
        "type": "通常",
        "category": "normal",
        "elem": "fire",
        "ct": 3.5,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_sp_202_1",
        "desc": "【火】魔力150%＋火傷1層(6秒)。"
      },
      {
        "lv": 3,
        "name": "イグニッション",
        "type": "通常",
        "category": "normal",
        "elem": "fire",
        "ct": 6.0,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_202_2",
        "desc": "【火】魔力200%＋火傷2層(6秒)。"
      },
      {
        "lv": 8,
        "name": "情熱の灯火",
        "type": "通常",
        "category": "normal",
        "elem": "fire",
        "ct": 8.5,
        "scale": "S",
        "shape": "circle",
        "fxId": "fx_sp_202_3",
        "desc": "【火/バフ】6秒間ATK+18%。"
      },
      {
        "lv": 15,
        "name": "火花の扇",
        "type": "特殊",
        "category": "special",
        "elem": "fire",
        "ct": 9.0,
        "scale": "M",
        "shape": "cone",
        "fxId": "fx_sp_202_4",
        "desc": "【火】前方扇状魔力260%＋火傷1層。"
      },
      {
        "lv": 30,
        "name": "紅蓮の舞",
        "type": "通常",
        "category": "normal",
        "elem": "fire",
        "ct": 8.0,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_202_5",
        "desc": "【火】周囲魔力280%。"
      },
      {
        "lv": 50,
        "name": "ファイアロッド",
        "type": "通常",
        "category": "normal",
        "elem": "fire",
        "ct": 9.5,
        "scale": "M",
        "shape": "line",
        "fxId": "fx_sp_202_6",
        "desc": "【火】直線貫通魔力340%＋火傷1層。"
      },
      {
        "lv": 75,
        "name": "情熱の流星",
        "type": "特殊",
        "category": "special",
        "elem": "fire",
        "ct": 11.5,
        "scale": "M",
        "shape": "scatter",
        "fxId": "fx_sp_202_7",
        "desc": "【火】小円4発・計魔力400%＋火傷2層。"
      },
      {
        "lv": 100,
        "name": "陽炎の業火舞",
        "type": "奥義",
        "category": "ult",
        "elem": "fire",
        "ct": 14.0,
        "scale": "L",
        "shape": "scatter",
        "fxId": "fx_sp_202_8",
        "desc": "【火】全域5発・計魔力460%＋火傷3層。"
      }
    ]
  },
  {
    "id": "sp_203",
    "name": "ガウェイン",
    "star": 2,
    "jobId": "aegis",
    "gender": "男性",
    "height": "185cm",
    "weight": "88kg",
    "favorite": "塩むすび",
    "trait": "DEF+15%・ヘイト+60% / 被ダメ-10%",
    "bio": "寡黙な重装兵アイギスナイト。約束を必ず守る守護の要。",
    "storySetting": "重厚な鎧を纏い、揺るがぬ足取りで仲間を守る堅実な戦士。",
    "passives": [
      {
        "lv": 1,
        "desc": "DEF+15%・ヘイト+60%"
      },
      {
        "lv": 30,
        "desc": "被ダメ-10%"
      }
    ],
    "skills": [
      {
        "lv": 1,
        "name": "アイアンウォール",
        "type": "通常",
        "category": "normal",
        "elem": "holy",
        "ct": 6.5,
        "scale": "S",
        "shape": "circle",
        "fxId": "fx_sp_203_1",
        "desc": "【聖/バフ】6秒間DEF+25%・ヘイト+80%。"
      },
      {
        "lv": 3,
        "name": "堅実な盾打",
        "type": "通常",
        "category": "normal",
        "elem": "holy",
        "ct": 5.0,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_sp_203_2",
        "desc": "【聖】DEF145%打撃。"
      },
      {
        "lv": 8,
        "name": "ヘヴィガード",
        "type": "通常",
        "category": "normal",
        "elem": "holy",
        "ct": 8.0,
        "scale": "S",
        "shape": "circle",
        "fxId": "fx_sp_203_3",
        "desc": "【聖/バフ】6秒間被ダメ-20%。"
      },
      {
        "lv": 15,
        "name": "約束のバッシュ",
        "type": "特殊",
        "category": "special",
        "elem": "holy",
        "ct": 9.0,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_sp_203_4",
        "desc": "【聖】DEF175%＋気絶(1.0秒)。"
      },
      {
        "lv": 30,
        "name": "鋼鉄の防陣",
        "type": "通常",
        "category": "normal",
        "elem": "holy",
        "ct": 10.0,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_203_5",
        "desc": "【聖/結界】8秒間PT最大HP12%結界。"
      },
      {
        "lv": 50,
        "name": "重装薙ぎ",
        "type": "通常",
        "category": "normal",
        "elem": "holy",
        "ct": 8.5,
        "scale": "M",
        "shape": "cone",
        "fxId": "fx_sp_203_6",
        "desc": "【聖】前方扇状DEF230%。"
      },
      {
        "lv": 75,
        "name": "鉄壁の誓い",
        "type": "特殊",
        "category": "special",
        "elem": "holy",
        "ct": 11.5,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_203_7",
        "desc": "【聖/バフ】8秒間PT全員DEF+20%。"
      },
      {
        "lv": 100,
        "name": "不動の重装砦",
        "type": "奥義",
        "category": "ult",
        "elem": "holy",
        "ct": 14.0,
        "scale": "L",
        "shape": "circle",
        "fxId": "fx_sp_203_8",
        "desc": "【聖/結界】8秒間PT被ダメ-30%・最大HP16%結界。"
      }
    ]
  },
  {
    "id": "sp_204",
    "name": "カーミラ",
    "star": 2,
    "jobId": "reaper",
    "gender": "女性",
    "height": "168cm",
    "weight": "52kg",
    "favorite": "ザクロジュース",
    "trait": "常時HP8%吸収 / 敵撃破時最大HP5%回復",
    "bio": "鮮血の美学を追うクールなブラッドリーパー。",
    "storySetting": "鋭い一閃で敵を討ち、鮮やかに戦場を舞う吸血の剣士。",
    "passives": [
      {
        "lv": 1,
        "desc": "常時HP8%吸収"
      },
      {
        "lv": 30,
        "desc": "敵撃破時最大HP5%回復"
      }
    ],
    "skills": [
      {
        "lv": 1,
        "name": "スカーレットエッジ",
        "type": "通常",
        "category": "normal",
        "elem": "dark",
        "ct": 3.5,
        "scale": "S",
        "shape": "drain",
        "fxId": "fx_sp_204_1",
        "desc": "【闇】ATK150%＋HP10%吸収。"
      },
      {
        "lv": 3,
        "name": "ドレインスラッシュ",
        "type": "通常",
        "category": "normal",
        "elem": "dark",
        "ct": 6.0,
        "scale": "S",
        "shape": "drain",
        "fxId": "fx_sp_204_2",
        "desc": "【闇】ATK210%＋HP14%吸収。"
      },
      {
        "lv": 8,
        "name": "鮮血の美学",
        "type": "通常",
        "category": "normal",
        "elem": "dark",
        "ct": 8.5,
        "scale": "S",
        "shape": "circle",
        "fxId": "fx_sp_204_3",
        "desc": "【闇/バフ】6秒間ATK+18%。"
      },
      {
        "lv": 15,
        "name": "紅の薙ぎ鎌",
        "type": "特殊",
        "category": "special",
        "elem": "dark",
        "ct": 9.0,
        "scale": "M",
        "shape": "cone",
        "fxId": "fx_sp_204_4",
        "desc": "【闇】前方扇状ATK270%＋HP12%吸収。"
      },
      {
        "lv": 30,
        "name": "紅月の一閃",
        "type": "通常",
        "category": "normal",
        "elem": "dark",
        "ct": 8.0,
        "scale": "M",
        "shape": "line",
        "fxId": "fx_sp_204_5",
        "desc": "【闇】直線貫通ATK310%＋HP16%吸収。"
      },
      {
        "lv": 50,
        "name": "血霧の舞",
        "type": "通常",
        "category": "normal",
        "elem": "dark",
        "ct": 9.5,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_204_6",
        "desc": "【闇】周囲ATK350%＋HP14%吸収。"
      },
      {
        "lv": 75,
        "name": "紅蓮の魂狩り",
        "type": "特殊",
        "category": "special",
        "elem": "dark",
        "ct": 11.5,
        "scale": "M",
        "shape": "drain",
        "fxId": "fx_sp_204_7",
        "desc": "【闇】広域ATK410%＋HP18%吸収。"
      },
      {
        "lv": 100,
        "name": "真紅の夜宴",
        "type": "奥義",
        "category": "ult",
        "elem": "dark",
        "ct": 14.0,
        "scale": "L",
        "shape": "drain",
        "fxId": "fx_sp_204_8",
        "desc": "【闇】全域ATK460%＋HP20%吸収。"
      }
    ]
  },
  {
    "id": "sp_205",
    "name": "ピコ",
    "star": 2,
    "jobId": "summoner",
    "gender": "女性",
    "height": "152cm",
    "weight": "43kg",
    "favorite": "ハチミツクッキー",
    "trait": "スキル与ダメ+15% / MP消費-10%",
    "bio": "精霊と心を通わせる陽気なサモナー。",
    "storySetting": "小さな精霊たちと仲良しの召喚術師。賑やかな連携で戦う。",
    "passives": [
      {
        "lv": 1,
        "desc": "スキル与ダメ+15%"
      },
      {
        "lv": 30,
        "desc": "MP消費-10%"
      }
    ],
    "skills": [
      {
        "lv": 1,
        "name": "もふもふ突撃",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 3.5,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_sp_205_1",
        "desc": "【無/召喚】魔力145%突撃。",
        "summonId": "summon_fluffy",
        "summonDuration": 10
      },
      {
        "lv": 3,
        "name": "精霊ボール",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 5.0,
        "scale": "M",
        "shape": "chain",
        "fxId": "fx_sp_205_2",
        "desc": "【無/召喚】3体連鎖魔力185%。"
      },
      {
        "lv": 8,
        "name": "精霊の応援歌",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 8.5,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_205_3",
        "desc": "【無/バフ】6秒間PT全員ATK+12%・攻速+10%。"
      },
      {
        "lv": 15,
        "name": "みんな集合！",
        "type": "特殊",
        "category": "special",
        "elem": "none",
        "ct": 9.0,
        "scale": "M",
        "shape": "scatter",
        "fxId": "fx_sp_205_4",
        "desc": "【無/召喚】小円4発・計魔力260%。",
        "summonId": "summon_fluffy",
        "summonDuration": 12
      },
      {
        "lv": 30,
        "name": "精霊ラッシュ",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 8.0,
        "scale": "S",
        "shape": "multihit",
        "fxId": "fx_sp_205_5",
        "desc": "【無/召喚】魔力90%×3連撃。"
      },
      {
        "lv": 50,
        "name": "もふもふウェーブ",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 9.5,
        "scale": "M",
        "shape": "cone",
        "fxId": "fx_sp_205_6",
        "desc": "【無/召喚】前方扇状魔力330%。"
      },
      {
        "lv": 75,
        "name": "ハチミツ応援陣",
        "type": "特殊",
        "category": "special",
        "elem": "none",
        "ct": 11.5,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_205_7",
        "desc": "【無/支援】8秒間PT全員ATK+20%・HP10%回復。"
      },
      {
        "lv": 100,
        "name": "陽気な精霊大行進",
        "type": "奥義",
        "category": "ult",
        "elem": "none",
        "ct": 14.0,
        "scale": "L",
        "shape": "scatter",
        "fxId": "fx_sp_205_8",
        "desc": "【無/召喚】全域6発・計魔力450%＋PT全員ATK+15%。",
        "summonId": "summon_fluffy",
        "summonDuration": 15
      }
    ]
  },
  {
    "id": "sp_206",
    "name": "ドレッド",
    "star": 2,
    "jobId": "berserker",
    "gender": "男性",
    "height": "184cm",
    "weight": "86kg",
    "favorite": "スモークチーズ",
    "trait": "範囲与ダメ+12% / 被弾時5秒ATK+10%",
    "bio": "荒くれ者だが根は仲間思いのバーサーカー。",
    "storySetting": "荒々しい振る舞いの裏に熱い義侠心を秘めた闘士。",
    "passives": [
      {
        "lv": 1,
        "desc": "範囲与ダメ+12%"
      },
      {
        "lv": 30,
        "desc": "被弾時5秒ATK+10%"
      }
    ],
    "skills": [
      {
        "lv": 1,
        "name": "ワイルドスイング",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 4.0,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_206_1",
        "desc": "【無】周囲ATK165%。"
      },
      {
        "lv": 3,
        "name": "荒くれ強打",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 5.0,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_sp_206_2",
        "desc": "【無】ATK205%強打。"
      },
      {
        "lv": 8,
        "name": "ウォークライ",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 8.5,
        "scale": "S",
        "shape": "circle",
        "fxId": "fx_sp_206_3",
        "desc": "【無/バフ】6秒間ATK+20%。"
      },
      {
        "lv": 15,
        "name": "義侠の粉砕撃",
        "type": "特殊",
        "category": "special",
        "elem": "none",
        "ct": 9.0,
        "scale": "M",
        "shape": "cone",
        "fxId": "fx_sp_206_4",
        "desc": "【無】前方扇状ATK275%＋防破(5秒)。"
      },
      {
        "lv": 30,
        "name": "豪快薙ぎ払い",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 7.5,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_206_5",
        "desc": "【無】周囲ATK290%＋ノックバック。"
      },
      {
        "lv": 50,
        "name": "ブル・チャージ",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 9.5,
        "scale": "M",
        "shape": "line",
        "fxId": "fx_sp_206_6",
        "desc": "【無】直線貫通ATK350%。"
      },
      {
        "lv": 75,
        "name": "荒野の大地震",
        "type": "特殊",
        "category": "special",
        "elem": "none",
        "ct": 11.5,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_206_7",
        "desc": "【無】周囲ATK410%＋気絶(1.0秒)。"
      },
      {
        "lv": 100,
        "name": "漢のフルバースト",
        "type": "奥義",
        "category": "ult",
        "elem": "none",
        "ct": 14.0,
        "scale": "L",
        "shape": "circle",
        "fxId": "fx_sp_206_8",
        "desc": "【無】全域ATK470%＋防破(6秒)。"
      }
    ]
  },
  {
    "id": "sp_207",
    "name": "フリージア",
    "star": 2,
    "jobId": "frost",
    "gender": "女性",
    "height": "165cm",
    "weight": "50kg",
    "favorite": "レモンシャーベット",
    "trait": "MP消費-10% / 減速持続+1.5秒",
    "bio": "冷静沈着なフロストウィザード。",
    "storySetting": "落ち着いた判断力で戦況を見極める氷雪の魔導士。",
    "passives": [
      {
        "lv": 1,
        "desc": "MP消費-10%"
      },
      {
        "lv": 30,
        "desc": "減速持続+1.5秒"
      }
    ],
    "skills": [
      {
        "lv": 1,
        "name": "フロストミスト",
        "type": "通常",
        "category": "normal",
        "elem": "ice",
        "ct": 3.5,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_sp_207_1",
        "desc": "【氷】魔力145%＋減速(5秒)。"
      },
      {
        "lv": 3,
        "name": "アイシクルレイン",
        "type": "通常",
        "category": "normal",
        "elem": "ice",
        "ct": 6.0,
        "scale": "M",
        "shape": "scatter",
        "fxId": "fx_sp_207_2",
        "desc": "【氷】小円4発・計魔力205%。"
      },
      {
        "lv": 8,
        "name": "冷静な氷壁",
        "type": "通常",
        "category": "normal",
        "elem": "ice",
        "ct": 8.5,
        "scale": "S",
        "shape": "circle",
        "fxId": "fx_sp_207_3",
        "desc": "【氷/バフ】6秒間被ダメ-18%。"
      },
      {
        "lv": 15,
        "name": "氷結の輪",
        "type": "特殊",
        "category": "special",
        "elem": "ice",
        "ct": 9.0,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_207_4",
        "desc": "【氷】周囲魔力260%＋30%凍結(2秒)。"
      },
      {
        "lv": 30,
        "name": "吹雪の結界",
        "type": "通常",
        "category": "normal",
        "elem": "ice",
        "ct": 8.5,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_207_5",
        "desc": "【氷】周囲魔力270%＋減速(6秒)。"
      },
      {
        "lv": 50,
        "name": "氷の細槍",
        "type": "通常",
        "category": "normal",
        "elem": "ice",
        "ct": 9.5,
        "scale": "M",
        "shape": "line",
        "fxId": "fx_sp_207_6",
        "desc": "【氷】直線貫通魔力340%＋減速(5秒)。"
      },
      {
        "lv": 75,
        "name": "極寒の風",
        "type": "特殊",
        "category": "special",
        "elem": "ice",
        "ct": 11.5,
        "scale": "M",
        "shape": "cone",
        "fxId": "fx_sp_207_7",
        "desc": "【氷】前方扇状魔力400%＋凍結(2秒)。"
      },
      {
        "lv": 100,
        "name": "銀雪の審判",
        "type": "奥義",
        "category": "ult",
        "elem": "ice",
        "ct": 14.0,
        "scale": "L",
        "shape": "scatter",
        "fxId": "fx_sp_207_8",
        "desc": "【氷】全域5発・計魔力455%＋凍結(2秒)。"
      }
    ]
  },
  {
    "id": "sp_208",
    "name": "影丸",
    "star": 2,
    "jobId": "rogue",
    "gender": "男性",
    "height": "172cm",
    "weight": "60kg",
    "favorite": "緑茶と団子",
    "trait": "回避率+12%・ヘイト-35% / 会心率+10%",
    "bio": "任務に忠実な忍びのシャドウローグ。",
    "storySetting": "静かに闇を駆ける忍び。素早い動きで敵を翻弄する。",
    "passives": [
      {
        "lv": 1,
        "desc": "回避率+12%・ヘイト-35%"
      },
      {
        "lv": 30,
        "desc": "会心率+10%"
      }
    ],
    "skills": [
      {
        "lv": 1,
        "name": "苦無連投",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 3.5,
        "scale": "S",
        "shape": "multihit",
        "fxId": "fx_sp_208_1",
        "desc": "【無】ATK75%×2連撃。"
      },
      {
        "lv": 3,
        "name": "手裏剣走り",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 4.8,
        "scale": "S",
        "shape": "line",
        "fxId": "fx_sp_208_2",
        "desc": "【無】直線ATK185%。"
      },
      {
        "lv": 8,
        "name": "煙玉隠れ",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 8.5,
        "scale": "S",
        "shape": "circle",
        "fxId": "fx_sp_208_3",
        "desc": "【無/バフ】5秒間回避+20%。"
      },
      {
        "lv": 15,
        "name": "忍びの急所突き",
        "type": "特殊",
        "category": "special",
        "elem": "none",
        "ct": 9.0,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_sp_208_4",
        "desc": "【無】ATK265%＋会心+15%。"
      },
      {
        "lv": 30,
        "name": "影分身斬",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 7.5,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_sp_208_5",
        "desc": "【無】ATK280%＋会心+15%。"
      },
      {
        "lv": 50,
        "name": "苦無乱れ撃ち",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 9.0,
        "scale": "M",
        "shape": "cone",
        "fxId": "fx_sp_208_6",
        "desc": "【無】前方扇状ATK330%。"
      },
      {
        "lv": 75,
        "name": "疾風忍法・四連",
        "type": "特殊",
        "category": "special",
        "elem": "none",
        "ct": 11.5,
        "scale": "M",
        "shape": "multihit",
        "fxId": "fx_sp_208_7",
        "desc": "【無】ATK100%×4連撃。"
      },
      {
        "lv": 100,
        "name": "秘伝・影縫いの極",
        "type": "奥義",
        "category": "ult",
        "elem": "none",
        "ct": 14.0,
        "scale": "L",
        "shape": "multihit",
        "fxId": "fx_sp_208_8",
        "desc": "【無】ATK90%×5連撃＋減速(5秒)。"
      }
    ]
  },
  {
    "id": "sp_209",
    "name": "ロザリア",
    "star": 2,
    "jobId": "priest",
    "gender": "女性",
    "height": "160cm",
    "weight": "47kg",
    "favorite": "ハーブティー",
    "trait": "与回復量+12% / 回復対象へDEF+10%(4秒)",
    "bio": "慈愛に満ちた修道女セイントプリースト。",
    "storySetting": "穏やかな祈りで味方の心を落ち着かせる癒やし手。",
    "passives": [
      {
        "lv": 1,
        "desc": "与回復量+12%"
      },
      {
        "lv": 30,
        "desc": "回復対象へDEF+10%(4秒)"
      }
    ],
    "skills": [
      {
        "lv": 1,
        "name": "慈愛の祈り",
        "type": "通常",
        "category": "normal",
        "elem": "holy",
        "ct": 4.0,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_sp_209_1",
        "desc": "【聖/回復】味方1人リジェネ(毎秒HP4%/5秒)。"
      },
      {
        "lv": 3,
        "name": "聖光の粒",
        "type": "通常",
        "category": "normal",
        "elem": "holy",
        "ct": 4.8,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_sp_209_2",
        "desc": "【聖】魔力145%聖ダメージ。"
      },
      {
        "lv": 8,
        "name": "プロテクション",
        "type": "通常",
        "category": "normal",
        "elem": "holy",
        "ct": 8.5,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_209_3",
        "desc": "【聖/バフ】6秒間PT全員DEF+15%。"
      },
      {
        "lv": 15,
        "name": "修道女の癒やし",
        "type": "特殊",
        "category": "special",
        "elem": "holy",
        "ct": 9.5,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_209_4",
        "desc": "【聖/回復】PT全員魔力140%回復＋異常1種解除。"
      },
      {
        "lv": 30,
        "name": "聖なる癒やし波",
        "type": "通常",
        "category": "normal",
        "elem": "holy",
        "ct": 8.0,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_209_5",
        "desc": "【聖/回復】PT全員魔力160%回復。"
      },
      {
        "lv": 50,
        "name": "穏やかな祝福",
        "type": "通常",
        "category": "normal",
        "elem": "holy",
        "ct": 10.0,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_209_6",
        "desc": "【聖/バフ】8秒間PT全員ATK+12%・DEF+15%。"
      },
      {
        "lv": 75,
        "name": "祈りの蘇生",
        "type": "特殊",
        "category": "special",
        "elem": "holy",
        "ct": 13.0,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_sp_209_7",
        "desc": "【聖/蘇生】味方1人HP65%蘇生。"
      },
      {
        "lv": 100,
        "name": "慈愛の大聖歌",
        "type": "奥義",
        "category": "ult",
        "elem": "holy",
        "ct": 14.5,
        "scale": "L",
        "shape": "circle",
        "fxId": "fx_sp_209_8",
        "desc": "【聖/回復】PT全員魔力230%回復＋最大HP12%結界。"
      }
    ]
  },
  {
    "id": "sp_210",
    "name": "ヴェノム",
    "star": 2,
    "jobId": "weaver",
    "gender": "男性",
    "height": "178cm",
    "weight": "65kg",
    "favorite": "スパイスティー",
    "trait": "毒与ダメ+15% / 状態異常持続+1.5秒",
    "bio": "薬と呪術に通じたカースウィーバー。",
    "storySetting": "調合と呪術を組み合わせ、相手をじわじわと弱らせる。",
    "passives": [
      {
        "lv": 1,
        "desc": "毒与ダメ+15%"
      },
      {
        "lv": 30,
        "desc": "状態異常持続+1.5秒"
      }
    ],
    "skills": [
      {
        "lv": 1,
        "name": "ポイズンミスト",
        "type": "通常",
        "category": "normal",
        "elem": "dark",
        "ct": 4.0,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_sp_210_1",
        "desc": "【闇】魔力130%＋毒1層(8秒)。"
      },
      {
        "lv": 3,
        "name": "劇薬散布",
        "type": "通常",
        "category": "normal",
        "elem": "dark",
        "ct": 5.0,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_210_2",
        "desc": "【闇】周囲魔力175%＋毒1層。"
      },
      {
        "lv": 8,
        "name": "ウィークネス",
        "type": "通常",
        "category": "normal",
        "elem": "dark",
        "ct": 7.5,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_sp_210_3",
        "desc": "【闇】魔力140%＋防破(6秒)。"
      },
      {
        "lv": 15,
        "name": "毒呪の連鎖",
        "type": "特殊",
        "category": "special",
        "elem": "dark",
        "ct": 9.0,
        "scale": "M",
        "shape": "chain",
        "fxId": "fx_sp_210_4",
        "desc": "【闇】3体連鎖魔力230%＋毒1層。"
      },
      {
        "lv": 30,
        "name": "猛毒の呪詛",
        "type": "通常",
        "category": "normal",
        "elem": "dark",
        "ct": 8.5,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_210_5",
        "desc": "【闇】周囲魔力260%＋毒2層(8秒)。"
      },
      {
        "lv": 50,
        "name": "毒霧の奔流",
        "type": "通常",
        "category": "normal",
        "elem": "dark",
        "ct": 9.5,
        "scale": "M",
        "shape": "cone",
        "fxId": "fx_sp_210_6",
        "desc": "【闇】前方扇状魔力330%＋減速(5秒)。"
      },
      {
        "lv": 75,
        "name": "調合・劇毒爆弾",
        "type": "特殊",
        "category": "special",
        "elem": "dark",
        "ct": 11.5,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_210_7",
        "desc": "【闇】周囲魔力390%＋毒2層＋防破。"
      },
      {
        "lv": 100,
        "name": "禁断の猛毒陣",
        "type": "奥義",
        "category": "ult",
        "elem": "dark",
        "ct": 14.0,
        "scale": "L",
        "shape": "scatter",
        "fxId": "fx_sp_210_8",
        "desc": "【闇】全域5発・計魔力440%＋毒3層(8秒)。"
      }
    ]
  },
  {
    "id": "sp_101",
    "name": "アルト",
    "star": 1,
    "jobId": "blade",
    "gender": "男性",
    "height": "173cm",
    "weight": "63kg",
    "favorite": "パンとスープ",
    "trait": "基本ATK+6%",
    "bio": "夢を抱いて深淵へ挑んだ新米ブレイドマスター。",
    "storySetting": "憧れの冒険者を追って深淵へ踏み出した見習い剣士。",
    "passives": [
      {
        "lv": 1,
        "desc": "基本ATK+6%"
      }
    ],
    "skills": [
      {
        "lv": 1,
        "name": "見習い斬り",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 3.0,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_sp_101_1",
        "desc": "【無】ATK130%単体斬撃。"
      },
      {
        "lv": 3,
        "name": "気合の一閃",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 5.0,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_sp_101_2",
        "desc": "【無】ATK175%単体斬撃。"
      },
      {
        "lv": 8,
        "name": "憧れの構え",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 8.5,
        "scale": "S",
        "shape": "circle",
        "fxId": "fx_sp_101_3",
        "desc": "【無/バフ】6秒間ATK+15%。"
      },
      {
        "lv": 15,
        "name": "見習い薙ぎ",
        "type": "特殊",
        "category": "special",
        "elem": "none",
        "ct": 9.0,
        "scale": "M",
        "shape": "cone",
        "fxId": "fx_sp_101_4",
        "desc": "【無】前方扇状ATK230%。"
      },
      {
        "lv": 30,
        "name": "連続斬り",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 7.5,
        "scale": "S",
        "shape": "multihit",
        "fxId": "fx_sp_101_5",
        "desc": "【無】ATK85%×3連撃。"
      },
      {
        "lv": 50,
        "name": "渾身の突き",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 9.5,
        "scale": "M",
        "shape": "line",
        "fxId": "fx_sp_101_6",
        "desc": "【無】直線貫通ATK310%。"
      },
      {
        "lv": 75,
        "name": "努力の四連撃",
        "type": "特殊",
        "category": "special",
        "elem": "none",
        "ct": 11.5,
        "scale": "M",
        "shape": "multihit",
        "fxId": "fx_sp_101_7",
        "desc": "【無】ATK90%×4連撃。"
      },
      {
        "lv": 100,
        "name": "夢見る剣士の奥義",
        "type": "奥義",
        "category": "ult",
        "elem": "none",
        "ct": 14.0,
        "scale": "L",
        "shape": "circle",
        "fxId": "fx_sp_101_8",
        "desc": "【無】全域ATK410%。"
      }
    ]
  },
  {
    "id": "sp_102",
    "name": "フレイ",
    "star": 1,
    "jobId": "pyro",
    "gender": "女性",
    "height": "158cm",
    "weight": "46kg",
    "favorite": "焼きリンゴ",
    "trait": "魔力+6%・火与ダメ+5%",
    "bio": "火花の扱いを覚えたばかりのパイロマンサー訓練生。",
    "storySetting": "炎の魔法を学び始めたばかりの魔導訓練生。",
    "passives": [
      {
        "lv": 1,
        "desc": "魔力+6%・火与ダメ+5%"
      }
    ],
    "skills": [
      {
        "lv": 1,
        "name": "プチファイア",
        "type": "通常",
        "category": "normal",
        "elem": "fire",
        "ct": 3.0,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_sp_102_1",
        "desc": "【火】魔力135%火球。"
      },
      {
        "lv": 3,
        "name": "ファイアボルト",
        "type": "通常",
        "category": "normal",
        "elem": "fire",
        "ct": 5.0,
        "scale": "S",
        "shape": "line",
        "fxId": "fx_sp_102_2",
        "desc": "【火】直線魔力175%＋火傷1層。"
      },
      {
        "lv": 8,
        "name": "火花集中",
        "type": "通常",
        "category": "normal",
        "elem": "fire",
        "ct": 8.5,
        "scale": "S",
        "shape": "circle",
        "fxId": "fx_sp_102_3",
        "desc": "【火/バフ】6秒間ATK+15%。"
      },
      {
        "lv": 15,
        "name": "炎の輪",
        "type": "特殊",
        "category": "special",
        "elem": "fire",
        "ct": 9.0,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_102_4",
        "desc": "【火】周囲魔力230%＋火傷1層。"
      },
      {
        "lv": 30,
        "name": "フレイムブレス",
        "type": "通常",
        "category": "normal",
        "elem": "fire",
        "ct": 8.0,
        "scale": "M",
        "shape": "cone",
        "fxId": "fx_sp_102_5",
        "desc": "【火】前方扇状魔力265%＋火傷1層。"
      },
      {
        "lv": 50,
        "name": "火球シャワー",
        "type": "通常",
        "category": "normal",
        "elem": "fire",
        "ct": 9.5,
        "scale": "M",
        "shape": "scatter",
        "fxId": "fx_sp_102_6",
        "desc": "【火】小円4発・計魔力310%。"
      },
      {
        "lv": 75,
        "name": "バーニングボム",
        "type": "特殊",
        "category": "special",
        "elem": "fire",
        "ct": 11.5,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_102_7",
        "desc": "【火】周囲魔力365%＋火傷2層。"
      },
      {
        "lv": 100,
        "name": "訓練生の大火炎",
        "type": "奥義",
        "category": "ult",
        "elem": "fire",
        "ct": 14.0,
        "scale": "L",
        "shape": "scatter",
        "fxId": "fx_sp_102_8",
        "desc": "【火】全域5発・計魔力415%＋火傷2層。"
      }
    ]
  },
  {
    "id": "sp_103",
    "name": "ボルツ",
    "star": 1,
    "jobId": "aegis",
    "gender": "男性",
    "height": "180cm",
    "weight": "82kg",
    "favorite": "堅焼きパン",
    "trait": "最大HP+8%・ヘイト+40%",
    "bio": "頑丈な体格が自慢のアイギスナイト見習い。",
    "storySetting": "丈夫な体を生かして前線に立とうとする新米守護者。",
    "passives": [
      {
        "lv": 1,
        "desc": "最大HP+8%・ヘイト+40%"
      }
    ],
    "skills": [
      {
        "lv": 1,
        "name": "盾構え",
        "type": "通常",
        "category": "normal",
        "elem": "holy",
        "ct": 6.0,
        "scale": "S",
        "shape": "circle",
        "fxId": "fx_sp_103_1",
        "desc": "【聖/バフ】5秒間DEF+18%。"
      },
      {
        "lv": 3,
        "name": "タックル",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 5.0,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_sp_103_2",
        "desc": "【無】DEF130%＋ノックバック。"
      },
      {
        "lv": 8,
        "name": "踏ん張り",
        "type": "通常",
        "category": "normal",
        "elem": "holy",
        "ct": 8.5,
        "scale": "S",
        "shape": "circle",
        "fxId": "fx_sp_103_3",
        "desc": "【聖/バフ】6秒間被ダメ-15%。"
      },
      {
        "lv": 15,
        "name": "重盾撃ち",
        "type": "特殊",
        "category": "special",
        "elem": "holy",
        "ct": 9.0,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_sp_103_4",
        "desc": "【聖】DEF160%＋気絶(1.0秒)。"
      },
      {
        "lv": 30,
        "name": "見習い防壁",
        "type": "通常",
        "category": "normal",
        "elem": "holy",
        "ct": 9.5,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_103_5",
        "desc": "【聖/結界】6秒間PT最大HP10%結界。"
      },
      {
        "lv": 50,
        "name": "頑丈薙ぎ",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 8.5,
        "scale": "M",
        "shape": "cone",
        "fxId": "fx_sp_103_6",
        "desc": "【無】前方扇状DEF210%。"
      },
      {
        "lv": 75,
        "name": "鉄の護り",
        "type": "特殊",
        "category": "special",
        "elem": "holy",
        "ct": 11.5,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_103_7",
        "desc": "【聖/バフ】8秒間PT全員DEF+15%。"
      },
      {
        "lv": 100,
        "name": "頑丈自慢の大盾陣",
        "type": "奥義",
        "category": "ult",
        "elem": "holy",
        "ct": 14.0,
        "scale": "L",
        "shape": "circle",
        "fxId": "fx_sp_103_8",
        "desc": "【聖/結界】8秒間PT被ダメ-25%・最大HP12%結界。"
      }
    ]
  },
  {
    "id": "sp_104",
    "name": "リーチ",
    "star": 1,
    "jobId": "reaper",
    "gender": "男性",
    "height": "175cm",
    "weight": "62kg",
    "favorite": "干し肉",
    "trait": "常時HP5%吸収",
    "bio": "生き延びる執念だけで戦ったブラッドリーパー。",
    "storySetting": "過酷な環境を生き抜いてきた流浪の探索者。",
    "passives": [
      {
        "lv": 1,
        "desc": "常時HP5%吸収"
      }
    ],
    "skills": [
      {
        "lv": 1,
        "name": "かすり吸収",
        "type": "通常",
        "category": "normal",
        "elem": "dark",
        "ct": 3.0,
        "scale": "S",
        "shape": "drain",
        "fxId": "fx_sp_104_1",
        "desc": "【闇】ATK130%＋HP8%吸収。"
      },
      {
        "lv": 3,
        "name": "ライフタップ",
        "type": "通常",
        "category": "normal",
        "elem": "dark",
        "ct": 5.5,
        "scale": "S",
        "shape": "drain",
        "fxId": "fx_sp_104_2",
        "desc": "【闇】ATK165%＋HP12%吸収。"
      },
      {
        "lv": 8,
        "name": "執念の構え",
        "type": "通常",
        "category": "normal",
        "elem": "dark",
        "ct": 8.5,
        "scale": "S",
        "shape": "circle",
        "fxId": "fx_sp_104_3",
        "desc": "【闇/バフ】6秒間ATK+15%。"
      },
      {
        "lv": 15,
        "name": "生存の薙ぎ",
        "type": "特殊",
        "category": "special",
        "elem": "dark",
        "ct": 9.0,
        "scale": "M",
        "shape": "cone",
        "fxId": "fx_sp_104_4",
        "desc": "【闇】前方扇状ATK235%＋HP10%吸収。"
      },
      {
        "lv": 30,
        "name": "血吸い連斬",
        "type": "通常",
        "category": "normal",
        "elem": "dark",
        "ct": 8.0,
        "scale": "S",
        "shape": "drain",
        "fxId": "fx_sp_104_5",
        "desc": "【闇】ATK270%＋HP14%吸収。"
      },
      {
        "lv": 50,
        "name": "闇の突き",
        "type": "通常",
        "category": "normal",
        "elem": "dark",
        "ct": 9.5,
        "scale": "M",
        "shape": "line",
        "fxId": "fx_sp_104_6",
        "desc": "【闇】直線貫通ATK315%＋HP12%吸収。"
      },
      {
        "lv": 75,
        "name": "流浪の刈り取り",
        "type": "特殊",
        "category": "special",
        "elem": "dark",
        "ct": 11.5,
        "scale": "M",
        "shape": "drain",
        "fxId": "fx_sp_104_7",
        "desc": "【闇】広域ATK365%＋HP15%吸収。"
      },
      {
        "lv": 100,
        "name": "執念の血祭",
        "type": "奥義",
        "category": "ult",
        "elem": "dark",
        "ct": 14.0,
        "scale": "L",
        "shape": "drain",
        "fxId": "fx_sp_104_8",
        "desc": "【闇】全域ATK415%＋HP18%吸収。"
      }
    ]
  },
  {
    "id": "sp_105",
    "name": "ミミ",
    "star": 1,
    "jobId": "summoner",
    "gender": "女性",
    "height": "150cm",
    "weight": "41kg",
    "favorite": "甘いミルク",
    "trait": "スキル与ダメ+8%",
    "bio": "不思議な石を拾った心優しいサモナー少女。",
    "storySetting": "光る石との出会いをきっかけに精霊と心を通わせた少女。",
    "passives": [
      {
        "lv": 1,
        "desc": "スキル与ダメ+8%"
      }
    ],
    "skills": [
      {
        "lv": 1,
        "name": "ウィスプ召喚",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 4.0,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_sp_105_1",
        "desc": "【無/召喚】魔力130%精霊弾。",
        "summonId": "summon_wisp",
        "summonDuration": 10
      },
      {
        "lv": 3,
        "name": "プチヒール",
        "type": "通常",
        "category": "normal",
        "elem": "holy",
        "ct": 6.0,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_sp_105_2",
        "desc": "【聖/回復】味方1人HP魔力120%回復。"
      },
      {
        "lv": 8,
        "name": "石の応援",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 8.5,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_105_3",
        "desc": "【無/バフ】6秒間PT全員ATK+10%。"
      },
      {
        "lv": 15,
        "name": "小精霊の輪",
        "type": "特殊",
        "category": "special",
        "elem": "none",
        "ct": 9.0,
        "scale": "M",
        "shape": "chain",
        "fxId": "fx_sp_105_4",
        "desc": "【無/召喚】3体連鎖魔力215%。",
        "summonId": "summon_wisp",
        "summonDuration": 12
      },
      {
        "lv": 30,
        "name": "ウィスプ連弾",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 8.0,
        "scale": "S",
        "shape": "multihit",
        "fxId": "fx_sp_105_5",
        "desc": "【無/召喚】魔力85%×3連撃。"
      },
      {
        "lv": 50,
        "name": "光る石の波",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 9.5,
        "scale": "M",
        "shape": "cone",
        "fxId": "fx_sp_105_6",
        "desc": "【無/召喚】前方扇状魔力300%。"
      },
      {
        "lv": 75,
        "name": "優しい光",
        "type": "特殊",
        "category": "special",
        "elem": "holy",
        "ct": 11.5,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_105_7",
        "desc": "【聖/回復】PT全員魔力140%回復。"
      },
      {
        "lv": 100,
        "name": "不思議な石の奇跡",
        "type": "奥義",
        "category": "ult",
        "elem": "none",
        "ct": 14.0,
        "scale": "L",
        "shape": "scatter",
        "fxId": "fx_sp_105_8",
        "desc": "【無/召喚】全域5発・計魔力405%。",
        "summonId": "summon_wisp",
        "summonDuration": 15
      }
    ]
  },
  {
    "id": "sp_106",
    "name": "ゴロ",
    "star": 1,
    "jobId": "berserker",
    "gender": "男性",
    "height": "179cm",
    "weight": "84kg",
    "favorite": "肉団子",
    "trait": "基本ATK+5%・最大HP+5%",
    "bio": "大きな棍棒を振り回す力自慢のバーサーカー。",
    "storySetting": "力任せの豪快な一撃を得意とする新米戦士。",
    "passives": [
      {
        "lv": 1,
        "desc": "基本ATK+5%・最大HP+5%"
      }
    ],
    "skills": [
      {
        "lv": 1,
        "name": "フルスイング",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 3.5,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_sp_106_1",
        "desc": "【無】ATK145%重撃。"
      },
      {
        "lv": 3,
        "name": "棍棒回し",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 5.0,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_106_2",
        "desc": "【無】周囲ATK185%。"
      },
      {
        "lv": 8,
        "name": "気迫",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 7.5,
        "scale": "S",
        "shape": "circle",
        "fxId": "fx_sp_106_3",
        "desc": "【無/バフ】5秒間ATK+15%。"
      },
      {
        "lv": 15,
        "name": "力任せ打ち",
        "type": "特殊",
        "category": "special",
        "elem": "none",
        "ct": 9.0,
        "scale": "M",
        "shape": "cone",
        "fxId": "fx_sp_106_4",
        "desc": "【無】前方扇状ATK245%＋ノックバック。"
      },
      {
        "lv": 30,
        "name": "大振り叩き",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 8.0,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_106_5",
        "desc": "【無】周囲ATK275%。"
      },
      {
        "lv": 50,
        "name": "どっすん突進",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 9.5,
        "scale": "M",
        "shape": "line",
        "fxId": "fx_sp_106_6",
        "desc": "【無】直線貫通ATK320%。"
      },
      {
        "lv": 75,
        "name": "地面叩き",
        "type": "特殊",
        "category": "special",
        "elem": "none",
        "ct": 11.5,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_106_7",
        "desc": "【無】周囲ATK375%＋気絶(1.0秒)。"
      },
      {
        "lv": 100,
        "name": "力自慢の一撃",
        "type": "奥義",
        "category": "ult",
        "elem": "none",
        "ct": 14.0,
        "scale": "L",
        "shape": "circle",
        "fxId": "fx_sp_106_8",
        "desc": "【無】全域ATK425%。"
      }
    ]
  },
  {
    "id": "sp_107",
    "name": "ユキ",
    "star": 1,
    "jobId": "frost",
    "gender": "女性",
    "height": "157cm",
    "weight": "45kg",
    "favorite": "温かいココア",
    "trait": "氷与ダメ+5%・攻撃時20%減速(3秒)",
    "bio": "雪国出身の静かなフロストウィザード見習い。",
    "storySetting": "北の雪原からやってきた穏やかな氷魔導の見習い。",
    "passives": [
      {
        "lv": 1,
        "desc": "氷与ダメ+5%・攻撃時20%減速(3秒)"
      }
    ],
    "skills": [
      {
        "lv": 1,
        "name": "スノーアロー",
        "type": "通常",
        "category": "normal",
        "elem": "ice",
        "ct": 3.0,
        "scale": "S",
        "shape": "line",
        "fxId": "fx_sp_107_1",
        "desc": "【氷】直線魔力130%＋減速(4秒)。"
      },
      {
        "lv": 3,
        "name": "チルタッチ",
        "type": "通常",
        "category": "normal",
        "elem": "ice",
        "ct": 5.5,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_sp_107_2",
        "desc": "【氷】魔力165%＋減速(5秒)。"
      },
      {
        "lv": 8,
        "name": "雪の衣",
        "type": "通常",
        "category": "normal",
        "elem": "ice",
        "ct": 8.5,
        "scale": "S",
        "shape": "circle",
        "fxId": "fx_sp_107_3",
        "desc": "【氷/バフ】6秒間被ダメ-15%。"
      },
      {
        "lv": 15,
        "name": "小雪の輪",
        "type": "特殊",
        "category": "special",
        "elem": "ice",
        "ct": 9.0,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_107_4",
        "desc": "【氷】周囲魔力225%＋減速(5秒)。"
      },
      {
        "lv": 30,
        "name": "雪風",
        "type": "通常",
        "category": "normal",
        "elem": "ice",
        "ct": 8.0,
        "scale": "M",
        "shape": "cone",
        "fxId": "fx_sp_107_5",
        "desc": "【氷】前方扇状魔力260%＋減速(5秒)。"
      },
      {
        "lv": 50,
        "name": "つらら落とし",
        "type": "通常",
        "category": "normal",
        "elem": "ice",
        "ct": 9.5,
        "scale": "M",
        "shape": "scatter",
        "fxId": "fx_sp_107_6",
        "desc": "【氷】小円4発・計魔力310%。"
      },
      {
        "lv": 75,
        "name": "粉雪の凍縛",
        "type": "特殊",
        "category": "special",
        "elem": "ice",
        "ct": 11.5,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_107_7",
        "desc": "【氷】周囲魔力360%＋30%凍結(2秒)。"
      },
      {
        "lv": 100,
        "name": "北国の吹雪",
        "type": "奥義",
        "category": "ult",
        "elem": "ice",
        "ct": 14.0,
        "scale": "L",
        "shape": "scatter",
        "fxId": "fx_sp_107_8",
        "desc": "【氷】全域5発・計魔力410%＋凍結(2秒)。"
      }
    ]
  },
  {
    "id": "sp_108",
    "name": "コソ",
    "star": 1,
    "jobId": "rogue",
    "gender": "男性",
    "height": "169cm",
    "weight": "57kg",
    "favorite": "ナッツ",
    "trait": "回避率+8%",
    "bio": "抜け目のない探索者シャドウローグ。",
    "storySetting": "小さな隙間や罠にも素早く気づく身軽な探索者。",
    "passives": [
      {
        "lv": 1,
        "desc": "回避率+8%"
      }
    ],
    "skills": [
      {
        "lv": 1,
        "name": "素早い一歩",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 6.5,
        "scale": "S",
        "shape": "circle",
        "fxId": "fx_sp_108_1",
        "desc": "【無/バフ】5秒間回避+12%。"
      },
      {
        "lv": 3,
        "name": "不意打ち",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 5.0,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_sp_108_2",
        "desc": "【無】ATK170%＋会心+10%。"
      },
      {
        "lv": 8,
        "name": "小石投げ",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 4.5,
        "scale": "S",
        "shape": "line",
        "fxId": "fx_sp_108_3",
        "desc": "【無】直線ATK155%＋減速(4秒)。"
      },
      {
        "lv": 15,
        "name": "すばしっこい連撃",
        "type": "特殊",
        "category": "special",
        "elem": "none",
        "ct": 9.0,
        "scale": "S",
        "shape": "multihit",
        "fxId": "fx_sp_108_4",
        "desc": "【無】ATK115%×2連撃。"
      },
      {
        "lv": 30,
        "name": "隙間突き",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 7.5,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_sp_108_5",
        "desc": "【無】ATK265%＋会心+15%。"
      },
      {
        "lv": 50,
        "name": "目潰し砂",
        "type": "通常",
        "category": "normal",
        "elem": "none",
        "ct": 9.0,
        "scale": "M",
        "shape": "cone",
        "fxId": "fx_sp_108_6",
        "desc": "【無】前方扇状ATK300%＋減速(5秒)。"
      },
      {
        "lv": 75,
        "name": "探索者の四連",
        "type": "特殊",
        "category": "special",
        "elem": "none",
        "ct": 11.5,
        "scale": "M",
        "shape": "multihit",
        "fxId": "fx_sp_108_7",
        "desc": "【無】ATK90%×4連撃。"
      },
      {
        "lv": 100,
        "name": "抜け目ない必殺",
        "type": "奥義",
        "category": "ult",
        "elem": "none",
        "ct": 14.0,
        "scale": "L",
        "shape": "multihit",
        "fxId": "fx_sp_108_8",
        "desc": "【無】ATK85%×5連撃＋会心+20%。"
      }
    ]
  },
  {
    "id": "sp_109",
    "name": "ティナ",
    "star": 1,
    "jobId": "priest",
    "gender": "女性",
    "height": "156cm",
    "weight": "45kg",
    "favorite": "ハニーレモン",
    "trait": "与回復量+8%",
    "bio": "傷ついた仲間を放っておけないセイントプリースト見習い。",
    "storySetting": "小さな祈りで仲間の傷を癒やす見習いプリースト。",
    "passives": [
      {
        "lv": 1,
        "desc": "与回復量+8%"
      }
    ],
    "skills": [
      {
        "lv": 1,
        "name": "小さな癒やし",
        "type": "通常",
        "category": "normal",
        "elem": "holy",
        "ct": 4.0,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_sp_109_1",
        "desc": "【聖/回復】味方1人HP魔力140%回復。"
      },
      {
        "lv": 3,
        "name": "祝福の光",
        "type": "通常",
        "category": "normal",
        "elem": "holy",
        "ct": 6.5,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_sp_109_2",
        "desc": "【聖/回復】味方1人魔力110%回復＋DEF+8%。"
      },
      {
        "lv": 8,
        "name": "聖なる小弾",
        "type": "通常",
        "category": "normal",
        "elem": "holy",
        "ct": 5.0,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_sp_109_3",
        "desc": "【聖】魔力140%聖ダメージ。"
      },
      {
        "lv": 15,
        "name": "みんなの癒やし",
        "type": "特殊",
        "category": "special",
        "elem": "holy",
        "ct": 9.5,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_109_4",
        "desc": "【聖/回復】PT全員魔力120%回復。"
      },
      {
        "lv": 30,
        "name": "お祈り浄化",
        "type": "通常",
        "category": "normal",
        "elem": "holy",
        "ct": 8.5,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_109_5",
        "desc": "【聖/支援】PT異常1種解除＋DEF+10%。"
      },
      {
        "lv": 50,
        "name": "見習いリジェネ",
        "type": "通常",
        "category": "normal",
        "elem": "holy",
        "ct": 10.0,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_109_6",
        "desc": "【聖/回復】6秒間PT毎秒HP3%。"
      },
      {
        "lv": 75,
        "name": "懸命な蘇生",
        "type": "特殊",
        "category": "special",
        "elem": "holy",
        "ct": 13.0,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_sp_109_7",
        "desc": "【聖/蘇生】味方1人HP50%蘇生。"
      },
      {
        "lv": 100,
        "name": "精一杯の聖光",
        "type": "奥義",
        "category": "ult",
        "elem": "holy",
        "ct": 14.5,
        "scale": "L",
        "shape": "circle",
        "fxId": "fx_sp_109_8",
        "desc": "【聖/回復】PT全員魔力200%回復＋最大HP10%結界。"
      }
    ]
  },
  {
    "id": "sp_110",
    "name": "hex",
    "star": 1,
    "jobId": "weaver",
    "gender": "男性",
    "height": "171cm",
    "weight": "59kg",
    "favorite": "ハーブキャンディ",
    "trait": "弱体スキル効果+5%",
    "bio": "古びた呪符を集めていたカースウィーバー研究員。",
    "storySetting": "呪符や魔導文字の研究を続ける若き研究員。",
    "passives": [
      {
        "lv": 1,
        "desc": "弱体スキル効果+5%"
      }
    ],
    "skills": [
      {
        "lv": 1,
        "name": "お札貼り",
        "type": "通常",
        "category": "normal",
        "elem": "dark",
        "ct": 4.0,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_sp_110_1",
        "desc": "【闇】魔力120%＋防破(5秒)。"
      },
      {
        "lv": 3,
        "name": "鈍重の呪い",
        "type": "通常",
        "category": "normal",
        "elem": "dark",
        "ct": 6.0,
        "scale": "S",
        "shape": "single",
        "fxId": "fx_sp_110_2",
        "desc": "【闇】魔力135%＋減速(5秒)。"
      },
      {
        "lv": 8,
        "name": "古呪符散布",
        "type": "通常",
        "category": "normal",
        "elem": "dark",
        "ct": 5.5,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_110_3",
        "desc": "【闇】周囲魔力165%＋毒1層(8秒)。"
      },
      {
        "lv": 15,
        "name": "呪文連鎖",
        "type": "特殊",
        "category": "special",
        "elem": "dark",
        "ct": 9.0,
        "scale": "M",
        "shape": "chain",
        "fxId": "fx_sp_110_4",
        "desc": "【闇】3体連鎖魔力210%＋防破(5秒)。"
      },
      {
        "lv": 30,
        "name": "呪符ビーム",
        "type": "通常",
        "category": "normal",
        "elem": "dark",
        "ct": 8.5,
        "scale": "M",
        "shape": "line",
        "fxId": "fx_sp_110_5",
        "desc": "【闇】直線貫通魔力250%＋毒1層。"
      },
      {
        "lv": 50,
        "name": "研究成果の呪波",
        "type": "通常",
        "category": "normal",
        "elem": "dark",
        "ct": 9.5,
        "scale": "M",
        "shape": "cone",
        "fxId": "fx_sp_110_6",
        "desc": "【闇】前方扇状魔力305%＋減速(5秒)。"
      },
      {
        "lv": 75,
        "name": "複合呪符陣",
        "type": "特殊",
        "category": "special",
        "elem": "dark",
        "ct": 11.5,
        "scale": "M",
        "shape": "circle",
        "fxId": "fx_sp_110_7",
        "desc": "【闇】周囲魔力355%＋防破＋毒1層。"
      },
      {
        "lv": 100,
        "name": "禁断呪符の大実験",
        "type": "奥義",
        "category": "ult",
        "elem": "dark",
        "ct": 14.0,
        "scale": "L",
        "shape": "scatter",
        "fxId": "fx_sp_110_8",
        "desc": "【闇】全域5発・計魔力405%＋防破＋毒2層。"
      }
    ]
  }
];
})();
