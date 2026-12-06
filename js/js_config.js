const ABYSS_CONFIG = {
  storageKey: "abyss_save_v5_aikotoba",
  aikotobaPrefix: "ABYSS5-",
  partyMaxSlots: 3,
  maxLimitBreak: 5,
  gachaCosts: {
    soul: 10,
    stone: 100,
    duplicateStoneRefund: 30
  },
  defaultImageSlots: {
    bg_title: "images/bg_title.png",
    bg_camp: "images/bg_camp.png",
    banner_gacha: "images/banner_gacha.png",
    banner_shop: "images/banner_shop.png"
  },
  tutorialSteps: [
    {
      title: "深淵の拠点へようこそ",
      body: "ABYSSでは英霊を招喚・育成し、深淵ダンジョンの探索を進めます。まずは画面構成と基本操作を確認しましょう。"
    },
    {
      title: "パーティー編成と英霊一覧",
      body: "パーティー画面では大きな画像枠3つ（主人公は固定のため除外）を自由に選択・配置できます。下部メニュー左上の「英霊」からは獲得した英霊の詳細確認・凸強化・スキル/魔法の閲覧が可能です。"
    },
    {
      title: "装備・鍛冶と召喚",
      body: "「装備・鍛冶」では現在パーティー編成中のキャラのみと連動し、装備着脱や装備中・装備外アイテムの鍛冶強化ができます。「英霊の義」では魂や石を使って新英霊を招喚できます。"
    },
    {
      title: "ダンジョン探索と設定管理",
      body: "ダンジョンではオート移動や速度切替、各ページの「ホーム画面に戻る」ボタンが使えます。右上の丸型設定ボタンからは短いあいことば引継ぎや初期化・チュートリアル再挑戦も行えます。"
    }
  ]
};
