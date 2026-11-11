// Cálculos sobre recorridos GPS.
export type Punto = { lat: number; lon: number; alt: number | null; t: number };

const R = 6371000; // radio de la Tierra en metros

export function distanciaEntre(a: Punto, b: Punto) {
  const rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad;
  const dLon = (b.lon - a.lon) * rad;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function distanciaTotal(puntos: Punto[]) {
  let total = 0;
  for (let i = 1; i < puntos.length; i++) total += distanciaEntre(puntos[i - 1], puntos[i]);
  return total;
}

// Suma solo las subidas. Ignora cambios menores a 3 m, que suelen ser ruido del GPS.
export function desnivelPositivo(puntos: Punto[]) {
  let total = 0;
  let base: number | null = null;
  for (const p of puntos) {
    if (p.alt == null) continue;
    if (base == null) {
      base = p.alt;
      continue;
    }
    const diff = p.alt - base;
    if (diff >= 3) {
      total += diff;
      base = p.alt;
    } else if (diff <= -3) {
      base = p.alt;
    }
  }
  return Math.round(total);
}

export function altitudMaxima(puntos: Punto[]) {
  const alts = puntos.map((p) => p.alt).filter((a): a is number => a != null);
  return alts.length ? Math.round(Math.max(...alts)) : null;
}

export function formatoDuracion(seg: number) {
  const h = Math.floor(seg / 3600);
  const m = Math.floor((seg % 3600) / 60);
  const s = Math.floor(seg % 60);
  const dos = (n: number) => String(n).padStart(2, '0');
  return h > 0 ? `${h}:${dos(m)}:${dos(s)}` : `${dos(m)}:${dos(s)}`;
}

export function formatoKm(metros: number) {
  return `${(metros / 1000).toLocaleString('es-CL', { maximumFractionDigits: 2, minimumFractionDigits: 2 })} km`;
}

// Recorrido simulado para el modo demo: una subida en zigzag hasta una cumbre.
export function rutaDemo(inicio = { lat: -33.3672, lon: -70.5616 }, altBase = 900): Punto[] {
  const puntos: Punto[] = [];
  const pasos = 160;
  for (let i = 0; i <= pasos; i++) {
    const f = i / pasos;
    const zig = Math.sin(f * Math.PI * 7) * 0.0012 * (1 - f * 0.6);
    puntos.push({
      lat: inicio.lat + f * 0.012 + zig,
      lon: inicio.lon + f * 0.006 + Math.cos(f * Math.PI * 3) * 0.0008,
      alt: altBase + f * 720 + Math.sin(f * 40) * 6,
      t: i,
    });
  }
  return puntos;
}
