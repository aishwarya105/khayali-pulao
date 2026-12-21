// Image search for the layouts. Free, keyless sources by default (Openverse,
// then Wikimedia Commons); Unsplash if the user supplies an access key; and a
// generated-art fallback so a layout never shows a broken box.

export type ImageSource = "web" | "unsplash" | "art";

export interface FoundImage {
  url: string;
  fallback?: string;
  credit: string;
  link: string;
}

const cache = new Map<string, Promise<FoundImage[]>>();

async function openverse(q: string): Promise<FoundImage[]> {
  const r = await fetch(`https://api.openverse.org/v1/images/?q=${encodeURIComponent(q)}&page_size=20&mature=false&aspect_ratio=wide,square,tall`);
  if (!r.ok) return [];
  const j = await r.json();
  return (j.results ?? []).map((x: any) => ({
    url: x.url,
    fallback: x.thumbnail,
    credit: [x.creator, x.license ? `CC ${String(x.license).toUpperCase()}` : ""].filter(Boolean).join(" · "),
    link: x.foreign_landing_url ?? x.url,
  }));
}

async function wikimedia(q: string): Promise<FoundImage[]> {
  const u =
    "https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrnamespace=6&gsrlimit=20" +
    `&gsrsearch=${encodeURIComponent(q + " filetype:bitmap")}&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=1400`;
  const r = await fetch(u);
  if (!r.ok) return [];
  const j = await r.json();
  const pages = Object.values(j.query?.pages ?? {}) as any[];
  return pages
    .sort((a, b) => (a.index ?? 0) - (b.index ?? 0))
    .map((p) => p.imageinfo?.[0])
    .filter((ii) => ii?.thumburl)
    .map((ii) => ({
      url: ii.thumburl,
      credit: stripHtml(ii.extmetadata?.Artist?.value ?? "Wikimedia Commons"),
      link: ii.descriptionurl,
    }));
}

async function unsplash(q: string, key: string): Promise<FoundImage[]> {
  const r = await fetch(`https://api.unsplash.com/search/photos?query=${encodeURIComponent(q)}&per_page=20&client_id=${encodeURIComponent(key)}`);
  if (!r.ok) return [];
  const j = await r.json();
  return (j.results ?? []).map((x: any) => ({
    url: x.urls?.regular,
    credit: `${x.user?.name ?? "Unknown"} / Unsplash`,
    link: x.links?.html ?? "https://unsplash.com",
  }));
}

function stripHtml(s: string) {
  return s.replace(/<[^>]*>/g, "").trim().slice(0, 60);
}

export function searchImages(q: string, source: ImageSource, unsplashKey = ""): Promise<FoundImage[]> {
  if (source === "art" || !q.trim()) return Promise.resolve([]);
  const key = `${source}:${q}`;
  if (!cache.has(key)) {
    const run = async () => {
      try {
        if (source === "unsplash" && unsplashKey) {
          const u = await unsplash(q, unsplashKey);
          if (u.length) return u;
        }
        const o = await openverse(q).catch(() => []);
        if (o.length >= 3) return o;
        const w = await wikimedia(q).catch(() => []);
        return [...o, ...w];
      } catch {
        return [];
      }
    };
    cache.set(key, run());
  }
  return cache.get(key)!;
}

// ---------- generated art ----------

