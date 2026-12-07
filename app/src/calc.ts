import type { Balance, Product, ProductionOrder, Warehouse } from "./types";

export function round4(n: number): number {
  return Math.round((n + Number.EPSILON) * 10000) / 10000;
}

export function onHand(balances: Balance[], sku: string): number {
  return round4(
    balances.filter((row) => row.sku === sku).reduce((sum, row) => sum + row.qty, 0),
  );
}

export function warehouseQty(balances: Balance[], warehouse: Warehouse): number {
  return round4(
    balances
      .filter((row) => row.warehouse === warehouse)
      .reduce((sum, row) => sum + row.qty, 0),
  );
}

export function isLowStock(product: Product, balances: Balance[]): boolean {
  if (product.status !== "在售" || product.safetyStock <= 0) return false;
  return onHand(balances, product.sku) < product.safetyStock;
}

export function findBalance(
  balances: Balance[],
  sku: string,
  warehouse: Warehouse,
  batch: string,
): Balance | undefined {
  return balances.find(
    (row) => row.sku === sku && row.warehouse === warehouse && row.batch === batch,
  );
}

export function addQty(
  balances: Balance[],
  sku: string,
  warehouse: Warehouse,
  batch: string,
  delta: number,
): Balance[] {
  const idx = balances.findIndex(
    (row) => row.sku === sku && row.warehouse === warehouse && row.batch === batch,
  );
  if (idx < 0) {
    return [...balances, { sku, warehouse, batch, qty: round4(delta) }];
  }
  return balances.map((row, index) =>
    index === idx ? { ...row, qty: round4(row.qty + delta) } : row,
  );
}

export function setQty(
  balances: Balance[],
  sku: string,
  warehouse: Warehouse,
  batch: string,
  qty: number,
): Balance[] {
  const idx = balances.findIndex(
    (row) => row.sku === sku && row.warehouse === warehouse && row.batch === batch,
  );
  if (idx < 0) {
    return [...balances, { sku, warehouse, batch, qty: round4(qty) }];
  }
  return balances.map((row, index) =>
    index === idx ? { ...row, qty: round4(qty) } : row,
  );
}

export function nextOrderCode(orders: ProductionOrder[]): string {
  let max = 0;
  for (const order of orders) {
    const matched = /^MO-(\d+)$/.exec(order.code);
    if (!matched) continue;
    max = Math.max(max, Number(matched[1]));
  }
  return `MO-${String(max + 1).padStart(3, "0")}`;
}

export function productTitle(products: Product[], sku: string): string {
  const product = products.find((item) => item.sku === sku);
  if (!product) return sku;
  return `${product.name} ${product.spec}`;
}
