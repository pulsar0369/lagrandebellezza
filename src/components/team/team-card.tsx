import { ImageFrame } from "@/components/ui/image-frame";
import type { TeamMember } from "@/lib/data/public";

export function TeamCard({ member, priority }: { member: TeamMember; priority?: boolean }) {
  return (
    <article className="group">
      <ImageFrame
        src={member.portrait_path}
        alt={member.portrait_alt ?? `Ritratto di ${member.full_name}`}
        sizes="(min-width: 1024px) 28vw, (min-width: 640px) 45vw, 90vw"
        priority={priority}
        className="aspect-[3/4]"
        imageClassName="grayscale-[25%] transition-[filter,transform] duration-[1.2s] ease-[var(--ease-editorial)] group-hover:scale-[1.03] group-hover:grayscale-0"
        placeholderLabel="Ritratto in arrivo"
      />
      <div className="mt-5 flex items-start justify-between gap-4">
        <div>
          <h3 className="font-display text-3xl leading-tight text-espresso">{member.full_name}</h3>
          {member.role_title ? <p className="eyebrow mt-2 text-mocha">{member.role_title}</p> : null}
        </div>
        {member.instagram_url ? (
          <a
            href={member.instagram_url}
            target="_blank"
            rel="noopener noreferrer"
            className="eyebrow shrink-0 pt-2 text-[0.6rem] text-muted-strong underline-offset-4 hover:text-espresso hover:underline"
            aria-label={`Instagram di ${member.full_name}`}
          >
            Instagram
          </a>
        ) : null}
      </div>
      {member.specialisations.length ? (
        <ul className="mt-4 flex flex-wrap gap-2" aria-label="Specializzazioni">
          {member.specialisations.map((s) => (
            <li key={s} className="border border-espresso/15 px-2.5 py-1 text-[0.7rem] text-espresso-soft">
              {s}
            </li>
          ))}
        </ul>
      ) : null}
    </article>
  );
}
