// =============================================================================
// js/calc.js — 核心財務試算引擎（直客／代理商雙帳）、V1/V2 轉換與 CSV 匯出
// =============================================================================

import { ctx, getTieredProdCost, fmt, fmtDec, fmtUnit, showToast, markDirty } from './state.js';

export function getItemMetrics(item) {
  const state = ctx.state;
  const qty = Math.max(0, Number(item.qty) || 0);
  const dur = Math.max(1, Number(item.duration) || 1);
  const listPrice = Math.max(0, Number(item.listPrice) || 0);
  const isV2 = state.stage === 'v2';
  const mult = item.isOnline ? (qty * dur) : qty;

  const baseIntProdUnit = item.costType === 'tiered' ? getTieredProdCost(item, qty) : Number(item.intProd) || 0;
  const baseIntLaborUnit = Number(item.intLabor) || 0;
  const baseExtProdUnit = Number(item.extProd) || 0;

  const hasExactProdTotal = isV2 && item.customIntProdTotal !== null && item.customIntProdTotal !== undefined && qty > 0;
  const hasExactLaborTotal = isV2 && item.customIntLaborTotal !== null && item.customIntLaborTotal !== undefined && qty > 0;

  const intProdUnit = hasExactProdTotal
    ? (mult > 0 ? Number((Number(item.customIntProdTotal) / mult).toFixed(3)) : 0)
    : ((isV2 && item.customIntProd !== null && item.customIntProd !== undefined)
        ? Math.max(0, Number(item.customIntProd) || 0)
        : baseIntProdUnit);

  const intLaborUnit = hasExactLaborTotal
    ? (mult > 0 ? Number((Number(item.customIntLaborTotal) / mult).toFixed(3)) : 0)
    : ((isV2 && item.customIntLabor !== null && item.customIntLabor !== undefined)
        ? Math.max(0, Number(item.customIntLabor) || 0)
        : baseIntLaborUnit);

  const extProdUnit = (isV2 && item.customExtProd !== null && item.customExtProd !== undefined)
    ? Math.max(0, Number(item.customExtProd) || 0)
    : baseExtProdUnit;

  const listSubtotal = item.isOnline ? listPrice * qty * dur : listPrice * qty;
  const prodSubtotal = hasExactProdTotal ? Math.round(Math.max(0, Number(item.customIntProdTotal) || 0)) : Math.round(intProdUnit * mult);
  const laborSubtotal = hasExactLaborTotal ? Math.round(Math.max(0, Number(item.customIntLaborTotal) || 0)) : Math.round(intLaborUnit * mult);
  const intCostSubtotal = prodSubtotal + laborSubtotal;
  const extCostSubtotal = extProdUnit === 0 ? 0 : Math.round(extProdUnit * qty);

  return {
    qty, dur, listPrice, listSubtotal,
    baseIntProdUnit, baseIntLaborUnit, baseExtProdUnit,
    hasExactProdTotal, hasExactLaborTotal,
    intProdUnit, intLaborUnit, intCostSubtotal, extProdUnit, extCostSubtotal,
  };
}

