'use client';

import Link from 'next/link';
import { SignInButton, UserButton, useUser } from '@clerk/nextjs';
import { VoiceNav } from './VoiceNav';

export function Header() {
  const { isSignedIn } = useUser();

  return (
    <header className="border-b border-slate-800 bg-slate-900/50 sticky top-0 z-50">
      <div className="container mx-auto px-4 flex items-center justify-between h-14">
        <Link href="/" className="font-bold text-indigo-400">
          AIHub
        </Link>
        <nav className="flex items-center gap-4">
          <Link href="/discover" className="text-slate-300 hover:text-white">
            Discover
          </Link>
          <Link href="/search" className="text-slate-300 hover:text-white">
            Search
          </Link>
          <Link href="/chat" className="text-slate-300 hover:text-white">
            Chat
          </Link>
          {isSignedIn && (
            <>
              <Link href="/dashboard" className="text-slate-300 hover:text-white">
                Dashboard
              </Link>
              <Link href="/favorites" className="text-slate-300 hover:text-white">
                Favorites
              </Link>
            </>
          )}
          <VoiceNav />
          {isSignedIn ? (
            <UserButton afterSignOutUrl="/" />
          ) : (
            <SignInButton mode="modal">
              <button className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500">
                Sign in
              </button>
            </SignInButton>
          )}
        </nav>
      </div>
    </header>
  );
}
