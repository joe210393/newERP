import { isLowStock, onHand, productTitle, warehouseQty } from "../calc";
import { ErpNav, PageHeader } from "../components/ui";
import { formatDateTime, formatMovementQty, recentMovements } from "../format";
import { useApp } from "../store";

export function ErpOverview() {
  const { state } = useApp();
  const finished = warehouseQty(state.balances, "成品倉");
  const lows = state.products.filter((item) => isLowStock(item, state.balances));
  const active = state.orders.filter((order) => order.status === "待生產" || order.status === "生產中").length;
  const recent = recentMovements(state.movements, 7);

  return (
    <>
      <PageHeader title="ERP 總覽" />
      <ErpNav />
      <section className="stats" aria-label="ERP 摘要">
        <article className="stat">
          <div className="num">{finished}</div>
          <div className="label">成品倉現量</div>
          <p className="hint">這是成品倉件數，不是金額。</p>
        </article>
        <article className="stat">
          <div className={lows.length > 0 ? "num warn-text" : "num"}>{lows.length}</div>
          <div className="label">低於安全庫存</div>
        </article>
        <article className="stat">
          <div className="num">{active}</div>
          <div className="label">進行中生產單</div>
        </article>
      </section>

      <h2>最近異動</h2>
      {recent.length === 0 ? (
        <p className="sub">目前沒有庫存異動。</p>
      ) : (
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>時間</th>
                <th>品項</th>
                <th>倉</th>
                <th>類型</th>
                <th className="num">數量</th>
              </tr>
            </thead>
            <tbody>
              {recent.map((row) => (
                <tr key={row.id}>
                  <td>{formatDateTime(row.at)}</td>
                  <td>
                    {productTitle(state.products, row.sku)}
                    <div className="muted">{row.sku}</div>
                  </td>
                  <td>{row.warehouse}</td>
                  <td>{row.type}</td>
                  <td className="num">{formatMovementQty(row.type, row.qty)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <h2>低庫存清單</h2>
      {lows.length === 0 ? (
        <p>沒有低於安全庫存的品項</p>
      ) : (
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>品名</th>
                <th>SKU</th>
                <th className="num">現量</th>
                <th className="num">安全庫存</th>
              </tr>
            </thead>
            <tbody>
              {lows.map((item) => (
                <tr key={item.sku}>
                  <td>
                    {item.name}
                    <div className="muted">{item.spec}</div>
                  </td>
                  <td>{item.sku}</td>
                  <td className="num warn-text">{onHand(state.balances, item.sku)}</td>
                  <td className="num">{item.safetyStock}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
