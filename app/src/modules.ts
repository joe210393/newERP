export type ModuleDef = {
  id: string;
  name: string;
  version: string;
  row: number;
  col: number;
  live: boolean;
  users: string;
  purpose: string;
  work: string;
  excludes?: string;
  later?: string;
};

const LATER_PLAN =
  "政府計畫知識庫提供徵件與舊案，計畫格式整理把它排成書件結構，格式化文件導出負責套版輸出。";
const LATER_COMMERCE = "網站下單進電商訂單，電商再扣 ERP 成品庫存。";
const LATER_COST = "ERP 的標準成本與實際入庫，進入成本分析；成本分析再提供給自動報價與財會流水。";
const LATER_CRM = "CRM 的分眾提供給檔期郵件與跟播盒。";
const LATER_INVOICE = "發票、零件規格郵件由出貨或採購入庫觸發，不單獨成為另一套庫存。";

export const MODULES: ModuleDef[] = [
  {
    id: "gov-kb",
    name: "政府計畫知識庫",
    version: "第三版",
    row: 1,
    col: 1,
    live: false,
    users: "研究員、PM 維護；管理員檢視",
    purpose: "把徵件辦法、截止日、歷年計畫書、審查意見與引用條款放在可搜尋的同一處。",
    work: "建立計畫案、貼上原文出處、標記狀態（徵件中、撰寫中、已送件、已核定、未通過）、掛上相關實驗樣品編號。",
    excludes: "自動寫計畫書。那是計畫格式整理與文件導出的事。",
    later: LATER_PLAN,
  },
  {
    id: "erp",
    name: "ERP 系統",
    version: "第一版",
    row: 1,
    col: 2,
    live: true,
    users: "生產管理人員、管理員可改；其餘四個角色檢視",
    purpose: "品項、三個倉的數量、進出紀錄、生產單。這是全公司數量的主檔。",
    work: "品項主檔、入庫、出庫、庫存調整、安全庫存警示、生產單由待生產到完工入庫。",
    excludes: "採購單、供應商對帳、多幣別、條碼、批號效期計算、與電商自動扣庫。",
  },
  {
    id: "meeting",
    name: "會議紀錄小程式（專案管理）",
    version: "第三版",
    row: 1,
    col: 3,
    live: false,
    users: "PM 主寫；與會角色檢視",
    purpose: "一次會議留下決議、待辦、負責人與期限，並掛到專案。",
    work: "會議紀錄、待辦勾完、由待辦連到合約里程碑或計畫案。",
  },
  {
    id: "quote",
    name: "自動報價小程式",
    version: "第三版",
    row: 1,
    col: 4,
    live: false,
    users: "PM 起草，管理員核准",
    purpose: "用成本分析的結果加上規格，產出給客戶的報價，而不是另算一套成本。",
    work: "選擇品項、帶出標準成本、填毛利與數量、產生報價版本、核准後鎖定。",
    later: LATER_COST,
  },
  {
    id: "web-admin",
    name: "網站管理小程式",
    version: "第四版",
    row: 1,
    col: 5,
    live: false,
    users: "IT 人員",
    purpose: "官網的上架文案、產品頁與檔期頁，和電商的可售品項對得起來。",
    work: "產品頁草稿、上下架、與 ERP 在售品項對照。不在這裡改庫存。",
  },
  {
    id: "crm",
    name: "會員管理系統（CRM）",
    version: "第四版",
    row: 1,
    col: 6,
    live: false,
    users: "IT 維護資料結構；PM 與管理員看分眾",
    purpose: "會員、聯絡方式、消費摘要與分眾，供檔期郵件與跟播盒使用。",
    work: "會員主檔、標籤、最近一次購買的品項摘要。",
    later: LATER_CRM,
  },
  {
    id: "commerce",
    name: "電商管理系統",
    version: "第四版",
    row: 1,
    col: 7,
    live: false,
    users: "IT 人員；生產管理看待出貨",
    purpose: "訂單、出貨、退貨。出貨成立時扣 ERP 成品倉，退貨時入庫。",
    work: "訂單狀態、出貨、退貨、與庫存異動互相引用。",
    later: LATER_COMMERCE,
  },
  {
    id: "ads",
    name: "廣告成效與投放管理系統（儀表板）",
    version: "第四版",
    row: 1,
    col: 8,
    live: false,
    users: "PM、管理員檢視；IT 負責串接",
    purpose: "各渠道的花費、點擊與轉換，對上電商訂單，而不是只貼廣告後台截圖。",
    work: "渠道、日期區間、花費、轉換金額、對應的活動名稱。",
    later: "廣告儀表板讀取投放花費，並對上電商的轉換。",
  },
  {
    id: "doc-export",
    name: "格式化文件導出小程式",
    version: "第三版",
    row: 2,
    col: 1,
    live: false,
    users: "研究員、PM",
    purpose: "把已經整理好的章節套進固定版型，輸出計畫或實驗報告。",
    work: "選擇範本、帶入章節、匯出。範本本體不在第一版設計。",
    later: LATER_PLAN,
  },
  {
    id: "lab",
    name: "實驗存管理小程式",
    version: "第一版",
    row: 2,
    col: 2,
    live: true,
    users: "研究員、實驗員、管理員可改；IT、生產管理、PM 檢視",
    purpose: "配方樣品的實體與結論。知道樣品在哪一櫃、誰領走、試驗看到什麼、最後是結案還是報廢。",
    work: "樣品主檔、櫃位、領用、歸還、結案、報廢、結團／粉塵／氣味／含水。",
    excludes: "儀器原始檔、配方 BOM 展開、自動轉成 ERP 品項。",
  },
  {
    id: "contract",
    name: "合約生成及專案管理系統",
    version: "第三版",
    row: 2,
    col: 3,
    live: false,
    users: "PM 起草，管理員核准",
    purpose: "客戶或補助案的合約版本、里程碑與負責人。",
    work: "專案、合約版本、狀態（草稿、審核中、已用印、結案）。會議待辦可以掛到里程碑。",
  },
  {
    id: "web-order",
    name: "網站下單系統串接",
    version: "第四版",
    row: 2,
    col: 5,
    live: false,
    users: "IT 人員",
    purpose: "官網上下的單進電商，不讓網站與 ERP 各算一次庫存。",
    work: "串接狀態、失敗重送、一筆網站訂單對一筆電商訂單。",
    later: LATER_COMMERCE,
  },
  {
    id: "campaign-mail",
    name: "月＆季慶活動推播郵件小程式",
    version: "第四版",
    row: 2,
    col: 6,
    live: false,
    users: "IT 發送；PM 決定檔期內容",
    purpose: "依 CRM 分眾發送月檔與季慶活動信。",
    work: "活動、受眾條件、內文、發送紀錄。第一版不寄出任何信。",
    later: LATER_CRM,
  },
  {
    id: "company-export",
    name: "公司介紹資料導出小程式",
    version: "第三版",
    row: 3,
    col: 1,
    live: false,
    users: "PM；研究員補充研發實績",
    purpose: "把公司簡介、實績、資格組成可附在計畫書或合約後的同一份資料。",
    work: "段落主檔、選擇要帶出的段落、匯出。",
    later: "公司介紹資料導出提供計畫書與合約的公司附件。",
  },
  {
    id: "cost",
    name: "成本分析系統（B&C）",
    version: "第二版",
    row: 3,
    col: 2,
    live: false,
    users: "生產管理人員維護批次成本；管理員、PM 檢視",
    purpose: "比較一批貓砂的預算成本與實際料工費。B&C 是預算與實際。",
    work: "以 ERP 品項與生產單為單位，填原料、包材、人工，看差異。不在這一系統改庫存。",
    later: LATER_COST,
  },
  {
    id: "invoice",
    name: "發票小程式",
    version: "第四版",
    row: 3,
    col: 5,
    live: false,
    users: "管理員；PM 查詢",
    purpose: "記錄對客戶或對供應的發票號碼與金額，並能從出貨或入庫找到那一張。",
    work: "發票號碼、對象、金額、對應單號。不在第一版串電子發票平台。",
    later: LATER_INVOICE,
  },
  {
    id: "plan-format",
    name: "計畫格式整理小程式",
    version: "第三版",
    row: 4,
    col: 1,
    live: false,
    users: "研究員、PM",
    purpose: "把知識庫條目與實驗結論排進補助計畫要求的章節順序。",
    work: "選擇徵件、對應章節、缺哪一段要標出來。輸出交給格式化文件導出。",
    later: LATER_PLAN,
  },
  {
    id: "finance",
    name: "財會系統及資金流水儀表板",
    version: "第二版",
    row: 4,
    col: 2,
    live: false,
    users: "管理員維護；生產管理與 PM 檢視",
    purpose: "收支、專戶與現金流水，讓計畫專戶和日常銷售的錢分得開。",
    work: "帳戶、收入、支出、日期、摘要、餘額。第一版不計稅、不做傳票。",
    later: LATER_COST,
  },
  {
    id: "parts-mail",
    name: "零件規格及發票自動郵件小程式",
    version: "第四版",
    row: 4,
    col: 5,
    live: false,
    users: "生產管理確認規格與單據；IT 負責寄送",
    purpose: "出貨或交件之後，把料件規格與發票寄給對方。",
    work: "選擇一筆出貨、附上規格與發票、留下寄送紀錄。",
    later: LATER_INVOICE,
  },
  {
    id: "production",
    name: "生產填報系統",
    version: "第二版",
    row: 5,
    col: 2,
    live: false,
    users: "生產管理人員；實驗員可補充試產觀察；管理員檢視",
    purpose: "產線當日的產量、不良與用料。完工數回到 ERP。",
    work: "日期、線別、品項、計畫量、實際量、不良量、用料。第一版用 ERP 生產單暫代，不另做日報。",
    later: "生產填報的完工數，寫進 ERP 成品倉入庫。第一版先用 ERP 自己的生產單代表這一步。",
  },
  {
    id: "follow-reply",
    name: "跟播盒自動回覆小程式",
    version: "第四版",
    row: 5,
    col: 5,
    live: false,
    users: "IT 設定規則；需要回覆的對話由值班的人接",
    purpose: "對外訊息先依規則自動回，接不住的轉人工。名稱沿用盤點圖上的「跟播盒」。",
    work: "關鍵字規則、回覆內容、轉人工紀錄。不在第一版連接任何通訊軟體。",
    later: LATER_CRM,
  },
];

if (MODULES.length !== 21) {
  throw new Error(`系統地圖應有 21 個模組，實際 ${MODULES.length}`);
}

const slots = new Set(MODULES.map((item) => `${item.row}-${item.col}`));
if (slots.size !== 21) {
  throw new Error("系統地圖有重複的格子");
}

export function moduleById(id: string): ModuleDef | undefined {
  return MODULES.find((item) => item.id === id);
}

export function modulePath(mod: ModuleDef): string {
  if (mod.id === "erp") return "/erp";
  if (mod.id === "lab") return "/lab";
  return `/m/${mod.id}`;
}

export const MAP_CELLS = Array.from({ length: 40 }, (_, index) => {
  const row = Math.floor(index / 8) + 1;
  const col = (index % 8) + 1;
  return {
    row,
    col,
    module: MODULES.find((item) => item.row === row && item.col === col),
  };
});
