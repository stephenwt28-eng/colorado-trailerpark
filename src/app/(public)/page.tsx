import Image from "next/image";
import Link from "next/link";
import { BurroMark } from "@/components/BurroMark";
import { PickaxeMark, StreetMark } from "@/components/HeritageIcons";
import { MountainSilhouette } from "@/components/MountainSilhouette";
import { formatDate, byLotNumber } from "@/lib/format";
import { heritagePhotos, site } from "@/lib/site";
import { createPublicClient } from "@/lib/supabase/public";
import type { Lot, Message } from "@/lib/types";

// Parallel to heritagePhotos in site.ts: a stand-in icon for each photo
// slot until real historical photos are set.
const heritageIcons = [PickaxeMark, BurroMark, StreetMark];

// Always fetch fresh data, so new announcements and lots show up right away.
export const dynamic = "force-dynamic";

export default async function HomePage() {
  const supabase = createPublicClient();
  const [lotsResult, newsResult] = await Promise.all([
    supabase.from("lots").select("*").eq("is_available", true),
    supabase
      .from("messages")
      .select("*")
      .eq("is_announcement", true)
      .order("created_at", { ascending: false })
      .limit(3),
  ]);
  const lots = ((lotsResult.data ?? []) as Lot[]).sort(byLotNumber);
  const news = (newsResult.data ?? []) as Message[];

  return (
    <main>
      {/* Hero */}
      <section className="mx-auto max-w-6xl px-6 pt-8">
        <div className="relative flex h-[460px] items-end overflow-hidden bg-[#cfc5b4]">
          {site.heroPhoto ? (
            <Image
              src={site.heroPhoto}
              alt="The view from 211 Monroe"
              fill
              priority
              sizes="(max-width: 1152px) 100vw, 1104px"
              className="object-cover"
            />
          ) : (
            <MountainSilhouette className="absolute inset-0 h-full w-full" />
          )}
          <div className="relative w-full bg-ink/85 p-8 text-paper sm:p-10">
            <p className="text-sm tracking-[0.16em] text-sand uppercase">
              Mobile home park · {site.street}
            </p>
            <h1 className="font-display text-4xl leading-tight font-bold sm:text-6xl">
              Welcome to 211 Monroe
            </h1>
            <p className="mt-3 max-w-2xl text-xl">
              News, park rules, lease documents and Colorado resident notices for the
              people who live here.
            </p>
          </div>
        </div>
      </section>

      {/* Lot availability */}
      <section aria-labelledby="lots-heading" className="mx-auto max-w-6xl px-6 pt-7">
        <div className="border-2 border-timber bg-card px-7 py-6">
          <h2 id="lots-heading" className="section-title">
            Lot availability
          </h2>
          {lots.length === 0 ? (
            <p className="mt-1">
              There are no available lots at this time. A lot is only available if it is
              posted on this website.
            </p>
          ) : (
            <>
              <p className="mt-1">These lots are available now:</p>
              <ul className="mt-3 flex flex-col gap-2">
                {lots.map((lot) => (
                  <li key={lot.id}>
                    <strong>Lot {lot.lot_number}</strong>
                    {lot.details ? ` · ${lot.details}` : ""}
                  </li>
                ))}
              </ul>
              <p className="mt-3">
                Contact management to ask about a lot:{" "}
                {site.contacts.map((c, i) => (
                  <span key={c.name}>
                    {i > 0 ? " · " : ""}
                    {c.name} {c.phone}
                  </span>
                ))}
              </p>
            </>
          )}
        </div>
      </section>

      {/* Latest announcements */}
      <section aria-labelledby="news-heading" className="mx-auto max-w-6xl px-6 pt-14">
        <div className="flex flex-wrap items-baseline justify-between gap-3 border-b-2 border-ink pb-2.5">
          <h2 id="news-heading" className="font-display text-4xl font-bold">
            Announcements
          </h2>
          <Link href="/announcements" className="font-semibold">
            See all announcements
          </Link>
        </div>
        {news.length === 0 ? (
          <p className="mt-6 text-muted">No announcements right now.</p>
        ) : (
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {news.map((item) => (
              <article key={item.id} className="card p-5">
                <p className="text-sm font-semibold text-muted">
                  {formatDate(item.created_at)}
                </p>
                <h3 className="mt-1.5 font-display text-xl font-bold">{item.subject}</h3>
                <p className="mt-2 line-clamp-3">{item.body}</p>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Resident links */}
      <section
        aria-labelledby="residents-heading"
        className="mx-auto max-w-6xl px-6 pt-14"
      >
        <h2
          id="residents-heading"
          className="border-b-2 border-ink pb-2.5 font-display text-4xl font-bold"
        >
          For residents
        </h2>
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          <Link
            href="/lease-and-rules"
            className="card flex flex-col gap-2 p-6 text-ink no-underline hover:border-timber hover:text-ink"
          >
            <span className="font-display text-2xl font-bold">Lease &amp; Rules</span>
            <span>Read or download the park lease and the rules and regulations.</span>
          </Link>
          <Link
            href="/state-notices"
            className="card flex flex-col gap-2 p-6 text-ink no-underline hover:border-timber hover:text-ink"
          >
            <span className="font-display text-2xl font-bold">
              Colorado State Notices
            </span>
            <span>
              Your rights under the Mobile Home Park Act, in English and Spanish.
            </span>
          </Link>
          <a
            href="#contact"
            className="card flex flex-col gap-2 p-6 text-ink no-underline hover:border-timber hover:text-ink"
          >
            <span className="font-display text-2xl font-bold">Contact management</span>
            <span>
              {site.contacts.map((c) => (
                <span key={c.name} className="block">
                  {c.name}: {c.phone}
                </span>
              ))}
            </span>
          </a>
        </div>
      </section>

      {/* Leadville heritage */}
      <section aria-labelledby="heritage-heading" className="mt-16 bg-ink text-paper">
        <div className="mx-auto max-w-6xl px-6 py-14">
          <div className="flex flex-wrap items-end justify-between gap-8">
            <div className="flex-1 basis-96">
              <p className="text-sm tracking-[0.16em] text-[#cfc5b4] uppercase">
                Leadville heritage
              </p>
              <h2
                id="heritage-heading"
                className="mt-1.5 font-display text-4xl font-bold"
              >
                Silver, miners and burros
              </h2>
            </div>
            <p className="flex-1 basis-96 text-sand">
              Leadville was founded in 1877 at the start of the Colorado Silver Boom. At
              10,152 feet it is one of the highest towns in America, and pack burros still
              race down Harrison Avenue every August during Boom Days.
            </p>
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {heritagePhotos.map((photo, i) => {
              const Icon = heritageIcons[i];
              return (
                <figure key={photo.label}>
                  <div className="relative flex h-56 items-center justify-center overflow-hidden bg-muted p-3 text-center text-sm">
                    {photo.src ? (
                      <Image
                        src={photo.src}
                        alt={photo.label}
                        fill
                        sizes="(max-width: 768px) 100vw, 360px"
                        className="object-cover sepia-[.35]"
                      />
                    ) : (
                      <Icon className="h-20 w-28 text-[#cfc5b4]" />
                    )}
                  </div>
                  <figcaption className="mt-2 text-sm text-[#cfc5b4]">
                    {photo.caption}
                  </figcaption>
                </figure>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}
