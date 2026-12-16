import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { TeamCard } from "@/components/team/team-card";
import type { TeamMember } from "@/lib/data/public";

export function TeamPreview({ members }: { members: TeamMember[] }) {
  return (
    <section aria-labelledby="team-title" className="py-24 sm:py-32 lg:py-40">
      <div className="container-editorial">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <Reveal>
            <p className="flex items-center gap-4">
              <span className="section-index">05</span>
              <span className="eyebrow text-mocha">Le persone</span>
            </p>
            <h2 id="team-title" className="mt-6 max-w-2xl text-display-md text-espresso">
              Mani esperte, <em className="font-light">sguardo attento.</em>
            </h2>
          </Reveal>
          <Link href="/team" className="link-draw eyebrow inline-flex items-center gap-3 self-start text-espresso lg:self-auto">
            Conosci il team <ArrowRight aria-hidden="true" className="size-4" strokeWidth={1.25} />
          </Link>
        </div>
        <ul className="mt-16 grid gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
          {members.slice(0, 3).map((m, i) => (
            <Reveal as="li" key={m.id} delay={0.1 * i} className={i === 1 ? "lg:mt-20" : undefined}>
              <TeamCard member={m} />
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
