import { useState, useEffect, useRef, useCallback } from "react";

const MODES = {
  work: { label: "Focus", duration: 25 * 60 },
  short: { label: "Short Break", duration: 5 * 60 },
  long: { label: "Long Break", duration: 15 * 60 },
};

export const usePomodoro = (onSessionComplete) => {
  const [mode, setMode] = useState("work");
  const [timeLeft, setTimeLeft] = useState(MODES.work.duration);
  const [isRunning, setIsRunning] = useState(false);
  const [sessions, setSessions] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const intervalRef = useRef(null);

  const total = MODES[mode].duration;
  const progress = (timeLeft / total) * 100;

  const beep = useCallback(() => {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = 880;
      osc.type = "sine";
      gain.gain.setValueAtTime(0.4, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 1);
    } catch (_) {}
  }, []);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((t) => {
          if (t <= 1) {
            clearInterval(intervalRef.current);
            setIsRunning(false);
            beep();
            if (mode === "work") {
              setSessions((s) => {
                const next = s + 1;
                if (onSessionComplete) onSessionComplete(MODES.work.duration / 60, next);
                return next;
              });
              setMode("short");
              setTimeLeft(MODES.short.duration);
            } else {
              setMode("work");
              setTimeLeft(MODES.work.duration);
            }
            return 0;
          }
          setElapsed((e) => e + 1);
          return t - 1;
        });
      }, 1000);
    }
    return () => clearInterval(intervalRef.current);
  }, [isRunning, mode, beep, onSessionComplete]);

  const toggle = () => setIsRunning((r) => !r);

  const reset = () => {
    clearInterval(intervalRef.current);
    setIsRunning(false);
    setTimeLeft(MODES[mode].duration);
    setElapsed(0);
  };

  const switchMode = (m) => {
    clearInterval(intervalRef.current);
    setIsRunning(false);
    setMode(m);
    setTimeLeft(MODES[m].duration);
    setElapsed(0);
  };

  const format = (secs) => {
    const m = Math.floor(secs / 60).toString().padStart(2, "0");
    const s = (secs % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  return {
    mode,
    timeLeft,
    isRunning,
    sessions,
    elapsed,
    progress,
    total,
    toggle,
    reset,
    switchMode,
    format,
    modeLabel: MODES[mode].label,
    modes: MODES,
  };
};
