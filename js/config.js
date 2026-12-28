/* =========================================================
   abyss -深淵のダンジョン- 設定・バランス定数管理
========================================================= */
window.ABYSS_CONFIG = {
  appName: "abyss -深淵のダンジョン-",
  version: "Ver. 1.0.0",
  developer: "abyss_code",
  studio: "abyss_code Studio",
  storageKey: "abyss_dungeon_save_v1",
  isProd: false, // 本番公開時は true にして Admin 機能を完全遮断
  db: {
    name: "abyss_dungeon_db",
    version: 1,
    schemaVersion: 1,
    maxSlots: 3
  },
  maxChapter: 10,

  endlessStartFloor: 100,

  gacha: {
    costSingle: 1,
    costTen: 10,
    pityMax: 100, // ★4確定天井回数
    rates: {
      4: 1,
      3: 6,
      2: 29,
      1: 64
    },
    maxLimitBreak: 10,
    overflowStones: {
      1: 10,
      2: 25,
      3: 60,
      4: 150
    }
  },

  forge: {
    maxEnhance: 10,
    levels: {
      1: { stones: 2, gold: 100, success: 100, demote: 0, aura: 0 },
      2: { stones: 3, gold: 250, success: 100, demote: 0, aura: 0 },
      3: { stones: 5, gold: 500, success: 100, demote: 0, aura: 0 },
      4: { stones: 8, gold: 1000, success: 100, demote: 0, aura: 0 },
      5: { stones: 12, gold: 2000, success: 100, demote: 0, aura: 0 },
      6: { stones: 18, gold: 4000, success: 100, demote: 0, aura: 6 },
      7: { stones: 25, gold: 8000, success: 60, demote: 25, aura: 7 },
      8: { stones: 35, gold: 16000, success: 40, demote: 35, aura: 8 },
      9: { stones: 50, gold: 32000, success: 25, demote: 45, aura: 9 },
      10: { stones: 75, gold: 64000, success: 15, demote: 55, aura: 10 }
    }
  },

  // 100階層クリア想定バランス調整
  rewards: {
    expPerFloorStep: 42,
    chapterClearSouls: 120,
    treasureRoomSoulChance: 88,
    treasureRoomSoulAmount: 12,
    mobSoulChance: 3,
    bossSoulChance: 30,
    monsterHouseMult: 1.65,
    roomChances: {
      monsterHouse: 12,
      treasure: 13,
      fountain: 14
    }
  },

  dungeonView: {
    defaultZoom: 1.0,
    minZoom: 0.65,
    maxZoom: 1.65,
    zoomStep: 0.12,
    speeds: [1, 2, 4]
  },

  adminDefaults: {
    startChapter: 1,
    startFloor: 1,
    playerLevel: 1,
    gold: 5000,
    stones: 100,
    souls: 100,
    topPotionCount: 10,
    grantEnhanceLevel: 8
  }
};
