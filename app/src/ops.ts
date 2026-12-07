import { addQty, findBalance, nextOrderCode, round4, setQty } from "./calc";
import { nowIso, todayYmd, uid } from "./format";
import {
  ROLE_LABEL,
  isProductLine,
  isProductStatus,
  isRole,
  isWarehouse,
  type Product,
  type Role,
  type Sample,
  type State,
  type Warehouse,
} from "./types";

export type Result = { ok: true; state: State } | { ok: false; error: string };

function ok(state: State): Result {
  return { ok: true, state };
}

function fail(error: string): Result {
  return { ok: false, error };
}

function parseNumber(raw: string): number | null {
  const text = raw.trim();
  if (text === "") return null;
  const value = Number(text);
  if (!Number.isFinite(value)) return null;
  return round4(value);
}

export type ProductInput = {
  sku: string;
  name: string;
  line: string;
  spec: string;
  unit: string;
  standardCost: string;
  listPrice: string;
  status: string;
  safetyStock: string;
};

export function saveProduct(state: State, input: ProductInput, originalSku?: string): Result {
  const sku = input.sku.trim();
  const name = input.name.trim();
  const spec = input.spec.trim();
  const unit = input.unit.trim();
  if (!sku) return fail("請填寫 SKU");
  if (!name) return fail("請填寫品名");
  if (!isProductLine(input.line)) return fail("請選擇系列");
  if (!spec) return fail("請填寫規格");
  if (!unit) return fail("請填寫單位");
  const standardCost = parseNumber(input.standardCost);
  if (standardCost === null || standardCost < 0) return fail("標準成本須為大於等於 0 的數字");
  const listPrice = parseNumber(input.listPrice);
  if (listPrice === null || listPrice < 0) return fail("定價須為大於等於 0 的數字");
  if (!isProductStatus(input.status)) return fail("請選擇狀態");
  const safetyStock = parseNumber(input.safetyStock);
  if (safetyStock === null || safetyStock < 0) return fail("安全庫存須為大於等於 0 的數字");

  const index = originalSku ? state.products.findIndex((item) => item.sku === originalSku) : -1;
  if (originalSku && index < 0) return fail("找不到這個品項");
  const duplicated = state.products.some((item) => item.sku === sku && item.sku !== originalSku);
  if (duplicated) return fail("這個 SKU 已經存在");

  const product: Product = {
    sku,
    name,
    line: input.line,
    spec,
    unit,
    standardCost,
    listPrice,
    status: input.status,
    safetyStock,
  };
  const products = state.products.slice();
  if (index >= 0) products[index] = product;
  else products.push(product);

  let balances = state.balances;
  let movements = state.movements;
  let orders = state.orders;
  if (originalSku && originalSku !== sku) {
    balances = balances.map((row) => (row.sku === originalSku ? { ...row, sku } : row));
    movements = movements.map((row) => (row.sku === originalSku ? { ...row, sku } : row));
    orders = orders.map((row) => (row.sku === originalSku ? { ...row, sku } : row));
  }

  return ok({ ...state, products, balances, movements, orders });
}

export type StockInput = {
  sku: string;
  warehouse: string;
  batch: string;
  qty: string;
  note: string;
};

function stockBase(state: State, input: StockInput): { sku: string; warehouse: Warehouse; batch: string; note: string } | Result {
  if (!state.products.some((item) => item.sku === input.sku)) return fail("請選擇品項");
  if (!isWarehouse(input.warehouse)) return fail("請選擇倉");
  const batch = input.batch.trim();
  if (!batch) return fail("請填寫批次");
  return { sku: input.sku, warehouse: input.warehouse, batch, note: input.note.trim() };
}

export function receiveStock(state: State, input: StockInput): Result {
  const base = stockBase(state, input);
  if ("ok" in base) return base;
  const qty = parseNumber(input.qty);
  if (qty === null || qty <= 0) return fail("數量須大於 0");
  return ok({
    ...state,
    balances: addQty(state.balances, base.sku, base.warehouse, base.batch, qty),
    movements: [
      ...state.movements,
      {
        id: uid("mv"),
        at: nowIso(),
        sku: base.sku,
        warehouse: base.warehouse,
        batch: base.batch,
        type: "入庫",
        qty,
        note: base.note,
      },
    ],
  });
}

