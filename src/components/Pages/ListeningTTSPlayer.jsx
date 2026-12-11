import React, { useEffect, useMemo, useRef, useState } from "react";
import { FiEye, FiEyeOff, FiPause, FiPlay, FiRotateCcw, FiVolume2 } from "react-icons/fi";
import "./css/ListeningTTSPlayer.scss";

const RATE_OPTIONS = [0.75, 0.9, 1];

const pickEnglishVoice = voices => {
    const englishVoices = voices.filter(voice => voice.lang?.toLowerCase().startsWith("en"));
    return englishVoices.find(voice => /natural/i.test(voice.name))
        || englishVoices.find(voice => /google/i.test(voice.name))
        || englishVoices.find(voice => /microsoft/i.test(voice.name))
        || englishVoices.find(voice => voice.lang?.toLowerCase() === "en-us")
        || englishVoices[0]
        || null;
};

function ListeningTTSPlayer({ script }) {
    const [voices, setVoices] = useState([]);
    const [rate, setRate] = useState(0.9);
    const [speaking, setSpeaking] = useState(false);
    const [paused, setPaused] = useState(false);
    const [showScript, setShowScript] = useState(false);
    const [playCount, setPlayCount] = useState(0);

    const supported = typeof window !== "undefined" && "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
    const voice = useMemo(() => pickEnglishVoice(voices), [voices]);
    // 只有「目前這一段」語音的事件可以改按鈕狀態；被 cancel 的舊語音晚到的 end/error 要忽略。
    const utteranceRef = useRef(null);
    // 重播的延遲計時器：離開頁面、換速度或換文章時要清掉，避免在別頁突然出聲。
    const restartTimerRef = useRef(0);
    const latestRef = useRef({ script, voice, rate });
    latestRef.current = { script, voice, rate };

    const clearRestartTimer = () => {
        window.clearTimeout(restartTimerRef.current);
        restartTimerRef.current = 0;
    };

    useEffect(() => {
        if (!supported) return undefined;

        const loadVoices = () => setVoices(window.speechSynthesis.getVoices());
        loadVoices();
        window.speechSynthesis.addEventListener?.("voiceschanged", loadVoices);

        return () => {
            clearRestartTimer();
            utteranceRef.current = null;
            window.speechSynthesis.cancel();
            window.speechSynthesis.removeEventListener?.("voiceschanged", loadVoices);
        };
    }, [supported]);

    useEffect(() => {
        if (!supported) return;
        clearRestartTimer();
        utteranceRef.current = null;
        window.speechSynthesis.cancel();
        setSpeaking(false);
        setPaused(false);
    }, [script, rate, supported]);

    const speakFromStart = () => {
        restartTimerRef.current = 0;
        const { script, voice, rate } = latestRef.current;
        if (!supported || !script?.trim()) return;

        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(script);
        utterance.lang = voice?.lang || "en-US";
        utterance.voice = voice;
        utterance.rate = rate;
        utterance.pitch = 1;
        utterance.volume = 1;
        const isCurrent = () => utteranceRef.current === utterance;
        utterance.onstart = () => {
            if (!isCurrent()) return;
            setSpeaking(true);
            setPaused(false);
            setPlayCount(current => current + 1);
        };
        const finish = () => {
            if (!isCurrent()) return;
            utteranceRef.current = null;
            setSpeaking(false);
            setPaused(false);
        };
        utterance.onend = finish;
        utterance.onerror = finish;
        utteranceRef.current = utterance;
        window.speechSynthesis.speak(utterance);
    };

    const play = () => {
        if (!supported || !script?.trim()) return;

        if (paused) {
            window.speechSynthesis.resume();
            setPaused(false);
            setSpeaking(true);
            return;
        }

        clearRestartTimer();
        speakFromStart();
    };

    const pause = () => {
        if (!supported || !speaking) return;
        window.speechSynthesis.pause();
        setPaused(true);
        setSpeaking(false);
    };

    const restart = () => {
        if (!supported) return;
        clearRestartTimer();
        utteranceRef.current = null;
        window.speechSynthesis.cancel();
        setSpeaking(false);
        setPaused(false);
        // 一律從頭念（不能沿用暫停狀態只 resume 被取消的語音）。
        restartTimerRef.current = window.setTimeout(speakFromStart, 80);
    };

    if (!script?.trim()) return null;

    return (
        <div className="ai-listening-player">
            <div className="ai-listening-player-head">
                <div className="ai-listening-icon"><FiVolume2 /></div>
                <div>
                    <span>LISTENING PRACTICE</span>
                    <h3>先聽，再作答</h3>
                    <p>建議先不要看原文，完整聽過 1～2 次後再開始回答問題。</p>
                </div>
            </div>

            {supported ? (
                <>
                    <div className="ai-listening-controls">
                        <button type="button" className="primary" onClick={speaking ? pause : play}>
                            {speaking ? <><FiPause /> 暫停</> : <><FiPlay /> {paused ? "繼續播放" : "播放聽力"}</>}
                        </button>
                        <button type="button" onClick={restart}><FiRotateCcw /> 重播</button>
                        <div className="ai-listening-rates">
                            {RATE_OPTIONS.map(option => (
                                <button
                                    type="button"
                                    key={option}
                                    className={rate === option ? "active" : ""}
                                    onClick={() => setRate(option)}
                                >
                                    {option}x
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="ai-listening-meta">
                        <span>已播放 {playCount} 次</span>
                        <span>{voice ? `語音：${voice.name}` : "使用裝置英文語音"}</span>
                    </div>
                </>
            ) : (
                <div className="ai-listening-warning">這個瀏覽器目前不支援內建英文語音播放，請改用最新版 Chrome、Edge 或 Safari。</div>
            )}

            <button type="button" className="ai-listening-script-toggle" onClick={() => setShowScript(value => !value)}>
                {showScript ? <FiEyeOff /> : <FiEye />}
                {showScript ? "隱藏聽力原文" : "顯示聽力原文"}
            </button>

            {showScript && <div className="ai-listening-script">{script}</div>}
        </div>
    );
}

export default ListeningTTSPlayer;
