-- =============================================================================
-- LOCAL DEVELOPMENT SEED — runs on `supabase db reset` only.
-- It is NOT applied to production by `supabase db push`.
--
-- Contains only the initial service *areas* named in the project brief so the
-- local site has structure to render. No prices, durations, people, reviews,
-- photos or contact details are seeded: those must come from the owner.
-- =============================================================================

insert into public.service_categories (slug, name, description, display_order, status) values
  ('taglio-e-styling', 'Taglio e styling', 'Tagli pensati sulla forma del viso, sulla texture e sullo stile di vita.', 10, 'published'),
  ('colore-e-balayage', 'Colore e balayage', 'Colore su misura, dalle sfumature naturali alle trasformazioni più decise.', 20, 'published'),
  ('biondi', 'Trasformazioni bionde', 'Percorsi di schiaritura progettati con attenzione all''integrità del capello.', 30, 'published'),
  ('trattamenti', 'Trattamenti', 'Rituali per nutrire, rinforzare e ridare luce ai capelli.', 40, 'published'),
  ('consulenza', 'Consulenza personalizzata', 'Un confronto dedicato per definire insieme il percorso più adatto a te.', 50, 'published')
on conflict (slug) do nothing;

insert into public.services (category_id, slug, name, short_description, display_order, status, is_featured)
select c.id, v.slug, v.name, v.short_description, v.display_order, 'published', v.featured
from (values
  ('taglio-e-styling', 'taglio', 'Taglio', 'Un taglio costruito su di te, studiato per durare e per essere facile da gestire ogni giorno.', 10, true),
  ('colore-e-balayage', 'balayage', 'Balayage', 'Luce dipinta a mano per un risultato naturale e sfumato.', 20, true),
  ('biondi', 'biondo', 'Trasformazioni bionde', 'Schiariture progressive e tonalizzazioni per biondi luminosi.', 30, true),
  ('trattamenti', 'trattamenti', 'Trattamenti', 'Trattamenti mirati per la salute e la brillantezza dei capelli.', 40, true),
  ('consulenza', 'consulenza', 'Consulenza', 'Analisi del capello e definizione del percorso più adatto.', 50, false)
) as v(cat, slug, name, short_description, display_order, featured)
join public.service_categories c on c.slug = v.cat
on conflict (slug) do nothing;

insert into public.blog_categories (slug, name, display_order) values
  ('cura-dei-capelli', 'Cura dei capelli', 10),
  ('colore', 'Colore', 20),
  ('tendenze', 'Tendenze', 30)
on conflict (slug) do nothing;
