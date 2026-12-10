import Link from "next/link";
export default function NotFound() {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center py-16 text-center">
      <div className="font-mono text-6xl font-bold text-crimson">404</div>
      <p className="mt-3 text-mid">Offside. This page isn&apos;t on the pitch.</p>
      <Link href="/" className="mt-6 text-cyan hover:underline">ERN home →</Link>
    </div>
  );
}