function rng(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  return () => {
    h += 0x6d2b79f5;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * A deterministic abstract composition: halftone fields, suns, stripes,
 * a giant initial. Colours come from the template's CSS variables so the
 * art always sits in the layout's palette.
 */
export function artSvg(seed: string, w = 400, h = 500): string {
  const r = rng(seed);
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length)];
  const A = "var(--art-a, #e8322a)";
  const B = "var(--art-b, #111)";
  const C = "var(--art-c, #f3eee4)";
  const bg = pick([C, A, B]);
  const fg = bg === A ? B : A;
  const third = bg === C ? B : C;
  const style = Math.floor(r() * 6);
  let body = "";
  const id = "p" + Math.floor(r() * 1e9);
  if (style === 0) {
    // halftone gradient
    body += `<defs><pattern id="${id}" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="7" cy="7" r="${2 + r() * 3}" fill="${fg}"/></pattern>
      <linearGradient id="${id}g" x1="0" y1="0" x2="${r() > 0.5 ? 1 : 0}" y2="1"><stop offset="0" stop-color="white"/><stop offset="1" stop-color="black"/></linearGradient>
      <mask id="${id}m"><rect width="${w}" height="${h}" fill="url(#${id}g)"/></mask></defs>
      <rect width="${w}" height="${h}" fill="url(#${id})" mask="url(#${id}m)"/>
      <circle cx="${w * (0.3 + r() * 0.4)}" cy="${h * (0.3 + r() * 0.3)}" r="${Math.min(w, h) * (0.08 + r() * 0.1)}" fill="${third}"/>`;
  } else if (style === 1) {
    // concentric sun
    const cx = w * (0.2 + r() * 0.6);
    const cy = h * (0.3 + r() * 0.5);
    for (let i = 8; i > 0; i--) body += `<circle cx="${cx}" cy="${cy}" r="${i * Math.max(w, h) * 0.07}" fill="${i % 2 ? fg : bg}"/>`;
    body += `<rect y="${h * 0.72}" width="${w}" height="${h * 0.28}" fill="${third}"/>`;
  } else if (style === 2) {
    // stripes + block
    const n = 6 + Math.floor(r() * 10);
    for (let i = 0; i < n; i++) if (i % 2) body += `<rect x="0" y="${(i * h) / n}" width="${w}" height="${h / n}" fill="${fg}"/>`;
    body += `<rect x="${w * (0.2 + r() * 0.4)}" y="${h * (0.2 + r() * 0.4)}" width="${w * (0.12 + r() * 0.16)}" height="${w * (0.12 + r() * 0.16)}" fill="${third}" transform="rotate(${(r() - 0.5) * 40} ${w / 2} ${h / 2})"/>`;
  } else if (style === 3) {
    // giant initial
    const ch = (seed.match(/[A-Za-z]/)?.[0] ?? "M").toUpperCase();
    body += `<text x="50%" y="${h * 0.86}" text-anchor="middle" font-family="Abril Fatface, Bodoni Moda, serif" font-size="${h * 1.05}" fill="${fg}">${ch}</text>
      <circle cx="${w * 0.78}" cy="${h * 0.2}" r="${w * 0.09}" fill="${third}"/>`;
  } else if (style === 4) {
    // grid of tiles
    const cols = 4 + Math.floor(r() * 3);
    const s = w / cols;
    for (let y = 0; y < h / s; y++)
      for (let x = 0; x < cols; x++) {
        const v = r();
        if (v < 0.33) body += `<rect x="${x * s}" y="${y * s}" width="${s}" height="${s}" fill="${fg}"/>`;
        else if (v < 0.5) body += `<circle cx="${x * s + s / 2}" cy="${y * s + s / 2}" r="${s / 2}" fill="${third}"/>`;
        else if (v < 0.62) body += `<path d="M${x * s} ${y * s + s}L${x * s + s} ${y * s}L${x * s + s} ${y * s + s}Z" fill="${fg}"/>`;
      }
  } else {
    // waves
    for (let i = 0; i < 14; i++) {
      const y = (i / 14) * h + 10;
      const a = 10 + r() * 30;
      body += `<path d="M0 ${y} C ${w * 0.25} ${y - a}, ${w * 0.5} ${y + a}, ${w} ${y}" stroke="${i % 3 ? fg : third}" stroke-width="${3 + r() * 6}" fill="none"/>`;
    }
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice"><rect width="${w}" height="${h}" fill="${bg}"/>${body}</svg>`;
  // CSS variables are only reliable inside style="", not presentation attributes.
  return svg.replace(/\b(fill|stroke|stop-color)="(var\([^"]+\))"/g, 'style="$1:$2"');
}
