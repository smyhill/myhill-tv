import { episode } from "./episodes";
import { short } from "./station";

export const pilot = {
  title: "Lost and Found",
  shots: [
    ["Routine patrol.", "A red leash arcs over a sidewalk at ankle height."],
    ["", "A yellow curve peeks out beneath a hedge."],
    [
      "Possible sighting.",
      "Through the leaves, a ball is visible by the fence.",
    ],
    ["", "A huge yellow tennis ball wedged beneath the fence."],
    ["", "Only flattened grass remains."],
    ["Recovered.", "A tennis ball fills the lens on the walk home."],
  ],
};
export const relay = {
  title: "The Puddle Relay",
  path: "/illustrations/puddle-relay.webp",
  shots: [
    ["A change in the weather.", "Rain gathers on a brick garden path."],
    ["", "A gold maple leaf floats in a green pool."],
    ["The current picks up.", "The leaf rushes past a low brick curb."],
    ["A brief stoppage.", "Two muddy paws watch the leaf catch on a twig."],
    ["", "Light falls across the water as the leaf breaks free."],
    ["Out of sight.", "The leaf drifts into the sunset reflected in a pond."],
  ],
};
export function illustrated(t: number) {
  return Math.abs(Math.floor(t / 60000)) % 2 === 1 ? relay : pilot;
}
export function pixelListing(t: number, cue: number) {
  const photo = episode(t);
  const animation = illustrated(t);
  const name = photo?.title || animation.title;
  if (cue === 0)
    return (
      (short(t) === "12:00 AM" ? "The Midnight Shift" : "The Sniff Report") +
      " · " +
      name
    );
  if (cue === 7) return "Back to Bethesda";
  return photo?.frames[cue - 1]?.alt || animation.shots[cue - 1][1];
}
