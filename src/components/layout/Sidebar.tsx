'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';

const mainNav = [
  { href: '/', label: 'Home', icon: HomeIcon },
  { href: '/discover', label: 'Explore Agents', icon: ExploreIcon },
  { href: '/playground', label: 'Gamified AI Playground', icon: PlaygroundIcon },
  { href: '/tool-playground', label: 'AI Tool Playground', icon: EcosystemIcon },
  { href: '/mission-control', label: 'AI Mission Control', icon: MissionControlIcon },
  { href: '/arena', label: 'AI Agent Arena', icon: ArenaIcon },
  { href: '/performance-lab', label: 'Performance Lab', icon: GraphIcon },
  { href: '/chat', label: 'AI Assistant', icon: ChatIcon },
  { href: '/favorites', label: 'Favorites', icon: HeartIcon },
  { href: '/dashboard', label: 'Developer Dashboard', icon: DashboardIcon },
  { href: '/dashboard/analytics', label: 'Analytics', icon: ChartIcon },
];

function HomeIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
    </svg>
  );
}

function ExploreIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </svg>
  );
}

function ChatIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
    </svg>
  );
}

function HeartIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
    </svg>
  );
}

function DashboardIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
    </svg>
  );
}

function ChartIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
    </svg>
  );
}

function PlaygroundIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}

function MissionControlIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 0H3m14 0h-2m2 0h2M5 15H3m2 0H3m14 0h-2m2 0h2M9 5a2 2 0 00-2 2v2a2 2 0 002 2h6a2 2 0 002-2V7a2 2 0 00-2-2H9z" />
    </svg>
  );
}

function ArenaIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
    </svg>
  );
}

function GraphIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
    </svg>
  );
}

function EcosystemIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="3" strokeWidth={2} />
      <circle cx="12" cy="5" r="2" strokeWidth={1.5} />
      <circle cx="19" cy="12" r="2" strokeWidth={1.5} />
      <circle cx="12" cy="19" r="2" strokeWidth={1.5} />
      <circle cx="5" cy="12" r="2" strokeWidth={1.5} />
      <path strokeLinecap="round" strokeWidth={1.5} d="M12 7v2M12 15v2M7 12h2M15 12h2" />
    </svg>
  );
}

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export function Sidebar({ isOpen = false, onClose }: SidebarProps) {
  const pathname = usePathname();

  const content = (
    <nav className="flex flex-col gap-0.5 p-3">
      {mainNav.map((item, i) => {
        const isActive =
          (item.href === '/' && pathname === '/') ||
          (item.href !== '/' && pathname.startsWith(item.href));
        const Icon = item.icon;
        return (
          <motion.div
            key={item.href}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.03 }}
            whileHover={{ scale: 1.03 }}
            className="origin-left"
          >
            <Link
              href={item.href}
              onClick={onClose}
              className={`group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium outline-none transition-colors hover:bg-[rgba(79,140,255,0.1)] ${isActive ? 'bg-[rgba(79,140,255,0.08)]' : ''}`}
            >
              {isActive && (
                <motion.span
                  layoutId="sidebar-active-bar"
                  className="absolute left-0 top-1/2 h-8 w-0.5 -translate-y-1/2 rounded-full bg-gradient-to-b from-[#4F8CFF] to-[#7C5CFF] shadow-[0_0_12px_rgba(79,140,255,0.5)]"
                  transition={{ type: 'spring', bounce: 0.2, duration: 0.4 }}
                />
              )}
              <span
                className={`relative flex h-5 w-5 shrink-0 ${isActive ? 'text-[#4F8CFF] drop-shadow-[0_0_6px_rgba(79,140,255,0.4)]' : 'text-[#9AA4B2] group-hover:text-[#4F8CFF]'}`}
              >
                <Icon className="h-5 w-5" />
              </span>
              <span className={`relative ${isActive ? 'text-[#F5F7FA]' : 'text-[#9AA4B2] group-hover:text-[#F5F7FA]'}`}>
                {item.label}
              </span>
            </Link>
          </motion.div>
        );
      })}
    </nav>
  );

  const asideClass = 'flex flex-col border-r bg-[#0E1322] border-[rgba(255,255,255,0.06)]';

  return (
    <>
      <aside className={`hidden w-64 shrink-0 md:flex ${asideClass}`}>
        <div className="flex h-14 items-center border-b border-[rgba(255,255,255,0.06)] px-4">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#9AA4B2]">Navigation</span>
        </div>
        {content}
      </aside>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
              className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm md:hidden"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col md:hidden ${asideClass}`}
            >
              <div className="flex h-14 items-center justify-between border-b border-[rgba(255,255,255,0.06)] px-4">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#9AA4B2]">Menu</span>
                <button
                  type="button"
                  onClick={onClose}
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-[#9AA4B2] hover:bg-[rgba(79,140,255,0.1)] hover:text-[#F5F7FA]"
                  aria-label="Close menu"
                >
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              {content}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
