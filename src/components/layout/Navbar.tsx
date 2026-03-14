'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { SignInButton, UserButton, useUser } from '@clerk/nextjs';
import { motion } from 'framer-motion';
import { VoiceNav } from './VoiceNav';

interface NavbarProps {
  onMenuClick?: () => void;
}

export function Navbar({ onMenuClick }: NavbarProps) {
  const { isSignedIn } = useUser();
  const router = useRouter();

  return (
    <motion.header
      initial={{ y: -16, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className="sticky top-0 z-40 flex h-14 items-center gap-4 border-b border-[rgba(255,255,255,0.06)] bg-[#0E1322]/90 px-4 backdrop-blur-md md:px-6"
      suppressHydrationWarning
    >
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-800 hover:text-white md:hidden"
          aria-label="Open menu"
          suppressHydrationWarning
        >
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <span className="text-lg font-bold tracking-tight text-[#F5F7FA]">
            AI<span className="text-[#4F8CFF]">Hub</span>
          </span>
        </Link>
        <div className="hidden flex-1 max-w-md md:block">
          <button
            type="button"
            onClick={() => router.push('/search')}
            className="flex w-full items-center gap-2 rounded-lg border border-slate-700/80 bg-slate-800/50 px-3 py-2 text-sm text-slate-400 transition-colors hover:border-slate-600 hover:bg-slate-800 hover:text-slate-300"
            suppressHydrationWarning
          >
            <svg className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <span>Search agents...</span>
          </button>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <VoiceNav />
        {isSignedIn ? (
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.1 }}
          >
            <UserButton
              afterSignOutUrl="/"
              appearance={{
                elements: {
                  avatarBox: 'h-8 w-8 ring-1 ring-slate-700',
                },
              }}
            />
          </motion.div>
        ) : (
          <SignInButton mode="modal">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-indigo-500"
              suppressHydrationWarning
            >
              Sign in
            </motion.button>
          </SignInButton>
        )}
      </div>
    </motion.header>
  );
}
