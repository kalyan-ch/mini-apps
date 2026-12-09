import Link from "next/link";
import { apps } from "@/apps/registry";

export default function Home() {
  return (
    <div className="flex-1 bg-stone-50 text-stone-900">
      <div className="mx-auto max-w-5xl px-6 py-16">
        <p className="text-sm font-medium tracking-wide text-stone-500">Mini Apps</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight">Little tools, one place.</h1>
        <p className="mt-2 text-stone-500">Pick an app to get started.</p>
        <ul className="mt-10 grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-4">
          {apps.map((app) => (
            <li key={app.slug}>
              <Link
                href={`/apps/${app.slug}`}
                className="group flex h-full flex-col rounded-2xl border border-stone-200 bg-white p-6 transition hover:border-stone-400"
              >
                <span className="grid size-12 place-items-center rounded-xl bg-stone-100 text-2xl">{app.emoji}</span>
                <h2 className="mt-4 text-lg font-semibold">{app.name}</h2>
                <p className="mt-1 flex-1 text-sm text-stone-500">{app.description}</p>
                <span className="mt-4 text-sm font-medium">
                  Open <span className="inline-block transition-transform group-hover:translate-x-1">→</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
