import { date, hour, short } from "./station";
import { outlook, pct, span } from "./forecast";
import type { Feed } from "./weather";

export function ForecastDesk({
  feed,
  t,
  failed,
  sample,
  waiting,
}: {
  feed?: Feed;
  t: number;
  failed: boolean;
  sample: boolean;
  waiting: boolean;
}) {
  const { current, upcoming, pick, delayed } = outlook(feed, t, failed);
  if (waiting) return <p role="status">Tuning in to Bethesda…</p>;
  if (!current || !feed)
    return <p>The Bethesda hourly forecast is temporarily unavailable.</p>;
  return (
    <div className="forecast-desk">
      <p>
        {sample ? "SAMPLE · " : ""}
        {delayed ? "Delayed · " : ""}Hourly forecast checked{" "}
        {short(feed.fetchedAt)} ET.
      </p>
      {pick && (
        <p className="walk-note">
          Pixel’s walk window ·{" "}
          {date(pick.start) === date(t) ? "" : "Tomorrow "}
          {span(pick)} ET
        </p>
      )}
      <div
        className="hour-table"
        tabIndex={0}
        role="region"
        aria-label="Bethesda hourly forecast"
      >
        <table>
          <thead>
            <tr>
              <th scope="col">Time ET</th>
              <th scope="col">Temp</th>
              <th scope="col">Precip.</th>
              <th scope="col">Forecast</th>
              <th scope="col">Wind</th>
            </tr>
          </thead>
          <tbody>
            {[current, ...upcoming.slice(0, 11)].map((h, i) => (
              <tr key={h.start}>
                <th scope="row">
                  {i === 0 ? (
                    "This hour"
                  ) : (
                    <>
                      {hour(h.start)}
                      {date(h.start) !== date(t) && (
                        <small>{date(h.start)}</small>
                      )}
                    </>
                  )}
                </th>
                <td>{h.tempF}°F</td>
                <td>{pct(h)}</td>
                <td>{h.shortForecast}</td>
                <td>
                  {h.windDirection} {h.windText || "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
