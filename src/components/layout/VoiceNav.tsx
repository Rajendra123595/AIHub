'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';

type VoiceAction = { type: 'navigate'; path: string; label: string } | { type: 'search'; query: string };

/** Route mapping: path and spoken label for feedback. */
const ROUTES: { path: string; label: string }[] = [
  { path: '/', label: 'Home' },
  { path: '/discover', label: 'Explore Agents' },
  { path: '/playground', label: 'Gamified AI Playground' },
  { path: '/tool-playground', label: 'AI Tool Playground' },
  { path: '/performance-lab', label: 'Performance Lab' },
  { path: '/chat', label: 'AI Assistant' },
  { path: '/favorites', label: 'Favorites' },
  { path: '/dashboard', label: 'Developer Dashboard' },
  { path: '/dashboard/analytics', label: 'Analytics' },
];

/** Phrases that map to a route index. Order: longer/more specific first. */
const PHRASE_TO_ROUTE: { phrases: string[]; routeIndex: number }[] = [
  // Home
  { phrases: ['go to home', 'open home', 'show home', 'go home', 'home'], routeIndex: 0 },
  // Explore Agents
  {
    phrases: [
      'open explore agents',
      'show explore agents',
      'go to explore agents',
      'explore agents',
      'open discover',
      'open explore',
      'show agents',
      'go to explore',
    ],
    routeIndex: 1,
  },
  // Gamified AI Playground
  {
    phrases: [
      'open gamified ai playground',
      'open gamified playground',
      'start gamified playground',
      'show gamified playground',
      'gamified playground',
      'gamified ai playground',
    ],
    routeIndex: 2,
  },
  // AI Tool Playground
  {
    phrases: [
      'open ai tool playground',
      'open tool playground',
      'show tool playground',
      'ai tool playground',
      'tool playground',
    ],
    routeIndex: 3,
  },
  // Performance Lab
  {
    phrases: [
      'open performance lab',
      'show performance lab',
      'go to performance lab',
      'performance lab',
      'compare agents',
    ],
    routeIndex: 4,
  },
  // AI Assistant
  {
    phrases: [
      'open ai assistant',
      'start ai assistant',
      'show ai assistant',
      'open assistant',
      'start assistant',
      'ai assistant',
    ],
    routeIndex: 5,
  },
  // Favorites
  {
    phrases: ['show favorites', 'open favorites', 'go to favorites', 'favorites'],
    routeIndex: 6,
  },
  // Developer Dashboard
  {
    phrases: [
      'open developer dashboard',
      'show developer dashboard',
      'open dashboard',
      'show dashboard',
      'developer dashboard',
      'go to dashboard',
    ],
    routeIndex: 7,
  },
  // Analytics
  {
    phrases: ['open analytics', 'show analytics', 'go to analytics', 'analytics'],
    routeIndex: 8,
  },
];

function speak(text: string) {
  if (typeof window === 'undefined' || !window.speechSynthesis) return;
  const u = new SpeechSynthesisUtterance(text);
  u.rate = 0.95;
  u.pitch = 1;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(u);
}

function matchAction(transcript: string): VoiceAction | null {
  const command = transcript.toLowerCase().trim();

  // Search: "search coding agents" or "search for writing agents"
  const searchMatch = command.match(/search\s+(?:for\s+)?(.+)/);
  if (searchMatch) {
    const query = searchMatch[1].trim();
    if (query.length > 0) return { type: 'search', query };
  }

  for (const { phrases, routeIndex } of PHRASE_TO_ROUTE) {
    for (const phrase of phrases) {
      if (command.includes(phrase)) {
        const route = ROUTES[routeIndex];
        return { type: 'navigate', path: route.path, label: route.label };
      }
    }
  }
  return null;
}

/** Web Speech API types are not on standard Window; use a minimal constructor type. */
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

