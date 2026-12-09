"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { apps } from "@/apps/registry";

export default function AppHeader() {
  const pathname = usePathname();
  const current = apps.find((a) => pathname.startsWith(`/apps/${a.slug}`));

  return (
    <header className="border-b border-white/10 bg-zinc-950 text-zinc-100">
      <nav className="flex h-12 items-center gap-2 px-[clamp(16px,4vw,32px)] text-sm">
        <Link href="/" className="font-semibold">
          Mini Apps
        </Link>
        {current && (
          <>
            <span className="text-zinc-600">/</span>
            <span className="truncate text-zinc-400">{current.name}</span>
          </>
        )}
        <ul className="ml-auto flex gap-1">
          {apps.map((a) => (
            <li key={a.slug}>
              <Link
                href={`/apps/${a.slug}`}
                aria-current={a === current ? "page" : undefined}
                className={`rounded-md px-2.5 py-1.5 transition-colors ${
                  a === current ? "bg-white/10 text-white" : "text-zinc-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <span aria-hidden className="mr-1.5">{a.emoji}</span>
                {a.name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
