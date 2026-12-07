import { onHand, warehouseQty, isLowStock, nextOrderCode } from "./calc";
import type { Balance, Movement, Persisted, Product, ProductionOrder, Sample, SampleLog, State } from "./types";

function movement(
  id: string,
  at: string,
  sku: string,
  warehouse: Movement["warehouse"],
  batch: string,
  type: Movement["type"],
  qty: number,
  note: string,
): Movement {
  return { id, at, sku, warehouse, batch, type, qty, note };
}

function log(
  id: string,
  sampleCode: string,
  at: string,
  action: SampleLog["action"],
  person: string,
  note: string,
): SampleLog {
  return { id, sampleCode, at, action, person, note };
}

export function createSeed(): State {
  const products: Product[] = [
    { sku: "LH-TF-6L-PLAIN", name: "連橫豆腐砂 原味", line: "豆腐砂", spec: "6L", unit: "袋", standardCost: 85, listPrice: 249, status: "在售", safetyStock: 200 },
    { sku: "LH-TF-6L-TEA", name: "連橫豆腐砂 綠茶", line: "豆腐砂", spec: "6L", unit: "袋", standardCost: 92, listPrice: 269, status: "在售", safetyStock: 120 },
    { sku: "LH-TF-2.5", name: "連橫豆腐砂 原味", line: "豆腐砂", spec: "2.5kg", unit: "袋", standardCost: 48, listPrice: 149, status: "在售", safetyStock: 80 },
    { sku: "LH-MN-10L", name: "連橫礦砂 低塵", line: "礦砂", spec: "10L", unit: "袋", standardCost: 70, listPrice: 199, status: "在售", safetyStock: 150 },
    { sku: "LH-WD-6L", name: "連橫木屑砂", line: "木屑砂", spec: "6L", unit: "袋", standardCost: 60, listPrice: 189, status: "在售", safetyStock: 60 },
    { sku: "LH-MX-6L", name: "連橫混合砂", line: "混合砂", spec: "6L", unit: "袋", standardCost: 78, listPrice: 229, status: "在售", safetyStock: 100 },
    { sku: "LH-TF-6L-CHAR", name: "連橫豆腐砂 備長炭", line: "豆腐砂", spec: "6L", unit: "袋", standardCost: 98, listPrice: 289, status: "研發中", safetyStock: 0 },
    { sku: "LH-PK-BAG", name: "連橫自立袋", line: "包材", spec: "6L", unit: "個", standardCost: 4.2, listPrice: 0, status: "在售", safetyStock: 500 },
  ];

  const balances: Balance[] = [
    { sku: "LH-TF-6L-PLAIN", warehouse: "成品倉", batch: "FG-1201", qty: 80 },
    { sku: "LH-TF-6L-PLAIN", warehouse: "成品倉", batch: "FG-1118", qty: 40 },
    { sku: "LH-TF-6L-TEA", warehouse: "成品倉", batch: "FG-1202", qty: 260 },
    { sku: "LH-TF-2.5", warehouse: "成品倉", batch: "FG-1130", qty: 140 },
    { sku: "LH-MN-10L", warehouse: "成品倉", batch: "FG-1120", qty: 180 },
    { sku: "LH-WD-6L", warehouse: "成品倉", batch: "FG-1112", qty: 90 },
    { sku: "LH-MX-6L", warehouse: "成品倉", batch: "FG-1205", qty: 70 },
    { sku: "LH-PK-BAG", warehouse: "原料倉", batch: "RM-1201", qty: 320 },
    { sku: "LH-TF-6L-CHAR", warehouse: "樣品倉", batch: "LAB-1201", qty: 0 },
    { sku: "LH-TF-6L-TEA", warehouse: "成品倉", batch: "MO-001", qty: 200 },
  ];

  const movements: Movement[] = [
    movement("mv-mo-001", "2026-11-28T15:00:00+08:00", "LH-TF-6L-TEA", "成品倉", "MO-001", "入庫", 200, "生產完工"),
    movement("mv-fg-1201", "2026-12-01T09:30:00+08:00", "LH-TF-6L-PLAIN", "成品倉", "FG-1201", "入庫", 80, "入庫"),
    movement("mv-rm-1201", "2026-12-01T14:00:00+08:00", "LH-PK-BAG", "原料倉", "RM-1201", "入庫", 320, "入庫"),
  ];

  const orders: ProductionOrder[] = [
    { code: "MO-001", sku: "LH-TF-6L-TEA", plannedQty: 200, doneQty: 200, status: "完成", createdAt: "2026-11-28" },
    { code: "MO-002", sku: "LH-MX-6L", plannedQty: 120, doneQty: 0, status: "生產中", createdAt: "2026-12-04" },
    { code: "MO-003", sku: "LH-TF-6L-PLAIN", plannedQty: 150, doneQty: 0, status: "待生產", createdAt: "2026-12-06" },
  ];

  const samples: Sample[] = [
    {
      code: "LH-EXP-2601",
      name: "豌豆纖維 70% 配方",
      formula: "豌豆纖維 70%、玉米澱粉 30%",
      location: "A-01",
      batchDate: "2026-11-20",
      keeperRole: "研究員",
      status: "在庫",
      clump: 4,
      dust: "低",
      odor: "中性",
      moisture: 8.2,
    },
    {
      code: "LH-EXP-2602",
      name: "綠茶精油 0.3%",
      formula: "原味基料加綠茶精油 0.3%",
      location: "A-02",
      batchDate: "2026-12-02",
      keeperRole: "實驗員",
      status: "領用中",
      clump: null,
      dust: "",
      odor: "",
      moisture: null,
    },
    {
      code: "LH-EXP-2603",
      name: "備長炭粒徑試驗",
      formula: "備長炭 2mm 與 4mm 對照",
      location: "B-01",
      batchDate: "2026-12-05",
      keeperRole: "研究員",
      status: "在庫",
      clump: null,
      dust: "",
      odor: "",
      moisture: null,
    },
    {
      code: "LH-EXP-2518",
      name: "木屑粒徑過細",
      formula: "杉木屑 40 目",
      location: "B-03",
      batchDate: "2026-10-16",
      keeperRole: "研究員",
      status: "已結案",
      clump: 2,
      dust: "偏高",
      odor: "木味重",
      moisture: 11,
    },
    {
      code: "LH-EXP-2512",
      name: "早期礦砂對照",
      formula: "膨潤土對照，不再追蹤",
      location: "C-01",
      batchDate: "2026-09-03",
      keeperRole: "實驗員",
      status: "報廢",
      clump: null,
      dust: "粉塵高",
      odor: "",
      moisture: null,
    },
  ];

  const sampleLogs: SampleLog[] = [
    log("sl-2601-create", "LH-EXP-2601", "2026-11-20T10:00:00+08:00", "建立", "研究員", "建立樣品"),
    log("sl-2602-create", "LH-EXP-2602", "2026-12-02T10:00:00+08:00", "建立", "實驗員", "建立樣品"),
    log("sl-2602-use", "LH-EXP-2602", "2026-12-06T11:00:00+08:00", "領用", "林實驗員", "補測結團"),
    log("sl-2603-create", "LH-EXP-2603", "2026-12-05T10:00:00+08:00", "建立", "研究員", "建立樣品"),
    log("sl-2518-create", "LH-EXP-2518", "2026-10-16T10:00:00+08:00", "建立", "研究員", "建立樣品"),
    log("sl-2518-close", "LH-EXP-2518", "2026-11-08T16:00:00+08:00", "結案", "研究員", "結案"),
    log("sl-2512-create", "LH-EXP-2512", "2026-09-03T10:00:00+08:00", "建立", "實驗員", "建立樣品"),
    log("sl-2512-scrap", "LH-EXP-2512", "2026-09-20T16:00:00+08:00", "報廢", "實驗員", "不再追蹤"),
  ];

  const state: State = { products, balances, movements, orders, samples, sampleLogs };
  assertSeed(state);
  return state;
}

