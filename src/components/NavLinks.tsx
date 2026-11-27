"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type NavLink = { href: string; label: string };

// Highlights the link for the page you're on.
export function NavLinks({
  links,
  linkClass,
  activeClass,
}: {
  links: NavLink[];
  linkClass: string;
  activeClass: string;
}) {
  const pathname = usePathname();

  return (
    <>
      {links.map((link) => {
        const active =
          link.href === "/" || link.href === "/admin"
            ? pathname === link.href
            : pathname.startsWith(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={`${linkClass} ${active ? activeClass : ""}`}
          >
            {link.label}
          </Link>
        );
      })}
    </>
  );
}
