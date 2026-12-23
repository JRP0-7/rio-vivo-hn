"use client";

export default function PrintButton() {
  return <button type="button" className="no-print" onClick={() => window.print()}>Exportar PDF</button>;
}
