import { useState } from "react";
import type { FormEvent } from "react";
import { onHand } from "../calc";
import { ErpNav, Field, Message, PageHeader } from "../components/ui";
import { formatNumber } from "../format";
import { canWriteErp } from "../permissions";
import { useApp } from "../store";
import { PRODUCT_LINES, PRODUCT_STATUSES } from "../types";
import type { Product } from "../types";

const EMPTY = {
  sku: "",
  name: "",
  line: "",
  spec: "",
  unit: "",
  standardCost: "",
  listPrice: "",
  status: "",
  safetyStock: "",
};

export function ProductsPage() {
  const { role, state, saveProduct } = useApp();
  const writable = role ? canWriteErp(role) : false;
  const [open, setOpen] = useState(false);
  const [originalSku, setOriginalSku] = useState<string | undefined>(undefined);
  const [draft, setDraft] = useState(EMPTY);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  function edit(product: Product) {
    setOriginalSku(product.sku);
    setDraft({
      sku: product.sku,
      name: product.name,
      line: product.line,
      spec: product.spec,
      unit: product.unit,
      standardCost: String(product.standardCost),
      listPrice: String(product.listPrice),
      status: product.status,
      safetyStock: String(product.safetyStock),
    });
    setError(null);
    setNotice(null);
    setOpen(true);
  }

  function create() {
    setOriginalSku(undefined);
    setDraft(EMPTY);
    setError(null);
    setNotice(null);
    setOpen(true);
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const result = saveProduct(draft, originalSku);
    if (result) {
      setError(result);
      setNotice(null);
      return;
    }
    setError(null);
    setNotice(originalSku ? "已更新品項" : "已新增品項");
    setOpen(false);
  }

  return (
    <>
      <PageHeader title="品項" note="不刪除品項。停售改狀態即可。" />
      <ErpNav />
      <Message error={error && !open ? error : null} notice={notice} />
      {writable ? (
        <div className="toolbar">
          <button type="button" className="btn primary" onClick={create}>
            新增品項
          </button>
        </div>
      ) : null}
      {writable && open ? (
        <form className="panel" onSubmit={onSubmit} noValidate autoComplete="off">
          <h2>{originalSku ? "編輯品項" : "新增品項"}</h2>
          <Message error={error} />
          <div className="form-grid">
            <Field label="SKU">
              <input value={draft.sku} onChange={(event) => setDraft({ ...draft, sku: event.target.value })} />
            </Field>
            <Field label="品名">
              <input value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} />
            </Field>
            <Field label="系列">
              <select value={draft.line} onChange={(event) => setDraft({ ...draft, line: event.target.value })}>
                <option value="">請選擇</option>
                {PRODUCT_LINES.map((line) => (
                  <option key={line} value={line}>
                    {line}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="規格">
              <input
                value={draft.spec}
                placeholder="例如 6L"
                onChange={(event) => setDraft({ ...draft, spec: event.target.value })}
              />
            </Field>
            <Field label="單位">
              <input
                value={draft.unit}
                placeholder="例如 袋"
                onChange={(event) => setDraft({ ...draft, unit: event.target.value })}
              />
            </Field>
            <Field label="標準成本">
              <input
                inputMode="decimal"
                value={draft.standardCost}
                onChange={(event) => setDraft({ ...draft, standardCost: event.target.value })}
              />
            </Field>
            <Field label="定價">
              <input
                inputMode="decimal"
                value={draft.listPrice}
                onChange={(event) => setDraft({ ...draft, listPrice: event.target.value })}
              />
            </Field>
            <Field label="安全庫存">
              <input
                inputMode="decimal"
                value={draft.safetyStock}
                onChange={(event) => setDraft({ ...draft, safetyStock: event.target.value })}
              />
            </Field>
            <Field label="狀態">
              <select value={draft.status} onChange={(event) => setDraft({ ...draft, status: event.target.value })}>
                <option value="">請選擇</option>
                {PRODUCT_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <div className="form-actions">
            <button type="submit" className="btn primary">
              儲存
            </button>
            <button type="button" className="btn" onClick={() => setOpen(false)}>
              關閉
            </button>
          </div>
        </form>
      ) : null}

      <div className="table-wrap">
        <table className="data">
          <thead>
            <tr>
              <th>SKU</th>
              <th>品名</th>
              <th>系列</th>
              <th>規格</th>
              <th>單位</th>
              <th className="num">標準成本</th>
              <th className="num">定價</th>
              <th>狀態</th>
              <th className="num">全倉現量</th>
              {writable ? <th>操作</th> : null}
            </tr>
          </thead>
          <tbody>
            {state.products.map((item) => (
              <tr key={item.sku}>
                <td>{item.sku}</td>
                <td>{item.name}</td>
                <td>{item.line}</td>
                <td>{item.spec}</td>
                <td>{item.unit}</td>
                <td className="num">{formatNumber(item.standardCost)}</td>
                <td className="num">{formatNumber(item.listPrice)}</td>
                <td>{item.status}</td>
                <td className="num">{formatNumber(onHand(state.balances, item.sku))}</td>
                {writable ? (
                  <td>
                    <button type="button" className="btn" onClick={() => edit(item)}>
                      編輯
                    </button>
                  </td>
                ) : null}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
