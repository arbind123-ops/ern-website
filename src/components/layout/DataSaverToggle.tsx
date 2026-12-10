"use client";
import { useEffect, useSyncExternalStore } from "react";

/** Data saver turns off glass blur and decorative layers (PRD 5.6). Stored per device. */
const KEY = "ern-data-saver";
const EVT = "ern-data-saver-change";

function read() {
  try { return localStorage.getItem(KEY) === "on"; } catch { return false; }
}
function subscribe(cb: () => void) {
  window.addEventListener(EVT, cb);
  window.addEventListener("storage", cb);
  return () => { window.removeEventListener(EVT, cb); window.removeEventListener("storage", cb); };
}

export function DataSaverToggle({ label }: { label: string }) {
  const on = useSyncExternalStore(subscribe, read, () => false);
  useEffect(() => {
    document.documentElement.setAttribute("data-saver", on ? "on" : "off");
  }, [on]);
  const toggle = () => {
    try { localStorage.setItem(KEY, on ? "off" : "on"); } catch {}
    window.dispatchEvent(new Event(EVT));
  };
  return (
    <label className="flex cursor-pointer items-center gap-3 text-sm text-mid">
      {label}
      <button
        type="button"
        role="switch"
        aria-checked={on}
        onClick={toggle}
        className={`relative h-6 w-11 rounded-full border border-stroke transition-colors ${on ? "bg-pitch/80" : "bg-white/10"}`}
      >
        <span className={`absolute left-0 top-0.5 size-[18px] rounded-full bg-white transition-transform ${on ? "translate-x-[22px]" : "translate-x-0.5"}`} />
      </button>
    </label>
  );
}
