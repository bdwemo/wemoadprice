// =============================================================================
// js/state.js — 全域常數、預設價目表、共用狀態 (ctx) 與格式化工具
// =============================================================================


export const PLATFORM_LINKS = {
  voucher: 'https://bdwemo.github.io/wemovoucher/',
  ad: 'https://bdwemo.github.io/wemoadprice/',
  rental: 'https://bdwemo.github.io/wemorental/',
};

export const DEFAULT_GAS_WEBAPP_URL = 'https://script.google.com/macros/s/AKfycbx4gCxjaM_HMDMEaNT2JtH8OJ4bl-_-XANpKfpImlzWSFcJgew2Hi4kd2scN4pRuP-bdw/exec';
export const appId = typeof __app_id !== 'undefined' ? __app_id : 'wemo-ad-quotation';

export const LS_KEYS = {
  gasUrl: 'wemo_gas_url_v1',
  projects: 'wemo_projects_v2',
  config: 'wemo_config_v2',
  geminiKey: 'wemo_gemini_key_v1',
  passcode: 'wemo_team_passcode_v1',
};

export function lsGet(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}
export function lsSet(key, val) {
  try { localStorage.setItem(key, val); } catch { /* ignore in restricted iframe */ }
}
export function lsRemove(key) {
  try { localStorage.removeItem(key); } catch { /* ignore */ }
}

export const DEFAULT_RULES = {
  direct: { defaultTargetMargin: 72.5, minDiscount: 6.0, minMargin: 50.0 },
  agency: { defaultTargetMargin: 40.0, minDiscount: 6.0, minMargin: 35.0 },
  split: { commRate: 20, cashRate: 2, lgShareRate: 50, taxRate: 5 },
};

export const DEFAULT_CATALOG = [
  { id: 'front_body', enabled: true, category: '車體', name: '前斜板+車身', unitQty: '台', unitTime: '月', listPrice: 8000, costType: 'fixed', intProd: 1030, intLabor: 0, extProd: 1030, isOnline: false, tiers: [] },
  { id: 'mudguard', enabled: true, category: '車體', name: '擋泥板', unitQty: '台', unitTime: '月', listPrice: 1000, costType: 'tiered', intProd: 110, intLabor: 100, extProd: 420, isOnline: false, tiers: [
    { minQty: 3000, price: 44 }, { minQty: 2000, price: 50 }, { minQty: 1000, price: 60 },
    { minQty: 500, price: 70 }, { minQty: 300, price: 80 }, { minQty: 200, price: 90 }, { minQty: 1, price: 110 }
  ] },
  { id: 'helmet', enabled: true, category: '車體', name: '安全帽', unitQty: '頂', unitTime: '月', listPrice: 1000, costType: 'fixed', intProd: 380, intLabor: 65, extProd: 445, isOnline: false, tiers: [] },
  { id: 'broadcast', enabled: true, category: '車體', name: '租還車廣播', unitQty: '台', unitTime: '月', listPrice: 5000, costType: 'fixed', intProd: 1400, intLabor: 0, extProd: 0, isOnline: true, tiers: [] },
  { id: 'wemo_tag', enabled: true, category: '車體', name: 'WeMo Tag', unitQty: '台', unitTime: '月', listPrice: 1000, costType: 'tiered', intProd: 120, intLabor: 100, extProd: 250, isOnline: false, tiers: [
    { minQty: 7000, price: 16.9 }, { minQty: 1000, price: 45 }, { minQty: 500, price: 60 },
    { minQty: 300, price: 80 }, { minQty: 200, price: 100 }, { minQty: 1, price: 120 }
  ] },
  { id: 'sampling', enabled: true, category: '車體', name: '隨車置物箱商品派樣', unitQty: '台', unitTime: '次', listPrice: 250, costType: 'fixed', intProd: 0, intLabor: 65, extProd: 150, isOnline: false, tiers: [] },
  { id: 'post_ride', enabled: true, category: '虛實整合', name: '騎乘後導購', unitQty: '次', unitTime: '7天', listPrice: 300000, costType: 'fixed', intProd: 20000, intLabor: 0, extProd: 0, isOnline: true, tiers: [] },
  { id: 'map_pin', enabled: true, category: '數位', name: '地圖中心Pin點', unitQty: '個', unitTime: '月', listPrice: 6000, costType: 'fixed', intProd: 1400, intLabor: 0, extProd: 0, isOnline: true, tiers: [] },
  { id: 'hp_banner', enabled: true, category: '數位', name: '首頁輪播橫幅 (Homepage Banner)', unitQty: '次', unitTime: '7天', listPrice: 150000, costType: 'fixed', intProd: 15000, intLabor: 0, extProd: 0, isOnline: true, tiers: [] },
  { id: 'hp_icon', enabled: true, category: '數位', name: 'Homepage Icon', unitQty: '次', unitTime: '7天', listPrice: 200000, costType: 'fixed', intProd: 7500, intLabor: 0, extProd: 0, isOnline: true, tiers: [] },
  { id: 'hp_popup', enabled: true, category: '數位', name: 'Homepage 蓋板', unitQty: '次', unitTime: '天', listPrice: 100000, costType: 'fixed', intProd: 16000, intLabor: 0, extProd: 0, isOnline: true, tiers: [] },
  { id: 'social_post', enabled: true, category: '數位', name: '社群貼文', unitQty: '篇', unitTime: '篇', listPrice: 100000, costType: 'fixed', intProd: 0, intLabor: 0, extProd: 0, isOnline: true, tiers: [] },
  { id: 'ride_coupon', enabled: true, category: '數位', name: '騎乘券', unitQty: '張', unitTime: '張', listPrice: 349, costType: 'fixed', intProd: 272, intLabor: 0, extProd: 0, isOnline: true, tiers: [] },
];

