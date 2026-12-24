import PrintButton from "@/components/PrintButton";
import { listReports } from "@/lib/db";
import { RIVERS, TRASH_TYPES } from "@/lib/domain";
import { rankZones, weekly } from "@/lib/stats";

export const dynamic = "force-dynamic";

export default async function Panel({ searchParams }: { searchParams: Promise<{ rio?: string }> }) {
  const { rio = "" } = await searchParams;
  const reports = (await listReports()).filter((r) => !rio || r.river === rio);
  const ranked = rankZones(reports);
  const zones = ranked.slice(0, 10);
  const weeks = weekly(reports);
  const peak = Math.max(1, ...weeks.map((w) => w.count));
  const types = Object.entries(TRASH_TYPES)
    .map(([key, label]) => ({ label, count: reports.filter((r) => r.trash_type === key).length }))
    .filter((t) => t.count)
    .sort((a, b) => b.count - a.count);
  const critical = reports.filter((r) => r.severity >= 4).length;

  return (
    <>
      <h1>Panel para alcaldías{rio && ` · ${rio}`}</h1>
      <p>Generado el {new Date().toLocaleDateString("es-HN", { timeZone: "America/Tegucigalpa" })}</p>
      {reports.some((r) => r.demo) && <p className="warning">Este panel incluye datos de ejemplo que no son reportes reales.</p>}
      <form className="no-print filter">
        <label>
          Río
          <select name="rio" defaultValue={rio}>
            <option value="">Todos</option>
            {RIVERS.map((river) => <option key={river}>{river}</option>)}
          </select>
        </label>
        <button className="secondary">Filtrar</button>
      </form>
      <PrintButton />
      <div className="stats">
        <div><strong>{reports.length}</strong><span>reportes</span></div>
        <div><strong>{critical}</strong><span>graves (gravedad 4 o 5)</span></div>
        <div><strong>{ranked.length}</strong><span>zonas con reportes</span></div>
      </div>

      <h2>Zonas prioritarias</h2>
      <div className="table-wrap">
      <table>
        <thead><tr><th>#</th><th>Zona</th><th>Reportes</th><th>Gravedad media</th><th>Puntaje</th></tr></thead>
        <tbody>
          {zones.map((z, i) => (
            <tr key={`${z.river}${z.lat}${z.lng}`}>
              <td>{i + 1}</td>
              <td>
                {z.river}<br />
                <a href={`https://www.openstreetmap.org/?mlat=${z.lat}&mlon=${z.lng}#map=17/${z.lat}/${z.lng}`}>{z.lat}, {z.lng}</a>
              </td>
              <td>{z.count}</td>
              <td><span className={`chip s${Math.round(z.average)}`}>{z.average.toFixed(1)}</span></td>
              <td>{z.score}</td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
      <p><small>Zona: celda de unos 110 m. Puntaje: suma de gravedades.</small></p>

      <h2>Reportes por semana</h2>
      <ul className="bars">
        {weeks.map((w) => (
          <li key={w.label}>
            <span>{w.count}</span>
            <div style={{ height: `${(w.count / peak) * 120}px` }} />
            <span>{w.label}</span>
          </li>
        ))}
      </ul>

      <h2>Tipos de contaminación</h2>
      <div className="table-wrap">
      <table>
        <tbody>{types.map((t) => <tr key={t.label}><th scope="row">{t.label}</th><td>{t.count}</td></tr>)}</tbody>
      </table>
      </div>
    </>
  );
}
