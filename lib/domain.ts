export const RIVERS = ["Río Pelo", "Río Ulúa", "Río Chamelecón", "Río Choluteca", "Río Cangrejal", "Otro"] as const;

export const TRASH_TYPES = {
  plastico: "Plástico",
  organico: "Orgánico",
  escombros: "Escombros",
  aguas_residuales: "Aguas residuales",
  quimicos: "Químicos",
  llantas: "Llantas",
  mixto: "Mixto",
  otro: "Otro",
} as const;

export type TrashType = keyof typeof TRASH_TYPES;

export type Report = {
  id: string;
  created_at: string;
  river: string;
  lat: number;
  lng: number;
  photo_url: string | null;
  trash_type: TrashType;
  severity: number;
  summary: string;
  demo: boolean;
};

export const insideHonduras = (lat: number, lng: number) =>
  lat >= 12.9 && lat <= 16.6 && lng >= -89.4 && lng <= -83.1;
