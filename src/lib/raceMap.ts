/** Conic projection shared by the race map page and the home card (viewBox 0 0 975 610). */
const radians = Math.PI / 180;
const parallels = [29.5 * radians, 45.5 * radians];
const n = (Math.sin(parallels[0]) + Math.sin(parallels[1])) / 2;
const c = 1 + Math.sin(parallels[0]) * (2 * n - Math.sin(parallels[0]));
const radial = (lat: number) => Math.sqrt(c - 2 * n * Math.sin(lat * radians)) / n;
const origin = radial(38.7);
const angle = -0.6 * radians * n;

export function project([lon, lat]: [number, number]): [number, number] {
  const r = radial(lat);
  const th = (lon + 96) * radians * n;
  return [
    487.5 + 1300 * (r * Math.sin(th) - origin * Math.sin(angle)),
    305 + 1300 * (r * Math.cos(th) - origin * Math.cos(angle)),
  ];
}

export const departure = project([-117.25, 32.75]);
