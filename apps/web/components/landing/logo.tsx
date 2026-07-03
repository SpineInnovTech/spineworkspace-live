/** Landing logo — minimal stub (original module never committed). */
import * as React from "react";

export function Logo({ width = 24 }: { width?: number }) {
  return <span style={{ fontWeight: 700, fontSize: width * 0.6 }}>IntegrateWise</span>;
}

export function LogoMark({ width = 24 }: { width?: number }) {
  return <span style={{ fontWeight: 700, fontSize: width * 0.6 }}>IW</span>;
}
