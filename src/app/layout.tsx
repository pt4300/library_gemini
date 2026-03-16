import type { Metadata } from 'next';
import { IBM_Plex_Mono, Orbitron } from 'next/font/google';
import { Providers } from '@/components/providers';
import './globals.css';

const ibmPlexMono = IBM_Plex_Mono({
  variable: '--font-ibm-plex-mono',
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  display: 'swap',
});

const orbitron = Orbitron({
  variable: '--font-orbitron',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800', '900'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'NEXUS Library — University Library System',
  description:
    'University library management system with catalog browsing, borrowing, and administration.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${ibmPlexMono.variable} ${orbitron.variable}`}>
      <body className="cf-scanlines cf-crt-flicker">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