export function VoiceNav() {
  const [listening, setListening] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [unsupported, setUnsupported] = useState(false);
  const recognitionRef = useRef<InstanceType<NonNullable<ReturnType<typeof getSpeechRecognition>>>>(null);
  const router = useRouter();

  const clearFeedback = useCallback(() => {
    const t = setTimeout(() => setFeedback(null), 2500);
    return () => clearTimeout(t);
  }, []);

  const startListening = useCallback(() => {
    const SpeechRecognition = getSpeechRecognition();
    if (!SpeechRecognition) {
      setUnsupported(true);
      setFeedback('Voice not supported in this browser');
      speak('Voice navigation is not supported in this browser.');
      clearFeedback();
      return;
    }
    setUnsupported(false);
    setFeedback(null);

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';
    recognition.maxAlternatives = 1;

    recognition.onresult = (e: { results: { [i: number]: { [j: number]: { transcript: string } } } }) => {
      const rawTranscript = e.results[0][0].transcript;
      const action = matchAction(rawTranscript);
      if (action) {
        if (action.type === 'navigate') {
          router.push(action.path);
          setFeedback(`Opening ${action.label}`);
          speak(`Opening ${action.label}`);
        } else {
          const q = encodeURIComponent(action.query);
          router.push(`/search?q=${q}`);
          setFeedback(`Searching for "${action.query}"`);
          speak(`Searching for ${action.query}`);
        }
      } else {
        setFeedback("I didn't understand that command. Please try again.");
        speak("I didn't understand that command. Please try again.");
      }
      clearFeedback();
    };

    recognition.onend = () => {
      setListening(false);
      recognitionRef.current = null;
    };

    recognition.onerror = (e: { error: string }) => {
      setListening(false);
      recognitionRef.current = null;
      if (e.error === 'not-allowed') {
        setFeedback('Microphone access denied');
        speak('Microphone access denied.');
      } else if (e.error === 'no-speech') {
        setFeedback('No speech heard. Try again.');
        speak("I didn't understand that command. Please try again.");
      } else {
        setFeedback('Voice error. Try again.');
        speak("I didn't understand that command. Please try again.");
      }
      clearFeedback();
    };

    recognitionRef.current = recognition;
    recognition.start();
    setListening(true);
    setFeedback('Listening...');
  }, [router, clearFeedback]);

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.abort();
      } catch {
        // ignore
      }
    };
  }, []);

  return (
    <div className="relative flex items-center gap-2">
      <button
        type="button"
        onClick={startListening}
        disabled={listening}
        className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors ${
          listening
            ? 'bg-red-600/90 text-white'
            : 'bg-slate-800/80 text-slate-400 hover:bg-slate-700 hover:text-white'
        }`}
        title="Voice navigation (e.g. open home, explore agents, open performance lab)"
        aria-label={listening ? 'Listening for voice command' : 'Start voice navigation'}
      >
        {/* Microphone icon */}
        <svg
          className={`h-5 w-5 ${listening ? 'opacity-0' : 'opacity-100'}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0V8a5 5 0 0110 0v3z"
          />
        </svg>
        {/* Listening: microphone animation (pulsing rings) */}
        {listening && (
          <span className="absolute inset-0 flex items-center justify-center" aria-hidden>
            <span className="voice-nav-ping voice-nav-ping-1" />
            <span className="voice-nav-ping voice-nav-ping-2" />
            <span className="voice-nav-ping voice-nav-ping-3" />
            <svg
              className="relative h-5 w-5 text-white"
              fill="currentColor"
              viewBox="0 0 24 24"
              aria-hidden
            >
              <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.91-3c-.49 0-.9.36-.98.85C16.52 14.2 14.47 16 12 16s-4.52-1.8-4.93-4.15c-.08-.49-.49-.85-.98-.85-.61 0-1.09.54-1 1.14.49 3 2.89 5.35 5.91 5.78V20c0 .55.45 1 1 1s1-.45 1-1v-2.08c3.02-.43 5.42-2.78 5.91-5.78.1-.6-.39-1.14-1-1.14z" />
            </svg>
          </span>
        )}
      </button>
      {feedback && (
        <span
          className="absolute left-full top-1/2 ml-2 -translate-y-1/2 whitespace-nowrap rounded-lg bg-slate-800 px-2.5 py-1 text-xs text-slate-200 shadow-lg ring-1 ring-slate-700"
          role="status"
        >
          {feedback}
        </span>
      )}
      {unsupported && (
        <span className="sr-only" role="status">
          Voice navigation is not supported. Use Chrome or Edge.
        </span>
      )}
    </div>
  );
}
