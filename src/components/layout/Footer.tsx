import Link from 'next/link';

export function Footer() {
  return (
    <footer className="mt-auto border-t border-[rgba(255,255,255,0.06)] bg-[#0E1322]/50 py-6">
      <div className="container mx-auto flex justify-between px-4 text-sm text-[#9AA4B2]">
        <span>&#169; {new Date().getFullYear()} AIHub. AI Agents Discovery Platform.</span>
        <Link href="/about" className="hover:text-[#F5F7FA]">
          About
        </Link>
      </div>
    </footer>
  );
}
