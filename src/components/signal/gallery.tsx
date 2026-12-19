"use client";

import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, CarouselThumbnails } from "@/components/wensity/carousel";
import type { Photo } from "@/data/resume";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import { Camera, MapPin, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { EASE } from "./ui";

export type Album = { id: string; title: string; subtitle?: string; when?: string; photos: Photo[] };

/** One photo, letterboxed over a blurred copy of itself so any aspect ratio fills the frame. */
function Slide({ photo, eager }: { photo: Photo; eager: boolean }) {
  return (
    <div className="relative size-full overflow-hidden bg-black">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={photo.thumb} alt="" aria-hidden className="absolute inset-0 size-full scale-110 object-cover opacity-50 blur-2xl" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={photo.src}
        alt={photo.alt}
        width={photo.w}
        height={photo.h}
        loading={eager ? "eager" : "lazy"}
        draggable={false}
        className="relative size-full select-none object-contain"
      />
    </div>
  );
}

function Viewer({ albums, start, startIndex, onClose }: { albums: Album[]; start: string; startIndex: number; onClose: () => void }) {
  const [albumId, setAlbumId] = useState(start);
  const [index, setIndex] = useState(startIndex);
  const album = albums.find((a) => a.id === albumId) ?? albums[0];
  const count = album.photos.length;
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
      prev?.focus?.();
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") setIndex((i) => (i + 1) % count);
      else if (e.key === "ArrowLeft") setIndex((i) => (i - 1 + count) % count);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [count, onClose]);

  // Warm the next photo so paging feels instant.
  useEffect(() => {
    const next = album.photos[(index + 1) % count];
    if (next) new Image().src = next.src;
  }, [album, index, count]);

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={`${album.title} photos`}
      className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
    >
      <button type="button" aria-label="Close photos" tabIndex={-1} onClick={onClose} className="absolute inset-0 cursor-default bg-black/80 backdrop-blur-md" />

      <motion.div
        className="relative flex max-h-full w-full max-w-5xl flex-col overflow-hidden rounded-[26px] border border-white/10 bg-[#0d0c0b] text-white shadow-[0_40px_120px_-20px_rgba(0,0,0,0.9)]"
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 16, scale: 0.98 }}
        transition={{ duration: 0.4, ease: EASE }}
      >
        <header className="flex flex-wrap items-center gap-3 px-5 py-4 sm:px-6">
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-white/55">
              <Camera className="size-3.5" /> {album.when ? `${album.when} · ` : ""}
              {count} photos
            </p>
            <h2 className="mt-1 flex items-baseline gap-2 font-display text-2xl font-bold tracking-tight">
              {album.title}
              {album.subtitle && (
                <span className="inline-flex items-center gap-1 text-[14px] font-medium text-white/55">
                  <MapPin className="size-3.5" /> {album.subtitle}
                </span>
              )}
            </h2>
          </div>
          {albums.length > 1 && (
            <div role="tablist" aria-label="Trips" className="flex rounded-full bg-white/[0.06] p-1">
              {albums.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  role="tab"
                  aria-selected={a.id === album.id}
                  onClick={() => {
                    setAlbumId(a.id);
                    setIndex(0);
                  }}
                  className={cn("relative rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition-colors", a.id === album.id ? "text-white" : "text-white/55 hover:text-white")}
                >
                  {a.id === album.id && <motion.span layoutId="album-pill" className="sg-fill absolute inset-0 rounded-full" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
                  <span className="relative">{a.title}</span>
                </button>
              ))}
            </div>
          )}
          <button
            ref={closeRef}
            type="button"
            aria-label="Close photos"
            onClick={onClose}
            className="grid size-10 place-items-center rounded-full bg-white/[0.08] text-white transition-colors hover:bg-white/[0.16]"
          >
            <X className="size-5" />
          </button>
        </header>

        <Carousel key={album.id} index={index} onIndexChange={setIndex} loop aria-label={`${album.title} photos`} className="dark flex min-h-0 flex-col">
          <div className="relative">
            <CarouselContent className="h-[56vh] rounded-none sm:h-[62vh]">
              {album.photos.map((p, i) => (
                <CarouselItem key={p.src}>
                  <Slide photo={p} eager={i === 0} />
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious className="absolute left-3 top-1/2 size-11 -translate-y-1/2 rounded-full bg-black/45 text-white backdrop-blur-md hover:bg-black/65" />
            <CarouselNext className="absolute right-3 top-1/2 size-11 -translate-y-1/2 rounded-full bg-black/45 text-white backdrop-blur-md hover:bg-black/65" />
            <span className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-black/50 px-3 py-1 font-mono text-[12px] tabular-nums text-white/85 backdrop-blur-md">
              {index + 1} / {count}
            </span>
          </div>
          <p className="truncate px-5 pt-3 text-[13.5px] text-white/65 sm:px-6">{album.photos[index]?.alt}</p>
          <CarouselThumbnails className="no-scrollbar overflow-x-auto px-5 pb-5 pt-3 sm:px-6">
            {album.photos.map((p) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={p.thumb} src={p.thumb} alt="" className="h-12 w-16 object-cover sm:h-14 sm:w-20" />
            ))}
          </CarouselThumbnails>
        </Carousel>
      </motion.div>
    </motion.div>
  );
}

/** A full-screen photo viewer. Rendered into <body> so no card clips it. */
export function Gallery({ albums, open, openIndex = 0, onClose }: { albums: Album[]; open: string | null; openIndex?: number; onClose: () => void }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 0);
    return () => clearTimeout(t);
  }, []);
  if (!mounted) return null;
  return createPortal(<AnimatePresence>{open && <Viewer key="viewer" albums={albums} start={open} startIndex={openIndex} onClose={onClose} />}</AnimatePresence>, document.body);
}
