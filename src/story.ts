import { date } from "./station";
const cases = [
  [
    "Recount the lot",
    "Twelve permits. Thirteen painted numbers.",
    "Count again",
    "A second 12 is painted beyond the fence.",
  ],
  [
    "Remove duplicate 12",
    "The clerk struck the first 12. The second has seniority.",
    "Corrected",
    "A fork-shaped scar shows through scrubbed paint.",
  ],
  [
    "One cart missing",
    "Twelve checked in. Eleven on record. The twelfth signed in twice.",
    "Absent",
    "A cart in the scar casts a shadow toward the light.",
  ],
  [
    "Reclassify the shadow",
    "The shadow is now a vehicle. Motion carries, 4 to 3.",
    "Approved",
    "A parking permit lies inside the shadow.",
  ],
  [
    "Reserve space 13",
    "Applicant listed as “Tomorrow”. No forwarding address.",
    "Reserved",
    "A wire between two carts forms an antenna.",
  ],
  [
    "Trace interference",
    "The broadcast is coming from under the paint in space 13.",
    "Located",
    "A monitor in the bay shows the fork on Sunday’s seal.",
  ],
  [
    "Return borrowed time",
    "Tomorrow’s meeting was held here yesterday. Minutes attached.",
    "Received yesterday",
    "A monitor shows Monday’s recount, goes dark and leaves two spaces marked 12.",
  ],
];
export function file(t: number, offset = 0) {
  const day = new Date(date(t) + " 12:00:00 GMT");
  day.setUTCDate(day.getUTCDate() + offset);
  const k = (day.getUTCDay() + 6) % 7;
  const [title, comment, stamp, clue] = cases[k];
  return {
    k,
    title,
    comment,
    stamp,
    clue,
    code: "B0" + (k + 1),
    date: date(+day),
    weekday: [
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
      "Sunday",
    ][k],
  };
}
export type Case = ReturnType<typeof file>;
