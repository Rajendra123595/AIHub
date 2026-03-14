import type { Metadata } from 'next';
import { ClerkProvider } from '@clerk/nextjs';
import { QueryProvider } from '@/components/providers/QueryProvider';
import { LayoutShell } from '@/components/layout/LayoutShell';
import './globals.css';

const clerkPublishableKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

export const metadata: Metadata = {
  title: 'AIHub - AI Agents Discovery Platform',
  description: 'Discover, search, and integrate AI agents. Powered by Gemini.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!clerkPublishableKey) {
    throw new Error(
      'Missing NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY. Add it to .env.local and restart the dev server.'
    );
  }

  return (
    <ClerkProvider publishableKey={clerkPublishableKey}>
      <QueryProvider>
        <html lang="en" className="dark">
          <body className="min-h-screen bg-slate-950 text-slate-100 antialiased">
            <LayoutShell>{children}</LayoutShell>
          </body>
        </html>
      </QueryProvider>
    </ClerkProvider>
  );
}