export function calculateTotals() {
  const state = ctx.state;
  const appConfig = ctx.appConfig;
  const itemResults = state.items.map(item => ({ item, ...getItemMetrics(item) }));
  const totalListPrice = itemResults.reduce((s, r) => s + r.listSubtotal, 0);
  const totalIntCost = itemResults.reduce((s, r) => s + r.intCostSubtotal, 0);
  const totalExtCost = itemResults.reduce((s, r) => s + r.extCostSubtotal, 0);

  const taxRate = (Number(appConfig.rules.split.taxRate) || 5) / 100;
  const cRate = (Number(state.agencyParams.commRate) || 0) / 100;
  const kRate = (Number(state.agencyParams.cashRate) || 0) / 100;
  const netRate = (1 - cRate) * (1 - kRate);
  const sLg = (Number(state.agencyParams.lgShareRate) || 0) / 100;
  const sWemo = Math.max(0, 1 - sLg);
  const pMin = (state.mode === 'agency' && netRate > 0) ? (totalExtCost / netRate) : 0;

  let projectPrice = 0;
  let projectPriceTaxed = 0;
  let hitFloorPrice = false;

  if (state.stage === 'v2' && state.v2Strategy === 'absorb' && state.v1Snapshot) {
    projectPrice = Math.round(Number(state.v1Snapshot.projectPrice) || 0);
    projectPriceTaxed = Math.round(projectPrice * (1 + taxRate));
  } else if (state.pricingMode === 'manual') {
    if (state.manualPriceTaxed !== null && state.manualPriceTaxed !== undefined) {
      projectPriceTaxed = Math.round(Math.max(0, Number(state.manualPriceTaxed) || 0));
      projectPrice = Math.round(projectPriceTaxed / (1 + taxRate));
    } else {
      projectPrice = Math.round(Math.max(0, Number(state.manualPrice) || 0));
      projectPriceTaxed = Math.round(projectPrice * (1 + taxRate));
    }
  } else {
    const m = Math.min(0.99, Math.max(0, (Number(state.targetMargin) || 0) / 100));
    if (state.mode === 'direct') {
      projectPrice = totalIntCost > 0 ? Math.round(totalIntCost / (1 - m)) : 0;
    } else {
      if (totalIntCost === 0 && totalExtCost === 0) {
        projectPrice = 0;
      } else {
        const targetWemoInv = totalIntCost / (1 - m);
        const denom = sWemo * netRate;
        const rawP = denom > 0 ? (targetWemoInv - sLg * totalExtCost) / denom : pMin;
        if (rawP < pMin) {
          hitFloorPrice = true;
          projectPrice = Math.ceil(pMin);
        } else {
          projectPrice = Math.round(rawP);
        }
      }
    }
    projectPriceTaxed = Math.round(projectPrice * (1 + taxRate));
  }

  const discountRatio = totalListPrice > 0 ? (projectPrice / totalListPrice) : null;
  const discountOffPct = discountRatio !== null ? (1 - discountRatio) * 100 : 0;

  let comm = 0, cashDisc = 0, extGp = 0, lgShare = 0, wemoShare = 0;
  let wemoInv = projectPrice, wemoInvTaxed = projectPriceTaxed;
  let wemoGp = projectPrice - totalIntCost;
  let wemoMargin = projectPrice > 0 ? (wemoGp / projectPrice) * 100 : 0;
  let projectMargin = wemoMargin;
  let cannotSell = false;

  if (state.mode === 'agency') {
    comm = projectPrice * cRate;
    cashDisc = (projectPrice - comm) * kRate;
    extGp = projectPrice - comm - cashDisc - totalExtCost;
    lgShare = extGp * sLg;
    wemoShare = extGp * sWemo;
    wemoInv = totalExtCost + wemoShare;
    wemoInvTaxed = Math.round(wemoInv * (1 + taxRate));
    wemoGp = wemoInv - totalIntCost;
    wemoMargin = wemoInv > 0 ? (wemoGp / wemoInv) * 100 : 0;
    projectMargin = projectPrice > 0 ? (wemoGp / projectPrice) * 100 : 0;
    cannotSell = (projectPrice > 0 || totalExtCost > 0) && extGp < -0.5;
  }

  const ruleGroup = state.mode === 'direct' ? appConfig.rules.direct : appConfig.rules.agency;
  const minDiscountRule = Number(ruleGroup.minDiscount) || 0;
  const minMarginRule = Number(ruleGroup.minMargin) || 0;
  const isLowDiscount = discountRatio !== null && projectPrice > 0 && (discountRatio * 10) < (minDiscountRule - 0.001);
  const isLowMargin = (projectPrice > 0 || totalIntCost > 0) && wemoMargin < (minMarginRule - 0.001);

  return {
    itemResults, totalListPrice, totalIntCost, totalExtCost,
    taxRate, netRate, sLg, sWemo, pMin,
    projectPrice, projectPriceTaxed, discountRatio, discountOffPct,
    comm, cashDisc, extGp, lgShare, wemoShare,
    wemoInv, wemoInvTaxed, wemoGp, wemoMargin, projectMargin,
    hitFloorPrice, cannotSell, minDiscountRule, minMarginRule, isLowDiscount, isLowMargin,
  };
}

