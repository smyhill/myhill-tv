import { Component, useEffect, type ReactNode } from "react";
import { Hidden } from "./Hidden";
import type { Station } from "./station";

// Keep the remote usable if a channel fails before it can put a frame on air.
export class Broadcast extends Component<{ children: ReactNode }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <div className="program standby">Please stand by</div>
    ) : (
      this.props.children
    );
  }
}
export function Unlisted({
  s,
  i,
  t,
  delay,
  visible,
  discover,
}: {
  s: Station;
  i: number;
  t: number;
  delay: number;
  visible: boolean;
  discover: (id: string) => void;
}) {
  useEffect(() => {
    if (!visible) return;
    const id = setTimeout(() => discover(s.id), delay);
    return () => clearTimeout(id);
  }, [s, delay, visible, discover]);
  return <Hidden id={s.id} i={i} t={t} />;
}
