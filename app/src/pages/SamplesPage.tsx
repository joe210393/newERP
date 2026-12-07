import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import { Field, LabNav, Message, PageHeader } from "../components/ui";
import { blank, formatDateTime, recentMovements } from "../format";
import { canWriteLab } from "../permissions";
import { useApp } from "../store";
import { ROLE_LABEL, ROLES } from "../types";
import type { Sample, SampleStatus } from "../types";
import type { SampleTransition } from "../ops";

export function SamplesPage() {
  const { role, state, addSample, updateTests, actOnSample } = useApp();
  const writable = role ? canWriteLab(role) : false;
  const [params, setParams] = useSearchParams();
  const code = params.get("code");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const selected = state.samples.find((item) => item.code === code) ?? null;

  return (
    <>
      <PageHeader title="樣品" />
      <LabNav />
      <Message error={!creating ? error : null} notice={notice} />
      {writable ? (
        <div className="toolbar">
          <button
            type="button"
            className="btn primary"
            onClick={() => {
              setCreating(true);
              setError(null);
              setNotice(null);
            }}
          >
            新增樣品
          </button>
        </div>
      ) : null}
      {writable && creating && role ? (
        <CreateSample
          keeperDefault={role}
          onClose={() => setCreating(false)}
          onSave={(input) => {
            const result = addSample(input);
            if (result) {
              setError(result);
              setNotice(null);
              return result;
            }
            setError(null);
            setNotice("已新增樣品");
            setCreating(false);
            setParams({ code: input.code.trim() });
            return null;
          }}
          error={error}
        />
      ) : null}

      <div className="table-wrap">
        <table className="data">
          <thead>
            <tr>
              <th>編號</th>
              <th>名稱</th>
              <th>狀態</th>
              <th>櫃位</th>
              <th>批次日期</th>
              <th>保管人角色</th>
            </tr>
          </thead>
          <tbody>
            {state.samples.map((item) => (
              <tr
                key={item.code}
                className={item.code === code ? "clickable selected" : "clickable"}
                onClick={() => {
                  setParams({ code: item.code });
                  setError(null);
                }}
              >
                <td>{item.code}</td>
                <td>{item.name}</td>
                <td>{item.status}</td>
                <td>{item.location}</td>
                <td>{item.batchDate}</td>
                <td>{ROLE_LABEL[item.keeperRole]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {code && !selected ? <p>找不到這筆樣品</p> : null}
      {selected ? (
        <SampleDetail
          sample={selected}
          logs={recentMovements(
            state.sampleLogs.filter((row) => row.sampleCode === selected.code),
            state.sampleLogs.length,
          )}
          writable={writable}
          onTests={(input) => {
            const result = updateTests(selected.code, input);
            if (result) return result;
            setNotice("已更新試驗");
            setError(null);
            return null;
          }}
          onAct={(action, person, note) => {
            const result = actOnSample(selected.code, action, person, note);
            if (result) return result;
            setNotice(`已${action}`);
            setError(null);
            return null;
          }}
        />
      ) : null}
    </>
  );
}

function CreateSample({
  keeperDefault,
  onClose,
  onSave,
  error,
}: {
  keeperDefault: Sample["keeperRole"];
  onClose: () => void;
  onSave: (input: {
    code: string;
    name: string;
    formula: string;
    location: string;
    batchDate: string;
    keeperRole: string;
  }) => string | null;
  error: string | null;
}) {
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [formula, setFormula] = useState("");
  const [location, setLocation] = useState("");
  const [batchDate, setBatchDate] = useState("");
  const [keeperRole, setKeeperRole] = useState(keeperDefault);

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    onSave({ code, name, formula, location, batchDate, keeperRole });
  }

  return (
    <form className="panel" onSubmit={onSubmit} noValidate autoComplete="off">
      <h2>新增樣品</h2>
      <p className="hint">狀態從在庫開始。</p>
      <Message error={error} />
      <div className="form-grid">
        <Field label="編號">
          <input value={code} onChange={(event) => setCode(event.target.value)} />
        </Field>
        <Field label="名稱">
          <input value={name} onChange={(event) => setName(event.target.value)} />
        </Field>
        <Field label="櫃位">
          <input value={location} placeholder="例如 A-01" onChange={(event) => setLocation(event.target.value)} />
        </Field>
        <Field label="批次日期">
          <input type="date" value={batchDate} onChange={(event) => setBatchDate(event.target.value)} />
        </Field>
        <Field label="保管人角色">
          <select value={keeperRole} onChange={(event) => setKeeperRole(event.target.value as Sample["keeperRole"])}>
            {ROLES.map((item) => (
              <option key={item} value={item}>
                {ROLE_LABEL[item]}
              </option>
            ))}
          </select>
        </Field>
        <div className="span-3">
          <Field label="配方摘要">
            <textarea rows={3} value={formula} onChange={(event) => setFormula(event.target.value)} />
          </Field>
        </div>
      </div>
      <div className="form-actions">
        <button type="submit" className="btn primary">
          建立
        </button>
        <button type="button" className="btn" onClick={onClose}>
          關閉
        </button>
      </div>
    </form>
  );
}

function SampleDetail({
  sample,
  logs,
  writable,
  onTests,
  onAct,
}: {
  sample: Sample;
  logs: { id: string; at: string; action: string; person: string; note: string }[];
  writable: boolean;
  onTests: (input: { clump: string; dust: string; odor: string; moisture: string }) => string | null;
  onAct: (action: SampleTransition, person: string, note: string) => string | null;
}) {
  return (
    <section className="panel detail">
      <h2>
        {sample.name}
        <span className="muted"> {sample.code}</span>
      </h2>
      <dl className="detail-grid">
        <dt>狀態</dt>
        <dd>{sample.status}</dd>
        <dt>配方摘要</dt>
        <dd>{sample.formula}</dd>
        <dt>櫃位</dt>
        <dd>{sample.location}</dd>
        <dt>批次日期</dt>
        <dd>{sample.batchDate}</dd>
        <dt>保管人角色</dt>
        <dd>{ROLE_LABEL[sample.keeperRole]}</dd>
        <dt>結團</dt>
        <dd>{blank(sample.clump)}</dd>
        <dt>粉塵</dt>
        <dd>{blank(sample.dust)}</dd>
        <dt>氣味</dt>
        <dd>{blank(sample.odor)}</dd>
        <dt>含水率</dt>
        <dd>{blank(sample.moisture)}</dd>
      </dl>
      {writable && sample.status !== "已結案" && sample.status !== "報廢" ? (
        <TestEditor key={testKey(sample)} sample={sample} onTests={onTests} />
      ) : null}
      {writable ? <SampleActions status={sample.status} onAct={onAct} /> : null}
      <h2>異動紀錄</h2>
      {logs.length === 0 ? (
        <p className="sub">目前沒有紀錄。</p>
      ) : (
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>時間</th>
                <th>動作</th>
                <th>人員</th>
                <th>說明</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((row) => (
                <tr key={row.id}>
                  <td>{formatDateTime(row.at)}</td>
                  <td>{row.action}</td>
                  <td>{row.person}</td>
                  <td>{row.note || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function testKey(sample: Sample): string {
  return `${sample.code}:${sample.clump ?? ""}:${sample.dust}:${sample.odor}:${sample.moisture ?? ""}:${sample.status}`;
}

function TestEditor({
  sample,
  onTests,
}: {
  sample: Sample;
  onTests: (input: { clump: string; dust: string; odor: string; moisture: string }) => string | null;
}) {
  const [clump, setClump] = useState(sample.clump === null ? "" : String(sample.clump));
  const [dust, setDust] = useState(sample.dust);
  const [odor, setOdor] = useState(sample.odor);
  const [moisture, setMoisture] = useState(sample.moisture === null ? "" : String(sample.moisture));
  const [error, setError] = useState<string | null>(null);

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const result = onTests({ clump, dust, odor, moisture });
    setError(result);
  }

  return (
    <form className="inner-form" onSubmit={onSubmit} noValidate>
      <h2>編輯試驗</h2>
      <Message error={error} />
      <div className="form-grid">
        <Field label="結團">
          <select value={clump} onChange={(event) => setClump(event.target.value)}>
            <option value="">空白</option>
            {["1", "2", "3", "4", "5"].map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </Field>
        <Field label="粉塵">
          <input value={dust} onChange={(event) => setDust(event.target.value)} />
        </Field>
        <Field label="氣味">
          <input value={odor} onChange={(event) => setOdor(event.target.value)} />
        </Field>
        <Field label="含水率">
          <input
            inputMode="decimal"
            placeholder="0 到 100，可空白"
            value={moisture}
            onChange={(event) => setMoisture(event.target.value)}
          />
        </Field>
      </div>
      <div className="form-actions">
        <button type="submit" className="btn primary">
          儲存試驗
        </button>
      </div>
    </form>
  );
}

function SampleActions({
  status,
  onAct,
}: {
  status: SampleStatus;
  onAct: (action: SampleTransition, person: string, note: string) => string | null;
}) {
  const [action, setAction] = useState<SampleTransition | null>(null);
  const [person, setPerson] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setAction(null);
    setPerson("");
    setNote("");
    setError(null);
  }, [status]);

  if (status !== "在庫" && status !== "領用中") return null;

  function open(next: SampleTransition) {
    setAction(next);
    setPerson("");
    setNote("");
    setError(null);
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!action) return;
    const result = onAct(action, person, note);
    if (result) {
      setError(result);
      return;
    }
    setAction(null);
  }

  return (
    <div className="inner-form">
      <h2>狀態</h2>
      <div className="toolbar">
        {status === "在庫" ? (
          <>
            <button type="button" className="btn primary" onClick={() => open("領用")}>
              領用
            </button>
            <button type="button" className="btn" onClick={() => open("結案")}>
              結案
            </button>
            <button type="button" className="btn" onClick={() => open("報廢")}>
              報廢
            </button>
          </>
        ) : (
          <>
            <button type="button" className="btn primary" onClick={() => open("歸還")}>
              歸還
            </button>
            <button type="button" className="btn" onClick={() => open("報廢")}>
              報廢
            </button>
          </>
        )}
      </div>
      {action ? (
        <form onSubmit={onSubmit} noValidate autoComplete="off">
          <Message error={error} />
          <div className="form-grid">
            {action === "領用" || action === "歸還" ? (
              <Field label={action === "領用" ? "領用人" : "歸還人"}>
                <input value={person} onChange={(event) => setPerson(event.target.value)} />
              </Field>
            ) : null}
            <Field label={action === "領用" ? "用途" : action === "歸還" ? "備註" : action === "結案" ? "結論" : "原因"}>
              <input value={note} onChange={(event) => setNote(event.target.value)} />
            </Field>
          </div>
          {action === "歸還" ? <p className="hint">備註可空白。</p> : null}
          <div className="form-actions">
            <button type="submit" className="btn primary">
              {action}
            </button>
            <button type="button" className="btn" onClick={() => setAction(null)}>
              關閉
            </button>
          </div>
        </form>
      ) : null}
    </div>
  );
}
