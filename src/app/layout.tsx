import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { PosProvider } from '@/contexts/PosContext';
import { Toaster } from '@/components/ui/toaster';
import { KeyboardProvider } from '@/contexts/KeyboardContext';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'DANMARKI - POS System',
  description: 'Point of Sale System for DANMARKI Restaurant',
  manifest: '/manifest.json',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr">
      <body className={inter.className}>
        <PosProvider>
          <KeyboardProvider>
            {children}
            <Toaster />
          </KeyboardProvider>
        </PosProvider>
      </body>
    </html>
  );
}