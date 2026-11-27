import type { Metadata } from "next";
import { stateLinks } from "@/lib/site";

export const metadata: Metadata = { title: "Colorado State Notices" };

export default function StateNoticesPage() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <p className="text-sm tracking-[0.16em] text-muted uppercase">
        Required by Colorado law
      </p>
      <h1 className="mt-1.5 page-title sm:text-5xl">Colorado State Notices</h1>
      <p className="mt-4 max-w-3xl">
        Colorado&apos;s Mobile Home Park Act gives home owners and residents specific
        rights. The State updates the official notice every year, so these links go
        straight to the Colorado Division of Housing. You always see the current version.
      </p>

      <h2 className="mt-10 border-b-2 border-ink pb-2 section-title">
        Notice of Home Owner and Resident Rights
      </h2>
      <div className="mt-5 grid gap-5 md:grid-cols-2">
        <a
          href={stateLinks.rightsNotice}
          target="_blank"
          rel="noopener"
          className="card flex gap-4 p-6 text-ink no-underline hover:border-timber hover:text-ink"
        >
          <span className="flex size-13 flex-none items-center justify-center rounded-lg bg-timber font-display text-xl font-bold text-paper">
            EN
          </span>
          <span className="flex flex-col gap-1">
            <span className="font-display text-xl font-bold">English</span>
            <span>Current notice from the Colorado Division of Housing.</span>
            <span className="font-semibold text-timber">
              Open on the State&apos;s website ↗
            </span>
          </span>
        </a>
        <a
          href={stateLinks.rightsNotice}
          target="_blank"
          rel="noopener"
          lang="es"
          className="card flex gap-4 p-6 text-ink no-underline hover:border-timber hover:text-ink"
        >
          <span className="flex size-13 flex-none items-center justify-center rounded-lg bg-timber font-display text-xl font-bold text-paper">
            ES
          </span>
          <span className="flex flex-col gap-1">
            <span className="font-display text-xl font-bold">Español</span>
            <span>
              En el sitio del Estado, elija &quot;Spanish&quot; en el menú &quot;Select
              Language&quot;.
            </span>
            <span className="font-semibold text-timber">Abrir el sitio del Estado ↗</span>
          </span>
        </a>
      </div>

      <h2 className="mt-12 border-b-2 border-ink pb-2 section-title">
        More from the State of Colorado
      </h2>
      <ul>
        <StateLink
          title="Resident rights and responsibilities"
          description="What the law requires of residents and of park management."
          href={stateLinks.residentRights}
          linkText="Division of Housing ↗"
        />
        <StateLink
          title="File a complaint (Dispute Resolution and Enforcement Program)"
          description="How residents can report a possible violation of the Mobile Home Park Act."
          href={stateLinks.fileComplaint}
          linkText="Complaint form ↗"
        />
        <StateLink
          title="Mobile Home Park Oversight Program"
          description={`Phone ${stateLinks.divisionPhone} (toll-free) · ${stateLinks.divisionEmail}`}
          href={stateLinks.mobileHomeParks}
          linkText="Program website ↗"
        />
      </ul>

      <div className="mt-10 max-w-3xl rounded-xl bg-sand px-6 py-5">
        <p>
          <strong>Printed copies are posted in the park.</strong> This page is an extra
          place to find them. It does not replace the printed notice.
        </p>
      </div>
    </main>
  );
}

function StateLink({
  title,
  description,
  href,
  linkText,
}: {
  title: string;
  description: string;
  href: string;
  linkText: string;
}) {
  return (
    <li className="flex flex-wrap justify-between gap-3 border-b border-line py-4">
      <span>
        <strong>{title}</strong>
        <br />
        <span className="text-muted">{description}</span>
      </span>
      <a href={href} target="_blank" rel="noopener" className="self-center font-semibold">
        {linkText}
      </a>
    </li>
  );
}
