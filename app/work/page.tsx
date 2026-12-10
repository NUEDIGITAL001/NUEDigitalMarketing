import { PageHero } from "@/components/page/PageHero";
import { CtaBand } from "@/components/page/Blocks";
import { JsonLd } from "@/components/page/JsonLd";
import { WorkGallery, type WorkClient } from "@/components/work/WorkGallery";
import { breadcrumbJsonLd } from "@/lib/seo";
import { pageMeta } from "@/lib/meta";
import fairportPediatrics from "@/content/work/fairport-pediatrics.json";
import ranchwoodAutoworks from "@/content/work/ranchwood-autoworks.json";
import bigVisualGroup from "@/content/work/big-visual-group.json";

const path = "/work/";
export const metadata = pageMeta({
  path,
  title: "Our Work · Social Media Portfolio · NÜE Digital",
  description: "Social media work by NÜE Digital: real posts, campaigns and results for clients across Rochester, NY and beyond.",
  // Draft: keep out of search until every client has approved being shown.
  noindex: true,
});

/** One JSON file per client in content/work. Add new clients to this list. */
const clients = [fairportPediatrics, bigVisualGroup, ranchwoodAutoworks] as unknown as WorkClient[];

export default function Page() {
  const crumbs = [{ name: "Home", path: "/" }, { name: "Our Work", path }];
  return (
    <>
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <PageHero
        crumbs={crumbs}
        eyebrow="Portfolio · Social media"
        title="Real posts. Real results."
        lead={<p>A look at the social media work we’ve created for clients, with the creative, the copy and the numbers each post earned.</p>}
      />
      <WorkGallery clients={clients} />
      <CtaBand source={path} title="Want social content that people actually engage with?" />
    </>
  );
}
