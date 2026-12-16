"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import {
  LayoutDashboard,
  Scissors,
  FolderTree,
  Images,
  Users,
  MessageSquareQuote,
  Newspaper,
  Inbox,
  Settings,
  ShieldCheck,
  History,
  Camera,
  Megaphone,
  LogOut,
  Menu,
  X,
  ExternalLink,
  KeyRound,
} from "lucide-react";
import { signOut } from "@/app/admin/_actions/auth";
import { cn } from "@/lib/cn";

type NavItem = { href: string; label: string; icon: typeof LayoutDashboard; ownerOnly?: boolean };
const NAV: Array<{ title: string; items: NavItem[] }> = [
  { title: "", items: [{ href: "/admin", label: "Panoramica", icon: LayoutDashboard }] },
  {
    title: "Contenuti",
    items: [
      { href: "/admin/services", label: "Servizi", icon: Scissors },
      { href: "/admin/categories", label: "Categorie", icon: FolderTree },
      { href: "/admin/gallery", label: "Galleria", icon: Images },
      { href: "/admin/team", label: "Team", icon: Users },
      { href: "/admin/testimonials", label: "Recensioni", icon: MessageSquareQuote },
      { href: "/admin/journal", label: "Journal", icon: Newspaper },
      { href: "/admin/instagram", label: "Instagram", icon: Camera },
      { href: "/admin/promotions", label: "In evidenza", icon: Megaphone },
    ],
  },
  { title: "Clienti", items: [{ href: "/admin/enquiries", label: "Richieste", icon: Inbox }] },
  {
    title: "Sistema",
    items: [
      { href: "/admin/settings", label: "Impostazioni sito", icon: Settings },
      { href: "/admin/users", label: "Utenti", icon: ShieldCheck, ownerOnly: true },
      { href: "/admin/activity", label: "Registro attività", icon: History, ownerOnly: true },
      { href: "/admin/account", label: "Il mio account", icon: KeyRound },
    ],
  },
];

export function AdminShell({
  user,
  newEnquiries,
  children,
}: {
  user: { email: string; fullName: string | null; role: "owner" | "editor" };
  newEnquiries: number;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(`${href}/`));

  const nav = (
    <nav aria-label="Amministrazione" className="flex-1 space-y-7 overflow-y-auto px-3 py-6">
      {NAV.map((group) => (
        <div key={group.title || "main"}>
          {group.title ? <p className="mb-2 px-3 text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-ivory/45">{group.title}</p> : null}
          <ul className="space-y-0.5">
            {group.items
              .filter((i) => !i.ownerOnly || user.role === "owner")
              .map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setOpen(false)}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex items-center gap-3 rounded-sm px-3 py-2 text-sm transition-colors",
                        active ? "bg-ivory/10 text-ivory" : "text-ivory/70 hover:bg-ivory/5 hover:text-ivory",
                      )}
                    >
                      <Icon aria-hidden="true" className="size-4 shrink-0" strokeWidth={1.5} />
                      <span className="flex-1">{item.label}</span>
                      {item.href === "/admin/enquiries" && newEnquiries > 0 ? (
                        <span className="rounded-full bg-champagne px-2 py-0.5 text-[0.65rem] font-semibold text-espresso" aria-label={`${newEnquiries} nuove`}>
                          {newEnquiries}
                        </span>
                      ) : null}
                    </Link>
                  </li>
                );
              })}
          </ul>
        </div>
      ))}
    </nav>
  );

  const footer = (
    <div className="border-t border-ivory/10 p-4">
      <p className="truncate text-sm text-ivory">{user.fullName ?? user.email}</p>
      <p className="truncate text-xs text-ivory/55">
        {user.role === "owner" ? "Titolare" : "Editor"} · {user.email}
      </p>
      <div className="mt-3 flex gap-2">
        <Link href="/" target="_blank" className="flex flex-1 items-center justify-center gap-1.5 border border-ivory/20 px-2 py-1.5 text-xs text-ivory/80 hover:text-ivory">
          <ExternalLink aria-hidden="true" className="size-3.5" /> Sito
        </Link>
        <form action={signOut} className="flex-1">
          <button type="submit" className="flex w-full items-center justify-center gap-1.5 border border-ivory/20 px-2 py-1.5 text-xs text-ivory/80 hover:text-ivory">
            <LogOut aria-hidden="true" className="size-3.5" /> Esci
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <div className="min-h-dvh bg-[#FAF7F2] lg:grid lg:grid-cols-[16rem_1fr]">
      <aside className="on-dark sticky top-0 hidden h-dvh flex-col bg-espresso lg:flex">
        <div className="px-6 pb-2 pt-6">
          <p className="font-display text-xl text-ivory">
            La Grande <em>Bellezza</em>
          </p>
          <p className="text-[0.58rem] font-semibold uppercase tracking-[0.3em] text-champagne-light">Area riservata</p>
        </div>
        {nav}
        {footer}
      </aside>

      <div className="on-dark sticky top-0 z-40 flex items-center justify-between bg-espresso px-4 py-3 lg:hidden">
        <p className="font-display text-lg text-ivory">
          La Grande <em>Bellezza</em>
        </p>
        <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls="admin-mobile-nav" className="flex h-10 w-10 items-center justify-center text-ivory" aria-label={open ? "Chiudi menu" : "Apri menu"}>
          {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
      </div>
      {open ? (
        <div id="admin-mobile-nav" className="on-dark fixed inset-0 top-[3.5rem] z-30 flex flex-col bg-espresso lg:hidden">
          {nav}
          {footer}
        </div>
      ) : null}

      <div className="min-w-0">{children}</div>
    </div>
  );
}
