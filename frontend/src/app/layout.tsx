import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from 'react-hot-toast';
import AuthInitializer from '@/components/layout/AuthInitializer';

export const metadata: Metadata = {
  title: 'SREWS — Student Risk Management & Early Warning System',
  description: 'Predict, explain, and intervene on academic student risk with machine learning.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased font-sans bg-slate-50 text-slate-900 min-h-screen">
        <AuthInitializer />
        <Toaster position="top-right" />
        {children}
      </body>
    </html>
  );
}
