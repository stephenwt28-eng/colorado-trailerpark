import Link from "next/link";
import { BurroMark } from "@/components/BurroMark";
import { NavLinks } from "@/components/NavLinks";

const links = [
  { href: "/", label: "Home" },
  { href: "/announcements", label: "Announcements" },
  { href: "/lease-and-rules", label: "Lease & Rules" },
  { href: "/state-notices", label: "State Notices" },
];

export function SiteHeader() {
  return (
    <header className="border-b border-line">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4">
        <Link
          href="/"
          className="flex items-center gap-3 text-ink no-underline hover:text-ink"
        >
          <BurroMark className="h-10 w-14 text-timber" />
          <span className="flex flex-col leading-tight">
            <span className="font-display text-3xl font-bold tracking-wide">
              211 MONROE
            </span>
            <span className="text-xs uppercase tracking-[0.14em] text-muted">
              Leadville, Colorado · 10,152 ft
            </span>
          </span>
        </Link>
        <nav aria-label="Main" className="flex flex-wrap gap-1.5">
          <NavLinks
            links={links}
            linkClass="rounded-md px-3.5 py-2.5 font-semibold text-ink no-underline hover:bg-sand hover:text-ink"
            activeClass="bg-sand"
          />
        </nav>
      </div>
    </header>
  );
}
