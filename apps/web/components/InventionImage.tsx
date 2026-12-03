"use client";

import { useEffect, useRef, useState } from "react";
import type { Invention } from "@museum/catalog";

type CommonsPhoto = {
  imageUrl: string;
  pageUrl: string;
  author: string;
  license: string;
  licenseUrl: string;
};

type ApiMeta = { value?: string };
type ApiImageInfo = {
  thumburl?: string;
  url?: string;
  descriptionurl?: string;
  mime?: string;
  width?: number;
  height?: number;
  extmetadata?: Record<string, ApiMeta>;
};
type ApiResponse = { query?: { pages?: Record<string, { index?: number; imageinfo?: ApiImageInfo[] }> } };

const photoCache = new Map<string, CommonsPhoto | null>();
const queue: Array<{ query: string; resolve: (photo: CommonsPhoto | null) => void }> = [];
let activeLookups = 0;
const MAX_CONCURRENT_LOOKUPS = 2;

function cleanMetadata(value?: string): string {
  return (value ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;|&#160;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 180);
}

async function searchCommons(query: string): Promise<CommonsPhoto | null> {
  const params = new URLSearchParams({
    action: "query",
    format: "json",
    origin: "*",
    generator: "search",
    gsrsearch: `filetype:bitmap ${query}`,
    gsrnamespace: "6",
    gsrlimit: "8",
    prop: "imageinfo",
    iiprop: "url|extmetadata",
    iiurlwidth: "1200",
    iiextmetadatafilter: "Artist|Credit|LicenseShortName|LicenseUrl",
  });
  const response = await fetch(`https://commons.wikimedia.org/w/api.php?${params.toString()}`, {
    headers: {
      Accept: "application/json",
      "Api-User-Agent": "MuseeDesInventions/1.0 (https://nuitdelinfo-7f1d4a.pages.unistra.fr/)",
    },
    mode: "cors",
    credentials: "omit",
  });
  if (!response.ok) throw new Error(`Wikimedia Commons HTTP ${response.status}`);
  const payload = (await response.json()) as ApiResponse;
  const pages = Object.values(payload.query?.pages ?? {}).sort((a, b) => (a.index ?? Number.MAX_SAFE_INTEGER) - (b.index ?? Number.MAX_SAFE_INTEGER));

  for (const page of pages) {
    const info = page.imageinfo?.[0];
    if (!info) continue;
    const imageUrl = info.thumburl ?? info.url;
    const pageUrl = info.descriptionurl;
    if (!imageUrl || !pageUrl) continue;
    try {
      const image = new URL(imageUrl);
      const description = new URL(pageUrl);
      if (image.protocol !== "https:" || image.hostname !== "upload.wikimedia.org") continue;
      if (description.protocol !== "https:" || description.hostname !== "commons.wikimedia.org") continue;
    } catch {
      continue;
    }
    if ((info.width ?? 0) < 280 || (info.height ?? 0) < 180) continue;
    const metadata = info.extmetadata ?? {};
    return {
      imageUrl,
      pageUrl,
      author: cleanMetadata(metadata.Artist?.value || metadata.Credit?.value) || "Auteur indiqué sur Wikimedia Commons",
      license: cleanMetadata(metadata.LicenseShortName?.value) || "Licence à vérifier sur la fiche Commons",
      licenseUrl: metadata.LicenseUrl?.value?.startsWith("https://") ? metadata.LicenseUrl.value : pageUrl,
    };
  }
  return null;
}

function drainQueue() {
  while (activeLookups < MAX_CONCURRENT_LOOKUPS && queue.length > 0) {
    const next = queue.shift();
    if (!next) return;
    activeLookups += 1;
    searchCommons(next.query)
      .then((photo) => {
        photoCache.set(next.query, photo);
        next.resolve(photo);
      })
      .catch(() => {
        photoCache.set(next.query, null);
        next.resolve(null);
      })
      .finally(() => {
        activeLookups -= 1;
        drainQueue();
      });
  }
}

function getCommonsPhoto(query: string): Promise<CommonsPhoto | null> {
  if (photoCache.has(query)) return Promise.resolve(photoCache.get(query) ?? null);
  return new Promise((resolve) => {
    queue.push({ query, resolve });
    drainQueue();
  });
}

export default function InventionImage({
  item,
  variant = "card",
}: {
  item: Invention;
  variant?: "card" | "detail";
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [photo, setPhoto] = useState<CommonsPhoto | null>(null);
  const [state, setState] = useState<"waiting" | "loading" | "loaded" | "missing">("waiting");

  useEffect(() => {
    const node = containerRef.current;
    if (!node || !item.imageSearchTerms) return;
    let started = false;
    const load = () => {
      if (started) return;
      started = true;
      setState("loading");
      getCommonsPhoto(item.imageSearchTerms).then((result) => {
        setPhoto(result);
        setState(result ? "loaded" : "missing");
      });
    };

    if (typeof IntersectionObserver === "undefined") {
      load();
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        observer.disconnect();
        load();
      }
    }, { rootMargin: "280px 0px" });
    observer.observe(node);
    return () => observer.disconnect();
  }, [item.imageSearchTerms]);

  const commonsSearchUrl = `https://commons.wikimedia.org/w/index.php?search=${encodeURIComponent(item.imageSearchTerms)}`;

  return (
    <div ref={containerRef} className={`invention-image invention-image-${variant} ${photo ? "has-photo" : "no-photo"}`} aria-label={`Visuel associé à ${item.name}`}>
      {photo ? (
        <>
          <img
            src={photo.imageUrl}
            alt={`Visuel documentaire associé à ${item.name}`}
            loading="lazy"
            decoding="async"
            onError={() => { setPhoto(null); setState("missing"); }}
          />
          <div className="image-credit">
            <a href={photo.pageUrl} target="_blank" rel="noreferrer" onClick={(event) => event.stopPropagation()}>Source : Wikimedia Commons ↗</a>
            {variant === "detail" && <small>{photo.author} · <a href={photo.licenseUrl} target="_blank" rel="noreferrer" onClick={(event) => event.stopPropagation()}>{photo.license}</a></small>}
          </div>
        </>
      ) : (
        <div className="image-placeholder">
          <span className="placeholder-symbol">{item.icon}</span>
          <span>{state === "loading" ? "Recherche d'un visuel libre de droits…" : state === "missing" ? "Visuel non trouvé automatiquement" : "Visuel documentaire"}</span>
          {state === "missing" && <a href={commonsSearchUrl} target="_blank" rel="noreferrer" onClick={(event) => event.stopPropagation()}>Chercher sur Commons ↗</a>}
        </div>
      )}
    </div>
  );
}
