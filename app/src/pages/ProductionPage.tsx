import { useState } from "react";
import type { FormEvent } from "react";
import { nextOrderCode, productTitle } from "../calc";
import { ErpNav, Field, Message, PageHeader } from "../components/ui";
import { formatNumber } from "../format";
import { canWriteErp } from "../permissions";
import { useApp } from "../store";

export function ProductionPage() {
  const { role, state, addOrder, startOrder, cancelOrder, completeOrder } = useApp();
  const writable = role ? canWriteErp(role) : false;
  const [open, setOpen] = useState(false);
  const [sku, setSku] = useState("");
  const [planned, setPlanned] = useState("");
  const [doneDraft, setDoneDraft] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const orders = [...state.orders].sort((a, b) => a.code.localeCompare(b.code, "en"));

  function onCreate(event: FormEvent) {
    event.preventDefault();
    const result = addOrder(sku, planned);
    if (result) {
      setError(result);
      setNotice(null);
      return;
    }
    setError(null);
    setNotice("已新增生產單");
    setOpen(false);
    setSku("");
    setPlanned("");
  }

  function onStart(code: string) {
    const result = startOrder(code);
    setError(result);
    setNotice(result ? null : `${code} 已開始生產`);
  }

  function onCancel(code: string) {
    const result = cancelOrder(code);
    setError(result);
    setNotice(result ? null : `${code} 已取消`);
  }

  function onComplete(event: FormEvent, code: string) {
    event.preventDefault();
    const result = completeOrder(code, doneDraft[code] ?? "");
    if (result) {
      setError(result);
      setNotice(null);
      return;
    }
    setError(null);
    setNotice(`${code} 已完工入庫`);
    setDoneDraft((prev) => ({ ...prev, [code]: "" }));
  }

  return (
    <>
      <PageHeader title="生產單" note="入庫倉固定是成品倉。取消不會產生庫存異動。" />
      <ErpNav />
      <Message error={error} notice={notice} />
      {writable ? (
        <div className="toolbar">
          <button type="button" className="btn primary" onClick={() => setOpen(true)}>
            新增生產單
          </button>
        </div>
      ) : null}
      {writable && open ? (
        <form className="panel" onSubmit={onCreate} noValidate autoComplete="off">
          <h2>新增生產單</h2>
          <p className="hint">下一張單號 {nextOrderCode(state.orders)}。狀態從待生產開始，完工數量為 0。</p>
          <div className="form-grid">
            <Field label="品項">
              <select value={sku} onChange={(event) => setSku(event.target.value)}>
                <option value="">請選擇</option>
                {state.products.map((item) => (
                  <option key={item.sku} value={item.sku}>
                    {item.name} {item.spec}（{item.sku}）
                  </option>
                ))}
              </select>
            </Field>
            <Field label="計畫數量">
              <input inputMode="decimal" value={planned} onChange={(event) => setPlanned(event.target.value)} />
            </Field>
            <Field label="入庫倉">
              <input value="成品倉" readOnly />
            </Field>
          </div>
          <div className="form-actions">
            <button type="submit" className="btn primary">
              建立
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
              <th>單號</th>
              <th>品項</th>
              <th className="num">計畫數量</th>
              <th className="num">完工數量</th>
              <th>狀態</th>
              <th>建立日期</th>
              {writable ? <th>操作</th> : null}
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.code}>
                <td>{order.code}</td>
                <td>
                  {productTitle(state.products, order.sku)}
                  <div className="muted">{order.sku}</div>
                </td>
                <td className="num">{formatNumber(order.plannedQty)}</td>
                <td className="num">{formatNumber(order.doneQty)}</td>
                <td>{order.status}</td>
                <td>{order.createdAt}</td>
                {writable ? (
                  <td className="actions">
                    {order.status === "待生產" ? (
                      <>
                        <button type="button" className="btn" onClick={() => onStart(order.code)}>
                          開始生產
                        </button>
                        <button type="button" className="btn" onClick={() => onCancel(order.code)}>
                          取消
                        </button>
                      </>
                    ) : null}
                    {order.status === "生產中" ? (
                      <form className="inline-form" onSubmit={(event) => onComplete(event, order.code)} noValidate>
                        <input
                          aria-label={`${order.code} 本次完工數量`}
                          inputMode="decimal"
                          placeholder="本次完工數量"
                          value={doneDraft[order.code] ?? ""}
                          onChange={(event) =>
                            setDoneDraft((prev) => ({ ...prev, [order.code]: event.target.value }))
                          }
                        />
                        <button type="submit" className="btn primary">
                          完工入庫
                        </button>
                      </form>
                    ) : null}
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