export function syncVendorQuotesToItems() {
  const state = ctx.state;
  const quotes = Array.isArray(state.vendorQuotes) ? state.vendorQuotes : [];
  const grouped = new Map();

  quotes.forEach(q => {
    if (!q || !q.matchedItemId) return;
    const cat = q.costCategory === 'labor' ? 'labor' : 'prod';
    const key = `${q.matchedItemId}__${cat}`;
    const prev = grouped.get(key) || { itemId: q.matchedItemId, category: cat, totalAmount: 0, calcQty: 0 };
    prev.totalAmount += Math.max(0, Number(q.totalAmount) || 0);
    prev.calcQty = Math.max(prev.calcQty, Math.max(1, Number(q.calcQty) || 1));
    grouped.set(key, prev);
  });

  grouped.forEach(g => {
    const item = state.items.find(i => i.id === g.itemId);
    if (!item) return;
    if (!item.qty || Number(item.qty) <= 0) item.qty = g.calcQty;
    const qty = Math.max(1, Number(item.qty) || 1);
    const dur = Math.max(1, Number(item.duration) || 1);
    const mult = item.isOnline ? (qty * dur) : qty;
    const avgUnit = Number((g.totalAmount / mult).toFixed(3));
    if (g.category === 'labor') {
      item.customIntLaborTotal = Math.round(g.totalAmount);
      item.customIntLabor = avgUnit;
    } else {
      item.customIntProdTotal = Math.round(g.totalAmount);
      item.customIntProd = avgUnit;
    }
  });
}