export function issueStock(state: State, input: StockInput): Result {
  const base = stockBase(state, input);
  if ("ok" in base) return base;
  const qty = parseNumber(input.qty);
  if (qty === null || qty <= 0) return fail("數量須大於 0");
  const current = findBalance(state.balances, base.sku, base.warehouse, base.batch);
  if (!current || current.qty <= 0) return fail("請選擇已有現量的品項、倉與批次");
  if (qty > current.qty) return fail("出庫數量不可超過該批次現量");
  return ok({
    ...state,
    balances: setQty(state.balances, base.sku, base.warehouse, base.batch, round4(current.qty - qty)),
    movements: [
      ...state.movements,
      {
        id: uid("mv"),
        at: nowIso(),
        sku: base.sku,
        warehouse: base.warehouse,
        batch: base.batch,
        type: "出庫",
        qty,
        note: base.note,
      },
    ],
  });
}

export function adjustStock(state: State, input: StockInput): Result {
  const base = stockBase(state, input);
  if ("ok" in base) return base;
  const nextQty = parseNumber(input.qty);
  if (nextQty === null || nextQty < 0) return fail("調整後數量須為大於等於 0 的數字");
  const current = findBalance(state.balances, base.sku, base.warehouse, base.batch);
  const prev = current?.qty ?? 0;
  const delta = round4(nextQty - prev);
  if (delta === 0) return fail("數量沒有變化");
  return ok({
    ...state,
    balances: setQty(state.balances, base.sku, base.warehouse, base.batch, nextQty),
    movements: [
      ...state.movements,
      {
        id: uid("mv"),
        at: nowIso(),
        sku: base.sku,
        warehouse: base.warehouse,
        batch: base.batch,
        type: "調整",
        qty: delta,
        note: base.note,
      },
    ],
  });
}

export function addOrder(state: State, sku: string, plannedRaw: string): Result {
  if (!state.products.some((item) => item.sku === sku)) return fail("請選擇品項");
  const plannedQty = parseNumber(plannedRaw);
  if (plannedQty === null || plannedQty <= 0) return fail("計畫數量須大於 0");
  return ok({
    ...state,
    orders: [
      ...state.orders,
      {
        code: nextOrderCode(state.orders),
        sku,
        plannedQty,
        doneQty: 0,
        status: "待生產",
        createdAt: todayYmd(),
      },
    ],
  });
}

export function startOrder(state: State, code: string): Result {
  const order = state.orders.find((item) => item.code === code);
  if (!order || order.status !== "待生產") return fail("只有待生產的單可以開始生產");
  return ok({
    ...state,
    orders: state.orders.map((item) => (item.code === code ? { ...item, status: "生產中" } : item)),
  });
}

export function cancelOrder(state: State, code: string): Result {
  const order = state.orders.find((item) => item.code === code);
  if (!order || order.status !== "待生產") return fail("只有待生產的單可以取消");
  return ok({
    ...state,
    orders: state.orders.map((item) => (item.code === code ? { ...item, status: "取消" } : item)),
  });
}

export function completeOrder(state: State, code: string, qtyRaw: string): Result {
  const order = state.orders.find((item) => item.code === code);
  if (!order || order.status !== "生產中") return fail("只有生產中的單可以完工入庫");
  const qty = parseNumber(qtyRaw);
  if (qty === null || qty <= 0) return fail("本次完工數量須大於 0");
  return ok({
    ...state,
    orders: state.orders.map((item) =>
      item.code === code ? { ...item, status: "完成", doneQty: qty } : item,
    ),
    balances: addQty(state.balances, order.sku, "成品倉", order.code, qty),
    movements: [
      ...state.movements,
      {
        id: uid("mv"),
        at: nowIso(),
        sku: order.sku,
        warehouse: "成品倉",
        batch: order.code,
        type: "入庫",
        qty,
        note: "生產完工",
      },
    ],
  });
}

export type SampleInput = {
  code: string;
  name: string;
  formula: string;
  location: string;
  batchDate: string;
  keeperRole: string;
};

