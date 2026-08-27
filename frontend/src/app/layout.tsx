import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'SIMPONI DTEO - E-Showcase',
  description: 'Sistem Monitoring Project Based Learning dan Innovation Showcase - Departemen Teknik Elektro Otomasi',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className="min-h-screen bg-surface-muted">
        {children}
      </body>
    </html>
  );
}
