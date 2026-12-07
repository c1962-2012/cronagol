// Impostazioni di base: indirizzo dell'app e modalità statica (GitHub Pages).

export const BASE = import.meta.env.BASE_URL || "/";

export const STATICO = import.meta.env.VITE_STATIC === "1";

export const risorsa = (e) => BASE + e.replace(/^\//, "");

export const SOSFANTA_RELAY = import.meta.env.VITE_SOSFANTA_RELAY || "";
