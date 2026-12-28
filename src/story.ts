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

const minutes = [
  "When counting, begin at the gate. If you arrive at 12 twice, use the first result.",
  "The paint crew requests a second bucket. Their first bucket already contains the removed number.",
  "The missing cart has put itself down as present. It will be called at the next roll.",
  "Parking enforcement measured the shadow again at noon. Its length was unchanged.",
  "Mail for the holder of space 13 may be left with the clerk after yesterday’s hearing.",
  "Electricity use in the lot is zero. The town has received a bill for thirteen minutes.",
  "Please file Thursday under Thursday. The stapler has been set back one day.",
];
const logs = [
  "Monday’s page has fresh pencil marks. Nothing on the receiver has a pencil.",
  "The second carrier goes quiet every time the paint crew comes through the gate.",
  "The axle squeaks a full second before the cart moves.",
  "I can receive the vote from inside the shadow. The signal drops in direct light.",
  "Caller ID prints TOMORROW. The voice asks about a permit.",
  "I've disconnected the antenna. There’s still a picture.",
  "The return signal went out with next week’s date. The lamp in the lot came back on.",
];
export function lateCopy(t: number) {
  return Math.floor(t / 60000) % 2 !== 0;
}
export function addendum(item: Case) {
  return minutes[item.k];
}
export function operatorLog(item: Case) {
  return logs[item.k];
}
