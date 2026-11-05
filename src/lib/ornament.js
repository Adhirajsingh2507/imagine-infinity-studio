// Brand ornament geometry from the logo (content/decisions.md §1b): the ∞ ribbon and the
// four-point star. Both return SVG path data so each section keeps its own <svg> and styling.

// The ∞ ribbon: a figure-eight centred on (cx, cy), crossing at the centre, rx × ry half-size.
export function infinityPath(cx, cy, rx, ry) {
  const n = (v) => +v.toFixed(2);
  const x = (k) => n(cx + k * rx);
  const y = (k) => n(cy + k * ry);
  return (
    `M ${x(0)} ${y(0)} C ${x(0.3)} ${y(-1.33)} ${x(1)} ${y(-1.33)} ${x(1)} ${y(0)} ` +
    `C ${x(1)} ${y(1.33)} ${x(0.3)} ${y(1.33)} ${x(0)} ${y(0)} ` +
    `C ${x(-0.3)} ${y(-1.33)} ${x(-1)} ${y(-1.33)} ${x(-1)} ${y(0)} ` +
    `C ${x(-1)} ${y(1.33)} ${x(-0.3)} ${y(1.33)} ${x(0)} ${y(0)} Z`
  );
}

// The logo's four-point star: points on the axes at radius r, sides pinched toward the centre.
export function starPath(cx, cy, r) {
  const n = (v) => +v.toFixed(2);
  const p = r * 0.12;
  return (
    `M ${n(cx)} ${n(cy - r)} Q ${n(cx + p)} ${n(cy - p)} ${n(cx + r)} ${n(cy)} ` +
    `Q ${n(cx + p)} ${n(cy + p)} ${n(cx)} ${n(cy + r)} ` +
    `Q ${n(cx - p)} ${n(cy + p)} ${n(cx - r)} ${n(cy)} ` +
    `Q ${n(cx - p)} ${n(cy - p)} ${n(cx)} ${n(cy - r)} Z`
  );
}
