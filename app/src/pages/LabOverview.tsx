import { Link } from "react-router-dom";
import { LabNav, PageHeader } from "../components/ui";
import { useApp } from "../store";
import { ROLE_LABEL } from "../types";
import type { SampleStatus } from "../types";

const COUNTS: SampleStatus[] = ["在庫", "領用中", "已結案", "報廢"];
const COUNT_LABEL: Record<SampleStatus, string> = {
  在庫: "在庫樣品數",
  領用中: "領用中",
  已結案: "已結案",
  報廢: "報廢",
};

export function LabOverview() {
  const { state } = useApp();
  const active = state.samples.filter((item) => item.status === "在庫" || item.status === "領用中");

  return (
    <>
      <PageHeader title="實驗存總覽" />
      <LabNav />
      <section className="stats" aria-label="實驗存摘要">
        {COUNTS.map((status) => {
          const count = state.samples.filter((item) => item.status === status).length;
          return (
            <article className="stat" key={status}>
              <div className="num">{count}</div>
              <div className="label">{COUNT_LABEL[status]}</div>
            </article>
          );
        })}
      </section>
      <h2>在庫與領用中</h2>
      {active.length === 0 ? (
        <p>目前沒有在櫃或領用中的樣品</p>
      ) : (
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>編號</th>
                <th>名稱</th>
                <th>櫃位</th>
                <th>狀態</th>
                <th>保管人角色</th>
              </tr>
            </thead>
            <tbody>
              {active.map((item) => (
                <tr key={item.code}>
                  <td>
                    <Link to={`/lab/samples?code=${encodeURIComponent(item.code)}`}>{item.code}</Link>
                  </td>
                  <td>{item.name}</td>
                  <td>{item.location}</td>
                  <td>{item.status}</td>
                  <td>{ROLE_LABEL[item.keeperRole]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
