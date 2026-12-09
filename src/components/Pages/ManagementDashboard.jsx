import React, { useCallback, useMemo, useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";
import {
    createGuardianNotificationDraft,
    getTeacherStudentActivity,
    markGuardianNotificationSent,
    upsertGuardianContact
} from "../../services/learningActivityService";
import { listWeeklyOptOuts, reenableWeeklyReport } from "../../services/guardianWeeklyUnsubscribeService";
import "./css/ManagementDashboard.scss";
import "./css/ManagementActivity.scss";
import "./css/StaffDashboardBoard.scss";
import {
    STATUS_TONES,
    buildStaffFunctionGroups,
    countTones,
    filterStaffFunctionGroups,
    getStatusTone,
    getStudentClass,
    groupStudentsByClass
} from "./staffDashboardModel";

const formatDateTime = value => {
    if (!value) return "—";

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "—";

    return new Intl.DateTimeFormat("zh-TW", {
        timeZone: "Asia/Taipei",
        month: "numeric",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    }).format(date);
};

const getRelativeDays = value => {
    if (!value) return null;
    const time = new Date(value).getTime();
    if (!Number.isFinite(time)) return null;
    return Math.max(0, Math.floor((Date.now() - time) / 86400000));
};

const relativeText = value => {
    const days = getRelativeDays(value);
    if (days === null) return "從未";
    if (days === 0) return "今天";
    if (days === 1) return "昨天";
    return `${days} 天前`;
};

const getStatusClass = code => {
    if (code === "normal") return "activity-normal";
    if (code === "warning") return "activity-warning";
    if (code === "concern") return "activity-concern";
    if (code === "critical") return "activity-critical";
    return "activity-never";
};

function ManagementDashboard() {
    const { role, studentProfile, firebaseUser } = useAuth();
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");
    const [searchText, setSearchText] = useState("");
    const [filter, setFilter] = useState("all");
    const [editingGuardianId, setEditingGuardianId] = useState(null);
    const [guardianForm, setGuardianForm] = useState({
        guardian_name: "",
        email: "",
        phone: "",
        preferred_channel: "email",
        notification_enabled: true
    });
    const [guardianSaving, setGuardianSaving] = useState(false);
    const [noticeDraft, setNoticeDraft] = useState(null);
    // 先開啟 Email 才能按「我已寄出」，避免沒寄就標成已寄出。
    const [mailOpened, setMailOpened] = useState(false);
    const [noticeStudent, setNoticeStudent] = useState(null);
    const [noticeLoadingId, setNoticeLoadingId] = useState(null);
    const [noticeMessage, setNoticeMessage] = useState("");
    const [classFilter, setClassFilter] = useState("all");
    const [viewMode, setViewMode] = useState("board");
    const [functionQuery, setFunctionQuery] = useState("");
    const [selectedStudentId, setSelectedStudentId] = useState(null);

    const isAdmin = role === "admin";
    const reportPath = isAdmin ? "/admin/reports" : "/teacher/reports";

    const fetchDashboardData = useCallback(async () => {
        if (!firebaseUser) return;

        setLoading(true);
        setErrorMessage("");

        try {
            const result = await getTeacherStudentActivity(firebaseUser);
            const loaded = result?.students || [];
            setStudents(loaded);
            // 家長在週報信裡取消的名單另外讀取；讀不到只是不顯示提示，不影響學生列表。
            try {
                const optOuts = await listWeeklyOptOuts(firebaseUser);
                const optedOutAt = new Map((optOuts?.opted_out || []).map(item => [item.student_id, item.opted_out_at]));
                if (optedOutAt.size > 0) {
                    setStudents(loaded.map(student => (
                        optedOutAt.has(student.id) && student.guardian
                            ? { ...student, guardian: { ...student.guardian, weekly_report_opted_out_at: optedOutAt.get(student.id) } }
                            : student
                    )));
                }
            } catch (optOutError) {
                console.error("讀取家長週報取消名單失敗:", optOutError);
            }
        } catch (error) {
            console.error("讀取學生學習後台失敗:", error);
            setErrorMessage(error.message || "學生學習資料讀取失敗");
            setStudents([]);
        } finally {
            setLoading(false);
        }
    }, [firebaseUser]);

    useEffect(() => {
        fetchDashboardData();
    }, [fetchDashboardData]);

    const functionGroups = useMemo(() => buildStaffFunctionGroups({ isAdmin }), [isAdmin]);
    const visibleFunctionGroups = useMemo(
        () => filterStaffFunctionGroups(functionGroups, functionQuery),
        [functionGroups, functionQuery]
    );

    const classTabs = useMemo(() => groupStudentsByClass(students).map(group => ({
        code: group.code,
        count: group.students.length
    })), [students]);

    const classStudents = useMemo(() => (
        classFilter === "all" ? students : students.filter(student => getStudentClass(student) === classFilter)
    ), [students, classFilter]);

    const toneCounts = useMemo(() => countTones(classStudents), [classStudents]);

    const stats = useMemo(() => {
        const students = classStudents;
        const inactive7 = students.filter(student => {
            const days = student.status?.inactive_days;
            return days !== null && days >= 7;
        }).length;
        const inactive30 = students.filter(student => {
            const days = student.status?.inactive_days;
            return days !== null && days >= 30;
        }).length;
        const never = students.filter(student => student.status?.code === "never").length;

        return {
            students: students.length,
            inactive7,
            inactive30,
            never
        };
    }, [classStudents]);

    const filteredStudents = useMemo(() => {
        const keyword = searchText.trim().toLowerCase();

        return classStudents.filter(student => {
            const matchKeyword = !keyword || [student.name, student.email, student.class]
                .filter(Boolean)
                .some(value => String(value).toLowerCase().includes(keyword));

            if (!matchKeyword) return false;

            const days = student.status?.inactive_days;

            if (filter === "inactive7") return days !== null && days >= 7;
            if (filter === "inactive14") return days !== null && days >= 14;
            if (filter === "inactive30") return days !== null && days >= 30;
            if (filter === "never") return student.status?.code === "never";
            if (filter === "conversation") return !student.conversation?.completed;
            return true;
        });
    }, [classStudents, searchText, filter]);

    const boardGroups = useMemo(() => groupStudentsByClass(filteredStudents), [filteredStudents]);
    const selectedStudent = students.find(student => student.id === selectedStudentId) || null;

    const openGuardianFromBoard = student => {
        setViewMode("list");
        setSearchText(student.name || "");
        setSelectedStudentId(null);
        openGuardianEditor(student);
    };

    const openGuardianEditor = student => {
        const guardian = student.guardian || {};
        setEditingGuardianId(student.id);
        setGuardianForm({
            guardian_name: guardian.guardian_name || "",
            email: guardian.email || "",
            phone: guardian.phone || "",
            preferred_channel: guardian.preferred_channel || "email",
            notification_enabled: guardian.notification_enabled !== false
        });
        setNoticeMessage("");
    };

    // 家長在週報信裡按了取消後，只有老師／管理員能重新開啟。
    const reenableWeekly = async studentId => {
        if (!firebaseUser || guardianSaving) return;
        setGuardianSaving(true);
        setNoticeMessage("");
        try {
            await reenableWeeklyReport(firebaseUser, studentId);
            setStudents(previous => previous.map(student => (
                student.id === studentId && student.guardian
                    ? { ...student, guardian: { ...student.guardian, weekly_report_opted_out_at: null } }
                    : student
            )));
            setNoticeMessage("已重新開啟每週學習週報");
        } catch (error) {
            console.error("重新開啟家長週報失敗:", error);
            setNoticeMessage(error.message || "重新開啟失敗");
        } finally {
            setGuardianSaving(false);
        }
    };

    const saveGuardian = async studentId => {
        if (!firebaseUser || guardianSaving) return;

        setGuardianSaving(true);
        setNoticeMessage("");

        try {
            const result = await upsertGuardianContact(firebaseUser, {
                student_id: studentId,
                ...guardianForm
            });

            setStudents(previous => previous.map(student => (
                student.id === studentId
                    ? { ...student, guardian: result.guardian }
                    : student
            )));
            setEditingGuardianId(null);
            setNoticeMessage("家長資料已儲存");
        } catch (error) {
            console.error("儲存家長資料失敗:", error);
            setNoticeMessage(error.message || "家長資料儲存失敗");
        } finally {
            setGuardianSaving(false);
        }
    };

    const prepareReminder = async student => {
        if (!firebaseUser || noticeLoadingId) return;

        setNoticeLoadingId(student.id);
        setNoticeMessage("");

        try {
            const result = await createGuardianNotificationDraft(firebaseUser, student.id);
            setNoticeDraft(result.draft);
            setMailOpened(false);
            setNoticeStudent(student);
        } catch (error) {
            console.error("建立家長提醒失敗:", error);
            setNoticeMessage(error.message || "建立家長提醒失敗");
        } finally {
            setNoticeLoadingId(null);
        }
    };

    const openMailClient = () => {
        if (!noticeDraft) return;

        const href = `mailto:${encodeURIComponent(noticeDraft.email)}?subject=${encodeURIComponent(noticeDraft.subject)}&body=${encodeURIComponent(noticeDraft.message)}`;
        setMailOpened(true);
        window.location.href = href;
    };

    const markReminderSent = async () => {
        if (!firebaseUser || !noticeDraft) return;

        try {
            await markGuardianNotificationSent(firebaseUser, noticeDraft.id);
            setNoticeMessage("已將這次提醒標記為已寄出");
            setNoticeDraft(null);
            setNoticeStudent(null);
        } catch (error) {
            setNoticeMessage(error.message || "更新提醒紀錄失敗");
        }
    };

    return (
        <div className="management-page">
            <section className="management-hero">
                <div>
                    <span className="management-eyebrow">{isAdmin ? "Admin Dashboard" : "Teacher Dashboard"}</span>
                    <h1>{studentProfile?.name || (isAdmin ? "Admin" : "Teacher")}，歡迎回來</h1>
                    <p>用顏色一眼看出每位學生最近有沒有學習，也可以在下方直接找到要用的功能。</p>
                </div>
                <Link to={reportPath} className="management-primary-link">📊 每週學習報告</Link>
            </section>

            <section className="management-panel staff-function-panel" aria-labelledby="staff-function-title">
                <div className="staff-function-heading">
                    <div>
                        <span>QUICK FIND</span>
                        <h2 id="staff-function-title">常用功能</h2>
                    </div>
                    <input
                        type="search"
                        value={functionQuery}
                        onChange={event => setFunctionQuery(event.target.value)}
                        placeholder="找功能：例如 作業、登入卡、點名"
                        aria-label="搜尋後台功能"
                    />
                </div>
                {visibleFunctionGroups.length > 0 ? (
                    <div className="staff-function-groups">
                        {visibleFunctionGroups.map(group => (
                            <div className="staff-function-group" key={group.key}>
                                <h3>{group.title}</h3>
                                <ul>
                                    {group.items.map(item => (
                                        <li key={item.to}>
                                            <Link to={item.to} className="staff-function-link">
                                                <strong>{item.label}</strong>
                                                <span>{item.description}</span>
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="staff-function-empty">找不到「{functionQuery.trim()}」相關的功能，換個說法試試，例如「學生」或「教材」。</p>
                )}
            </section>

            {loading ? (
                <div className="management-state">正在載入學生學習資料...</div>
            ) : errorMessage ? (
                <div className="management-state management-error">{errorMessage}</div>
            ) : (
                <>
                    {classTabs.length > 0 && (
                        <nav className="staff-class-tabs" aria-label="選擇班級">
                            {[{ code: "all", count: students.length }, ...classTabs].map(tab => (
                                <button
                                    key={tab.code}
                                    type="button"
                                    className={classFilter === tab.code ? "active" : ""}
                                    aria-pressed={classFilter === tab.code}
                                    onClick={() => { setClassFilter(tab.code); setSelectedStudentId(null); }}
                                >
                                    {tab.code === "all" ? "全部班級" : tab.code === "未分班" ? "未分班" : `${tab.code} 班`}
                                    <small>{tab.count}</small>
                                </button>
                            ))}
                        </nav>
                    )}

                    <section className="dashboard-stat-grid">
                        <div className="dashboard-stat-card">
                            <span>學生總數</span>
                            <strong>{stats.students}</strong>
                        </div>
                        <div className="dashboard-stat-card dashboard-stat-warning">
                            <span>7 天以上未使用</span>
                            <strong>{stats.inactive7}</strong>
                        </div>
                        <div className="dashboard-stat-card dashboard-stat-danger">
                            <span>30 天以上未使用</span>
                            <strong>{stats.inactive30}</strong>
                        </div>
                        <div className="dashboard-stat-card dashboard-stat-muted">
                            <span>從未使用</span>
                            <strong>{stats.never}</strong>
                        </div>
                    </section>

                    <section className="management-panel student-activity-panel">
                        <div className="student-activity-heading">
                            <div>
                                <span>STUDENT ACTIVITY</span>
                                <h2>學生學習狀況</h2>
                                <p>點學生色塊可以看學習摘要、提醒家長；想看完整表格請切換到「清單」。</p>
                            </div>
                            <div className="staff-view-actions">
                                <div className="staff-view-toggle" role="group" aria-label="顯示方式">
                                    <button type="button" className={viewMode === "board" ? "active" : ""} aria-pressed={viewMode === "board"} onClick={() => setViewMode("board")}>色塊</button>
                                    <button type="button" className={viewMode === "list" ? "active" : ""} aria-pressed={viewMode === "list"} onClick={() => { setViewMode("list"); setSelectedStudentId(null); }}>清單</button>
                                </div>
                                <button type="button" className="activity-refresh-button" onClick={fetchDashboardData}>重新整理</button>
                            </div>
                        </div>

                        <div className="activity-filter-bar">
                            <input
                                type="search"
                                value={searchText}
                                onChange={event => setSearchText(event.target.value)}
                                placeholder="搜尋學生姓名、Email、班級..."
                            />
                            <select value={filter} onChange={event => setFilter(event.target.value)}>
                                <option value="all">全部學生</option>
                                <option value="inactive7">7 天以上未使用</option>
                                <option value="inactive14">14 天以上未使用</option>
                                <option value="inactive30">30 天以上未使用</option>
                                <option value="never">從未使用</option>
                                <option value="conversation">Conversation 未完成</option>
                            </select>
                            <strong>{filteredStudents.length} 位</strong>
                        </div>

                        {noticeMessage && <div className="activity-inline-message">{noticeMessage}</div>}

                        {viewMode === "board" && (
                            <div className="staff-board">
                                <ul className="staff-tone-legend" aria-label="顏色說明">
                                    {Object.entries(STATUS_TONES).map(([tone, info]) => (
                                        <li key={tone}><i className={`staff-tone-swatch tone-${tone}`} aria-hidden="true" />{info.label}<strong>{toneCounts[tone]}</strong></li>
                                    ))}
                                </ul>

                                {boardGroups.map(group => (
                                    <section className="staff-board-class" key={group.code} aria-label={`${group.code} 學生`}>
                                        <h3>{group.code === "未分班" ? "未分班" : `${group.code} 班`}<span>{group.students.length} 人</span></h3>
                                        <ul className="staff-board-grid">
                                            {group.students.map(student => {
                                                const tone = getStatusTone(student);
                                                return (
                                                    <li key={student.id}>
                                                        <button
                                                            type="button"
                                                            className={`staff-student-tile tone-${tone} ${selectedStudentId === student.id ? "selected" : ""}`}
                                                            aria-pressed={selectedStudentId === student.id}
                                                            aria-label={`${student.name}，${STATUS_TONES[tone].label}`}
                                                            onClick={() => setSelectedStudentId(previous => (previous === student.id ? null : student.id))}
                                                        >
                                                            <strong>{student.name}</strong>
                                                            <span>{tone === "gray" ? STATUS_TONES.gray.short : relativeText(student.last_learning_at || student.last_active_at)}</span>
                                                        </button>
                                                    </li>
                                                );
                                            })}
                                        </ul>
                                    </section>
                                ))}

                                {selectedStudent && (() => {
                                    const tone = getStatusTone(selectedStudent);
                                    const conversation = selectedStudent.conversation;
                                    const guardianReady = Boolean(selectedStudent.guardian?.email && selectedStudent.guardian?.notification_enabled);
                                    return (
                                        <div className={`staff-student-detail tone-${tone}`} role="region" aria-label={`${selectedStudent.name} 學習摘要`}>
                                            <div className="staff-student-detail-head">
                                                <div>
                                                    <strong>{selectedStudent.name}</strong>
                                                    <span>{getStudentClass(selectedStudent) === "未分班" ? "未分班" : `${getStudentClass(selectedStudent)} 班`} · {STATUS_TONES[tone].label}</span>
                                                </div>
                                                <button type="button" className="staff-detail-close" aria-label="關閉學習摘要" onClick={() => setSelectedStudentId(null)}>×</button>
                                            </div>
                                            <dl className="staff-student-detail-facts">
                                                <div><dt>最後登入</dt><dd title={formatDateTime(selectedStudent.last_login_at)}>{relativeText(selectedStudent.last_login_at)}</dd></div>
                                                <div><dt>最後學習</dt><dd title={formatDateTime(selectedStudent.last_learning_at)}>{relativeText(selectedStudent.last_learning_at)}</dd></div>
                                                <div><dt>聽力完成</dt><dd>{selectedStudent.listening?.completed || 0} 首</dd></div>
                                                <div><dt>Conversation</dt><dd>{conversation?.completed_steps || 0} / {conversation?.total_steps || 9}</dd></div>
                                            </dl>
                                            <div className="staff-student-detail-actions">
                                                <Link to={`${reportPath}?student=${selectedStudent.id}`}>每週報告</Link>
                                                <button
                                                    type="button"
                                                    className="reminder-button"
                                                    disabled={!guardianReady || noticeLoadingId === selectedStudent.id}
                                                    onClick={() => prepareReminder(selectedStudent)}
                                                >
                                                    {noticeLoadingId === selectedStudent.id ? "準備中..." : "提醒家長"}
                                                </button>
                                                <button type="button" onClick={() => openGuardianFromBoard(selectedStudent)}>
                                                    {guardianReady ? "家長資料" : "＋ 設定家長"}
                                                </button>
                                            </div>
                                            {!guardianReady && <small className="reminder-disabled-note">{selectedStudent.guardian?.email ? "家長資料尚未允許寄送提醒" : "設定家長 Email 後才能寄提醒"}</small>}
                                        </div>
                                    );
                                })()}
                            </div>
                        )}

                        {viewMode === "list" && (
                        <div className="management-table-wrap">
                            <table className="management-table student-activity-table">
                                <thead>
                                    <tr>
                                        <th>學生</th>
                                        <th>最近動態</th>
                                        <th>學習進度</th>
                                        <th>狀態</th>
                                        <th>家長</th>
                                        <th>操作</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredStudents.map(student => {
                                        const conversation = student.conversation;
                                        const conversationCompleted = conversation?.completed_steps || 0;
                                        const conversationTotal = conversation?.total_steps || 9;
                                        const guardianReady = Boolean(student.guardian?.email && student.guardian?.notification_enabled);

                                        return (
                                            <React.Fragment key={student.id}>
                                                <tr className={`student-activity-row ${student.status?.code === "critical" || student.status?.code === "never" ? "activity-attention-row" : ""}`}>
                                                    <td data-label="學生">
                                                        <strong className="student-name-cell">{student.name}</strong>
                                                        <span className="student-meta-cell">{student.class ? `${student.class} 班` : "未分班"} · {student.email || "無 Email"}</span>
                                                    </td>
                                                    <td data-label="最近動態">
                                                        <dl className="student-activity-summary">
                                                            <div title={formatDateTime(student.last_login_at)}><dt>登入</dt><dd>{relativeText(student.last_login_at)}</dd></div>
                                                            <div title={formatDateTime(student.last_active_at)}><dt>活躍</dt><dd>{relativeText(student.last_active_at)}</dd></div>
                                                            <div title={formatDateTime(student.last_learning_at)}><dt>學習</dt><dd>{relativeText(student.last_learning_at)}</dd></div>
                                                        </dl>
                                                    </td>
                                                    <td className="student-learning-cell" data-label="學習進度">
                                                        <div className="mini-progress-cell">
                                                            <strong>Conversation {conversationCompleted} / {conversationTotal}</strong>
                                                            <span><i style={{ width: `${Math.min(100, (conversationCompleted / conversationTotal) * 100)}%` }} /></span>
                                                        </div>
                                                        <span>聽力完成 {student.listening?.completed || 0} 首</span>
                                                    </td>
                                                    <td data-label="狀態">
                                                        <span className={`activity-status ${getStatusClass(student.status?.code)}`}>
                                                            {student.status?.label || "未知"}
                                                        </span>
                                                    </td>
                                                    <td data-label="家長">
                                                        <button type="button" className={`guardian-status-button ${guardianReady ? "ready" : ""}`} onClick={() => openGuardianEditor(student)}>
                                                            {guardianReady ? "✓ 已設定" : "＋ 設定家長"}
                                                        </button>
                                                    </td>
                                                    <td data-label="操作">
                                                        <div className="activity-row-actions">
                                                            <Link to={`${reportPath}?student=${student.id}`}>每週報告</Link>
                                                            <button
                                                                type="button"
                                                                className="reminder-button"
                                                                disabled={!guardianReady || noticeLoadingId === student.id}
                                                                onClick={() => prepareReminder(student)}
                                                            >
                                                                {noticeLoadingId === student.id ? "準備中..." : "提醒家長"}
                                                            </button>
                                                            {!guardianReady && <small className="reminder-disabled-note">{student.guardian?.email ? "家長資料尚未允許寄送提醒" : "請先設定家長 Email"}</small>}
                                                        </div>
                                                    </td>
                                                </tr>

                                                {editingGuardianId === student.id && (
                                                    <tr className="guardian-editor-row">
                                                        <td colSpan="6">
                                                            <div className="guardian-editor">
                                                                <div className="guardian-editor-heading">
                                                                    <div>
                                                                        <strong>{student.name}｜家長聯絡資料</strong>
                                                                        <span>儲存可收信的 Email，供學習提醒使用。</span>
                                                                    </div>
                                                                    <button type="button" onClick={() => setEditingGuardianId(null)}>關閉</button>
                                                                </div>
                                                                <div className="guardian-editor-grid">
                                                                    <label>
                                                                        <span>家長姓名</span>
                                                                        <input value={guardianForm.guardian_name} onChange={event => setGuardianForm(previous => ({ ...previous, guardian_name: event.target.value }))} />
                                                                    </label>
                                                                    <label>
                                                                        <span>家長 Email{student.guardian?.email ? `（${student.guardian?.email_verified_at ? "已驗證" : "尚未驗證"}）` : ""}</span>
                                                                        <input type="email" value={guardianForm.email} readOnly={Boolean(student.guardian?.email)} aria-describedby={student.guardian?.email ? "guardian-email-locked-hint" : undefined} onChange={event => setGuardianForm(previous => ({ ...previous, email: event.target.value }))} />
                                                                        {student.guardian?.email && <small id="guardian-email-locked-hint">家長 Email 同時用於週報與找回密碼，變更須由管理員驗證，這裡不能修改。</small>}
                                                                    </label>
                                                                    <label>
                                                                        <span>手機</span>
                                                                        <input value={guardianForm.phone} onChange={event => setGuardianForm(previous => ({ ...previous, phone: event.target.value }))} />
                                                                    </label>
                                                                </div>
                                                                <label className="guardian-notification-toggle">
                                                                    <input
                                                                        type="checkbox"
                                                                        checked={guardianForm.notification_enabled}
                                                                        onChange={event => setGuardianForm(previous => ({ ...previous, notification_enabled: event.target.checked }))}
                                                                    />
                                                                    <span>允許寄送學習提醒</span>
                                                                </label>
                                                                {student.guardian?.weekly_report_opted_out_at && (
                                                                    <div className="guardian-weekly-optout" role="status">
                                                                        <span>家長已在週報信裡取消每週學習週報（{formatDateTime(student.guardian.weekly_report_opted_out_at)}）。</span>
                                                                        <button type="button" disabled={guardianSaving} onClick={() => reenableWeekly(student.id)}>重新開啟每週週報</button>
                                                                    </div>
                                                                )}
                                                                <div className="guardian-editor-actions">
                                                                    <button type="button" onClick={() => setEditingGuardianId(null)}>取消</button>
                                                                    <button type="button" className="primary" disabled={guardianSaving} onClick={() => saveGuardian(student.id)}>
                                                                        {guardianSaving ? "儲存中..." : "儲存家長資料"}
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                )}
                                            </React.Fragment>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        )}

                        {filteredStudents.length === 0 && <div className="management-empty">沒有符合條件的學生。</div>}
                    </section>

                </>
            )}

            {noticeDraft && noticeStudent && (
                <div className="guardian-reminder-modal-backdrop" onClick={() => setNoticeDraft(null)} role="presentation">
                    <div className="guardian-reminder-modal" onClick={event => event.stopPropagation()} role="dialog" aria-modal="true">
                        <span>GUARDIAN REMINDER</span>
                        <h2>提醒 {noticeStudent.name} 的家長</h2>
                        <label>
                            <span>寄送至</span>
                            <input value={noticeDraft.email || ""} readOnly />
                        </label>
                        <label>
                            <span>主旨</span>
                            <input value={noticeDraft.subject || ""} readOnly />
                        </label>
                        <label>
                            <span>通知內容</span>
                            <textarea value={noticeDraft.message || ""} readOnly rows="8" />
                        </label>
                        <p>目前這一步會開啟裝置上的 Email App；網站會保留提醒紀錄，但不會假裝已經由伺服器自動寄出。</p>
                        <div className="guardian-reminder-actions">
                            <button type="button" onClick={() => setNoticeDraft(null)}>取消</button>
                            <button type="button" className="primary" onClick={openMailClient}>開啟 Email</button>
                            <button type="button" onClick={markReminderSent} disabled={!mailOpened} aria-describedby={mailOpened ? undefined : "guardian-reminder-sent-hint"}>我已寄出</button>
                        </div>
                        {!mailOpened && <small id="guardian-reminder-sent-hint">先按「開啟 Email」把信寄出，再回來按「我已寄出」。</small>}
                    </div>
                </div>
            )}
        </div>
    );
}

export default ManagementDashboard;
