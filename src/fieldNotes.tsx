import { useEffect, useState } from "react";
import { file, lateCopy, addendum } from "./story";

const key = "myhill-tv.field-notes.v1";
const limit = 63;
const sources = ["17", "22", "73"] as const;
type Source = (typeof sources)[number];
type Entry = { source: Source; t: number; cue: number };

export function observation(source: string, t: number, cue: number) {
  if (source === "17" && [1, 2, 4, 5].includes(cue))
    return { source, t, cue } as const;
  if (source === "22" && cue === 4) return { source, t, cue } as const;
  if (source === "73" && [3, 4].includes(cue))
    return { source, t, cue } as const;
}

const subject = (entry: Entry) => file(entry.t, entry.source === "73" ? 1 : 0);
const identity = (entry: Entry) => entry.source + ":" + subject(entry).date;
function combine(first: Entry[], second: Entry[]) {
  const seen = new Map<string, Entry>();
  for (const entry of [...first, ...second]) {
    const id = identity(entry);
    if (!seen.has(id)) seen.set(id, entry);
  }
  return [...seen.values()].sort((a, b) => b.t - a.t).slice(0, limit);
}

function readNotes(): Entry[] {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(key) || "[]");
    if (!Array.isArray(raw)) return [];
    return combine(
      raw.slice(0, limit).flatMap((value) => {
        if (
          !value ||
          !sources.includes(value.source) ||
          !Number.isFinite(value.t) ||
          value.t < Date.UTC(2000, 0) ||
          value.t > Date.UTC(2200, 0)
        )
          return [];
        const valid = observation(value.source, value.t, value.cue);
        return valid ? [valid] : [];
      }),
      [],
    );
  } catch {
    return [];
  }
}

export function useFieldNotes() {
  const [entries, setEntries] = useState(readNotes);
  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if (event.key === key) setEntries((old) => combine(old, readNotes()));
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  function record(entry: Entry) {
    const next = combine([entry], combine(entries, readNotes()));
    setEntries(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {}
  }
  return { entries, record };
}

function description(entry: Entry) {
  const item = subject(entry);
  if (entry.source === "22")
    return item.k === 6
      ? "A monitor in the bay shows Monday’s recount card."
      : item.clue;
  if (entry.source === "73")
    return (
      "Received " + file(entry.t).date + ". The agenda carries tomorrow’s date."
    );
  if (entry.cue === 4) return "Stamped “" + item.stamp + "”.";
  if (entry.cue === 5 && lateCopy(entry.t)) return addendum(item);
  return item.comment;
}

const labels = { "17": "Council copy", "22": "Camera B", "73": "Intercept" };
const findings = [
  "Two identical space numbers appear in the record and on film.",
  "The mark left by the paint crew matches the mark on the agenda.",
  "The missing cart was on camera. The shadow points the wrong way.",
  "The permit was issued before the council cast its vote.",
  "The reserved space has an antenna. The applicant is still listed as Tomorrow.",
  "The camera found a monitor showing a seal the town has yet to issue.",
  "The monitor shows the next recount. Watch for number 12 on both sides of the fence.",
];

export function FieldNotes({
  entries,
  save,
  tune,
}: {
  entries: Entry[];
  save?: () => void;
  tune: () => void;
}) {
  const folders = new Map<string, Entry[]>();
  for (const entry of entries) {
    const item = subject(entry);
    const entriesForDate = folders.get(item.date) || [];
    entriesForDate.push(entry);
    folders.set(item.date, entriesForDate);
  }
  return (
    <div className="field-notes">
      <div className="notes-actions">
        {save ? <button onClick={save}>Save this observation</button> : null}
        <button onClick={tune}>Back to the guide</button>
      </div>
      {entries.length ? (
        Array.from(folders, ([date, entriesForDate]) => {
          const item = subject(entriesForDate[0]);
          return (
            <section className="dossier" key={date}>
              <header>
                <span>{item.code}</span>
                <time>{date}</time>
              </header>
              <h3>
                {entriesForDate.some((e) => e.source !== "22")
                  ? item.title
                  : "Camera observation"}
              </h3>
              {entriesForDate
                .toSorted((a, b) => a.source.localeCompare(b.source))
                .map((entry) => (
                  <div className="observation" key={entry.source}>
                    <b>
                      CH {entry.source} · {labels[entry.source]}
                    </b>
                    <p>{description(entry)}</p>
                  </div>
                ))}
              {entriesForDate.length === 3 && <aside>{findings[item.k]}</aside>}
            </section>
          );
        })
      ) : (
        <p>
          Return to the broadcast for a legible clue. Saved observations with
          the same date are filed together.
        </p>
      )}
    </div>
  );
}
