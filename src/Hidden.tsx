import { file, addendum, operatorLog, lateCopy, type Case } from "./story";
import { time } from "./station";
import { Lot } from "./Lot";
import "./hidden.css";
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
export function Fork() {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      stroke="currentColor"
      strokeWidth="7"
    >
      <path d="M17 13V43L50 60L83 43V13M50 9V94" />
    </svg>
  );
}
function Seal() {
  return (
    <div className="seal">
      <Fork />
    </div>
  );
}
export function Agenda({ item }: { item: Case }) {
  return (
    <div className="paper">
      <header>
        <Seal />
        Lower Tuesday, MD
      </header>
      <div className="file">
        {item.code}　·　{item.date}
      </div>
      <h2>{item.title}</h2>
      <div className="plan">
        {range(13).map((k) => (
          <span key={k}>{k === 12 ? <Fork /> : k + 1}</span>
        ))}
        <i style={{ right: item.k === 1 ? "7%" : "-1%" }} />
      </div>
    </div>
  );
}
function Council({ item, i, t }: { item: Case; i: number; t: number }) {
  return (
    <div className="program council">
      <header>
        17　 MUNICIPAL ACCESS <span>LT · MD</span>
      </header>
      {i === 0 ? (
        <div className="bulletin">
          <Seal />
          <h1>Lower Tuesday</h1>Town Council　/　{item.date}
        </div>
      ) : i === 5 && lateCopy(t) ? (
        <div className="paper addendum">
          <header>
            <Seal />
            Office of the Clerk
          </header>
          <div className="file">
            {item.code} · {item.date}
          </div>
          <h2>{addendum(item)}</h2>
          <small>For inclusion in the minutes</small>
        </div>
      ) : i === 3 ? (
        <div className="paper comment">
          <div className="file">{item.code}　·　For the record</div>
          <h2>“{item.comment}”</h2>— Office of the Clerk
        </div>
      ) : (
        <div className={"sheet scene" + i}>
          <Agenda item={item} />
          {i === 4 && <b className="stampInk">{item.stamp}</b>}
        </div>
      )}
      <footer>
        Public hearing　/　Lot B <span>{item.code}</span>
      </footer>
    </div>
  );
}
function Scope({ i, t }: { i: number; t: number }) {
  const phase = Math.floor(t / 1000) % 60;
  return (
    <svg className="scope" viewBox="0 0 800 430">
      <defs>
        <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M40 0H0V40" stroke="#1e5038" fill="none" />
        </pattern>
      </defs>
      <rect width="800" height="430" fill="url(#grid)" />
      {range(97).map((k) => (
        <path
          key={k}
          d={"M" + (k * 8 + 16) + " 0v" + (k % 10 ? 13 : 28)}
          stroke="currentColor"
          strokeWidth="2"
        />
      ))}
      {range(32).map((k) => (
        <polyline
          key={k}
          fill="none"
          stroke="currentColor"
          strokeWidth={k === 31 ? 4 : 1.4}
          opacity={k === 31 ? 1 : 0.16 + k * 0.012}
          points={range(161)
            .map((x) => {
              const noise =
                6 * Math.sin(x * 57.91 + k * 14.7 + phase) +
                5 * Math.sin(x * 1.41 + k);
              const dx = x - 80;
              const peak = (u: number) => Math.exp((-u * u) / 12);
              const y =
                i === 5
                  ? x > 34 && x < 126
                    ? 135 - (x % 7 === 0 ? 45 : 0)
                    : 0
                  : i === 1
                    ? 106 * (peak(dx - k * 0.6) + peak(dx) + peak(dx + k * 0.6))
                    : 150 * peak(dx + Math.sin(phase * 0.54 + k * 0.1) * 9) +
                      50 * peak(dx - 29);
              return x * 5 + "," + (220 + k * 6 - y + noise);
            })
            .join(" ")}
        />
      ))}
    </svg>
  );
}
function Signal({ item, i, t }: { item: Case; i: number; t: number }) {
  const log = i === 5 && lateCopy(t);
  return (
    <div className="program signal">
      <header>
        <b>73　SIGNAL REPORT</b>
        {time(t)} ET
      </header>
      {i === 3 || i === 4 ? (
        <div className="decoded">
          <Agenda item={item} />
        </div>
      ) : (
        <>
          <Scope i={i} t={t} />
          {log && (
            <div className="operator">
              <div>OPERATOR LOG　/　{file(t).code}</div>
              <p>{operatorLog(file(t))}</p>
            </div>
          )}
          {i === 2 && (
            <div className="lock">
              <Fork />
              {item.weekday}
              <br />
              {item.date}
            </div>
          )}
        </>
      )}
      <footer>
        {
          [
            "RX  ▸  13.120 MHz　 /　Scanning",
            "Carrier split　 /　3 peaks",
            "Date lock　 /　+1 day",
            "Decoded　 /　Tomorrow, Lot B",
            item.code + " · " + item.title,
            log
              ? "Local log · Incoming carrier holding"
              : "Source　 /　Bay 13　 ▂▃▇",
          ][i]
        }
      </footer>
    </div>
  );
}
export function Hidden({ id, i, t }: { id: string; i: number; t: number }) {
  const item = file(t, id === "73" ? 1 : 0);
  return id === "17" ? (
    <Council item={item} i={i} t={t} />
  ) : id === "22" ? (
    <Lot item={item} t={t} i={i} />
  ) : (
    <Signal item={item} i={i} t={t} />
  );
}
