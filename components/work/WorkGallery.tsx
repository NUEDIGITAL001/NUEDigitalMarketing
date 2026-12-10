"use client";

import { useState } from "react";
import { SocialCarousel, type SocialClient } from "@/components/work/SocialCarousel";

export type WorkClient = SocialClient & {
  industry: string;
  blurb: string;
  summary: { posts: number; start: string; end: string };
  /** Optional headline facts; defaults to platform, post count, top reach and campaigns. */
  facts?: [string, string][];
};

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");

/**
 * Industry filter + one section per client. Every client renders on the
 * server ("All" is the default), so the page reads fine with JavaScript off.
 */
export function WorkGallery({ clients }: { clients: WorkClient[] }) {
  const industries = [...new Set(clients.map((c) => c.industry))];
  const [industry, setIndustry] = useState("all");
  const shown = industry === "all" ? clients : clients.filter((c) => c.industry === industry);

  return (
    <>
      <div className="border-b border-graphite bg-carbon">
        <div className="container-nue flex flex-wrap items-center gap-3 py-4">
          <span className="mono-data mr-2 text-titanium-light">Industry</span>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter work by industry">
            {["all", ...industries].map((i) => (
              <button
                key={i}
                type="button"
                aria-pressed={industry === i}
                onClick={() => setIndustry(i)}
                className={`ui-text rounded-full border px-4 py-2 transition-colors ${
                  industry === i
                    ? "border-teal bg-teal text-obsidian"
                    : "border-graphite text-concrete hover:border-titanium hover:text-white"
                }`}
              >
                {i === "all" ? "All industries" : i}
                <span className="ml-2 opacity-70">{i === "all" ? clients.length : clients.filter((c) => c.industry === i).length}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {shown.map((c) => {
        const slug = slugify(c.client);
        const top = [...c.posts].sort((a, b) => b.views - a.views)[0];
        const facts: [string, string][] = c.facts ?? [
          ["Platform", c.platform],
          ["Posts published", `${c.summary.posts}`],
          ["Top post reach", `${top.views.toLocaleString("en-US")} views`],
          ["Campaigns shown", `${c.groups.filter((g) => g.id !== "featured").length}`],
        ];
        return (
          <section key={c.client} id={slug} aria-labelledby={`${slug}-title`} className="relative isolate overflow-hidden border-b border-graphite bg-obsidian">
            <div className="container-nue section-m">
              <p className="eyebrow">Client · {c.industry}</p>
              <h2 id={`${slug}-title`} className="h2 mt-4">{c.client}</h2>
              <p className="body-l measure mt-5 text-concrete">{c.blurb}</p>
              <dl className="mt-8 grid grid-cols-2 gap-px bg-graphite lg:mt-10 lg:grid-cols-4">
                {facts.map(([k, v]) => (
                  <div key={k} className="bg-obsidian p-4 sm:p-6">
                    <dt className="mono-data text-teal">{k}</dt>
                    <dd className="mt-2 font-display text-xl text-white sm:text-2xl">{v}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-12">
                <SocialCarousel data={c} />
              </div>
            </div>
          </section>
        );
      })}
    </>
  );
}
