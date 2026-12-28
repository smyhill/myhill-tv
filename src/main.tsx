import { Broadcast, Unlisted } from "./Broadcast";
import { useMusic } from "./music";
import { useState, useEffect, useRef, useCallback } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/fraunces/latin-900-italic.css";
import "@fontsource/ibm-plex-mono/latin-600.css";
import "@fontsource/barlow-condensed/latin-700.css";
import "./style.css";
import {
  stations,
  resolve,
  read,
  remember,
  time,
  type Station,
} from "./station";
import { Local } from "./Local";
import { Pixel } from "./Pixel";
import { lateCopy } from "./story";
import { pixelListing } from "./shorts";
import { FieldNotes, observation, useFieldNotes } from "./fieldNotes";
import { ForecastDesk } from "./ForecastDesk";
import type { Feed } from "./weather";

const params = new URLSearchParams(location.search);
const clock = import.meta.env.DEV ? Date.parse(params.get("at") || "") : NaN;
const now = () => (Number.isFinite(clock) ? clock : Date.now());
const fixture =
  import.meta.env.DEV && params.has("sample")
    ? (await import("../tests/sample")).sample(now())
    : undefined;
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const url = (s: Station) => location.origin + "/?ch=" + s.id;
type Snapshot = { t: number; data?: Feed; failed: boolean; waiting?: boolean };
function listing(v: Station, t: number) {
  const { title, i } = resolve(v, t);
  if (i === 5 && lateCopy(t)) {
    if (v.id === "17") return "Clerk’s addendum";
    if (v.id === "22") return "Infrared survey";
    if (v.id === "73") return "Operator’s log";
  }
  if (v.id !== "08") return title;
  return pixelListing(t, i);
}
function TV() {
  const [s, select] = useState(
    stations.find((v) => v.id === params.get("ch")) || stations[0],
  );
  const music = useMusic(s.id === "03", now);
  const [failed, fail] = useState(false);
  const [live, tick] = useState(now);
  const [data, setData] = useState<Feed | undefined>(fixture);
  const [held, hold] = useState<Snapshot | null>(() =>
    reduced.matches ? { t: live, data, failed, waiting: !data } : null,
  );
  const [guide, open] = useState<Snapshot | null>(null);
  const [desk, setDesk] = useState<Snapshot | null>(null);
  const [known, save] = useState(read);
  const notes = useFieldNotes();
  const [tab, setTab] = useState<"guide" | "weather" | "notes">("guide");
  const [overlay, overlayProfile] = useState(false);
  const [rows, list] = useState<string[]>([]);
  const [full, expand] = useState(false);
  const [serial, cut] = useState(0);
  const [copy, message] = useState("");
  const dial = useRef<HTMLDialogElement>(null);
  const dialogHeading = useRef<HTMLSpanElement>(null);
  const [visible, show] = useState(!document.hidden);
  const frame = held || { t: live, data, failed };
  const { t } = frame;
  const { i, base } = resolve(s, t);
  const due = useRef(0);
  const viewingForecast = tab === "weather" && !!guide;
  const forecastRequest = useRef(false);
  useEffect(() => {
    const heading = dialogHeading.current;
    if (heading && dial.current?.open) heading.focus();
  }, [tab]);
  useEffect(() => {
    forecastRequest.current = viewingForecast;
  }, [viewingForecast]);
  const clue =
    guide && rows.includes(s.id)
      ? observation(s.id, guide.t, resolve(s, guide.t).i)
      : undefined;
  const openGuide = (view: typeof tab = "guide") => {
    message("");
    list(known);
    open(frame);
    setTab(view);
    dial.current?.showModal();
  };
  const saveFrame =
    clue &&
    (() => {
      notes.record(clue);
      message("Frame saved.");
    });
  useEffect(() => {
    function visibility() {
      show(!document.hidden);
      tick(now());
    }
    function sync() {
      save((old) => [...new Set([...old, ...read()])]);
    }
    function screen() {
      expand(!!document.fullscreenElement);
    }
    document.addEventListener("visibilitychange", visibility);
    document.addEventListener("fullscreenchange", screen);
    window.addEventListener("storage", sync);
    return () => {
      document.removeEventListener("visibilitychange", visibility);
      document.removeEventListener("fullscreenchange", screen);
      window.removeEventListener("storage", sync);
    };
  }, []);
  useEffect(() => {
    if (!visible || held || Number.isFinite(clock)) return;
    const id = setTimeout(() => tick(now()), 1001 - (Date.now() % 1000));
    return () => clearTimeout(id);
  }, [live, visible, held]);
  useEffect(() => {
    if (
      !visible ||
      (s.id !== "03" && !viewingForecast) ||
      fixture ||
      (held && !held.waiting && !viewingForecast) ||
      Date.now() < due.current
    )
      return;
    due.current = Infinity;
    fetch("/api/weather", { signal: AbortSignal.timeout(8000) })
      .then(async (r) => {
        if (!r.ok) throw Error();
        const d: Feed = await r.json();
        if (!Array.isArray(d.hours) || !d.hours.length) throw Error();
        setData(d);
        fail(false);
        if (forecastRequest.current)
          setDesk(
            (old) => old && { ...old, data: d, failed: false, waiting: false },
          );
        hold((old) =>
          old?.waiting
            ? { ...old, data: d, failed: false, waiting: false }
            : old,
        );
        due.current =
          d.status === "ok"
            ? Math.max(Date.now() + 60000, d.fetchedAt + 600000)
            : Date.now() + 60000;
      })
      .catch(() => {
        fail(true);
        if (forecastRequest.current)
          setDesk((old) => old && { ...old, failed: true, waiting: false });
        hold((old) =>
          old?.waiting ? { ...old, failed: true, waiting: false } : old,
        );
        due.current = Date.now() + 60000;
      });
  }, [live, visible, s, held, viewingForecast]);
  const discover = useCallback(
    (id: string) =>
      save((old) => (old.includes(id) ? old : remember([...old, id]))),
    [],
  );
  function tune(next: Station) {
    const at = now();
    select(next);
    tick(at);
    hold(reduced.matches ? { t: at, data, failed, waiting: !data } : null);
    cut((v) => v + 1);
    const target = new URL(location.href);
    target.searchParams.set("ch", next.id);
    history.replaceState(null, "", target);
  }
  function surf(d: number) {
    tune(
      stations[(stations.indexOf(s) + d + stations.length) % stations.length],
    );
  }
  function step(d: number) {
    hold({
      ...frame,
      t: base + s.cues[(i + d + s.cues.length) % s.cues.length],
    });
  }
  async function fullscreen() {
    if (full) {
      if (document.fullscreenElement) await document.exitFullscreen();
      expand(false);
    } else {
      expand(true);
      try {
        await document.documentElement.requestFullscreen();
      } catch {}
    }
  }
  return (
    <main className={full ? "full" : ""} data-channel={s.id}>
      <section aria-label="Myhill TV" className="case">
        <div className="rim">
          <div className="glass">
            <Broadcast key={"channel-" + serial}>
              {s.id === "03" ? (
                <Local
                  t={t}
                  i={i}
                  data={frame.data}
                  sample={!!fixture}
                  failed={frame.failed}
                />
              ) : s.id === "08" ? (
                <Pixel i={i} t={t} />
              ) : (
                <Unlisted
                  s={s}
                  i={i}
                  t={t}
                  visible={visible}
                  delay={reduced.matches || !serial ? 0 : 105}
                  discover={discover}
                />
              )}
            </Broadcast>
            {overlay && (
              <div className="on-screen-info">
                <div>
                  {s.id} · {s.name}
                </div>
                <span>
                  {held ? "Held" : "On air"} · {time(t)} ET
                </span>
              </div>
            )}
            {serial > 0 && (
              <div className="tune" key={serial} aria-hidden="true">
                <b>{s.id}</b>
              </div>
            )}
          </div>
        </div>
        <div
          className="controls"
          onKeyDown={(e) => {
            if (e.key === "ArrowUp" || e.key === "ArrowDown") {
              e.preventDefault();
              surf(e.key === "ArrowUp" ? 1 : -1);
            }
          }}
        >
          <div className="brand">
            <i />
            MYHILL
          </div>
          <div className="speaker" aria-hidden="true" />
          <button
            className="indicator"
            aria-label={
              overlay ? "Hide station information" : "Show station information"
            }
            aria-pressed={overlay}
            onClick={() => overlayProfile((old) => !old)}
          >
            <span>{s.id}</span>
          </button>
          {music.button}
          <button onClick={() => surf(-1)}>CH −</button>
          <button onClick={() => surf(1)}>CH +</button>
          <button
            aria-pressed={!!held}
            onClick={() => {
              tick(now());
              hold(held ? null : frame);
            }}
          >
            {held ? "Rejoin" : "Hold"}
          </button>
          <button onClick={() => openGuide()}>Guide</button>
          <button onClick={fullscreen}>{full ? "Exit" : "Full"}</button>
        </div>
        {held && (
          <div className="steps">
            <button onClick={() => step(-1)}>Prev</button>Held at {time(t)} ET
            <button onClick={() => step(1)}>Next</button>
          </div>
        )}
        <span className="sr" role="status">
          {s.id} {s.name}
        </span>
      </section>
      <dialog
        aria-labelledby="guide-heading"
        ref={dial}
        onClose={() => {
          open(null);
          setDesk(null);
        }}
      >
        <header>
          <span tabIndex={-1} id="guide-heading" ref={dialogHeading}>
            {tab === "notes"
              ? "FIELD NOTES"
              : tab === "weather"
                ? "BETHESDA FORECAST"
                : "MYHILL TV"}
          </span>
          <button onClick={() => dial.current?.close()}>Close</button>
        </header>
        {guide && tab === "guide" && (
          <>
            <p>Program guide · {time(guide.t)} ET</p>
            {music.panel}
            {guide &&
              stations
                .filter((v) => !v.hidden || rows.includes(v.id))
                .map((v) => {
                  const cue = resolve(v, guide.t);
                  return (
                    <article key={v.id}>
                      <button
                        aria-current={s === v}
                        onClick={() => {
                          dial.current?.close();
                          tune(v);
                        }}
                      >
                        <strong>
                          {v.id}　{v.name}
                        </strong>
                        <br />
                        {listing(v, guide.t)}
                        <br />
                        Next · {listing(v, cue.next)}
                      </button>
                      <button
                        aria-label={"Copy link for " + v.name}
                        onClick={async () => {
                          try {
                            await navigator.clipboard.writeText(url(v));
                            message("Copied " + v.id);
                          } catch {
                            message(url(v));
                          }
                        }}
                      >
                        Copy link
                      </button>
                    </article>
                  );
                })}
            <div className="guide-tools">
              <button
                onClick={() => {
                  message("");
                  setDesk({
                    t: now(),
                    data,
                    failed,
                    waiting:
                      !data &&
                      !fixture &&
                      (!failed || Date.now() >= due.current),
                  });
                  setTab("weather");
                }}
              >
                Hourly forecast
              </button>
              {(rows.includes(s.id) || notes.entries.length > 0) && (
                <button
                  onClick={() => {
                    message("");
                    setTab("notes");
                  }}
                >
                  Field notes
                </button>
              )}
            </div>
            {s.id === "08" && (
              <p>{pixelListing(guide.t, resolve(s, guide.t).i)}</p>
            )}
            {guide && s.id === "03" && guide.data && (
              <p>
                Forecast updated {time(guide.data.sourceUpdatedAt)} ET · Checked{" "}
                {time(guide.data.fetchedAt)} ET
              </p>
            )}
          </>
        )}
        {desk && tab === "weather" && (
          <>
            <ForecastDesk
              feed={desk.data}
              t={desk.t}
              waiting={!!desk.waiting}
              failed={desk.failed}
              sample={!!fixture}
            />
            <div className="guide-tools">
              <button onClick={() => setTab("guide")}>Back to the guide</button>
            </div>
          </>
        )}
        {guide && tab === "notes" && (
          <FieldNotes
            entries={notes.entries}
            save={saveFrame}
            tune={() => {
              message("");
              setTab("guide");
            }}
          />
        )}
        <div role="status">
          {copy.startsWith("http") ? (
            <input readOnly onFocus={(e) => e.target.select()} value={copy} />
          ) : (
            copy
          )}
        </div>
        <footer>
          <a href="https://simon.myhill.net/">Simon Myhill</a> ·{" "}
          <a href="https://simon.myhill.net/projects/pixelcam/">
            PixelCam project
          </a>{" "}
          ·{" "}
          <a href="https://forecast.weather.gov/MapClick.php?lat=38.9847&lon=-77.0947">
            NWS Bethesda
          </a>
        </footer>
      </dialog>
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<TV />);
