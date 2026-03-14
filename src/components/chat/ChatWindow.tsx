'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { MessageList } from './MessageList';
import { ChatInput } from './ChatInput';

type ChatRole = 'user' | 'model';
type ChatMessage = { role: ChatRole; content: string };
type SuggestedAgent = {
  id: string;
  name: string;
  description: string;
  category?: string;
  logoUrl?: string;
};

const STORAGE_KEY = 'aihub.chat.history.v1';
const TOAST_DURATION_MS = 4000;

export function ChatWindow() {
  const router = useRouter();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isSending, setIsSending] = useState(false);
  const [suggestedAgents, setSuggestedAgents] = useState<SuggestedAgent[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const [navigatingId, setNavigatingId] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const toastRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as unknown;
      if (!Array.isArray(parsed)) return;
      const safe = parsed
        .filter((m) => m && typeof m === 'object')
        .map((m) => m as ChatMessage)
        .filter((m) => (m.role === 'user' || m.role === 'model') && typeof m.content === 'string')
        .slice(-50);
      setMessages(safe);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-50)));
    } catch {
      // ignore
    }
  }, [messages]);

  const showToast = useRef((message: string) => {
    if (toastRef.current) clearTimeout(toastRef.current);
    setToast(message);
    toastRef.current = setTimeout(() => {
      setToast(null);
      toastRef.current = null;
    }, TOAST_DURATION_MS);
  }).current;

  useEffect(() => {
    return () => {
      if (toastRef.current) clearTimeout(toastRef.current);
    };
  }, []);

  const hasMessages = messages.length > 0;
  const canClear = hasMessages && !isSending;

  const headerSubtitle = useMemo(() => {
    if (!hasMessages) return 'Ask anything - I can also recommend agents.';
    return isSending ? 'Thinking...' : 'Ready';
  }, [hasMessages, isSending]);

  const handleSuggestedAgentClick = async (agentId: string) => {
    if (navigatingId) return;
    setNavigatingId(agentId);
    try {
      const res = await fetch(`/api/agents/${agentId}`);
      if (!res.ok) {
        if (res.status === 404) {
          showToast('Agent not found in marketplace.');
        } else {
          showToast('Could not load agent. Please try again.');
        }
        return;
      }
      router.push(`/discover/${agentId}`);
    } catch {
      showToast('Agent not found in marketplace.');
    } finally {
      setNavigatingId(null);
    }
  };

  const sendMessage = async (content: string) => {
    const userMsg = { role: 'user' as const, content };
    setMessages((prev) => [...prev, userMsg]);
    setSuggestedAgents([]);
    setIsSending(true);

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [...messages, userMsg] }),
        signal: controller.signal,
      });
      if (!res.ok) throw new Error('Chat failed');
      const { message, suggestedAgents: suggested } = (await res.json()) as {
        message: string;
        suggestedAgents?: SuggestedAgent[];
      };
      setMessages((prev) => [...prev, { role: 'model', content: message }]);
      setSuggestedAgents(Array.isArray(suggested) ? suggested : []);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'model', content: 'Sorry, I could not respond. Please try again.' },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="flex h-full flex-col bg-slate-950">
      <div className="border-b border-slate-800 bg-slate-950/60 px-4 py-3 backdrop-blur md:px-6">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="truncate text-base font-semibold text-white">AI Assistant</div>
            <div className="truncate text-xs text-slate-400">{headerSubtitle}</div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/discover"
              className="hidden rounded-lg border border-slate-800 bg-slate-900/60 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-900 md:inline-block"
            >
              Explore agents
            </Link>
            <button
              type="button"
              disabled={!canClear}
              onClick={() => {
                setMessages([]);
                setSuggestedAgents([]);
                try {
                  localStorage.removeItem(STORAGE_KEY);
                } catch {
                  // ignore
                }
              }}
              className="rounded-lg border border-slate-800 bg-slate-900/60 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Clear
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col min-h-0">
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto max-h-[70vh]">
          <MessageList messages={messages} isSending={isSending} />
        </div>

        {suggestedAgents.length > 0 && (
          <div className="border-t border-slate-800 bg-slate-950/70 px-4 py-3 md:px-6">
            <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
              Suggested agents
            </div>
            <div className="max-h-64 overflow-y-auto space-y-3">
              {suggestedAgents.map((a) => (
                <motion.div
                  key={a.id}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="rounded-xl border border-slate-700/80 bg-slate-800/50 p-3 shadow-sm transition-shadow hover:border-slate-600 hover:shadow-md"
                >
                  <button
                    type="button"
                    onClick={() => handleSuggestedAgentClick(a.id)}
                    disabled={navigatingId === a.id}
                    className="flex w-full items-start gap-3 text-left outline-none disabled:opacity-60"
                  >
                    {a.logoUrl ? (
                      <Image
                        src={a.logoUrl}
                        alt=""
                        width={40}
                        height={40}
                        className="h-10 w-10 shrink-0 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-700 text-lg">
                        🤖
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="font-medium text-white">{a.name}</div>
                      {a.category && (
                        <span className="mt-0.5 inline-block rounded-md bg-slate-600/40 px-2 py-0.5 text-xs text-slate-400">
                          {(a.category || '').replace(/^\w/, (c) => c.toUpperCase())}
                        </span>
                      )}
                      {a.description && (
                        <p className="mt-1.5 line-clamp-2 text-xs text-slate-400">
                          {a.description}
                        </p>
                      )}
                    </div>
                    {navigatingId === a.id ? (
                      <span className="shrink-0 text-slate-500">...</span>
                    ) : (
                      <span className="shrink-0 text-slate-500" aria-hidden>
                        →
                      </span>
                    )}
                  </button>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        <div className="border-t border-slate-800 bg-slate-950/70 px-4 py-4 md:px-6">
          <ChatInput onSend={sendMessage} disabled={isSending} />
          <div className="mt-2 text-[11px] text-slate-500">
            Tip: Try &quot;Recommend 3 agents for writing product descriptions&quot; or &quot;What&apos;s the best coding agent for TypeScript?&quot;
          </div>
        </div>
      </div>

      {toast && (
        <div
          className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-lg border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm text-slate-200 shadow-lg ring-1 ring-slate-600"
          role="status"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
