import Link from "next/link";
import type { Promotion } from "@/lib/data/public";

export function PromotionBand({ promotion }: { promotion: Promotion }) {
  const external = promotion.cta_url?.startsWith("https://");
  return (
    <aside aria-label="In evidenza" className="border-b border-sand bg-ivory-deep">
      <div className="container-editorial flex flex-col gap-3 py-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-espresso">
          <span className="eyebrow mr-3 text-mocha">In evidenza</span>
          <span className="font-display text-xl">{promotion.title}</span>
          {promotion.body ? <span className="ml-2 text-muted-strong">— {promotion.body}</span> : null}
        </p>
        {promotion.cta_url && promotion.cta_label ? (
          external ? (
            <a href={promotion.cta_url} target="_blank" rel="noopener noreferrer" className="link-draw eyebrow shrink-0 text-espresso">
              {promotion.cta_label}
            </a>
          ) : (
            <Link href={promotion.cta_url} className="link-draw eyebrow shrink-0 text-espresso">
              {promotion.cta_label}
            </Link>
          )
        ) : null}
      </div>
    </aside>
  );
}
