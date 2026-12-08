import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, Spline_Sans_Mono } from 'next/font/google';
import './globals.css';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

const splineSansMono = Spline_Sans_Mono({
  subsets: ['latin'],
  weight: ['500', '600'],
  variable: '--font-spline-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'DairyFlow — Smart Milk Collection & Khata',
  description: 'Smart Milk Collection, Farmer Passbook, Khata & Billing Settlement for Dairy Centers.',
  openGraph: {
    title: 'DairyFlow — Smart Milk Collection & Khata',
    description: 'Smart Milk Collection, Farmer Passbook, Khata & Billing Settlement for Dairy Centers.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'DairyFlow — Smart Milk Collection & Khata',
    description: 'Smart Milk Collection, Farmer Passbook, Khata & Billing Settlement for Dairy Centers.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${plusJakartaSans.variable} ${splineSansMono.variable}`}>
      <head>
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap"
          rel="stylesheet"
        />
      </head>
      <body suppressHydrationWarning className="bg-background text-on-surface font-body antialiased selection:bg-primary-container selection:text-on-primary-container">
        {children}
      </body>
    </html>
  );
}
