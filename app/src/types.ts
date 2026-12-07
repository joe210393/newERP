export const ROLES = [
  "管理員",
  "IT人員",
  "研究員",
  "實驗員",
  "生產管理人員",
  "PM",
] as const;

export type Role = (typeof ROLES)[number];

export const ROLE_LABEL: Record<Role, string> = {
  管理員: "管理員",
  IT人員: "IT 人員",
  研究員: "研究員",
  實驗員: "實驗員",
  生產管理人員: "生產管理人員",
  PM: "PM",
};

export const PRODUCT_LINES = ["豆腐砂", "礦砂", "木屑砂", "混合砂", "包材"] as const;
export type ProductLine = (typeof PRODUCT_LINES)[number];

export const PRODUCT_STATUSES = ["在售", "停售", "研發中"] as const;
export type ProductStatus = (typeof PRODUCT_STATUSES)[number];

export const WAREHOUSES = ["原料倉", "成品倉", "樣品倉"] as const;
export type Warehouse = (typeof WAREHOUSES)[number];

export type MovementType = "入庫" | "出庫" | "調整";
export type OrderStatus = "待生產" | "生產中" | "完成" | "取消";
export type SampleStatus = "在庫" | "領用中" | "已結案" | "報廢";
export type SampleLogAction = "建立" | "領用" | "歸還" | "結案" | "報廢" | "更新試驗";

export type Product = {
  sku: string;
  name: string;
  line: ProductLine;
  spec: string;
  unit: string;
  standardCost: number;
  listPrice: number;
  status: ProductStatus;
  safetyStock: number;
};

export type Balance = {
  sku: string;
  warehouse: Warehouse;
  batch: string;
  qty: number;
};

export type Movement = {
  id: string;
  at: string;
  sku: string;
  warehouse: Warehouse;
  batch: string;
  type: MovementType;
  qty: number;
  note: string;
};

export type ProductionOrder = {
  code: string;
  sku: string;
  plannedQty: number;
  doneQty: number;
  status: OrderStatus;
  createdAt: string;
};

export type Sample = {
  code: string;
  name: string;
  formula: string;
  location: string;
  batchDate: string;
  keeperRole: Role;
  status: SampleStatus;
  clump: number | null;
  dust: string;
  odor: string;
  moisture: number | null;
};

export type SampleLog = {
  id: string;
  sampleCode: string;
  at: string;
  action: SampleLogAction;
  person: string;
  note: string;
};

export type State = {
  products: Product[];
  balances: Balance[];
  movements: Movement[];
  orders: ProductionOrder[];
  samples: Sample[];
  sampleLogs: SampleLog[];
};

export type Persisted = State & {
  role: Role | null;
};

export function isRole(value: unknown): value is Role {
  return typeof value === "string" && (ROLES as readonly string[]).includes(value);
}

export function isProductLine(value: string): value is ProductLine {
  return (PRODUCT_LINES as readonly string[]).includes(value);
}

export function isProductStatus(value: string): value is ProductStatus {
  return (PRODUCT_STATUSES as readonly string[]).includes(value);
}

export function isWarehouse(value: string): value is Warehouse {
  return (WAREHOUSES as readonly string[]).includes(value);
}
