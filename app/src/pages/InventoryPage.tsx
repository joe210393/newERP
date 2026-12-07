import { useState } from "react";
import type { FormEvent } from "react";
import { findBalance, productTitle } from "../calc";
import { ErpNav, Field, Message, PageHeader } from "../components/ui";
import { formatDateTime, formatMovementQty, formatNumber, recentMovements } from "../format";
import { canWriteErp } from "../permissions";
import { useApp } from "../store";
import { WAREHOUSES } from "../types";
import type { Warehouse } from "../types";

type Mode = "入庫" | "出庫" | "調整";

export function InventoryPage() {
  const { role, state, receiveStock, issueStock, adjustStock } = useApp();
  const writable = role ? canWriteErp(role) : false;
  const [mode, setMode] = useState<Mode | null>(null);
  const [sku, setSku] = useState("");
  const [warehouse, setWarehouse] = useState<Warehouse>("成品倉");
  const [batch, setBatch] = useState("");
  const [qty, setQty] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const movements = recentMovements(state.movements, state.movements.length);
  const batchOptions = state.balances.filter(
    (row) => row.sku === sku && row.warehouse === warehouse && row.qty > 0,
  );
  const knownBatches = [...new Set(state.balances.filter((row) => row.sku === sku).map((row) => row.batch))];
  const current = sku && batch ? findBalance(state.balances, sku, warehouse, batch.trim()) : undefined;

  function open(next: Mode) {
    setMode(next);
    setSku("");
    setWarehouse("成品倉");
    setBatch("");
    setQty("");
    setNote("");
    setError(null);
    setNotice(null);
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const input = { sku, warehouse, batch, qty, note };
    const result =
      mode === "入庫" ? receiveStock(input) : mode === "出庫" ? issueStock(input) : adjustStock(input);
    if (result) {
      setError(result);
      setNotice(null);
      return;
    }
    setError(null);
    setNotice(mode === "入庫" ? "已入庫" : mode === "出庫" ? "已出庫" : "已調整");
    setMode(null);
  }

  return (
    <>
      <PageHeader title="庫存與異動" note="三個倉固定為原料倉、成品倉、樣品倉。現量為 0 的批次仍保留。" />
      <ErpNav />
      <Message notice={notice} error={!mode ? error : null} />
      {writable ? (
        <div className="toolbar">
          <button type="button" className="btn primary" onClick={() => open("入庫")}>
            入庫
          </button>
          <button type="button" className="btn" onClick={() => open("出庫")}>
            出庫
          </button>
          <button type="button" className="btn" onClick={() => open("調整")}>
            調整
          </button>
        </div>
      ) : null}
      {writable && mode ? (
        <form className="panel" onSubmit={onSubmit} noValidate autoComplete="off">
          <h2>{mode}</h2>
          <Message error={error} />
          <div className="form-grid">
            <Field label="品項">
              <select
                value={sku}
                onChange={(event) => {
                  setSku(event.target.value);
                  if (mode === "出庫") setBatch("");
                }}
              >
                <option value="">請選擇</option>
                {state.products.map((item) => (
                  <option key={item.sku} value={item.sku}>
                    {item.name} {item.spec}（{item.sku}）
                  </option>
                ))}
              </select>
            </Field>
            <Field label="倉">
              <select
                value={warehouse}
                onChange={(event) => {
                  setWarehouse(event.target.value as Warehouse);
                  if (mode === "出庫") setBatch("");
                }}
              >
                {WAREHOUSES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="批次">
              {mode === "出庫" ? (
                <select value={batch} onChange={(event) => setBatch(event.target.value)}>
                  <option value="">請選擇</option>
                  {batchOptions.map((row) => (
                    <option key={row.batch} value={row.batch}>
                      {row.batch}（現量 {formatNumber(row.qty)}）
                    </option>
                  ))}
                </select>
              ) : (
                <>
                  <input
                    value={batch}
                    list="known-batches"
                    onChange={(event) => setBatch(event.target.value)}
                  />
                  <datalist id="known-batches">
                    {knownBatches.map((item) => (
                      <option key={item} value={item} />
                    ))}
                  </datalist>
                </>
              )}
            </Field>
            <Field label={mode === "調整" ? "調整後數量" : "數量"}>
              <input inputMode="decimal" value={qty} onChange={(event) => setQty(event.target.value)} />
            </Field>
            <Field label="備註">
              <input value={note} onChange={(event) => setNote(event.target.value)} />
            </Field>
          </div>
          {mode !== "入庫" && batch.trim() ? (
            <p className="hint">目前現量 {current ? formatNumber(current.qty) : "0"}</p>
          ) : null}
          <div className="form-actions">
            <button type="submit" className="btn primary">
              {mode}
            </button>
            <button type="button" className="btn" onClick={() => setMode(null)}>
              關閉
            </button>
          </div>
        </form>
      ) : null}

      <h2>現量</h2>
      <div className="table-wrap">
        <table className="data">
          <thead>
            <tr>
              <th>品名</th>
              <th>SKU</th>
              <th>倉</th>
              <th>批次</th>
              <th className="num">現量</th>
            </tr>
          </thead>
          <tbody>
            {state.balances.map((row) => (
              <tr key={`${row.sku}-${row.warehouse}-${row.batch}`}>
                <td>{state.products.find((item) => item.sku === row.sku)?.name ?? row.sku}</td>
                <td>{row.sku}</td>
                <td>{row.warehouse}</td>
                <td>{row.batch}</td>
                <td className="num">{formatNumber(row.qty)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>異動</h2>
      <div className="table-wrap">
        <table className="data">
          <thead>
            <tr>
              <th>時間</th>
              <th>品項</th>
              <th>倉</th>
              <th>批次</th>
              <th>類型</th>
              <th className="num">數量</th>
              <th>備註</th>
            </tr>
          </thead>
          <tbody>
            {movements.map((row) => (
              <tr key={row.id}>
                <td>{formatDateTime(row.at)}</td>
                <td>
                  {productTitle(state.products, row.sku)}
                  <div className="muted">{row.sku}</div>
                </td>
                <td>{row.warehouse}</td>
                <td>{row.batch}</td>
                <td>{row.type}</td>
                <td className="num">{formatMovementQty(row.type, row.qty)}</td>
                <td>{row.note || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