function assertSeed(state: State): void {
  if (state.products.length !== 8) throw new Error("示例品項應為 8 筆");
  if (warehouseQty(state.balances, "成品倉") !== 1060) {
    throw new Error(`成品倉現量應為 1060，實際 ${warehouseQty(state.balances, "成品倉")}`);
  }
  const mo = state.balances.find((row) => row.batch === "MO-001");
  if (!mo || mo.qty !== 200 || mo.sku !== "LH-TF-6L-TEA" || mo.warehouse !== "成品倉") {
    throw new Error("MO-001 批次現量應為成品倉 200");
  }
  if (onHand(state.balances, "LH-TF-6L-PLAIN") !== 120) throw new Error("原味 6L 全倉現量應為 120");
  if (onHand(state.balances, "LH-TF-6L-TEA") !== 460) throw new Error("綠茶全倉現量應為 460");
  if (onHand(state.balances, "LH-MX-6L") !== 70) throw new Error("混合砂全倉現量應為 70");
  if (onHand(state.balances, "LH-PK-BAG") !== 320) throw new Error("自立袋全倉現量應為 320");
  const lows = state.products.filter((item) => isLowStock(item, state.balances)).map((item) => item.sku);
  if (lows.join(",") !== "LH-TF-6L-PLAIN,LH-MX-6L,LH-PK-BAG") {
    throw new Error(`低庫存應為原味 6L、混合砂、自立袋，實際 ${lows.join(",")}`);
  }
  const active = state.orders.filter((order) => order.status === "待生產" || order.status === "生產中");
  if (active.length !== 2) throw new Error("進行中生產單應為 2 張");
  if (nextOrderCode(state.orders) !== "MO-004") throw new Error("下一張生產單應為 MO-004");
  const done = state.movements.find((row) => row.batch === "MO-001" && row.note === "生產完工" && row.qty === 200);
  if (!done) throw new Error("缺少 MO-001 生產完工入庫");
  const sample = state.samples.find((item) => item.code === "LH-EXP-2601");
  if (!sample || sample.clump !== 4 || sample.dust !== "低" || sample.odor !== "中性" || sample.moisture !== 8.2) {
    throw new Error("2601 試驗資料不完整");
  }
  const checkout = state.sampleLogs.find(
    (row) => row.sampleCode === "LH-EXP-2602" && row.action === "領用" && row.person === "林實驗員" && row.note === "補測結團",
  );
  if (!checkout || !checkout.at.startsWith("2026-12-06")) throw new Error("缺少 2602 領用紀錄");
  if (!state.sampleLogs.some((row) => row.sampleCode === "LH-EXP-2518" && row.action === "結案")) {
    throw new Error("缺少 2518 結案紀錄");
  }
  if (!state.sampleLogs.some((row) => row.sampleCode === "LH-EXP-2512" && row.action === "報廢")) {
    throw new Error("缺少 2512 報廢紀錄");
  }
}

export function freshPersisted(role: Persisted["role"]): Persisted {
  return { role, ...createSeed() };
}

createSeed();
