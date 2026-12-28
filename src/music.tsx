import { useRef, useState, useEffect } from "react";
import { rotation, tracks, type Mix } from "./tracks";
const key = "myhill-tv.audio.v1";

function preferences() {
  try {
    const raw = JSON.parse(localStorage.getItem(key) || "{}");
    const mix: Mix = raw.mix === "late" || raw.mix === "all" ? raw.mix : "auto";
    const volume = Number.isFinite(raw.volume)
      ? Math.min(1, Math.max(0, raw.volume))
      : 0.6;
    return { mix, volume };
  } catch {
    return { mix: "auto" as const, volume: 0.6 };
  }
}
export function useMusic(local: boolean, at: () => number) {
  const player = useRef<HTMLAudioElement>(null);
  const [on, set] = useState(false);
  const [error, report] = useState(false);
  const [index, track] = useState(-1);
  const [settings, setSettings] = useState(preferences);
  const { mix, volume } = settings;
  function adjust(change: Partial<typeof settings>) {
    const next = { ...settings, ...change };
    setSettings(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {}
  }
  const cursor = useRef(0);
  function play(next = false) {
    const a = player.current!;
    if (next || index < 0 || a.error || a.ended) {
      const order = rotation(at(), mix);
      let id = order[cursor.current++ % order.length];
      if (id === index) id = order[cursor.current++ % order.length];
      a.src = "/music/" + id + ".mp3";
      track(id);
    }
    report(false);
    a.volume = volume;
    a.play().catch((e) => {
      if (e.name !== "AbortError") {
        report(true);
        set(false);
      }
    });
  }
  function toggle() {
    if (!on && local) play();
    set(!on);
  }
  useEffect(() => {
    const a = player.current!;
    if (local && on) {
      if (a.paused) play();
      a.volume = volume;
      return;
    }
    if (!local && !a.paused) {
      const id = setInterval(() => {
        a.volume = Math.max(0, a.volume - volume / 5);
        if (a.volume < 0.01) {
          a.pause();
          clearInterval(id);
        }
      }, 24);
      const stop = setTimeout(() => {
        clearInterval(id);
        a.pause();
      }, 180);
      return () => {
        clearInterval(id);
        clearTimeout(stop);
      };
    }
    a.pause();
  }, [local, on, volume]);
  useEffect(() => {
    if (!("mediaSession" in navigator)) return;
    const session = navigator.mediaSession;
    const active = local && index >= 0;
    session.metadata =
      active && typeof MediaMetadata !== "undefined"
        ? new MediaMetadata({
            title: tracks[index],
            artist: "Retro LocalCast",
            album: "Myhill TV",
          })
        : null;
    session.playbackState = active ? (on ? "playing" : "paused") : "none";
    const actions: [MediaSessionAction, MediaSessionActionHandler][] = [
      [
        "play",
        () => {
          play();
          set(true);
        },
      ],
      ["pause", () => set(false)],
      [
        "nexttrack",
        () => {
          play(true);
          set(true);
        },
      ],
    ];
    for (const [action, handler] of actions) {
      try {
        session.setActionHandler(action, active ? handler : null);
      } catch {}
    }
    return () => {
      for (const [action] of actions) {
        try {
          session.setActionHandler(action, null);
        } catch {}
      }
    };
  }, [local, index, on, settings]);

  return {
    button: (
      <>
        <audio
          ref={player}
          preload="none"
          onError={() => {
            report(true);
            set(false);
          }}
          onEnded={() => {
            if (local && on) play(true);
          }}
        />
        <button
          aria-label={
            error
              ? "Retry music"
              : on
                ? "Mute LocalCast music"
                : "Play LocalCast music"
          }
          title={error ? "Audio unavailable · retry" : "LocalCast music"}
          aria-pressed={on}
          onClick={toggle}
          className="sound"
        >
          <svg viewBox="0 0 24 24" width="23" height="23" fill="currentColor">
            <path d="M2 9h4l6-5v16l-6-5H2Z" />
            <path
              d={on ? "M15 8q4 4 0 8M18 5q7 7 0 14" : "M15 9l6 6m-6 0 6-6"}
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            />
          </svg>
          {error ? "!" : ""}
        </button>
      </>
    ),
    panel: (
      <div className="music">
        <div>
          ♪ LocalCast ·{" "}
          {error
            ? "Audio unavailable"
            : on && local
              ? tracks[index]
              : on
                ? "On CH 03"
                : "Muted"}
        </div>
        <div>
          <button onClick={toggle}>
            {on ? "Mute" : local ? "Play" : "Enable"}
          </button>
          {local && on && <button onClick={() => play(true)}>Skip</button>}
          <input
            aria-label="Music volume"
            type="range"
            min="0"
            max="1"
            step=".01"
            value={volume}
            onChange={(e) => adjust({ volume: e.target.valueAsNumber })}
          />
        </div>
        <label className="mix">
          Music selection{" "}
          <select
            value={mix}
            onChange={(e) => {
              cursor.current = 0;
              adjust({ mix: e.target.value as Mix });
            }}
          >
            <option value="auto">Station schedule</option>
            <option value="all">All tracks</option>
            <option value="late">Late night</option>
          </select>
        </label>
      </div>
    ),
  };
}
