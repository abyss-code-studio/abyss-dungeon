/* =========================================================
   abyss -深淵のダンジョン- ゲームマスタデータ（コア共通データ）
   バイオーム5種 / 特殊部屋背景 / 大事なもの / 装備・レア・消耗品 / 物語・エンドロール / セット・OP・実績
   ※ 主人公10職 → js/data_jobs.js
   ※ 全40英霊 → js/data_spirits.js
   ※ ボス10体・雑魚10種・レアモブ6種 → js/data_enemies.js
========================================================= */
window.ABYSS_DATA = {
  newsItems: [],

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
  ],

  // Step 3: 全10章ボス固有セット武具（2部位/4部位効果）
  bossSets: [
    {
      id: "set_ch01_bear",
      chapter: 1,
      name: "剛熊の試練",
      p2: "最大HP+15%",
      p4: "攻撃時、確率で衝撃波（ATK120%）＆吹き飛ばし"
    },
    {
      id: "set_ch02_valzak",
      chapter: 2,
      name: "断罪の鎖",
      p2: "ATK+12%",
      p4: "HP50%以下の敵への与ダメ+30%"
    },
    {
      id: "set_ch03_freya",
      chapter: 3,
      name: "白銀の凍晶",
      p2: "氷属性ダメ+20%",
      p4: "攻撃時15%で凍結付与／凍結敵へ会心率+30%"
    },
    {
      id: "set_ch04_ignis",
      chapter: 4,
      name: "紅蓮の炉心",
      p2: "火属性ダメ+20%",
      p4: "スキル発動時、周囲に火傷スリップ＆炎爆発"
    },
    {
      id: "set_ch05_luminas",
      chapter: 5,
      name: "星詠みの幻影",
      p2: "スキルCD-12%",
      p4: "回避成功時、MP+8%回復＆次の一撃が必中会心"
    },
    {
      id: "set_ch06_chronos",
      chapter: 6,
      name: "誓約の重装",
      p2: "DEF+20%",
      p4: "被弾時、DEFの50%を周囲へ反射＋挑発効果UP"
    },
    {
      id: "set_ch07_titania",
      chapter: 7,
      name: "月露の聖域",
      p2: "回復効果+25%",
      p4: "回復時、対象に最大HP15%分のバリアを付与"
    },
    {
      id: "set_ch08_dragon",
      chapter: 8,
      name: "劫火の逆鱗",
      p2: "会心ダメ+35%",
      p4: "敵撃破時、5秒間ATK+25%＆攻撃速度+20%（重複可）"
    },
    {
      id: "set_ch09_nox",
      chapter: 9,
      name: "忘却の銀鈴",
      p2: "デバフ効果+25%",
      p4: "デバフが2個以上の敵へ与ダメ+35%"
    },
    {
      id: "set_ch10_abyscore",
      chapter: 10,
      name: "深淵の覇王",
      p2: "全ステ+12%",
      p4: "全スキルLv/威力+25%＆被ダメ-15%"
    }
  ],

  // Step 3: ランダムOP24種＋特別枠4種
  randomOptions24: [
    { id: "atk_pct", group: "atk", label: "攻撃力 +X%", min: 4, max: 18 },
    { id: "mag_pct", group: "atk", label: "魔力 +X%", min: 4, max: 18 },
    {
      id: "crit_rate",
      group: "atk",
      label: "会心率 +X%",
      min: 2,
      max: 10,
      cap: 75
    },
    {
      id: "crit_dmg",
      group: "atk",
      label: "会心ダメージ +X%",
      min: 8,
      max: 35,
      cap: 350
    },
    {
      id: "pen_pct",
      group: "atk",
      label: "防御無視 +X%",
      min: 4,
      max: 16,
      cap: 70
    },
    { id: "boss_dmg", group: "atk", label: "ボス特効 +X%", min: 5, max: 22 },
    { id: "follow_up", group: "atk", label: "追撃 +X%", min: 4, max: 16 },
    {
      id: "elem_dmg",
      group: "atk",
      label: "属性ダメージ +X%",
      min: 5,
      max: 20
    },
    { id: "aspd_pct", group: "spd", label: "攻撃速度 +X%", min: 4, max: 16 },
    { id: "cdr_pct", group: "spd", label: "スキルCT短縮 -X%", min: 3, max: 12 },
    {
      id: "mp_cost_cut",
      group: "spd",
      label: "消費MP軽減 -X%",
      min: 4,
      max: 15
    },
    {
      id: "mp_regen",
      group: "spd",
      label: "毎秒MP自然回復 +X",
      min: 1,
      max: 5
    },
    { id: "mp_leech", group: "spd", label: "攻撃時MP吸収 +X", min: 1, max: 4 },
    { id: "move_pct", group: "spd", label: "移動速度 +X%", min: 4, max: 15 },
    { id: "hp_pct", group: "def", label: "最大HP +X%", min: 5, max: 22 },
    { id: "def_pct", group: "def", label: "防御力 +X%", min: 5, max: 22 },
    {
      id: "dmg_cut",
      group: "def",
      label: "被ダメージ軽減 -X%",
      min: 3,
      max: 12
    },
    {
      id: "evade_pct",
      group: "def",
      label: "回避率 +X%",
      min: 2,
      max: 9,
      cap: 65
    },
    { id: "hp_leech", group: "def", label: "HP吸収 +X%", min: 2, max: 8 },
    {
      id: "counter_pct",
      group: "def",
      label: "被弾時カウンター +X%",
      min: 8,
      max: 35
    },
    { id: "heal_pct", group: "sup", label: "回復効果UP +X%", min: 5, max: 22 },
    {
      id: "status_rate",
      group: "sup",
      label: "状態異常付与率 +X%",
      min: 5,
      max: 20
    },
    {
      id: "drop_gold",
      group: "sup",
      label: "ドロップ/G獲得量 +X%",
      min: 5,
      max: 20
    },
    { id: "hate_mod", group: "sup", label: "ヘイト倍率 ±X%", min: -30, max: 50 }
  ],

  specialOpRunes: [
    { id: "rune_aoe_30", label: "スキル範囲+30%", isSpecial: true },
    { id: "rune_double_cast", label: "確率2連発", isSpecial: true },
    { id: "rune_skill_15", label: "全スキル威力+15%", isSpecial: true },
    {
      id: "rune_cheat_death",
      label: "死亡時1回HP30%耐え（CD60秒）",
      isSpecial: true
    }
  ],

  // Step 3: 実績・ミッション定義
  achievements: [
    {
      id: "ach_floor_10",
      name: "深淵の入門者",
      desc: "B10Fに到達する",
      reward: { stones: 5 }
    },
    {
      id: "ach_boss_1",
      name: "最初の門番撃破",
      desc: "第1章ボスを討伐する",
      reward: { abyssShards: 1 }
    },
    {
      id: "ach_forge_6",
      name: "蒼天の鍛冶師",
      desc: "装備を+6以上に強化する",
      reward: { stones: 10 }
    },
    {
      id: "ach_gacha_30",
      name: "魂の呼び手",
      desc: "英霊を累計30体獲得する",
      reward: { souls: 15 }
    }
  ]
};