export const GAS_SCRIPT_SOURCE = [
  'var GEMINI_API_KEY = "";',
  'var DRIVE_FOLDER_NAME = "WeMo_廣告報價平台_附件庫";',
  '',
  'function getGeminiApiKey() {',
  '  var propKey = PropertiesService.getScriptProperties().getProperty("GEMINI_API_KEY");',
  '  return String(propKey || GEMINI_API_KEY || "").trim();',
  '}',
  '',
  'function getTeamPassword() {',
  '  return String(PropertiesService.getScriptProperties().getProperty("TEAM_PASSWORD") || "").trim();',
  '}',
  '',
  'function isAuthorized(passcode) {',
  '  var pwd = getTeamPassword();',
  '  if (!pwd) return true;',
  '  return String(passcode || "").trim() === pwd;',
  '}',
  '',
  'function doGet(e) {',
  '  var action = (e && e.parameter && e.parameter.action) ? e.parameter.action : "getAll";',
  '  if (action === "getAll") {',
  '    var passcode = (e && e.parameter && e.parameter.passcode) ? e.parameter.passcode : "";',
  '    if (!isAuthorized(passcode)) {',
  '      return jsonResponse({ ok: true, authRequired: true });',
  '    }',
  '    return jsonResponse({ ok: true, authRequired: false, aiEnabled: Boolean(getGeminiApiKey()), driveEnabled: true, projects: readAllProjects(), settings: readSettings() });',
  '  }',
  '  return jsonResponse({ ok: false, error: "Unknown action" });',
  '}',
  '',
  'function doPost(e) {',
  '  var body = JSON.parse((e && e.postData && e.postData.contents) ? e.postData.contents : "{}");',
  '  if (body.action === "verifyPassword") {',
  '    return jsonResponse({ ok: true, valid: isAuthorized(body.passcode) });',
  '  }',
  '  if (!isAuthorized(body.passcode)) {',
  '    return jsonResponse({ ok: false, authRequired: true, error: "需要團隊通關密碼" });',
  '  }',
  '  if (body.action === "parseVendorQuote" && body.payload) {',
  '    return callGeminiProxy(body.payload);',
  '  }',
  '  if (body.action === "uploadFile" && body.base64) {',
  '    return handleUploadFile(body);',
  '  }',
  '  if (body.action === "getFile" && body.driveFileId) {',
  '    return handleGetFile(body.driveFileId);',
  '  }',
  '  var lock = LockService.getScriptLock();',
  '  lock.waitLock(15000);',
  '  try {',
  '    var action = body.action;',
  '    if (action === "saveProject" && body.project) { upsertProject(body.project); return jsonResponse({ ok: true }); }',
  '    if (action === "deleteProject" && body.id) { deleteProjectById(body.id); return jsonResponse({ ok: true }); }',
  '    if (action === "bulkImportProjects" && Array.isArray(body.projects)) { body.projects.forEach(function(p) { upsertProject(p); }); return jsonResponse({ ok: true, count: body.projects.length }); }',
  '    if (action === "saveSettings" && body.settings) { saveSettings(body.settings); return jsonResponse({ ok: true }); }',
  '    return jsonResponse({ ok: false, error: "Invalid action" });',
  '  } catch (err) {',
  '    return jsonResponse({ ok: false, error: String(err) });',
  '  } finally {',
  '    lock.releaseLock();',
  '  }',
  '}',
  '',
  'function getOrCreateDriveFolder() {',
  '  var folders = DriveApp.getFoldersByName(DRIVE_FOLDER_NAME);',
  '  if (folders.hasNext()) return folders.next();',
  '  return DriveApp.createFolder(DRIVE_FOLDER_NAME);',
  '}',
  '',
  'function handleUploadFile(body) {',
  '  try {',
  '    var folder = getOrCreateDriveFolder();',
  '    var safeProj = String(body.projectName || "未命名專案").replace(/[\\\\/:*?"<>|]/g, "_").slice(0, 40);',
  '    var fileName = safeProj + "_" + String(body.name || "attachment");',
  '    var mimeType = String(body.mimeType || "application/octet-stream");',
  '    var bytes = Utilities.base64Decode(body.base64);',
  '    var blob = Utilities.newBlob(bytes, mimeType, fileName);',
  '    var file = folder.createFile(blob);',
  '    return jsonResponse({ ok: true, driveFileId: file.getId(), driveUrl: file.getUrl(), fileName: file.getName() });',
  '  } catch (err) {',
  '    return jsonResponse({ ok: false, error: "雲端上傳失敗：" + String(err) });',
  '  }',
  '}',
  '',
  'function handleGetFile(driveFileId) {',
  '  try {',
  '    var file = DriveApp.getFileById(String(driveFileId));',
  '    var blob = file.getBlob();',
  '    var base64 = Utilities.base64Encode(blob.getBytes());',
  '    return jsonResponse({ ok: true, name: file.getName(), mimeType: blob.getContentType(), base64: base64 });',
  '  } catch (err) {',
  '    return jsonResponse({ ok: false, error: "無法讀取雲端檔案：" + String(err) });',
  '  }',
  '}',
  '',
  'function callGeminiProxy(payload) {',
  '  var apiKey = getGeminiApiKey();',
  '  if (!apiKey) return jsonResponse({ ok: false, error: "試算表後端尚未設定 GEMINI_API_KEY" });',
  '  var url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=" + encodeURIComponent(apiKey);',
  '  var resp = UrlFetchApp.fetch(url, { method: "post", contentType: "application/json", payload: JSON.stringify(payload), muteHttpExceptions: true });',
  '  var code = resp.getResponseCode();',
  '  var text = resp.getContentText();',
  '  if (code >= 200 && code < 300) return jsonResponse({ ok: true, data: JSON.parse(text) });',
  '  return jsonResponse({ ok: false, error: "Gemini API 回應錯誤 (" + code + ")：" + text.slice(0, 200) });',
  '}',
  '',
  'function getOrCreateSheet(name, headers) {',
  '  var ss = SpreadsheetApp.getActiveSpreadsheet();',
  '  var sheet = ss.getSheetByName(name);',
  '  if (!sheet) { sheet = ss.insertSheet(name); sheet.appendRow(headers); sheet.setFrozenRows(1); }',
  '  return sheet;',
  '}',
  '',
  'function readAllProjects() {',
  '  var sheet = getOrCreateSheet("Projects", ["id", "projectName", "clientName", "status", "mode", "stage", "projectPrice", "wemoMargin", "updatedAt", "payloadJson"]);',
  '  var data = sheet.getDataRange().getValues();',
  '  var list = [];',
  '  for (var i = 1; i < data.length; i++) { var raw = data[i][9]; if (!raw) continue; try { list.push(JSON.parse(raw)); } catch (err) {} }',
  '  list.sort(function(a, b) { return String(b.updatedAt || "").localeCompare(String(a.updatedAt || "")); });',
  '  return list;',
  '}',
  '',
  'function upsertProject(proj) {',
  '  var sheet = getOrCreateSheet("Projects", ["id", "projectName", "clientName", "status", "mode", "stage", "projectPrice", "wemoMargin", "updatedAt", "payloadJson"]);',
  '  var data = sheet.getDataRange().getValues();',
  '  var rowVals = [proj.id || "", proj.projectName || "", proj.clientName || "", proj.status || "", proj.mode || "", proj.stage || "", (proj.summary && proj.summary.projectPrice) || 0, (proj.summary && proj.summary.wemoMargin) || 0, proj.updatedAt || new Date().toISOString(), JSON.stringify(proj)];',
  '  for (var i = 1; i < data.length; i++) { if (String(data[i][0]) === String(proj.id)) { sheet.getRange(i + 1, 1, 1, rowVals.length).setValues([rowVals]); return; } }',
  '  sheet.appendRow(rowVals);',
  '}',
  '',
  'function deleteProjectById(id) {',
  '  var sheet = getOrCreateSheet("Projects", ["id", "projectName", "clientName", "status", "mode", "stage", "projectPrice", "wemoMargin", "updatedAt", "payloadJson"]);',
  '  var data = sheet.getDataRange().getValues();',
  '  for (var i = data.length - 1; i >= 1; i--) { if (String(data[i][0]) === String(id)) { sheet.deleteRow(i + 1); return; } }',
  '}',
  '',
  'function readSettings() {',
  '  var sheet = getOrCreateSheet("Settings", ["key", "updatedAt", "payloadJson"]);',
  '  var data = sheet.getDataRange().getValues();',
  '  for (var i = 1; i < data.length; i++) { if (String(data[i][0]) === "global" && data[i][2]) { try { return JSON.parse(data[i][2]); } catch (err) { return null; } } }',
  '  return null;',
  '}',
  '',
  'function saveSettings(settingsObj) {',
  '  var sheet = getOrCreateSheet("Settings", ["key", "updatedAt", "payloadJson"]);',
  '  var data = sheet.getDataRange().getValues();',
  '  var rowVals = ["global", new Date().toISOString(), JSON.stringify(settingsObj)];',
  '  for (var i = 1; i < data.length; i++) { if (String(data[i][0]) === "global") { sheet.getRange(i + 1, 1, 1, rowVals.length).setValues([rowVals]); return; } }',
  '  sheet.appendRow(rowVals);',
  '}',
  '',
  'function jsonResponse(obj) {',
  '  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);',
  '}',
].join('\n');