export function downloadCSV(filename, rows) {
  const bom = '\uFEFF';
  const csvContent = bom + rows.map(r => r.map(cell => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportInternalCSV() {
  const state = ctx.state;
  const calc = calculateTotals();
  const rows = [
    ['專案名稱', state.projectName, '客戶', state.clientName, '模式', state.mode === 'direct' ? '直客版' : '代理商版', '階段', state.stage.toUpperCase()],
    [],
    ['類型', '品項名稱', '數量', '走期', '單位', '單位牌價', '牌價小計', '內部製作單價', '內部人力單價', '內部成本小計', '對外製作單價', '對外製作小計'],
  ];
  calc.itemResults.filter(r => r.qty > 0).forEach(r => {
    rows.push([
      r.item.category, r.item.name, r.qty, r.dur, r.item.unit,
      r.listPrice, r.listSubtotal, r.intProdUnit, r.intLaborUnit, r.intCostSubtotal, r.extProdUnit, r.extCostSubtotal
    ]);
  });
  rows.push([]);
  rows.push(['牌價總計 (未稅)', calc.totalListPrice]);
  rows.push(['專案價 (未稅)', calc.projectPrice]);
  rows.push(['專案價 (含稅)', calc.projectPriceTaxed]);
  rows.push(['WeMo 內部總成本 (未稅)', calc.totalIntCost]);
  if (state.mode === 'agency') {
    rows.push(['對外媒體製作費 (未稅)', calc.totalExtCost]);
    rows.push(['代理商退傭', Math.round(calc.comm)]);
    rows.push(['代理商現折', Math.round(calc.cashDisc)]);
    rows.push(['LINE GO 分潤', Math.round(calc.lgShare)]);
    rows.push(['WeMo 分潤', Math.round(calc.wemoShare)]);
    rows.push(['WeMo 未稅開票收入', Math.round(calc.wemoInv)]);
    rows.push(['WeMo 含稅開票收入', calc.wemoInvTaxed]);
  }
  rows.push(['WeMo 實際毛利', Math.round(calc.wemoGp)]);
  rows.push([state.mode === 'agency' ? 'WeMo 開票毛利率 (%)' : 'WeMo 毛利率 (%)', fmtDec(calc.wemoMargin, 1) + '%']);

  downloadCSV(`${state.projectName || 'WeMo報價'}_內部試算_${state.stage.toUpperCase()}.csv`, rows);
  showToast('已匯出內部試算 CSV', 'success');
}

export function exportExternalCSV() {
  const state = ctx.state;
  const calc = calculateTotals();
  const rows = [
    ['專案名稱', state.projectName, '客戶 / 代理商', state.clientName, '走期', `${state.startDate} ~ ${state.endDate}`],
    [],
    state.mode === 'agency'
      ? ['項次', '類別', '項目 (版位名稱)', '數量', '走期', '單位', '單價 (未稅)', '總價值 (未稅)', 'WeMo 實際收取製作費']
      : ['項次', '類別', '項目 (版位名稱)', '數量', '走期', '單位', '牌價 (未稅)', '牌價小計 (未稅)'],
  ];
  calc.itemResults.filter(r => r.qty > 0).forEach((r, idx) => {
    if (state.mode === 'agency') {
      rows.push([idx + 1, r.item.category, r.item.name, r.qty, r.dur, r.item.unit, r.listPrice, r.listSubtotal, r.extCostSubtotal > 0 ? r.extCostSubtotal : '專案打包內含']);
    } else {
      rows.push([idx + 1, r.item.category, r.item.name, r.qty, r.dur, r.item.unit, r.listPrice, r.listSubtotal]);
    }
  });
  rows.push([]);
  rows.push(['廣告版位牌價總計 (未稅)', calc.totalListPrice]);
  rows.push(['專案優惠價 (未稅)', calc.projectPrice]);
  rows.push([`營業稅 (${Math.round(calc.taxRate * 100)}%)`, calc.projectPriceTaxed - calc.projectPrice]);
  rows.push(['專案總計 (含稅)', calc.projectPriceTaxed]);

  downloadCSV(`${state.projectName || 'WeMo報價'}_對外報價單_${state.stage.toUpperCase()}.csv`, rows);
  showToast('已匯出對外報價單 CSV', 'success');
}

export function copyVendorQuoteCommeetNote(quoteId) {
  const state = ctx.state;
  if (!Array.isArray(state.vendorQuotes)) return;
  const q = state.vendorQuotes.find(x => x.id === quoteId);
  if (!q) return;
  const item = state.items.find(i => i.id === q.matchedItemId);
  const effQty = Math.max(1, Number(item?.qty) || Number(q.calcQty) || 1);
  const unitQty = item?.unitQty || '個';
  const placementName = item?.name || q.itemName || '項目';
  const unitCost = Number((Number(q.totalAmount) / effQty).toFixed(3));
  const costPrefix = q.costCategory === 'labor' ? '施作/派樣費' : '製作費';
  const projTitle = (state.projectName || '廣告專案').trim();
  const shortItem = (q.itemName || placementName).trim();

  const text = [
    `[廠商請款]${projTitle}(${shortItem})`,
    ``,
    `品名：${shortItem}`,
    `${costPrefix}單位成本：$${fmt(q.totalAmount)}/${effQty}${unitQty}${placementName} = $${fmtUnit(unitCost)}`,
    ``,
    `匯款金額：$${fmt(q.totalAmount)}`,
    `匯款廠商：${(q.vendorName || '（請填寫廠商名稱）').trim()}`,
  ].join('\n');

  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand('copy');
    showToast('已複製 COMMEET [廠商請款] 事由文案（含單位成本換算算式）！', 'success');
  } catch {
    showToast('複製失敗，請手動選取複製', 'warning');
  }
  ta.remove();
}
