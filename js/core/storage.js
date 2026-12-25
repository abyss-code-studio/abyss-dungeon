/* =========================================================
   abyss -深淵のダンジョン- IndexedDB ストレージ基盤
   3スロット保存 ＋ 上書き前1世代バックアップ（緊急ロールバック）
========================================================= */
(function () {
  const CFG = window.ABYSS_CONFIG || {};
  const DB_NAME = (CFG.db && CFG.db.name) || "abyss_dungeon_db";
  const DB_VERSION = (CFG.db && CFG.db.version) || 1;
  const SCHEMA_VER = (CFG.db && CFG.db.schemaVersion) || 1;

  let dbInstance = null;

  function openDb() {
    if (dbInstance) return Promise.resolve(dbInstance);
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains("save_slots")) {
          const s = db.createObjectStore("save_slots", { keyPath: "slot_id" });
          s.createIndex("idx_updated_at", "updated_at", { unique: false });
        }
        if (!db.objectStoreNames.contains("save_backups")) {
          const b = db.createObjectStore("save_backups", {
            keyPath: "slot_id",
          });
          b.createIndex("idx_backed_up_at", "backed_up_at", { unique: false });
        }
        if (!db.objectStoreNames.contains("app_settings")) {
          db.createObjectStore("app_settings", { keyPath: "setting_key" });
        }
        if (!db.objectStoreNames.contains("dlc_registry")) {
          const d = db.createObjectStore("dlc_registry", { keyPath: "dlc_id" });
          d.createIndex("idx_dlc_status", "status", { unique: false });
        }
        if (!CFG.isProd && !db.objectStoreNames.contains("admin_save_slots")) {
          db.createObjectStore("admin_save_slots", { keyPath: "slot_id" });
        }
      };
      req.onsuccess = (e) => {
        dbInstance = e.target.result;
        resolve(dbInstance);
      };
      req.onerror = () => reject(req.error || new Error("ERR_IDB_OPEN"));
    });
  }

  function getStoreName(isAdmin) {
    if (isAdmin && !CFG.isProd) return "admin_save_slots";
    return "save_slots";
  }

  async function saveSlot(slotId, payload, isAdmin) {
    const db = await openDb();
    const id = Math.max(1, Math.min(3, Number(slotId) || 1));
    const storeName = getStoreName(isAdmin);
    const useBackup = storeName === "save_slots";
    const stores = useBackup ? ["save_slots", "save_backups"] : [storeName];
    const nowIso = new Date().toISOString();

    return new Promise((resolve, reject) => {
      const tx = db.transaction(stores, "readwrite");
      const mainStore = tx.objectStore(storeName);

      const writeNew = () => {
        const record = {
          slot_id: id,
          schema_version: SCHEMA_VER,
          app_version: CFG.version || "Ver. 1.0.0",
          updated_at: nowIso,
          payload: JSON.parse(JSON.stringify(payload)),
        };
        mainStore.put(record);
      };

      if (useBackup) {
        const getReq = mainStore.get(id);
        getReq.onsuccess = () => {
          if (getReq.result) {
            tx.objectStore("save_backups").put({
              slot_id: id,
              backed_up_at: nowIso,
              snapshot_payload: getReq.result,
            });
          }
          writeNew();
        };
        getReq.onerror = () => writeNew();
      } else {
        writeNew();
      }

      tx.oncomplete = () => resolve({ ok: true, updatedAt: nowIso });
      tx.onerror = () => reject(tx.error || new Error("ERR_IDB_QUOTA"));
    });
  }

  async function loadSlot(slotId, isAdmin) {
    const db = await openDb();
    const id = Math.max(1, Math.min(3, Number(slotId) || 1));
    const storeName = getStoreName(isAdmin);
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, "readonly");
      const req = tx.objectStore(storeName).get(id);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  }

  async function listSlots(isAdmin) {
    const results = [];
    for (let i = 1; i <= 3; i++) {
      const rec = await loadSlot(i, isAdmin);
      results.push({ slotId: i, record: rec });
    }
    return results;
  }

  async function getBackup(slotId) {
    const db = await openDb();
    const id = Math.max(1, Math.min(3, Number(slotId) || 1));
    return new Promise((resolve, reject) => {
      const tx = db.transaction("save_backups", "readonly");
      const req = tx.objectStore("save_backups").get(id);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  }

  async function rollbackSlot(slotId) {
    const backup = await getBackup(slotId);
    if (!backup || !backup.snapshot_payload) {
      return { ok: false, msg: "1つ前のバックアップが見つかりません。" };
    }
    const db = await openDb();
    const id = Math.max(1, Math.min(3, Number(slotId) || 1));
    return new Promise((resolve, reject) => {
      const tx = db.transaction("save_slots", "readwrite");
      tx.objectStore("save_slots").put(backup.snapshot_payload);
      tx.oncomplete = () =>
        resolve({ ok: true, record: backup.snapshot_payload });
      tx.onerror = () => reject(tx.error);
    });
  }

  async function saveSetting(key, value) {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction("app_settings", "readwrite");
      tx.objectStore("app_settings").put({ setting_key: key, value });
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  }

  async function loadSetting(key) {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction("app_settings", "readonly");
      const req = tx.objectStore("app_settings").get(key);
      req.onsuccess = () => resolve(req.result ? req.result.value : null);
      req.onerror = () => reject(req.error);
    });
  }

  window.ABYSS_STORAGE = {
    openDb,
    saveSlot,
    loadSlot,
    listSlots,
    getBackup,
    rollbackSlot,
    saveSetting,
    loadSetting,
  };
})();
