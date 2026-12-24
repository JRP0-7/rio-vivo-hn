"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useState } from "react";
import { insideHonduras, RIVERS, TRASH_TYPES, type TrashType } from "@/lib/domain";

const LocationPicker = dynamic(() => import("./LocationPicker"), { ssr: false });

type Position = { lat: number; lng: number };
type Result = { trash_type: TrashType; severity: number; summary: string };

async function toJpeg(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("canvas"))), "image/jpeg", 0.82),
  );
}

export default function ReportForm() {
  const [photo, setPhoto] = useState<File | null>(null);
  const [position, setPosition] = useState<Position | null>(null);
  const [status, setStatus] = useState("");
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<Result | null>(null);

  function locate() {
    if (!navigator.geolocation) return setStatus("Sin GPS. Marca el punto en el mapa.");
    setStatus("Obteniendo ubicación…");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setPosition({ lat: coords.latitude, lng: coords.longitude });
        setStatus("");
      },
      () => setStatus("No se pudo obtener el GPS. Marca el punto en el mapa."),
      { enableHighAccuracy: true, timeout: 15_000 },
    );
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setResult(null);
    if (!photo) return setStatus("Falta la foto.");
    if (!position) return setStatus("Falta la ubicación.");
    if (!insideHonduras(position.lat, position.lng)) return setStatus("La ubicación debe estar dentro de Honduras.");
    const data = new FormData(event.currentTarget);
    setSending(true);
    setStatus("La IA está analizando la foto…");
    try {
      data.set("photo", await toJpeg(photo), "foto.jpg");
      data.set("lat", String(position.lat));
      data.set("lng", String(position.lng));
      const response = await fetch("/api/reports", { method: "POST", body: data });
      const body = await response.json();
      if (!response.ok) return setStatus(body.error);
      setResult(body);
      setStatus("");
    } catch {
      setStatus("No se pudo enviar. Revisa tu conexión y la foto.");
    } finally {
      setSending(false);
    }
  }

  return (
    <form onSubmit={submit}>
      <label>
        Foto
        <input type="file" accept="image/*" capture="environment" onChange={(e) => { setPhoto(e.target.files?.[0] ?? null); setResult(null); }} />
      </label>
      <label>
        Río
        <select name="river" defaultValue={RIVERS[0]}>
          {RIVERS.map((river) => <option key={river}>{river}</option>)}
        </select>
      </label>
      <fieldset>
        <legend>Ubicación</legend>
        <button type="button" className="secondary" onClick={locate}>Usar mi GPS</button>
        <p>{position ? `${position.lat.toFixed(5)}, ${position.lng.toFixed(5)}` : "O toca el mapa para marcar el punto."}</p>
        <LocationPicker position={position} onPick={setPosition} />
      </fieldset>
      <button disabled={sending}>{sending ? "Enviando…" : "Enviar reporte"}</button>
      <p role="status">{status}</p>
      {result && (
        <div className="card" role="status">
          <h2>Reporte guardado</h2>
          <p>
            <strong>{TRASH_TYPES[result.trash_type]}</strong>{" "}
            <span className={`badge s${result.severity}`}>gravedad {result.severity}/5</span>
          </p>
          <p>{result.summary}</p>
          <Link href="/mapa">Ver en el mapa</Link>
        </div>
      )}
    </form>
  );
}
