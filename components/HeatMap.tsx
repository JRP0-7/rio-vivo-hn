"use client";

import L from "leaflet";
import { HeatLayer } from "leaflet.heat";
import { useEffect, useRef, useState } from "react";
import { TRASH_TYPES, type Report } from "@/lib/domain";
import { baseMap, severityColor } from "./map";

function popup(report: Report) {
  const box = document.createElement("div");
  const add = (tag: string, text: string) => {
    const node = document.createElement(tag);
    node.textContent = text;
    box.append(node);
  };
  add("strong", `${TRASH_TYPES[report.trash_type]} · gravedad ${report.severity}/5`);
  add("p", report.summary);
  add("small", `${report.river} · ${new Date(report.created_at).toLocaleDateString("es-HN")}${report.demo ? " · EJEMPLO" : ""}`);
  if (report.photo_url) {
    const image = document.createElement("img");
    image.src = report.photo_url;
    image.alt = report.summary;
    image.width = 200;
    box.append(image);
  }
  return box;
}

export default function HeatMap({ reports }: { reports: Report[] }) {
  const element = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const [river, setRiver] = useState("");
  const rivers = [...new Set(reports.map((r) => r.river))].sort();

  useEffect(() => {
    const created = baseMap(element.current!, 13);
    map.current = created;
    return () => {
      created.remove();
      map.current = null;
    };
  }, []);

  useEffect(() => {
    const current = map.current!;
    const visible = reports.filter((r) => !river || r.river === river);
    const layers = L.layerGroup().addTo(current);
    if (visible.length) current.fitBounds(L.latLngBounds(visible.map((r) => [r.lat, r.lng])), { padding: [30, 30], maxZoom: 16 });
    layers.addLayer(new HeatLayer(visible.map((r) => [r.lat, r.lng, r.severity / 5]), { radius: 30, blur: 22, maxZoom: 15 }) as unknown as L.Layer);
    for (const r of visible)
      L.circleMarker([r.lat, r.lng], { radius: 6, color: "#fff", weight: 1, fillColor: severityColor(r.severity), fillOpacity: 1 })
        .bindPopup(popup(r))
        .addTo(layers);
    return () => {
      layers.remove();
    };
  }, [reports, river]);

  return (
    <>
      <label>
        Filtrar por río
        <select value={river} onChange={(e) => setRiver(e.target.value)}>
          <option value="">Todos</option>
          {rivers.map((name) => <option key={name}>{name}</option>)}
        </select>
      </label>
      <p>{reports.filter((r) => !river || r.river === river).length} reportes. Color del punto: verde (leve) a rojo (crítico).</p>
      <div ref={element} className="map" aria-label="Mapa de calor de reportes" />
    </>
  );
}