export function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

export function getTieredProdCost(item, qty) {
  const q = Number(qty) || 0;
  const tiers = Array.isArray(item.tiers) ? [...item.tiers].sort((a, b) => b.minQty - a.minQty) : [];
  for (const t of tiers) {
    if (q >= Number(t.minQty)) return Number(t.price) || 0;
  }
  return tiers.length > 0 ? Number(tiers[tiers.length - 1].price) || 0 : Number(item.intProd) || 0;
}

// 共用可變狀態容器（避免 ES Modules 循環引用與唯讀綁定問題）
export const ctx = {
  db: null,
  auth: null,
  currentUser: null,
  isCloudConnected: false,
  gasWebAppUrl: (DEFAULT_GAS_WEBAPP_URL || lsGet(LS_KEYS.gasUrl) || '').trim(),
  isGasConnected: false,
  isGasAiEnabled: false,
  lastSyncTime: null,
  savedProjects: [],
  isDirty: false,
  pendingConfirmCallback: null,
  pendingExceptionCallback: null,
  editingTierItemIndex: null,
  draftTiers: [],
  summaryAgencyRevType: 'project',
  aiQuoteFileState: null,
  aiQuoteDraftMatches: [],
  pafFileState: null,
  pafData: null,
  currentPafMode: 'direct',
  localFileCache: new Map(),
  currentViewerFile: null,
  currentViewerBlobUrl: null,
  isViewerZoomed: false,
  appConfig: {
    version: '2.0',
    updatedAt: new Date().toISOString(),
    rules: clone(DEFAULT_RULES),
    catalog: clone(DEFAULT_CATALOG),
  },
  state: null,
  // 跨模組回呼掛鉤（由 ui.js / cloud.js 啟動時註冊）
  renderAll: () => {},
  updateAiRouteBadge: () => {},
};

