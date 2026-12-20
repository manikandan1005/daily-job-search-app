import Link from "next/link";
export default function Navbar() {
  return (
    <header className="border-b border-border bg-bg">
      <nav className="portal row mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
        <Link
          className="mr-auto font-extrabold text-2xl tracking-tight"
          href="/"
        >
          Daily<span className="text-primary">Jobs</span>
        </Link>
        <Link href="/about">About</Link>
        <Link href="/job" className="cta">
          Explore jobs
        </Link>
      </nav>
    </header>
  );
}
