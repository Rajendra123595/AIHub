'use client';

import { useState, useTransition, useEffect, useRef, useCallback } from 'react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';

// Web Speech API is not on standard Window type
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type SpeechRecognitionCtor = new () => any;

function getSpeechRecognition(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

interface SearchBarProps {
  className?: string;
  onSearch?: (query: string) => void;
}

export function SearchBar({ className = '', onSearch }: SearchBarProps) {
  const searchParams = useSearchParams();
  const urlQ = searchParams.get('q') ?? '';
  const [query, setQuery] = useState(urlQ);
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();
  const [listening, setListening] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const recognitionRef = useRef<InstanceType<NonNullable<ReturnType<typeof getSpeechRecognition>>>>(null);

  useEffect(() => {
    setQuery(urlQ);
  }, [urlQ]);

  const runSearch = useCallback(
    (q: string) => {
      const trimmed = q.trim();
      if (!trimmed) return;
      if (onSearch) {
        onSearch(trimmed);
        return;
      }
      if (pathname === '/search') {
        startTransition(() => {
          router.push(`/search?q=${encodeURIComponent(trimmed)}`);
        });
      } else {
        router.push(`/search?q=${encodeURIComponent(trimmed)}`);
      }
    },
    [onSearch, pathname, router, startTransition]
  );

  const startListening = useCallback(() => {
    const SpeechRecognition = getSpeechRecognition();
    if (!SpeechRecognition) {
      setVoiceError('Voice search is not supported in this browser. Try Chrome or Edge.');
      return;
    }
    setVoiceError(null);

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'en-US';
    recognition.maxAlternatives = 1;

    recognition.onresult = (e: { results: { length: number; [i: number]: { length: number; isFinal: boolean; [j: number]: { transcript: string } } } }) => {
      const last = e.results[e.results.length - 1];
      const transcript = last.isFinal ? last[0].transcript : Array.from(last as ArrayLike<{ transcript: string }>).map((r) => r.transcript).join('');
      if (last.isFinal && transcript.trim()) {
        setQuery(transcript.trim());
        runSearch(transcript.trim());
      }
    };

    recognition.onend = () => {
      setListening(false);
      recognitionRef.current = null;
    };

    recognition.onerror = (e: { error: string }) => {
      setListening(false);
      recognitionRef.current = null;
      if (e.error === 'not-allowed') setVoiceError('Microphone access denied.');
      else if (e.error === 'no-speech') setVoiceError('No speech heard. Try again.');
      else setVoiceError('Voice error. Try again.');
    };

    recognitionRef.current = recognition;
    recognition.start();
    setListening(true);
  }, [runSearch]);

  const stopListening = useCallback(() => {
    try {
      recognitionRef.current?.abort();
    } catch {
      setListening(false);
    }
    recognitionRef.current = null;
  }, []);

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.abort();
      } catch {
        // ignore
      }
    };
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runSearch(query);
  };

  return (
    <form onSubmit={handleSubmit} className={className}>
      <div className="flex gap-2">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Describe what you need..."
          className="flex-1 rounded-lg bg-slate-800 border border-slate-600 px-4 py-2 focus:border-indigo-500 focus:outline-none"
        />
        <div className="flex items-center gap-2">
          <motion.button
            type="button"
            onClick={listening ? stopListening : startListening}
            className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition-colors ${
              listening
                ? 'bg-red-600/90 text-white'
                : 'bg-slate-700 text-slate-300 hover:bg-slate-600 hover:text-white'
            }`}
            title={listening ? 'Stop listening' : 'Voice search'}
            aria-label={listening ? 'Stop listening' : 'Start voice search'}
            animate={listening ? { scale: [1, 1.08, 1] } : {}}
            transition={listening ? { repeat: Infinity, duration: 1.2 } : {}}
          >
            {listening && (
              <motion.span
                className="absolute inset-0 rounded-lg border-2 border-red-400"
                initial={{ opacity: 0.6, scale: 1 }}
                animate={{ opacity: [0.2, 0.6, 0.2], scale: [1, 1.4, 1] }}
                transition={{ repeat: Infinity, duration: 1.2 }}
                style={{ borderColor: 'currentColor' }}
              />
            )}
            <svg className="relative h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0V8a5 5 0 0110 0v3z"
              />
            </svg>
          </motion.button>
          <button
            type="submit"
            disabled={isPending}
            className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50"
          >
            Search
          </button>
        </div>
      </div>
      {voiceError && (
        <p className="mt-2 text-sm text-amber-400" role="status">
          {voiceError}
        </p>
      )}
    </form>
  );
}
