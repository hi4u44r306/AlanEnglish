// 老師／管理員後台首頁用的純資料整理：學生燈號、依班級分組、功能入口清單。
// 只整理畫面要顯示的東西，權限仍由各頁面的路由與後端判斷。

export const ACADEMY_CLASSES = ["E1", "E3", "E5", "E7"];
export const UNASSIGNED_CLASS = "未分班";

// 後端狀態（learning-activity）依「最後使用網站」判斷：最後活躍時間，沒有就用最後登入時間。
// normal(0–6 天) / warning(7–13) / concern(14–29) / critical(30+) / never / unknown
export const STATUS_TONES = {
    green: { label: "這週有使用", short: "有使用" },
    yellow: { label: "一週沒使用", short: "一週沒使用" },
    red: { label: "兩週以上沒使用", short: "兩週以上" },
    gray: { label: "還沒開始使用", short: "還沒開始" }
};

// 顏色篩選按鈕的順序：需要關心的放前面。
export const TONE_ORDER_KEYS = ["red", "yellow", "gray", "green"];

// 色塊下方的時間要和燈號用同一個時間，否則會出現綠色卻寫「32 天前」。
export const getStatusReferenceTime = student => student?.last_active_at || student?.last_login_at || null;

export const getStatusTone = student => {
    const code = student?.status?.code;
    if (code === "normal") return "green";
    if (code === "warning") return "yellow";
    if (code === "concern" || code === "critical") return "red";
    return "gray";
};

// 色塊一律顯示中文名：name 欄位有人是中文、有人是英文。
// 後端還沒回傳 chinese_name（舊版 learning-activity）時退回 name。
export const getDisplayName = student => String(student?.chinese_name || "").trim() || student?.name || "";

export const getSecondaryName = student => {
    const english = String(student?.english_name || "").trim();
    return english && english !== getDisplayName(student) ? english : "";
};

export const getStudentClass = student => {
    const value = String(student?.class || "").trim().toUpperCase();
    return ACADEMY_CLASSES.includes(value) ? value : UNASSIGNED_CLASS;
};

// 依 E1、E3、E5、E7、未分班的順序分組；沒有學生的班級不顯示。
// 每班內先放需要關心的學生（紅→黃→灰→綠），同色再依名字排。
const TONE_ORDER = { red: 0, yellow: 1, gray: 2, green: 3 };

export const groupStudentsByClass = students => {
    const groups = new Map([...ACADEMY_CLASSES, UNASSIGNED_CLASS].map(code => [code, []]));
    (students || []).forEach(student => groups.get(getStudentClass(student)).push(student));
    return [...groups.entries()]
        .filter(([, list]) => list.length > 0)
        .map(([code, list]) => ({
            code,
            students: [...list].sort((a, b) => (
                TONE_ORDER[getStatusTone(a)] - TONE_ORDER[getStatusTone(b)]
                || getDisplayName(a).localeCompare(getDisplayName(b), "zh-Hant")
            ))
        }));
};

export const countTones = students => {
    const counts = { green: 0, yellow: 0, red: 0, gray: 0 };
    (students || []).forEach(student => { counts[getStatusTone(student)] += 1; });
    return counts;
};

// 功能入口：和 Navbar 的老師／管理員選單一致；已關閉的頁面（獎品、商城、程度測驗、連結、教師排行榜）不放。
// keywords 讓老師用平常說法也找得到，例如打「QR」或「登入卡」找到帳號管理。
export const buildStaffFunctionGroups = ({ isAdmin }) => {
    const accountPath = isAdmin ? "/admin/accounts" : "/teacher/accounts";
    const reportPath = isAdmin ? "/admin/reports" : "/teacher/reports";
    const classMaterialsPath = isAdmin ? "/admin/class-materials" : "/teacher/class-materials";

    const groups = [
        {
            key: "students",
            title: "學生與帳號",
            items: [
                { label: "帳號管理", description: "查帳號、重新發登入卡、改班級", to: accountPath, keywords: "登入卡 QR 重新發卡 密碼 復原碼 班級 轉班" },
                { label: "建立單一學生", description: "新增一位學生帳號", to: "/teacher/accounts/create", keywords: "新增 學生 註冊" },
                isAdmin && { label: "CSV 批次建立", description: "一次建立整班帳號與登入卡", to: "/admin/accounts/import", keywords: "批次 匯入 QR 登入卡 開學" },
                isAdmin && { label: "在校／離校管理", description: "退班、復學、升降班", to: "/admin/student-lifecycle", keywords: "退班 離校 升班 降班 復學" },
                isAdmin && { label: "新增教師／管理員", description: "建立老師或管理員帳號", to: "/admin/accounts/create-staff", keywords: "老師 教師 管理員 員工" }
            ]
        },
        {
            key: "teaching",
            title: "上課與作業",
            items: [
                { label: "發布與查看作業", description: "依班級發作業、看繳交", to: "/teacher/assignments", keywords: "作業 功課 發布" },
                { label: "點名與補課", description: "出缺席與補課紀錄", to: "/teacher/attendance", keywords: "點名 出席 缺席 補課" },
                { label: "單字島進度", description: "看各班單字練習進度", to: "/teacher/word-island", keywords: "單字 單字島" },
                { label: "每週學習報告", description: "每位學生的一週學習紀錄", to: reportPath, keywords: "報告 週報 家長" }
            ]
        },
        {
            key: "materials",
            title: "教材",
            items: [
                { label: "班級教材設定", description: "各班可以使用哪些教材", to: classMaterialsPath, keywords: "教材 班級 書" },
                { label: "音檔管理", description: "上傳與整理聽力音檔", to: "/teacher/music/manage", keywords: "音檔 聽力 上傳 mp3" },
                isAdmin && { label: "教材導覽管理", description: "教材選單的分類與順序", to: "/admin/catalog", keywords: "導覽 選單 分類" },
                isAdmin && { label: "口說題庫", description: "口說大挑戰的題目與草稿", to: "/admin/speaking-content", keywords: "口說 題庫 草稿" },
                { label: "AI 教材", description: "產生 AI 練習教材", to: "/student/ai-generator", keywords: "AI 生成" }
            ]
        },
        isAdmin && {
            key: "system",
            title: "會員與系統",
            items: [
                { label: "會員與啟用碼", description: "方案、啟用碼、權限", to: "/admin/membership", keywords: "會員 啟用碼 方案 開通 訂閱" },
                { label: "客服案件", description: "家長與學生的問題回報", to: "/admin/support", keywords: "客服 問題 回報" },
                { label: "網站成本", description: "AI 與服務使用量", to: "/admin/api-usage", keywords: "成本 費用 用量 API" }
            ]
        }
    ];

    return groups
        .filter(Boolean)
        .map(group => ({ ...group, items: group.items.filter(Boolean) }));
};

export const filterStaffFunctionGroups = (groups, keyword) => {
    const query = String(keyword || "").trim().toLowerCase();
    if (!query) return groups;
    return groups
        .map(group => ({
            ...group,
            items: group.items.filter(item => [item.label, item.description, item.keywords, group.title]
                .join(" ")
                .toLowerCase()
                .includes(query))
        }))
        .filter(group => group.items.length > 0);
};
