import type { Episode } from "../scripts/media";
import raw from "./episodes.json";
export const library = raw as Episode[];
export function episode(t: number) {
  return library.length
    ? library[Math.floor(t / 60000) % library.length]
    : undefined;
}
