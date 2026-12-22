import { useEffect, useRef } from "react";

/** Depois de quanto tempo sem uso a sessão é encerrada (dados de pacientes não ficam abertos num computador esquecido). */
export const IDLE_LIMIT_MS = 30 * 60 * 1000;
const CHECK_EVERY_MS = 30 * 1000;
const STORAGE_KEY = "letra-clara:last-activity";
const EVENTS = ["pointerdown", "keydown", "wheel", "touchstart", "scroll"] as const;

function readLastActivity(): number {
  try {
    const v = Number(window.localStorage.getItem(STORAGE_KEY));
    return Number.isFinite(v) && v > 0 ? v : Date.now();
  } catch {
    return Date.now();
  }
}

function writeLastActivity(t: number) {
  try {
    window.localStorage.setItem(STORAGE_KEY, String(t));
  } catch {
    // Sem localStorage (modo privado): o controle continua só nesta aba.
  }
}

/**
 * Encerra a sessão depois de IDLE_LIMIT_MS sem nenhum toque, tecla ou rolagem.
 * A última atividade é compartilhada entre as abas abertas do sistema.
 */
export function useIdleSignOut(onIdle: () => void, limitMs: number = IDLE_LIMIT_MS) {
  const onIdleRef = useRef(onIdle);
  onIdleRef.current = onIdle;

  useEffect(() => {
    let last = Date.now();
    let lastWrite = 0;
    let fired = false;
    writeLastActivity(last);

    const mark = () => {
      last = Date.now();
      // Grava no máximo a cada 5 s para não pesar.
      if (last - lastWrite > 5000) {
        lastWrite = last;
        writeLastActivity(last);
      }
    };

    const check = () => {
      if (fired) return;
      const shared = Math.max(last, readLastActivity());
      if (Date.now() - shared >= limitMs) {
        fired = true;
        onIdleRef.current();
      }
    };

    const onVisible = () => {
      if (document.visibilityState === "visible") check();
    };

    for (const e of EVENTS) window.addEventListener(e, mark, { passive: true, capture: true });
    document.addEventListener("visibilitychange", onVisible);
    const timer = window.setInterval(check, CHECK_EVERY_MS);

    return () => {
      for (const e of EVENTS) window.removeEventListener(e, mark, { capture: true });
      document.removeEventListener("visibilitychange", onVisible);
      window.clearInterval(timer);
    };
  }, [limitMs]);
}
