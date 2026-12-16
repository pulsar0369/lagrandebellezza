import type { Metadata } from "next";
import Link from "next/link";
import { getSiteSettings, getTeamMembers } from "@/lib/data/public";
import { buildMetadata } from "@/lib/seo/metadata";
import { resolveFreshaUrl } from "@/lib/booking/fresha";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { ImageFrame } from "@/components/ui/image-frame";
import { Paragraphs } from "@/components/ui/markdown";
import { Reveal, RevealImage } from "@/components/ui/reveal";
import { BookingCta } from "@/components/home/booking-cta";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return buildMetadata({ settings, title: "Il salone", description: settings.resolved.aboutIntro, path: "/about" });
}

const pillars = [
  { n: "I", title: "La consulenza", text: "Ogni appuntamento inizia con un dialogo: analisi del capello, delle abitudini e dei desideri, per una proposta realistica e personale." },
  { n: "II", title: "L’approccio", text: "Tecnica e sensibilità estetica lavorano insieme. Nessuna formula standard: ogni risultato è costruito su di te." },
  { n: "III", title: "L’ambiente", text: "Uno spazio luminoso e raccolto, pensato per farti stare bene e dedicarti un tempo tutto tuo." },
];

export default async function AboutPage() {
  const [settings, team] = await Promise.all([getSiteSettings(), getTeamMembers()]);
  const r = settings.resolved;
  const bookingUrl = resolveFreshaUrl({ settingsUrl: settings.fresha_booking_url });
  return (
    <>
      <section className="container-editorial pb-16 pt-32 sm:pt-40">
        <Breadcrumbs items={[{ name: "Il salone", path: "/about" }]} />
        <div className="mt-12 grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="eyebrow text-mocha">Il salone</p>
            <h1 className="mt-5 text-display-lg text-espresso">{r.aboutTitle}</h1>
          </div>
          <p className="self-end font-display text-2xl italic leading-snug text-espresso-soft lg:col-span-4 lg:col-start-9">{r.aboutIntro}</p>
        </div>
      </section>

      <RevealImage className="container-editorial">
        <ImageFrame src={settings.about_image_path} alt={settings.about_image_alt} sizes="100vw" priority className="aspect-[4/5] w-full sm:aspect-[16/9]" placeholderLabel="Foto degli interni in arrivo" />
      </RevealImage>

      <section className="container-editorial grid gap-12 py-24 sm:py-32 lg:grid-cols-12">
        <div className="lg:col-span-6 lg:col-start-4">
          <Paragraphs text={r.aboutBody} className="prose-editorial" />
        </div>
      </section>

      <section aria-labelledby="pillars-title" className="bg-sand/60 py-24 sm:py-32">
        <div className="container-editorial">
          <h2 id="pillars-title" className="max-w-2xl text-display-md text-espresso">
            {r.philosophyTitle}
          </h2>
          <ol className="mt-16 grid gap-12 md:grid-cols-3">
            {pillars.map((p, i) => (
              <Reveal as="li" key={p.n} delay={0.1 * i} className="border-t border-espresso/20 pt-8">
                <p className="font-display text-xl italic text-mocha">{p.n}</p>
                <h3 className="mt-4 font-display text-3xl text-espresso">{p.title}</h3>
                <p className="mt-4 leading-relaxed text-muted-strong">{p.text}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {team.length ? (
        <section className="container-editorial py-24 text-center sm:py-32">
          <p className="eyebrow text-mocha">Le persone</p>
          <h2 className="mx-auto mt-5 max-w-2xl text-display-md text-espresso">Dietro ogni risultato, un team.</h2>
          <Link href="/team" className="link-draw eyebrow mt-10 inline-block text-espresso">
            Conosci il team
          </Link>
        </section>
      ) : null}
      <BookingCta settings={settings} bookingUrl={bookingUrl} source="about-cta" />
    </>
  );
}