export function addSample(state: State, input: SampleInput, actor: Role): Result {
  const code = input.code.trim();
  const name = input.name.trim();
  const formula = input.formula.trim();
  const location = input.location.trim();
  const batchDate = input.batchDate.trim();
  if (!code) return fail("請填寫編號");
  if (!name) return fail("請填寫名稱");
  if (!formula) return fail("請填寫配方摘要");
  if (!location) return fail("請填寫櫃位");
  if (!batchDate) return fail("請填寫批次日期");
  if (!isRole(input.keeperRole)) return fail("請選擇保管人角色");
  if (state.samples.some((item) => item.code === code)) return fail("這個編號已經存在");

  const sample: Sample = {
    code,
    name,
    formula,
    location,
    batchDate,
    keeperRole: input.keeperRole,
    status: "在庫",
    clump: null,
    dust: "",
    odor: "",
    moisture: null,
  };
  return ok({
    ...state,
    samples: [...state.samples, sample],
    sampleLogs: [
      ...state.sampleLogs,
      {
        id: uid("sl"),
        sampleCode: code,
        at: nowIso(),
        action: "建立",
        person: ROLE_LABEL[actor],
        note: "建立樣品",
      },
    ],
  });
}

export type TestInput = {
  clump: string;
  dust: string;
  odor: string;
  moisture: string;
};

export function updateTests(state: State, code: string, input: TestInput, actor: Role): Result {
  const sample = state.samples.find((item) => item.code === code);
  if (!sample) return fail("找不到這筆樣品");
  let clump: number | null = null;
  if (input.clump.trim() !== "") {
    if (!/^[1-5]$/.test(input.clump.trim())) return fail("結團須為 1 到 5 的整數，或留白");
    clump = Number(input.clump.trim());
  }
  let moisture: number | null = null;
  if (input.moisture.trim() !== "") {
    const parsed = parseNumber(input.moisture);
    if (parsed === null || parsed < 0 || parsed > 100) return fail("含水率須為 0 到 100 的數字，或留白");
    moisture = parsed;
  }
  const dust = input.dust.trim();
  const odor = input.odor.trim();
  const note = `結團 ${clump ?? "空白"}、粉塵 ${dust || "空白"}、氣味 ${odor || "空白"}、含水 ${moisture ?? "空白"}`;
  return ok({
    ...state,
    samples: state.samples.map((item) =>
      item.code === code ? { ...item, clump, dust, odor, moisture } : item,
    ),
    sampleLogs: [
      ...state.sampleLogs,
      {
        id: uid("sl"),
        sampleCode: code,
        at: nowIso(),
        action: "更新試驗",
        person: ROLE_LABEL[actor],
        note,
      },
    ],
  });
}

export type SampleTransition = "領用" | "歸還" | "結案" | "報廢";

export function actOnSample(
  state: State,
  code: string,
  action: SampleTransition,
  personRaw: string,
  noteRaw: string,
  actor: Role,
): Result {
  const sample = state.samples.find((item) => item.code === code);
  if (!sample) return fail("找不到這筆樣品");
  const person = personRaw.trim();
  const note = noteRaw.trim();

  if (action === "領用") {
    if (sample.status !== "在庫") return fail("這個狀態不能領用");
    if (!person) return fail("請填寫領用人");
    if (!note) return fail("請填寫用途");
    return applySample(state, code, "領用中", "領用", person, note);
  }
  if (action === "歸還") {
    if (sample.status !== "領用中") return fail("這個狀態不能歸還");
    if (!person) return fail("請填寫歸還人");
    return applySample(state, code, "在庫", "歸還", person, note);
  }
  if (action === "結案") {
    if (sample.status !== "在庫") return fail("這個狀態不能結案");
    if (!note) return fail("請填寫結論");
    return applySample(state, code, "已結案", "結案", ROLE_LABEL[actor], note);
  }
  if (sample.status !== "在庫" && sample.status !== "領用中") return fail("這個狀態不能報廢");
  if (!note) return fail("請填寫原因");
  return applySample(state, code, "報廢", "報廢", ROLE_LABEL[actor], note);
}

function applySample(
  state: State,
  code: string,
  status: Sample["status"],
  action: "領用" | "歸還" | "結案" | "報廢",
  person: string,
  note: string,
): Result {
  return ok({
    ...state,
    samples: state.samples.map((item) => (item.code === code ? { ...item, status } : item)),
    sampleLogs: [
      ...state.sampleLogs,
      { id: uid("sl"), sampleCode: code, at: nowIso(), action, person, note },
    ],
  });
}
