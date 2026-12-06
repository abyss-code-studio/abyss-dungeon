/* =========================================================
   abyss -深淵のダンジョン- 設定・バランス定数管理
   ※数値調整は基本的にこのファイルを変更するだけで反映可能
========================================================= */
window.ABYSS_CONFIG = {
  appName: "abyss -深淵のダンジョン-",
  storageKey: "abyss_dungeon_save_v1",
  maxChapter: 10,
  endlessStartFloor: 100,

  // ガチャ（英霊の義）排出確率（合計 100%）
  gacha: {
    costSingle: 1,
    costTen: 10,
    rates: {
      3: 6,   // ★3: 6%
      2: 30,  // ★2: 30%
      1: 64   // ★1: 64%
    },
    maxLimitBreak: 10
  },

  // 鍛冶強化（+1〜+10）テーブル
  // success: 成功率(%), demote: 失敗時に-1降格する確率(%), aura: オーラ段階
  forge: {
    maxEnhance: 10,
    levels: {
      1:  { stones: 2,  gold: 100,   success: 100, demote: 0,  aura: 0 },
      2:  { stones: 3,  gold: 250,   success: 100, demote: 0,  aura: 0 },
      3:  { stones: 5,  gold: 500,   success: 100, demote: 0,  aura: 0 },
      4:  { stones: 8,  gold: 1000,  success: 100, demote: 0,  aura: 0 },
      5:  { stones: 12, gold: 2000,  success: 100, demote: 0,  aura: 0 },
      6:  { stones: 18, gold: 4000,  success: 100, demote: 0,  aura: 6 },
      7:  { stones: 25, gold: 8000,  success: 60,  demote: 25, aura: 7 },
      8:  { stones: 35, gold: 16000, success: 40,  demote: 35, aura: 8 },
      9:  { stones: 50, gold: 32000, success: 25,  demote: 45, aura: 9 },
      10: { stones: 75, gold: 64000, success: 15,  demote: 55, aura: 10 }
    }
  },

  // リソース獲得・特殊部屋・ダンジョン倍率
  rewards: {
    chapterClearSouls: 100,      // 各章クリア報酬（100連分目安）
    treasureRoomSoulChance: 85,  // お宝部屋で英霊魂10個獲得確率(%)
    treasureRoomSoulAmount: 10,
    mobSoulChance: 2,            // 雑魚ドロップ率(%)
    bossSoulChance: 25,          // ボスドロップ率(%)
    monsterHouseMult: 1.6,       // モンスターハウスの敵ステータス＆報酬倍率
    roomChances: {
      monsterHouse: 12,          // モンスターハウス出現率(%)
      treasure: 12,              // お宝部屋出現率(%)
      fountain: 14               // 神秘の泉出現率(%)
    }
  },

  // ダンジョン画面の縮小・ズーム・速度設定
  dungeonView: {
    defaultZoom: 1.0,
    minZoom: 0.65,
    maxZoom: 1.65,
    zoomStep: 0.12,
    speeds: [1, 2, 4, 8]
  },

  // Adminモード初期値（デバッグ・検証用）
  adminDefaults: {
    startChapter: 1,
    startFloor: 1,
    playerLevel: 1,
    gold: 5000,
    stones: 100,
    souls: 100,
    topPotionCount: 10,
    grantEnhanceLevel: 6
  }
};
