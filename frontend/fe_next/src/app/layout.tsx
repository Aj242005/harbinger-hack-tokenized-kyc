import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { KycProvider } from './context/KycContext';

import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Sui KYC Verification",
  description: "Secure KYC verification system built on Sui blockchain",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <KycProvider> 
          <main className="min-h-screen bg-gray-50">
            {children}
          </main>
        </KycProvider>
      </body>
    </html>
  );
}
