import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="border-t border-surface-border bg-white">
      <div className="container-main flex flex-col items-center justify-between gap-4 py-6 sm:flex-row">
        <p className="text-sm font-bold tracking-tight text-primary">SIMPONI DTEO</p>
        <nav className="flex items-center gap-6">
          <Link href="#" className="text-sm text-primary hover:underline">Instagram</Link>
          <Link href="#" className="text-sm text-primary hover:underline">LinkedIn</Link>
          <Link href="#" className="text-sm text-primary hover:underline">YouTube</Link>
          <Link href="#" className="text-sm text-primary hover:underline">Contact Us</Link>
        </nav>
        <p className="text-xs text-gray-500">
          &copy; 2026 Department of Electrical Automation Engineering. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
