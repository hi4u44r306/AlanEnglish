import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import HandwritingPair from "./HandwritingLetters";
import { FiChevronLeft, FiChevronRight, FiHeadphones, FiPause, FiPlay, FiRefreshCw, FiVolume2 } from "react-icons/fi";
import { createFoundationRound } from "../../utils/speakingChallengeRound";
import AlphabetAutomaticRecorder from "./AlphabetAutomaticRecorder";
import SpeakingPracticeSteps from "./SpeakingPracticeSteps";
import { createSpeakingChallengeSessionId } from "../../utils/speakingChallengeSession";

const interactionCopy = {
    alphabet_round: {
        eyebrow: "A–Z 起始關",
        instruction: "先聽完 A 到 Z，再看大小寫字母開口唸。",
        prompt: "看清楚字母，直接唸出來；系統會自動收音與評分。"
    },
    letter_spelling: {
        eyebrow: "看字拼讀",
        instruction: "每題只看一個單字，請把每個字母依序唸出來。",
        prompt: "慢慢逐字母拼讀，順序不能改變。"
    }
};

// When the right letter was heard but the pronunciation score fell short, say so: telling the
// child "the system heard N" on a question whose answer is N reads like a mistake in the site.
const lettersOnly = value => String(value || "").toUpperCase().replace(/[^A-Z]/g, "");
const retryFeedbackFor = (question, result) => {
    const expected = question?.display_text || "", heard = String(result?.recognized_text || "").trim();
    const answer = lettersOnly(question?.model_answer || expected);
    const score = Number(result?.scores?.pronunciation);
    return { expected, heard, rightLetter: Boolean(heard) && lettersOnly(heard) === answer, score: Number.isFinite(score) ? Math.round(score) : null, passScore: Number(result?.pass_score) || null };
};

