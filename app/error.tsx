"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <>
      <h1>No se pudieron cargar los datos</h1>
      <button onClick={reset}>Reintentar</button>
    </>
  );
}
