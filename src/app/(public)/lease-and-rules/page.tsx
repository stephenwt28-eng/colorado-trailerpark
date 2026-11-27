import type { Metadata } from "next";
import { documents } from "@/lib/site";

export const metadata: Metadata = { title: "Lease & Rules" };

export default function LeaseAndRulesPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <h1 className="page-title">Lease &amp; Rules</h1>
      <p className="mt-2 text-muted">
        Open a document to read it, or download it to keep a copy.
      </p>

      <ul className="mt-8 flex flex-col gap-5">
        {documents.map((doc) => (
          <li
            key={doc.href}
            className="card flex flex-wrap items-center justify-between gap-4 p-6"
          >
            <div>
              <h2 className="section-title">{doc.title}</h2>
              <p className="mt-1">{doc.description}</p>
            </div>
            {doc.ready ? (
              <a href={doc.href} target="_blank" rel="noopener" className="btn-primary">
                Open PDF
              </a>
            ) : (
              <span className="rounded-md bg-sand px-4 py-2 font-semibold">
                Coming soon
              </span>
            )}
          </li>
        ))}
      </ul>
    </main>
  );
}