export default function WorkbookOneFoundationChallenge({ challenge, firebaseUser, challengeMode = "challenge", onComplete, onPracticeOnly, onStartRound, onStartAlphabetIntro, onCompleteAlphabetIntro, onExit, onFinished, staffPreview = false, adminScoringPreview = false, audioWorking = "", onPlayModelAudio, audioError = "" }) {
    const interactionType = String(challenge?.generation_metadata?.interaction_type || "");
    const alphabetMode = interactionType === "alphabet_round";
    const sourceQuestions = useMemo(() => [...(challenge?.speaking_questions || [])]
        .sort((a, b) => Number(a.sort_order) - Number(b.sort_order)), [challenge]);
    const [phase, setPhase] = useState(alphabetMode ? "intro" : "instructions");
    const [round, setRound] = useState([]);
    const [activeIndex, setActiveIndex] = useState(0);
    const [introIndex, setIntroIndex] = useState(0);
    const [introPlaying, setIntroPlaying] = useState(false);
    const [introComplete, setIntroComplete] = useState(Boolean(challenge?.alphabet_audio?.intro_listen_completed));
    const [introListenSessionId, setIntroListenSessionId] = useState("");
    const [retryFeedback, setRetryFeedback] = useState(null);
    const [failureFeedback, setFailureFeedback] = useState(null);
    const [roundId, setRoundId] = useState("");
    const [challengeSessionId, setChallengeSessionId] = useState("");
    const [startingRound, setStartingRound] = useState(false);
    const [statusError, setStatusError] = useState("");
    const [exitDialogOpen, setExitDialogOpen] = useState(false);
    const [automaticRecorderStatus, setAutomaticRecorderStatus] = useState("preparing");
    const audioRef = useRef(null);
    const phaseFocusRef = useRef(null);
    const startPendingRef = useRef(false);
    const startRequestRef = useRef(0);
    const segmentTimerRef = useRef(null);
    const audioOperationRef = useRef(0);
    // 建立 A–Z 聆聽紀錄的請求還沒回來前，忽略連點，避免一次建立多個聆聽紀錄。
    const introStartPendingRef = useRef(false);
    const copy = interactionCopy[interactionType] || interactionCopy.letter_spelling;
    const activeQuestion = round[activeIndex];
    const alphabetAudio = challenge?.alphabet_audio;
    const alphabetSegments = useMemo(() => Array.isArray(alphabetAudio?.segments)
        ? alphabetAudio.segments : [], [alphabetAudio]);
    const segmentByQuestionId = useMemo(() => new Map(alphabetSegments.map(segment => [
        Number(segment.question_id), segment
    ])), [alphabetSegments]);
    const allAlphabetAudioReady = sourceQuestions.length === 26
        && Boolean(alphabetAudio?.audio_url)
        && alphabetSegments.length === 26
        && sourceQuestions.every(question => {
            const segment = segmentByQuestionId.get(Number(question.id));
            return Number.isFinite(Number(segment?.start_ms))
                && Number(segment?.end_ms) > Number(segment?.start_ms);
        });

    const stopAudio = useCallback(() => {
        audioOperationRef.current += 1;
        if (segmentTimerRef.current) {
            window.clearTimeout(segmentTimerRef.current);
            segmentTimerRef.current = null;
        }
        if (audioRef.current) {
            audioRef.current.pause();
            audioRef.current.onended = null;
            audioRef.current.onerror = null;
            audioRef.current.ontimeupdate = null;
            audioRef.current.onloadedmetadata = null;
            audioRef.current.oncanplay = null;
        }
        setIntroPlaying(false);
    }, []);

    useEffect(() => {
        if (!alphabetMode || !alphabetAudio?.audio_url) return undefined;
        const audio = new Audio(alphabetAudio.audio_url);
        audio.preload = "auto";
        audioRef.current = audio;
        return () => {
            stopAudio();
            if (audioRef.current === audio) audioRef.current = null;
        };
    }, [alphabetAudio?.audio_url, alphabetMode, stopAudio]);
    useEffect(() => {
        startRequestRef.current += 1;
        stopAudio();
        setPhase(alphabetMode ? "intro" : "instructions");
        setRound([]);
        setActiveIndex(0);
        setIntroIndex(0);
        setIntroComplete(Boolean(challenge?.alphabet_audio?.intro_listen_completed));
        setIntroListenSessionId("");
        setRetryFeedback(null);
        setFailureFeedback(null);
        setRoundId("");
        setChallengeSessionId("");
        setStartingRound(false);
        setStatusError("");
        startPendingRef.current = false;
    }, [alphabetMode, challenge?.alphabet_audio?.intro_listen_completed, challenge?.id, stopAudio]);

    const playAlphabetAudio = useCallback(({ segment = null, startIndex = 0, onEnded, markIntro = false } = {}) => {
        stopAudio();
        const operationId = audioOperationRef.current;
        const audio = audioRef.current;
        if (!audio || !allAlphabetAudioReady) {
            setStatusError("A–Z 單一慢速音檔尚未準備完成，請稍後再試");
            return false;
        }
        if (markIntro) setIntroPlaying(true);
        let finished = false;
        const finish = () => {
            if (finished || operationId !== audioOperationRef.current) return;
            finished = true;
            if (segmentTimerRef.current) {
                window.clearTimeout(segmentTimerRef.current);
                segmentTimerRef.current = null;
            }
            audio.pause();
            audio.onended = null;
            audio.onerror = null;
            audio.ontimeupdate = null;
            audio.onloadedmetadata = null;
            audio.oncanplay = null;
            if (markIntro) setIntroPlaying(false);
            onEnded?.();
        };
        const startSeconds = segment
            ? Number(segment.start_ms) / 1000
            : Number(alphabetSegments[Math.min(startIndex, alphabetSegments.length - 1)]?.start_ms || 0) / 1000;
        if (segment) {
            const endSeconds = Number(segment.end_ms) / 1000;
            audio.ontimeupdate = () => {
                if (audio.currentTime >= endSeconds) finish();
            };
        } else {
            audio.ontimeupdate = () => {
                const currentMs = Number(audio.currentTime || 0) * 1000;
                const activeSegmentIndex = alphabetSegments.findIndex(item => (
                    currentMs >= Number(item.start_ms) && currentMs < Number(item.end_ms)
                ));
                if (activeSegmentIndex >= 0) setIntroIndex(activeSegmentIndex);
            };
        }
        audio.onended = finish;
        audio.onerror = () => {
            stopAudio();
            if (markIntro) setIntroPlaying(false);
            setStatusError("標準發音暫時無法播放，請重新整理後再試");
        };
        const handlePlayBlocked = () => {
            if (operationId !== audioOperationRef.current) return;
            stopAudio();
            if (markIntro) setIntroPlaying(false);
            setStatusError("瀏覽器暫時無法播放標準發音，請再按一次");
        };
        const beginPlayback = () => {
            if (operationId !== audioOperationRef.current) return;
            if (typeof audio.readyState === "number" && audio.readyState < 1) {
                const resumeWhenReady = () => {
                    audio.onloadedmetadata = null;
                    audio.oncanplay = null;
                    beginPlayback();
                };
                audio.onloadedmetadata = resumeWhenReady;
                audio.oncanplay = resumeWhenReady;
                return;
            }
            try {
                audio.currentTime = startSeconds;
            } catch {
                audio.onloadedmetadata = () => {
                    audio.onloadedmetadata = null;
                    beginPlayback();
                };
                return;
            }
            Promise.resolve(audio.play()).then(() => {
                if (operationId !== audioOperationRef.current || finished) return;
                if (segment && !segmentTimerRef.current) {
                    const watchdogStartedAt = Date.now();
                    const maxWaitMs = Math.max(15000, (Number(segment.end_ms) - Number(segment.start_ms)) * 4 + 5000);
                    const checkSegmentProgress = () => {
                        if (operationId !== audioOperationRef.current || finished) return;
                        if (Number(audio.currentTime) >= Number(segment.end_ms) / 1000 - 0.05) {
                            finish();
                            return;
                        }
                        if (Date.now() - watchdogStartedAt >= maxWaitMs) {
                            handlePlayBlocked();
                            return;
                        }
                        segmentTimerRef.current = window.setTimeout(checkSegmentProgress, 250);
                    };
                    segmentTimerRef.current = window.setTimeout(checkSegmentProgress, 250);
                }
            }).catch(handlePlayBlocked);
        };
        beginPlayback();
        return true;
    }, [allAlphabetAudioReady, alphabetSegments, stopAudio]);

    const playIntroFrom = useCallback(async index => {
        setIntroIndex(index);
        setStatusError("");
        let listenSessionId = introListenSessionId;
        if (!adminScoringPreview && !introComplete && !listenSessionId && index === 0 && onStartAlphabetIntro) {
            if (introStartPendingRef.current) return;
            introStartPendingRef.current = true;
            try {
                const response = await onStartAlphabetIntro();
                if (response?.already_completed) {
                    setIntroComplete(true);
                    return;
                }
                listenSessionId = String(response?.listen_session_id || "");
                if (!listenSessionId) throw new Error("A–Z 聆聽紀錄尚未準備完成");
                setIntroListenSessionId(listenSessionId);
            } catch (cause) {
                setStatusError(cause?.message || "目前無法開始 A–Z 聆聽");
                return;
            } finally {
                introStartPendingRef.current = false;
            }
        }
        playAlphabetAudio({
            startIndex: index,
            markIntro: true,
            onEnded: async () => {
                setIntroIndex(sourceQuestions.length - 1);
                setIntroComplete(true);
                if (!adminScoringPreview && !introComplete && listenSessionId && onCompleteAlphabetIntro) {
                    try {
                        const response = await onCompleteAlphabetIntro(listenSessionId);
                        if (!response?.completed) throw new Error("A–Z 聆聽尚未完成，請再聽一次");
                    } catch (cause) {
                        setIntroComplete(false);
                        setIntroListenSessionId("");
                        setStatusError(cause?.message || "A–Z 聆聽紀錄尚未完成，請再聽一次");
                    }
                }
            }
        });
    }, [adminScoringPreview, introComplete, introListenSessionId, onCompleteAlphabetIntro, onStartAlphabetIntro, playAlphabetAudio, sourceQuestions]);

    const startRound = useCallback(async () => {
        if (startPendingRef.current) return;
        startPendingRef.current = true;
        const requestId = startRequestRef.current + 1;
        startRequestRef.current = requestId;
        stopAudio();
        setStartingRound(true);
        setStatusError("");
        try {
            let nextRound;
            let nextRoundId = "";
            if (alphabetMode && (staffPreview || challengeMode === "easy")) {
                nextRound = sourceQuestions.map(question => ({
                    ...question,
                    // Practice mixes capitals and small letters at random, like the challenge does.
                    display_text: Math.random() < 0.5 ? String(question.question_text || "").toUpperCase() : String(question.question_text || "").toLowerCase()
                })).filter(question => /^[A-Za-z]$/.test(question.display_text));
                if (nextRound.length !== 26 || new Set(nextRound.map(question => Number(question.id))).size !== 26) {
                    throw new Error("A–Z 示範題目尚未準備完成");
                }
            } else if (alphabetMode) {
                const response = await onStartRound?.();
                if (requestId !== startRequestRef.current) return;
                const serverRound = response?.round;
                const questionById = new Map(sourceQuestions.map(question => [Number(question.id), question]));
                nextRound = (serverRound?.questions || []).map(item => ({
                    ...questionById.get(Number(item.question_id)),
                    display_text: String(item.display_text || "")
                })).filter(question => Number.isInteger(Number(question.id)) && /^[A-Za-z]$/.test(question.display_text));
                nextRoundId = String(serverRound?.round_id || "");
                if (!nextRoundId || nextRound.length !== 26 || new Set(nextRound.map(question => Number(question.id))).size !== 26) {
                    throw new Error("A–Z 挑戰回合尚未準備完成");
                }
            } else {
                nextRound = staffPreview ? sourceQuestions : createFoundationRound(sourceQuestions, interactionType);
            }
            if (requestId !== startRequestRef.current) return;
            setRound(nextRound);
            setRoundId(nextRoundId);
            setChallengeSessionId(createSpeakingChallengeSessionId());
            setActiveIndex(0);
            setPhase("challenge");
        } catch (cause) {
            if (requestId === startRequestRef.current) {
                if (cause?.code === "speaking_level_completed_today") onPracticeOnly?.(cause.message);
                setStatusError(cause?.message || "目前無法開始這一輪挑戰");
            }
        } finally {
            if (requestId === startRequestRef.current) {
                startPendingRef.current = false;
                setStartingRound(false);
            }
        }
    }, [alphabetMode, challengeMode, interactionType, onPracticeOnly, onStartRound, sourceQuestions, staffPreview, stopAudio]);

    useEffect(() => {
        if (["challenge", "failed", "result"].includes(phase)) {
            phaseFocusRef.current?.focus({ preventScroll: true });
        }
    }, [activeQuestion?.id, phase]);
    const handleIncorrect = result => {
        if (!alphabetMode) return;
        stopAudio();
        setRetryFeedback(null);
        setFailureFeedback({ expected: activeQuestion?.display_text || "", heard: String(result?.recognized_text || "").trim() });
        setRound([]);
        setRoundId("");
        setActiveIndex(0);
        setPhase("failed");
    };

    const handleCorrect = async result => {
        let completionReward;
        if (alphabetMode) {
            if (adminScoringPreview || challengeMode === "easy") {
                if (result?.answer_match === false) {
                    setRetryFeedback(retryFeedbackFor(activeQuestion, result));
                    return;
                }
                if (activeIndex >= round.length - 1) { setPhase("result"); onFinished?.({ demo_mode: adminScoringPreview, practice_completed: challengeMode === "easy" }); }
                else setActiveIndex(index => index + 1);
                return;
            }
            const expectedStatus = activeIndex >= round.length - 1 ? "completed" : "open";
            if (result?.foundation_round?.status === "retry") {
                setRetryFeedback(retryFeedbackFor(activeQuestion, result));
                return;
            }
            if (result?.foundation_round?.status !== expectedStatus) {
                handleIncorrect(result);
                return;
            }
        } else {
            const saved = await onComplete?.(activeQuestion, result, challengeSessionId);
            if (saved === false) return false;
            completionReward = saved;
        }
        if (activeIndex >= round.length - 1) { setPhase("result"); onFinished?.(alphabetMode ? result.foundation_round : completionReward); }
        else setActiveIndex(index => index + 1);
    };
    const statusAlert = statusError
        ? <p className="speaking-foundation-warning" role="alert">{statusError}</p>
        : null;

    const requestExit = () => setExitDialogOpen(true);
    const confirmExit = () => {
        setExitDialogOpen(false);
        onExit?.();
    };
    const renderLessonHeader = ({ challengeActive = false } = {}) => {
        const showRoundProgress = challengeActive && round.length > 0;
        const headerInstruction = alphabetMode
            ? (showRoundProgress
                ? `第 ${activeIndex + 1} / ${round.length} 題`
                : introComplete ? "已聽完，可以直接開始挑戰" : "先聽完 A–Z，就能開始挑戰")
            : (challengeActive ? copy.prompt : copy.instruction);
        const progress = Math.round((activeIndex / Math.max(round.length, 1)) * 100);
        return <header className={`speaking-lesson-header${alphabetMode ? " speaking-lesson-header--alphabet" : ""}`}>
            <button className="speaking-back" type="button" onClick={challengeActive ? requestExit : onExit} disabled={challengeActive && alphabetMode && automaticRecorderStatus === "submitting"}>
                <FiChevronLeft />{challengeActive && alphabetMode && automaticRecorderStatus === "submitting" ? "評分中…" : challengeActive ? "離開這關" : "回到地圖"}
            </button>
            <div className="speaking-lesson-heading"><span>{copy.eyebrow}</span><h1>{challenge.title}</h1><p>{headerInstruction}</p></div>
            {showRoundProgress && <div className="speaking-lesson-progress"><div><span>第 {activeIndex + 1} / {round.length} 題</span><strong>{progress}%</strong></div><div className="speaking-progress-track" role="progressbar" aria-label="本輪進度" aria-valuemin="0" aria-valuemax="100" aria-valuenow={progress}><span style={{ width: `${progress}%` }} /></div></div>}
        </header>;
    };

    if (phase === "intro") return <main className="speaking-challenge-page speaking-challenge-detail speaking-foundation-page">
        {renderLessonHeader()}
        <section className="speaking-foundation-intro">
            <div className="speaking-alphabet-list" aria-label="英文字母 A 到 Z">{sourceQuestions.map((question, index) => {
                const uppercase = String(question.question_text || "").toUpperCase();
                const lowercase = uppercase.toLowerCase();
                return <span aria-label={`大寫 ${uppercase}，小寫 ${lowercase}`} className={index === introIndex && introPlaying ? "active" : index < introIndex || introComplete ? "heard" : ""} key={question.id}><HandwritingPair upper={uppercase} lower={lowercase} /></span>;
            })}</div>
            {!allAlphabetAudioReady && <p className="speaking-foundation-warning" role="alert">A–Z 單一慢速音檔尚未準備完成，這個關卡暫時不能開始。</p>}
            {statusAlert}
            <div className="speaking-foundation-actions">
                <button type="button" onClick={() => playIntroFrom(introComplete ? 0 : introIndex)} disabled={!allAlphabetAudioReady || introPlaying}><FiPlay />{introComplete ? "重新聽 A–Z" : introIndex > 0 ? "繼續聽" : "開始聽 A–Z"}</button>
                {introPlaying && <button type="button" className="secondary" onClick={stopAudio}><FiPause />暫停</button>}
                <button type="button" className="primary" onClick={startRound} disabled={(!staffPreview && !introComplete) || startingRound}>{startingRound ? "正在準備…" : staffPreview ? "預覽題目" : "開始挑戰"}</button>
            </div>
        </section>
    </main>;

    if (phase === "instructions") return <main className="speaking-challenge-page speaking-challenge-detail speaking-foundation-page">
        {renderLessonHeader()}
        <section className="speaking-foundation-intro"><FiVolume2 aria-hidden="true" /><h2>看到單字，就把字母唸出來</h2><p>每個字母分開唸，題目順序每次都不一樣。</p>{statusAlert}<button type="button" className="primary" onClick={startRound} disabled={startingRound}>{startingRound ? "正在準備…" : staffPreview ? "預覽題目" : "開始拼讀"}</button></section>
    </main>;

    if (phase === "failed") return <main className="speaking-challenge-page speaking-challenge-detail speaking-foundation-page">
        {renderLessonHeader()}
        <section className="speaking-foundation-result is-retry"><FiRefreshCw aria-hidden="true" /><h1 ref={phaseFocusRef} tabIndex="-1">沒關係，我們從第一題再來！</h1>{failureFeedback?.expected && <p className="speaking-foundation-feedback">剛剛這題是 <strong>{failureFeedback.expected}</strong>。{failureFeedback.heard ? <>系統聽到的是「{failureFeedback.heard}」。</> : "系統剛剛沒有聽清楚。"}</p>}<p>這一輪已重新歸零。你可以再聽一次 A–Z，或直接換一個新順序挑戰。</p>{statusAlert}<div className="speaking-foundation-actions"><button type="button" onClick={() => { setIntroIndex(0); setPhase("intro"); }}><FiHeadphones />重新聽 A–Z</button><button type="button" className="primary" onClick={startRound} disabled={startingRound}><FiRefreshCw />{startingRound ? "正在準備…" : "直接再玩一次"}</button></div></section>
    </main>;

    if (phase === "result") return <main className="speaking-challenge-page speaking-challenge-detail speaking-foundation-page">
        {renderLessonHeader()}
        <section className="speaking-foundation-result"><span aria-hidden="true">★</span><h1 ref={phaseFocusRef} tabIndex="-1">太棒了，全部完成！</h1><p>你把這一關的每一道題目都說完了。</p>{statusAlert}<div className="speaking-foundation-actions">{alphabetMode && <button type="button" onClick={() => { setIntroIndex(0); setIntroComplete(false); setPhase("intro"); }}><FiHeadphones />再聽 A–Z</button>}<button type="button" className="primary" onClick={startRound} disabled={startingRound}><FiRefreshCw />{startingRound ? "正在準備…" : "再玩一次"}</button><button type="button" className="secondary" onClick={onExit}>回到地圖</button></div></section>
    </main>;

    if (!activeQuestion) return null;
    const exitDialog = exitDialogOpen && <div className="speaking-exit-dialog-backdrop" role="presentation">
        <section className="speaking-exit-dialog" role="alertdialog" aria-modal="true" aria-labelledby="speaking-exit-title" aria-describedby="speaking-exit-description">
            <h2 id="speaking-exit-title">確定要離開這關嗎？</h2>
            <p id="speaking-exit-description">現在離開的話，這一輪的挑戰紀錄不會存檔。</p>
            <div><button type="button" className="secondary" autoFocus onClick={() => setExitDialogOpen(false)}>取消</button><button type="button" className="primary" onClick={confirmExit}>確定</button></div>
        </section>
    </div>;

    return <main className="speaking-challenge-page speaking-challenge-detail speaking-foundation-page">
        {renderLessonHeader({ challengeActive: true })}
        <section className="speaking-question-stage"><article className="speaking-focus-card speaking-foundation-card">
            {adminScoringPreview && <p className="speaking-staff-preview-banner" role="status"><strong>管理員評分示範</strong>結果不會寫入學生進度、獎勵或每日挑戰額度。</p>}
            <span className="speaking-foundation-count">第 {activeIndex + 1} 題，共 {round.length} 題</span>
            <div ref={phaseFocusRef} tabIndex="-1" className={alphabetMode ? "speaking-foundation-letter" : "speaking-foundation-word"} aria-label={alphabetMode ? `字母 ${activeQuestion.display_text}` : `單字 ${activeQuestion.question_text}`}>{alphabetMode ? activeQuestion.display_text : activeQuestion.question_text}</div>
            {staffPreview && !adminScoringPreview ? <p className="speaking-staff-preview-banner" role="status">老師唯讀預覽：可使用下方按鈕逐題查看，不啟用麥克風。</p> : alphabetMode ? <AlphabetAutomaticRecorder
                firebaseUser={firebaseUser}
                question={activeQuestion}
                foundationRoundId={roundId}
                challengeSessionId={challengeSessionId}
                challengeMode={challengeMode}
                allowDemoAssessment={adminScoringPreview}
                paused={exitDialogOpen || Boolean(retryFeedback)}
                waitingForRetry={Boolean(retryFeedback)}
                onRetryReading={exitDialogOpen ? undefined : () => setRetryFeedback(null)}
                onExit={requestExit}
                onStatusChange={setAutomaticRecorderStatus}
                onScored={handleCorrect}
                onRoundInvalid={handleIncorrect}
                onPracticeOnly={onPracticeOnly}
            /> : <SpeakingPracticeSteps
                key={activeQuestion.id}
                firebaseUser={firebaseUser}
                question={activeQuestion}
                interactionType={interactionType}
                foundationRoundId={roundId}
                challengeSessionId={challengeSessionId}
                challengeMode={challengeMode}
                hideHelp
                readAloud
                audioWorking={audioWorking === String(activeQuestion.id)}
                onPlayAudio={() => onPlayModelAudio?.(activeQuestion)}
                promptTitle="輪到你逐字母拼讀"
                promptDetail="按下麥克風，把每個字母依序唸清楚。"
                onCompleted={handleCorrect}
                onIncorrect={handleIncorrect}
                onRoundInvalid={handleIncorrect}
                onPracticeOnly={onPracticeOnly}
            />}
            {!alphabetMode && audioError && <p className="speaking-audio-notice" role="alert">{audioError}</p>}
            {retryFeedback && <aside className="speaking-foundation-feedback" role="status" aria-live="assertive">{retryFeedback.rightLetter ? <><strong>字母對了，再唸清楚一點！</strong><span>聲音大一點、慢一點，把 {retryFeedback.expected} 唸完整。{retryFeedback.score !== null && retryFeedback.passScore ? ` 這次 ${retryFeedback.score} 分，${retryFeedback.passScore} 分過關。` : ""}</span></>
                : <><strong>沒關係，再試一次！</strong><span>這一題是 {retryFeedback.expected}。{retryFeedback.heard ? ` 系統剛剛聽到「${retryFeedback.heard}」。` : " 系統剛剛沒有聽清楚。"}</span></>}</aside>}
            {statusAlert}
        </article></section>
        {staffPreview && <nav className="speaking-question-navigation" aria-label="小關卡預覽切換"><button type="button" onClick={() => { stopAudio(); setActiveIndex(index => index - 1); }} disabled={activeIndex === 0}><FiChevronLeft />上一題</button><span>預覽第 {activeIndex + 1} / {round.length} 題</span><button type="button" className="primary" onClick={() => {
            stopAudio();
            if (activeIndex >= round.length - 1) { setPhase("result"); onFinished?.({ demo_mode: true }); }
            else setActiveIndex(index => index + 1);
        }}>{activeIndex >= round.length - 1 ? "完成大挑戰" : "下一題"}<FiChevronRight /></button></nav>}
        {exitDialog}
    </main>;
}
