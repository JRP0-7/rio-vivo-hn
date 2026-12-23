"use client";

import L from "leaflet";
import { useEffect, useRef } from "react";
import { baseMap } from "./map";

type Position = { lat: number; lng: number };

export default function LocationPicker({ position, onPick }: { position: Position | null; onPick: (p: Position) => void }) {
  const element = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const marker = useRef<L.CircleMarker | null>(null);

  useEffect(() => {
    const created = baseMap(element.current!, 13);
    created.on("click", (e) => onPick({ lat: e.latlng.lat, lng: e.latlng.lng }));
    map.current = created;
    return () => {
      created.remove();
      map.current = null;
      marker.current = null;
    };
  }, [onPick]);

  useEffect(() => {
    if (!map.current || !position) return;
    marker.current ??= L.circleMarker(position, { radius: 9 }).addTo(map.current);
    marker.current.setLatLng(position);
    map.current.setView(position, Math.max(map.current.getZoom(), 16));
  }, [position]);

  return <div ref={element} className="map small" aria-label="Mapa para marcar la ubicación" />;
}
