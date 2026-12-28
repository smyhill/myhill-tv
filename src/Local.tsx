import { date, hour, time } from "./station";
import { outlook, pct, span, stamp, walkReason } from "./forecast";
import { type Feed, type Hour } from "./weather";
import "./local.css";
function Sky({ h }: { h?: Hour }) {
  const condition = h?.shortForecast || "";
  const wet = /rain|shower|storm|drizzle/i.test(condition);
  const snow = /snow|flurr/i.test(condition);
  const cloud =
    wet || snow || /cloud|overcast|partly|fog/i.test(condition) || !h;
  return (
    <svg className="sky" viewBox="0 0 240 240">
      <defs>
        <linearGradient id="sun" x2="0" y2="1">
          <stop stopColor="#fffba9" />
          <stop offset="1" stopColor="#ffa526" />
        </linearGradient>
      </defs>
      {(!h || !/overcast|^cloudy/i.test(condition)) && (
        <g
          transform={
            cloud ? "translate(145 90)" : "translate(120 120) scale(1.17)"
          }
        >
          {[89, 79, 67].map((r) => (
            <circle
              key={r}
              r={r}
              fill="url(#sun)"
              opacity={r === 67 ? 1 : 0.16}
            />
          ))}
          {h && !h.isDaytime && (
            <circle cx="26" cy="-24" r="61" fill="#16367a" />
          )}
        </g>
      )}
      {cloud && (
        <path
          fill="ivory"
          d="M52 198a28 28 0 1 1 1-56a48 48 0 0 1 93-17a35 35 0 0 1 52 18a28 28 0 1 1 0 55Z"
          style={{ filter: "drop-shadow(0 8px #8ab7df)" }}
        />
      )}
      {(snow || wet) &&
        [65, 103, 141, 179].map((x) => (
          <path
            key={x}
            d={"M" + x + " 218l-5 " + (snow ? 0 : 13)}
            stroke="#adf3ff"
            strokeWidth="10"
            strokeLinecap="round"
          />
        ))}
    </svg>
  );
}

export function Local({
  i,
  t,
  data,
  sample,
  failed,
}: {
  i: number;
  t: number;
  data?: Feed;
  sample: boolean;
  failed: boolean;
}) {
  const { current, upcoming, pick, delayed } = outlook(data, t, failed);
  const h = i >= 3 && pick ? pick : current;
  const promo = !h || i === 4;
  const title = !h
    ? !data && !failed
      ? "Tuning in…"
      : "Weather temporarily unavailable"
    : i === 0
      ? h.tempF + "°F"
      : i === 2
        ? h.windText || "—"
        : pick
          ? span(pick)
          : "No clear pick";
  const caption = !h
    ? ""
    : i === 2
      ? (h.windDirection || "—") + " · " + pct(h) + " precip"
      : i >= 3 && pick
        ? walkReason(pick)
        : (i >= 3 ? "Now · " : "") + h.shortForecast;
  const next = upcoming[0];
  const label = (a: number) =>
    (date(a) !== date(t) ? "Tomorrow " : "") + hour(a);
  return (
    <div className="program local">
      <header>
        <em>03  Retro LocalCast</em>Bethesda, MD
      </header>
      <section>
        <div className="kicker">
          {!h
            ? "Bethesda · Local forecast"
            : [
                "This hour · Forecast",
                "Next three hours",
                "Wind & precipitation",
                "Pixel’s walk forecast",
                "Pixel’s walk forecast",
              ][i]}
        </div>
        {h && i === 1 ? (
          <div className="hours">
            {upcoming.slice(0, 3).map((a) => (
              <div key={a.start} className="hour-card">
                <span>{label(a.start)}</span>
                <Sky h={a} />
                <b>{a.tempF}°</b>
                <div className="rain-bar" aria-hidden="true">
                  <i style={{ width: (a.precipPct ?? 0) + "%" }} />
                </div>
                {pct(a)} precip
              </div>
            ))}
            {!upcoming.length && "No further periods available"}
          </div>
        ) : (
          <>
            <Sky h={h} />
            <div
              className={"big " + (!h || title.length > 10 ? "smaller" : "")}
            >
              {i >= 3 && pick && date(t) !== date(pick.start) && (
                <small>Tomorrow</small>
              )}
              {title}
            </div>
            <div className={"condition " + (caption.length > 40 ? "long" : "")}>
              {caption}
            </div>
          </>
        )}
      </section>
      <aside>
        {h ? (
          i === 2 && next ? (
            <>
              Next · {next.windDirection} {next.windText || "—"}　{pct(next)}{" "}
              precip
            </>
          ) : (
            <>
              {h.tempF}°F　{h.windDirection} {h.windText || "—"}　{pct(h)}{" "}
              precip
            </>
          )
        ) : (
          "National Weather Service"
        )}
        <span>
          {sample ? "SAMPLE" : delayed && h ? "DELAYED" : time(t) + " ET"}
        </span>
      </aside>
      <footer>
        {promo ? (
          <>
            <div>
              <small>On the minute</small>The Sniff Report
            </div>
            <strong>CH 08 →</strong>
          </>
        ) : (
          <>
            <div>
              <small>National Weather Service</small>
              {i === 1
                ? "Hourly forecast"
                : i === 2
                  ? "This hour"
                  : "Bethesda, Maryland"}
            </div>
          </>
        )}
        {h && data && (
          <div className="stamp">
            {!sample && (
              <>
                Updated {stamp(data.sourceUpdatedAt, t)}
                <br />
              </>
            )}
            Checked {stamp(data.fetchedAt, t)}
          </div>
        )}
      </footer>
    </div>
  );
}
