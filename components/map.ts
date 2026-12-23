import L from "leaflet";

export function baseMap(element: HTMLElement, zoom: number) {
  const map = L.map(element).setView([15.4, -87.8], zoom);
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  }).addTo(map);
  return map;
}

export const severityColor = (severity: number) =>
  ["#2b8a3e", "#74b816", "#f59f00", "#e8590c", "#c92a2a"][Math.round(severity) - 1];
