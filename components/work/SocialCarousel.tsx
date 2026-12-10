"use client";

import { useRef, useState } from "react";

export type SocialPost = {
  id: string;
  group: string;
  date: string; // YYYY-MM-DD
  format: "Photo" | "Video";
  permalink: string;
  copy: string;
  views: number;
  reactions: number;
  comments: number;
  shares: number;
  /** Null when the export has no click data (the card shows Viewers instead). */
  clicks: number | null;
  viewers?: number;
  interactions?: number;
  /** Path under /public, e.g. /work/fairport-pediatrics/123.jpg. Null until the creative is added. */
  image: string | null;
};

export type SocialClient = {
  client: string;
  platform: string;
  pageName: string;
  pageUrl: string;
  groups: { id: string; label: string }[];
  posts: SocialPost[];
  /** False hides per-post numbers and shows the creative and copy only. */
  showStats?: boolean;
};

const fmt = (n: number) => n.toLocaleString("en-US");
const fmtDate = (d: string) =>
  new Date(`${d}T12:00:00`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
const initials = (s: string) => s.split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();

/**
 * Horizontally scrolling row of Facebook-style post cards. All cards are
 * server-rendered and visible ("All" is the default filter), so the work
 * stays readable with JavaScript off.
 */
export function SocialCarousel({ data }: { data: SocialClient }) {
  const track = useRef<HTMLDivElement>(null);
  const [group, setGroup] = useState<string>("all");
  const [open, setOpen] = useState<Record<string, boolean>>({});

  const posts = group === "all" ? data.posts : data.posts.filter((p) => p.group === group);
  const label = (id: string) => data.groups.find((g) => g.id === id)?.label ?? id;

  const scroll = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const card = el.querySelector("article");
    const step = card ? card.getBoundingClientRect().width + 20 : 360;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * step, behavior: reduce ? "auto" : "smooth" });
  };

  const choose = (id: string) => {
    setGroup(id);
    track.current?.scrollTo({ left: 0 });
  };

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="-mx-(--gutter) flex min-w-0 gap-2 overflow-x-auto px-(--gutter) [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0" role="group" aria-label="Filter posts">
          {[{ id: "all", label: "All" }, ...data.groups].map((g) => (
            <button
              key={g.id}
              type="button"
              aria-pressed={group === g.id}
              onClick={() => choose(g.id)}
              className={`ui-text shrink-0 whitespace-nowrap rounded-full border px-4 py-2 transition-colors ${
                group === g.id
                  ? "border-teal bg-teal text-obsidian"
                  : "border-graphite text-concrete hover:border-titanium hover:text-white"
              }`}
            >
              {g.label}
            </button>
          ))}
        </div>
        <div className="hidden gap-2 sm:flex">
          <button type="button" onClick={() => scroll(-1)} aria-label="Previous posts" className="grid h-11 w-11 place-items-center rounded-full border border-graphite text-white hover:border-teal hover:text-teal">
            <span aria-hidden="true">←</span>
          </button>
          <button type="button" onClick={() => scroll(1)} aria-label="Next posts" className="grid h-11 w-11 place-items-center rounded-full border border-graphite text-white hover:border-teal hover:text-teal">
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>

      <div
        ref={track}
        role="region"
        aria-roledescription="carousel"
        aria-label={`${data.client} ${data.platform} posts`}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") { e.preventDefault(); scroll(1); }
          else if (e.key === "ArrowLeft") { e.preventDefault(); scroll(-1); }
        }}
        className="mt-8 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-6 [scrollbar-color:var(--color-graphite)_transparent]"
      >
        {posts.map((p) => {
          const expanded = !!open[p.id];
          return (
            <article
              key={p.id}
              aria-label={`${label(p.group)} post, ${fmtDate(p.date)}`}
              className="flex w-[86vw] max-w-[380px] shrink-0 snap-start flex-col overflow-hidden rounded-lg bg-white text-[#050505] shadow-[0_10px_40px_rgb(0_0_0/0.35)]"
              style={{ fontFamily: "system-ui, -apple-system, 'Segoe UI', Helvetica, Arial, sans-serif" }}
            >
              {/* Header */}
              <header className="flex items-center gap-3 px-4 pt-4">
                <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#1877f2] text-sm font-bold text-white">
                  {initials(data.client)}
                </span>
                <div className="min-w-0 flex-1 leading-tight">
                  <p className="truncate text-[15px] font-semibold">{data.pageName}</p>
                  <p className="text-[13px] text-[#65676b]">
                    <time dateTime={p.date}>{fmtDate(p.date)}</time> · <span aria-hidden="true">🌐</span>
                  </p>
                </div>
                <span className="rounded-full bg-[#e7f3ff] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-[#1877f2]">
                  {label(p.group)}
                </span>
              </header>

              {/* Copy */}
              <div className="px-4 pt-3 text-[15px] leading-[1.4]">
                <p className={`whitespace-pre-line break-words ${expanded ? "" : "line-clamp-4"}`}>{p.copy}</p>
                {p.copy.length > 180 && (
                  <button
                    type="button"
                    onClick={() => setOpen((o) => ({ ...o, [p.id]: !expanded }))}
                    className="-mb-2 py-2 text-[15px] font-semibold text-[#65676b] hover:underline"
                    aria-expanded={expanded}
                  >
                    {expanded ? "See less" : "See more"}
                  </button>
                )}
              </div>

              {/* Creative */}
              <div className="relative mt-3 aspect-square w-full bg-[#f0f2f5]">
                {p.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.image} alt={`${data.client} ${p.format.toLowerCase()} post creative`} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
                ) : (
                  <div className="absolute inset-0 grid place-items-center text-sm text-[#65676b]">Creative coming soon</div>
                )}
                {p.format === "Video" && (
                  <span className="absolute left-3 top-3 rounded bg-black/70 px-2 py-1 text-xs font-semibold text-white">▶ Video</span>
                )}
              </div>

              {data.showStats !== false && (
                <>
                  {/* Engagement */}
                  <div className="flex items-center justify-between px-4 py-2.5 text-[14px] text-[#65676b]">
                    <span className="flex items-center gap-1.5">
                      <span aria-hidden="true" className="flex -space-x-1">
                        <span className="grid h-[18px] w-[18px] place-items-center rounded-full bg-[#1877f2] text-[10px] ring-2 ring-white">👍</span>
                        <span className="grid h-[18px] w-[18px] place-items-center rounded-full bg-[#f33e58] text-[10px] ring-2 ring-white">❤️</span>
                      </span>
                      {fmt(p.reactions)}
                      <span className="sr-only"> reactions</span>
                    </span>
                    <span>
                      {fmt(p.comments)} comment{p.comments === 1 ? "" : "s"} · {fmt(p.shares)} share{p.shares === 1 ? "" : "s"}
                    </span>
                  </div>

                  {/* Results */}
                  <dl className="grid grid-cols-2 border-t border-[#ced0d4] text-center">
                    <div className="border-r border-[#ced0d4] py-3">
                      <dt className="text-[11px] font-semibold uppercase tracking-wide text-[#65676b]">Views</dt>
                      <dd className="text-lg font-bold">{fmt(p.views)}</dd>
                    </div>
                    <div className="py-3">
                      <dt className="text-[11px] font-semibold uppercase tracking-wide text-[#65676b]">{p.clicks !== null ? "Clicks" : p.viewers ? "Viewers" : "Interactions"}</dt>
                      <dd className="text-lg font-bold">{fmt(p.clicks ?? (p.viewers || p.interactions || 0))}</dd>
                    </div>
                  </dl>
                </>
              )}
              <a
                href={p.permalink}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-auto block border-t border-[#ced0d4] py-3 text-center text-[14px] font-semibold text-[#1877f2] hover:bg-[#f0f2f5]"
              >
                View on Facebook ↗
              </a>
            </article>
          );
        })}
      </div>
    </div>
  );
}
