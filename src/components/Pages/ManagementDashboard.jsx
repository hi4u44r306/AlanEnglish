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
    TONE_ORDER_KEYS,
    buildStaffFunctionGroups,
    countTones,
    filterStaffFunctionGroups,
    getDisplayName,
    getSecondaryName,
    getStatusReferenceTime,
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

function ManagementDashboard() {
    const { role, studentProfile, firebaseUser } = useAuth();
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");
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
    const [toneFilter, setToneFilter] = useState(null);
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

    // 功能搜尋：沒打字時不顯示任何東西，選單已經有全部功能。
    const functionGroups = useMemo(() => buildStaffFunctionGroups({ isAdmin }), [isAdmin]);
    const functionResults = useMemo(() => (
        functionQuery.trim()
            ? filterStaffFunctionGroups(functionGroups, functionQuery).flatMap(group => group.items)
            : []
    ), [functionGroups, functionQuery]);

    const classTabs = useMemo(() => groupStudentsByClass(students).map(group => ({
        code: group.code,
        count: group.students.length
    })), [students]);

    const classStudents = useMemo(() => (
        classFilter === "all" ? students : students.filter(student => getStudentClass(student) === classFilter)
    ), [students, classFilter]);

    const toneCounts = useMemo(() => countTones(classStudents), [classStudents]);

    const boardGroups = useMemo(() => groupStudentsByClass(
        toneFilter ? classStudents.filter(student => getStatusTone(student) === toneFilter) : classStudents
    ), [classStudents, toneFilter]);

    const selectedStudent = students.find(student => student.id === selectedStudentId) || null;

    const selectStudent = studentId => {
        setSelectedStudentId(previous => (previous === studentId ? null : studentId));
        setEditingGuardianId(null);
        setNoticeMessage("");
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

    const renderGuardianEditor = student => (
        <div className="guardian-editor">
            <div className="guardian-editor-heading">
                <div>
                    <strong>{getDisplayName(student)}｜家長聯絡資料</strong>
                    <span>儲存可收信的 Email，供學習提醒使用。</span>
                </div>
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
    );

    const renderStudentDetail = () => {
        if (!selectedStudent) return null;
        const student = selectedStudent;
        const tone = getStatusTone(student);
        const classCode = getStudentClass(student);
        const guardianReady = Boolean(student.guardian?.email && student.guardian?.notification_enabled);
        return (
            <div className={`staff-student-detail tone-${tone}`} role="region" aria-label={`${getDisplayName(student)} 學習摘要`}>
                <div className="staff-student-detail-head">
                    <div>
                        <strong>{getDisplayName(student)}{getSecondaryName(student) && <small>{getSecondaryName(student)}</small>}</strong>
                        <span>{classCode === "未分班" ? "未分班" : `${classCode} 班`} · {STATUS_TONES[tone].label}</span>
                    </div>
                    <button type="button" className="staff-detail-close" aria-label="關閉學習摘要" onClick={() => setSelectedStudentId(null)}>×</button>
                </div>
                <dl className="staff-student-detail-facts">
                    <div><dt>最後使用</dt><dd title={formatDateTime(getStatusReferenceTime(student))}>{relativeText(getStatusReferenceTime(student))}</dd></div>
                    <div><dt>最後學習</dt><dd title={formatDateTime(student.last_learning_at)}>{relativeText(student.last_learning_at)}</dd></div>
                    <div><dt>聽力完成</dt><dd>{student.listening?.completed || 0} 首</dd></div>
                    <div><dt>Conversation</dt><dd>{student.conversation?.completed_steps || 0} / {student.conversation?.total_steps || 9}</dd></div>
                </dl>
                <div className="staff-student-detail-actions">
                    <Link to={`${reportPath}?student=${student.id}`}>每週報告</Link>
                    <button
                        type="button"
                        className="reminder-button"
                        disabled={!guardianReady || noticeLoadingId === student.id}
                        onClick={() => prepareReminder(student)}
                    >
                        {noticeLoadingId === student.id ? "準備中..." : "提醒家長"}
                    </button>
                    <button
                        type="button"
                        aria-expanded={editingGuardianId === student.id}
                        onClick={() => (editingGuardianId === student.id ? setEditingGuardianId(null) : openGuardianEditor(student))}
                    >
                        {student.guardian?.email ? "家長資料" : "＋ 設定家長"}
                    </button>
                </div>
                {!guardianReady && <small className="reminder-disabled-note">{student.guardian?.email ? "家長資料尚未允許寄送提醒" : "設定家長 Email 後才能寄提醒"}</small>}
                {noticeMessage && <div className="activity-inline-message">{noticeMessage}</div>}
                {editingGuardianId === student.id && renderGuardianEditor(student)}
            </div>
        );
    };

    return (
        <div className="management-page staff-home">
            <header className="staff-home-bar">
                <h1>{studentProfile?.name || (isAdmin ? "Admin" : "Teacher")}，歡迎回來</h1>
                <div className="staff-function-search">
                    <input
                        type="search"
                        value={functionQuery}
                        onChange={event => setFunctionQuery(event.target.value)}
                        placeholder="找功能：作業、登入卡、點名"
                        aria-label="搜尋後台功能"
                    />
                    {functionQuery.trim() && (
                        functionResults.length > 0 ? (
                            <ul className="staff-function-results">
                                {functionResults.map(item => (
                                    <li key={item.to}>
                                        <Link to={item.to} className="staff-function-link" title={item.description}>{item.label} →</Link>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="staff-function-empty">找不到，換個說法試試，例如「學生」或「教材」。</p>
                        )
                    )}
                </div>
            </header>

            {loading ? (
                <div className="management-state">正在載入學生學習資料...</div>
            ) : errorMessage ? (
                <div className="management-state management-error">{errorMessage}</div>
            ) : students.length === 0 ? (
                <div className="management-state">目前沒有學生資料。</div>
            ) : (
                <section className="staff-home-students" aria-label="學生學習狀況">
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

                    <div className="staff-tone-filters" role="group" aria-label="依顏色篩選">
                        {TONE_ORDER_KEYS.map(tone => (
                            <button
                                key={tone}
                                type="button"
                                className={toneFilter === tone ? "active" : ""}
                                aria-pressed={toneFilter === tone}
                                onClick={() => { setToneFilter(previous => (previous === tone ? null : tone)); setSelectedStudentId(null); }}
                            >
                                <i className={`staff-tone-swatch tone-${tone}`} aria-hidden="true" />
                                {STATUS_TONES[tone].label}
                                <strong>{toneCounts[tone]}</strong>
                            </button>
                        ))}
                    </div>

                    {boardGroups.length === 0 && <div className="management-empty">這個顏色目前沒有學生。</div>}

                    {boardGroups.map(group => (
                        <section className="staff-board-class" key={group.code} aria-label={`${group.code} 學生`}>
                            <h2>{group.code === "未分班" ? "未分班" : `${group.code} 班`}<span>{group.students.length} 人</span></h2>
                            <ul className="staff-board-grid">
                                {group.students.map(student => {
                                    const tone = getStatusTone(student);
                                    return (
                                        <li key={student.id}>
                                            <button
                                                type="button"
                                                className={`staff-student-tile tone-${tone} ${selectedStudentId === student.id ? "selected" : ""}`}
                                                aria-pressed={selectedStudentId === student.id}
                                                aria-label={`${getDisplayName(student)}，${STATUS_TONES[tone].label}`}
                                                onClick={() => selectStudent(student.id)}
                                            >
                                                <strong>{getDisplayName(student)}</strong>
                                                <span>{tone === "gray" ? STATUS_TONES.gray.short : relativeText(getStatusReferenceTime(student))}</span>
                                            </button>
                                        </li>
                                    );
                                })}
                            </ul>
                            {selectedStudent && group.students.some(student => student.id === selectedStudent.id) && renderStudentDetail()}
                        </section>
                    ))}
                </section>
            )}

            {noticeDraft && noticeStudent && (
                <div className="guardian-reminder-modal-backdrop" onClick={() => setNoticeDraft(null)} role="presentation">
                    <div className="guardian-reminder-modal" onClick={event => event.stopPropagation()} role="dialog" aria-modal="true">
                        <span>GUARDIAN REMINDER</span>
                        <h2>提醒 {getDisplayName(noticeStudent)} 的家長</h2>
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