export function createFreshItems() {
  return ctx.appConfig.catalog
    .filter(c => c.enabled !== false)
    .map(item => ({
      ...clone(item),
      unit: `${item.unitTime}/${item.unitQty}`,
      qty: 0,
      duration: 1,
      customIntProd: null,
      customIntLabor: null,
      customIntProdTotal: null,
      customIntLaborTotal: null,
      customExtProd: null,
      isBonus: false,
      isCustomItem: false,
    }));
}

export function syncItemsWithConfig() {
  const existingMap = new Map(ctx.state.items.map(i => [i.id, i]));
  const synced = ctx.appConfig.catalog
    .filter(c => c.enabled !== false)
    .map(cat => {
      const prev = existingMap.get(cat.id);
      return {
        ...clone(cat),
        unit: `${cat.unitTime}/${cat.unitQty}`,
        qty: prev ? prev.qty : 0,
        duration: prev ? prev.duration : 1,
        customIntProd: prev ? prev.customIntProd : null,
        customIntLabor: prev ? prev.customIntLabor : null,
        customIntProdTotal: prev ? (prev.customIntProdTotal ?? null) : null,
        customIntLaborTotal: prev ? (prev.customIntLaborTotal ?? null) : null,
        customExtProd: prev ? prev.customExtProd : null,
        isBonus: prev ? Boolean(prev.isBonus) : false,
        isCustomItem: false,
      };
    });
  ctx.state.items.filter(i => i.isCustomItem).forEach(ci => synced.push(ci));
  ctx.state.items = synced;
}

