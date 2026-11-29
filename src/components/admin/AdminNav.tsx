import Link from "next/link";
import { NavLinks } from "@/components/NavLinks";

const links = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/tenants", label: "Tenants" },
  { href: "/admin/messages", label: "Messages" },
  { href: "/admin/lots", label: "Available lots" },
];

export function AdminNav() {
  return (
    <nav aria-label="Admin" className="flex flex-col gap-1">
      <NavLinks
        links={links}
        linkClass="rounded-md p-3 font-semibold text-paper no-underline hover:bg-timber-dark hover:text-paper"
        activeClass="bg-timber"
      />
      <Link
        href="/"
        target="_blank"
        className="rounded-md p-3 text-[#cfc5b4] no-underline hover:text-paper"
      >
        View public site ↗
      </Link>
    </nav>
  );
}
