// Hoàng Sa (Paracel Islands) and Trường Sa (Spratly Islands) are part of Việt Nam. Every map or globe
// that shows Việt Nam must show them in the sea (Biển Đông). The bundled 110m Natural Earth data is too
// coarse to hold them, so they are drawn from these points. Custom scenes import this file too.

export type IslandGroup = { label: string; pts: [number, number][] };

/** [lon, lat] points of the main islands of each archipelago */
export const VN_ISLANDS: IslandGroup[] = [
  { label: "Hoàng Sa", pts: [[111.6, 16.5], [112.3, 16.8], [112.0, 16.2], [111.2, 16.0], [112.6, 16.4]] },
  { label: "Trường Sa", pts: [[114.3, 10.4], [113.8, 9.6], [115.0, 9.9], [114.6, 8.7], [112.9, 8.6], [115.8, 10.9]] },
];

/** true when a point lies on Việt Nam's mainland or its sea, Hoàng Sa and Trường Sa included */
export const nearVietnam = (lon: number, lat: number) => lon >= 101.5 && lon <= 117.5 && lat >= 6 && lat <= 23.6;