export function createBlankState() {
  return {
    id: null,
    createdAt: null,
    updatedAt: null,
    projectName: '新廣告報價專案',
    bundleCode: '',
    clientName: '',
    objective: '增加WeMo廣告營收',
    costNoteV1: '此為名目費用，最終將依實際費用計算',
    costNoteV2: '已依委外廠商確切報價計算',
    status: '初估討論中',
    notes: '',
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
    mode: 'direct',
    stage: 'v1',
    v2Strategy: 'recalc',
    v2Finalized: false,
    v2FinalizedAt: null,
    v2ExceptionApproved: false,
    v2ExceptionReason: '',
    vendorQuotes: [],
    attachments: [],
    activeTab: 'internal',
    pricingMode: 'manual',
    targetMargin: ctx.appConfig.rules.direct.defaultTargetMargin,
    manualPrice: 0,
    manualPriceTaxed: null,
    agencyParams: {
      commRate: ctx.appConfig.rules.split.commRate,
      cashRate: ctx.appConfig.rules.split.cashRate,
      lgShareRate: ctx.appConfig.rules.split.lgShareRate,
    },
    items: createFreshItems(),
    v1Snapshot: null,
  };
}

ctx.state = createBlankState();

// 格式化與 UI 輔助工具
export const fmt = (n) => new Intl.NumberFormat('zh-TW', { maximumFractionDigits: 0 }).format(Math.round(n || 0));
export const fmtDec = (n, d = 1) => new Intl.NumberFormat('zh-TW', { minimumFractionDigits: d, maximumFractionDigits: d }).format(n || 0);
export const fmtUnit = (n) => {
  const num = Number(n) || 0;
  if (Math.abs(num - Math.round(num)) < 0.0005) return fmt(num);
  return new Intl.NumberFormat('zh-TW', { minimumFractionDigits: 0, maximumFractionDigits: 3 }).format(num);
};

