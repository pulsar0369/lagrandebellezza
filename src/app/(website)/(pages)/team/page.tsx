import type { Metadata } from "next";
import { getSiteSettings, getTeamMembers } from "@/lib/data/public";
import { buildMetadata } from "@/lib/seo/metadata";
import { resolveFreshaUrl } from "@/lib/booking/fresha";
import { PageIntro } from "@/components/layout/breadcrumbs";
import { TeamCard } from "@/components/team/team-card";
import { Reveal } from "@/components/ui/reveal";
import { Paragraphs } from "@/components/ui/markdown";
import { BookingCta } from "@/components/home/booking-cta";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return buildMetadata({ settings, title: "Il team", description: "Conosci le professioniste e i professionisti di La Grande Bellezza Hair & Beauty ad Arese.", path: "/team" });
}

export default async function TeamPage() {
  const [settings, members] = await Promise.all([getSiteSettings(), getTeamMembers()]);
  const bookingUrl = resolveFreshaUrl({ settingsUrl: settings.fresha_booking_url });
  return (
    <>
      <PageIntro breadcrumbs={[{ name: "Team", path: "/team" }]} eyebrow="Le persone" title="Il team" intro="Talento, formazione continua e una sensibilità estetica condivisa." />
      <section className="container-editorial pb-24 sm:pb-32">
        {members.length ? (
          <ul className="space-y-24 sm:space-y-32">
            {members.map((m, i) => (
              <Reveal as="li" key={m.id} className="grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
                <div id={m.slug} className={`scroll-mt-24 lg:col-span-5 ${i % 2 ? "lg:order-2 lg:col-start-8" : ""}`}>
                  <TeamCard member={m} priority={i === 0} />
                </div>
                {m.bio ? (
                  <div className={`lg:col-span-6 ${i % 2 ? "lg:order-1 lg:col-start-1" : "lg:col-start-7"}`}>
                    <Paragraphs text={m.bio} className="prose-editorial" />
                  </div>
                ) : null}
              </Reveal>
            ))}
          </ul>
        ) : (
          <p className="max-w-xl border-t border-espresso/15 pt-12 text-lg text-muted-strong">Le presentazioni del team sono in preparazione.</p>
        )}
      </section>
      <BookingCta settings={settings} bookingUrl={bookingUrl} source="team-cta" />
    </>
  );
}
