import React, { useContext, useEffect, useRef, useState } from "react";
import { FiHeadphones, FiSquare } from "react-icons/fi";
import { SpeakingActivityContext } from "./SpeakingActivityContext";

// 「聽這題」：只播原本教材音檔裡這一題的那一段（start_ms～end_ms）。
// 用自己的 <audio>，不經過 MusicPlayer，也不送任何聽力紀錄，所以不算聽力次數。
export default function SpeakingQuestionClip({ clip, disabled = false, variant = "", label = "聽這題", onPlayed }) {
    const audioRef = useRef(null);
    const frameRef = useRef(0);
    // 每次換題、離開或按停止都換一個編號；還在載入的舊播放回來時就不再開始播放。
    const requestRef = useRef(0);
    const startingRef = useRef(false);
    const [playing, setPlaying] = useState(false);
    const [failed, setFailed] = useState(false);
    const setBusy = useContext(SpeakingActivityContext);
    const startSeconds = Number(clip?.start_ms) / 1000;
    const endSeconds = Number(clip?.end_ms) / 1000;

    const stop = (finished = false) => {
        requestRef.current += 1;
        startingRef.current = false;
        cancelAnimationFrame(frameRef.current);
        const audio = audioRef.current;
        if (audio && !audio.paused) audio.pause();
        setPlaying(false);
        setBusy?.(false);
        if (finished) onPlayed?.();
    };

    // 換題或離開時停止播放。
    // 先記住這次的 <audio>：卸載時 React 會先把 ref 清成 null，才執行這個清除函式。
    useEffect(() => {
        const mountedAudio = audioRef.current;
        return () => {
            requestRef.current += 1;
            startingRef.current = false;
            cancelAnimationFrame(frameRef.current);
            if (mountedAudio && !mountedAudio.paused) mountedAudio.pause();
            setBusy?.(false);
        };
    }, [clip?.type, clip?.url, clip?.start_ms, setBusy]);

    if (clip?.type !== "audio" || !clip.url || !(endSeconds > startSeconds)) return null;

    const watchEnd = () => {
        const audio = audioRef.current;
        if (!audio) return;
        if (audio.currentTime >= endSeconds || audio.ended) {
            stop(true);
            return;
        }
        frameRef.current = requestAnimationFrame(watchEnd);
    };

    const play = async () => {
        if (playing) {
            stop();
            return;
        }
        const audio = audioRef.current;
        // 載入中再按一次不重複開始（避免兩個進度迴圈、onPlayed 觸發兩次）。
        if (!audio || startingRef.current) return;
        const request = ++requestRef.current;
        const current = () => request === requestRef.current;
        startingRef.current = true;
        setFailed(false);
        try {
            // iOS Safari 要等音檔資訊載入後才能跳到起點。
            if (audio.readyState < 1) {
                await new Promise((resolve, reject) => {
                    const onReady = () => { cleanup(); resolve(); };
                    const onError = () => { cleanup(); reject(new Error("clip load failed")); };
                    const cleanup = () => {
                        audio.removeEventListener("loadedmetadata", onReady);
                        audio.removeEventListener("error", onError);
                    };
                    audio.addEventListener("loadedmetadata", onReady);
                    audio.addEventListener("error", onError);
                    audio.load();
                });
            }
            // 載入期間已換題或離開：不要在背景播放，也不要把麥克風鎖成忙碌。
            if (!current()) return;
            audio.currentTime = startSeconds;
            setPlaying(true);
            setBusy?.(true);
            await audio.play();
            if (!current()) return;
            startingRef.current = false;
            frameRef.current = requestAnimationFrame(watchEnd);
        } catch {
            if (!current()) return;
            stop();
            setFailed(true);
        }
    };

    return <div className={`speaking-question-clip${variant ? ` speaking-question-clip--${variant}` : ""}`}>
        <audio ref={audioRef} src={clip.url} preload="none" onTimeUpdate={() => {
            if (audioRef.current && audioRef.current.currentTime >= endSeconds) stop(true);
        }} onEnded={() => stop(true)} />
        <button type="button" className="speaking-help-toggle speaking-question-clip__button" onClick={play} disabled={disabled && !playing} aria-pressed={playing}>
            {playing ? <FiSquare aria-hidden="true" /> : <FiHeadphones aria-hidden="true" />}
            {playing ? "停止" : label}
        </button>
        {failed && <small className="speaking-question-clip__error" role="alert">這段聲音暫時無法播放，請再按一次。</small>}
    </div>;
}
