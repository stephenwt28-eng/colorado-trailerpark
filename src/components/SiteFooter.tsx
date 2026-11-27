import Link from "next/link";
import { site } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer id="contact" className="border-t border-line bg-sand">
      <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-8 px-6 py-9">
        <div>
          <p className="font-display text-xl font-bold">{site.name}</p>
          <p className="mt-1">
            {site.street}
            <br />
            {site.cityStateZip}
          </p>
        </div>
        <div>
          <p className="font-bold">Management</p>
          <p className="mt-1">
            Phone: {site.phone}
            <br />
            Email: {site.email}
          </p>
        </div>
        <div className="self-end">
          <Link href="/admin" className="text-base">
            Manager login
          </Link>
        </div>
      </div>
    </footer>
  );
}
