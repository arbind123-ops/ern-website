"use client";
import Link from "next/link";
import { useSession } from "@/lib/account/session";

export function AccountChip({ href, signInLabel }: { href: string; signInLabel: string }) {
  const { user } = useSession();
  return (
    <Link href={href} className="flex h-9 items-center gap-2 rounded-lg border border-stroke px-3 text-sm text-mid hover:text-hi">
      {user ? (
        <>
          <span className="flex size-6 items-center justify-center rounded-full bg-crimson text-[11px] font-semibold text-white">{user.name.slice(0, 1).toUpperCase()}</span>
          <span className="hidden max-w-28 truncate sm:inline">{user.name.split(" ")[0]}</span>
        </>
      ) : (
        signInLabel
      )}
    </Link>
  );
}
