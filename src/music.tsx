import { useRef, useState, useEffect } from "react";
import { zone } from "./station";
const tracks = [
  "Morning Traffic",
  "Sunshower",
  "Porch Light",
  "Quiet Hours",
  "Window Seat",
  "Clear to the West",
  "After the Last Train",
  "Porch Swing at Midnight",
];
export function rotation(t: number) {
  const h = Number(
    new Intl.DateTimeFormat("en-US", {
      timeZone: zone,
      hourCycle: "h23",
      hour: "numeric",
    }).format(t),
  );
  return h >= 20 || h < 7 ? [2, 3, 6, 7, 1] : [0, 1, 4, 2, 5, 6, 7, 3];
}
export function useMusic(local: boolean, at: () => number) {
  const player = useRef<HTMLAudioElement>(null);
  const [on, set] = useState(false);
  const [error, report] = useState(false);
  const [index, track] = useState(-1);
  const [volume, adjust] = useState(0.6);
  const cursor = useRef(0);
  function play(next = false) {
    const a = player.current!;
    if (next || index < 0 || a.error || a.ended) {
      const order = rotation(at());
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
  return {
    button: (
      <>
        <audio
          ref={player}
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
            onChange={(e) => adjust(e.target.valueAsNumber)}
          />
        </div>
      </div>
    ),
  };
}