export function formatDiscountZh(ratio) {
  if (ratio === null || !isFinite(ratio)) return '—';
  const pct = Math.round(ratio * 100);
  if (pct >= 100) return '原價 / 加價';
  if (pct <= 0) return '免費';
  if (pct % 10 === 0) return `${pct / 10} 折`;
  return `${(pct / 10).toFixed(1)} 折`;
}

export function escapeHtml(str) {
  return String(str || '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
}

export function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const colors = {
    success: 'bg-emerald-600 text-white',
    info: 'bg-slate-800 text-white',
    warning: 'bg-amber-500 text-white',
    error: 'bg-rose-600 text-white',
  };
  const el = document.createElement('div');
  el.className = `px-4 py-2.5 rounded-xl shadow-lg text-xs font-semibold flex items-center gap-2 transition-all transform translate-y-2 opacity-0 ${colors[type] || colors.info}`;
  el.textContent = message;
  container.appendChild(el);
  requestAnimationFrame(() => el.classList.remove('translate-y-2', 'opacity-0'));
  setTimeout(() => {
    el.classList.add('opacity-0', 'translate-y-2');
    setTimeout(() => el.remove(), 300);
  }, 2800);
}

export function markDirty() {
  ctx.isDirty = true;
  updateHeaderStatusBar();
}

export function updateHeaderStatusBar() {
  const state = ctx.state;
  const titleEl = document.getElementById('header-project-title');
  if (titleEl) titleEl.textContent = state.projectName || '未命名專案';

  const stageBadge = document.getElementById('header-stage-badge');
  if (stageBadge) {
    if (state.stage === 'v2' && state.v2Finalized) {
      stageBadge.textContent = '✅ V2 最終定案';
      stageBadge.className = 'inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-300';
    } else if (state.stage === 'v2') {
      stageBadge.textContent = '⏳ V2 報價蒐集中';
      stageBadge.className = 'inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200';
    } else {
      stageBadge.textContent = 'V1 初估';
      stageBadge.className = 'inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200';
    }
  }

  const statusBadge = document.getElementById('header-status-badge');
  if (statusBadge) statusBadge.textContent = state.status || '初估討論中';

  const saveInd = document.getElementById('header-save-indicator');
  if (saveInd) {
    if (ctx.isDirty) {
      saveInd.className = 'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-amber-50 text-amber-700 border border-amber-200';
      saveInd.innerHTML = `<span class="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>未儲存變更`;
    } else if (state.id) {
      saveInd.className = 'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200';
      saveInd.innerHTML = `<span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>已儲存`;
    } else {
      saveInd.className = 'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-600';
      saveInd.innerHTML = `<span class="w-1.5 h-1.5 rounded-full bg-slate-400"></span>尚未建立存檔`;
    }
  }
}
