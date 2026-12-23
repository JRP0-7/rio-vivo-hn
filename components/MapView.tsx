"use client";

import dynamic from "next/dynamic";

export default dynamic(() => import("./HeatMap"), { ssr: false, loading: () => <p>Cargando mapa…</p> });
