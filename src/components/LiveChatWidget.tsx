import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Calendar,
  Check,
  Copy,
  Download,
  ExternalLink,
  Eye,
  Mail,
  MessageCircle,
  Phone,
  PhoneCall,
  RotateCcw,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import type { Language, PortfolioData } from '../data/portfolioData';
import {
  buildChatHistoryPayload,
  buildChatTranscriptSummary,
  buildEmailMailtoUrl,
  buildWhatsAppUrl,
  detectConversationLanguage,
  downloadCvPdf,
  extractSupportActions,
  generateInstantSupportReply,
  parseChatBlocks,
  parseJsonResponseSafe,
  type ChatActionLink,
  type ChatInlineSegment,
} from '../utils/portfolioLogic';

interface ChatMessage {
  id: string;
  sender: 'user' | 'desk';
  text: string;
  timestamp: string;
  actions?: ChatActionLink[];
  isError?: boolean;
  retryQuery?: string;
}

interface LiveChatWidgetProps {
  lang: Language;
  data: PortfolioData;
  onScrollToSection: (id: string) => void;
  onOpenCvModal?: () => void;
}

const SESSION_STORAGE_KEY = 'ibrahim_live_chat_v3';

function formatMessageTime(): string {
  try {
    return new Intl.DateTimeFormat(undefined, {
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date());
  } catch {
    return '';
  }
}

function buildWelcomeMessage(lang: Language, cvPdfUrl: string): ChatMessage {
  return {
    id: 'welcome',
    sender: 'desk',
    timestamp: formatMessageTime(),
    text:
      lang === 'bn'
        ? 'আসসালামু আলাইকুম! আমি **মোঃ ইব্রাহিমের ২৪/৭ লাইভ সাপোর্ট ডেস্ক**। চাকরি, ২০১৬ থেকে তার আইটি ও প্রযুক্তি গবেষণা, ডিজাইন-ভিডিও-ওয়েব প্রজেক্ট, সিভি দেখা কিংবা সরাসরি কলব্যাক—বাংলা বা ইংরেজিতে যেকোনো প্রশ্ন করুন, এখনই সাহায্য করছি।'
        : "Welcome to **Md. Ibrahim's 24/7 Live Support Desk**! Ask in English or Bangla about hiring, his IT & ICT journey since 2016, design/video/web rates, view or download his CV, or request an instant callback.",
    actions: [
      {
        label: lang === 'bn' ? 'সিভি দেখুন' : 'View Official CV',
        type: 'view-cv',
      },
      {
        label: lang === 'bn' ? 'PDF ডাউনলোড' : 'Download PDF',
        type: 'cv',
        href: cvPdfUrl,
      },
      {
        label: lang === 'bn' ? 'মিটিং সিডিউল' : 'Book Meeting',
        type: 'scroll',
        targetId: 'schedule',
      },
    ],
  };
}

function renderSegments(segments: ChatInlineSegment[]) {
  return segments.map((seg, i) =>
    seg.bold ? (
      <strong key={i} className="font-semibold">
        {seg.text}
      </strong>
    ) : (
      <span key={i}>{seg.text}</span>
    )
  );
}

export function LiveChatWidget({
  lang,
  data,
  onScrollToSection,
  onOpenCvModal,
}: LiveChatWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [activeReplyLang, setActiveReplyLang] = useState<Language>(lang);
  const [geminiConfigured, setGeminiConfigured] = useState<boolean | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [callbackOpen, setCallbackOpen] = useState(false);
  const [cbName, setCbName] = useState('');
  const [cbContact, setCbContact] = useState('');
  const [cbTopic, setCbTopic] = useState('');
  const [cbError, setCbError] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const saved = sessionStorage.getItem(SESSION_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // Ignore storage read errors
    }
    return [buildWelcomeMessage(lang, data.profile.cvPdfUrl)];
  });

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/health')
      .then((res) =>
        res.ok
          ? parseJsonResponseSafe<{ geminiConfigured?: boolean }>(res)
          : null
      )
      .then((json) => {
        if (active) {
          setGeminiConfigured(Boolean(json?.geminiConfigured));
        }
      })
      .catch(() => {
        if (active) setGeminiConfigured(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const welcome = buildWelcomeMessage(lang, data.profile.cvPdfUrl);
    setMessages((prev) => {
      if (prev.length === 0) return [welcome];
      if (prev[0]?.id === 'welcome') {
        return [
          { ...welcome, timestamp: prev[0].timestamp || welcome.timestamp },
          ...prev.slice(1),
        ];
      }
      return prev;
    });
  }, [lang, data.profile.cvPdfUrl]);

  useEffect(() => {
    try {
      const toStore = messages.filter((m) => !m.isError).slice(-20);
      sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(toStore));
    } catch {
      // Ignore storage write errors
    }
  }, [messages]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen, isSending, isStreaming, callbackOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const focusTimer = setTimeout(() => {
      if (!callbackOpen) inputRef.current?.focus();
    }, 180);
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (callbackOpen) {
          setCallbackOpen(false);
        } else {
          setIsOpen(false);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, callbackOpen]);

  const quickTopics =
    lang === 'bn'
      ? [
          'সিভি দেখুন',
          '২০১৬ থেকে অভিজ্ঞতা',
          'রেট ও প্রাইসিং',
          'ডেলিভারি সময়',
          'যোগাযোগ',
        ]
      : [
          'View CV',
          'IT Research (2016+)',
          'Rates & Pricing',
          'Turnaround',
          'Contact',
        ];

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => {
        setCopiedId((curr) => (curr === id ? null : curr));
      }, 1800);
    } catch {
      // Clipboard blocked
    }
  };

  const handleResetChat = () => {
    abortRef.current?.abort();
    setIsSending(false);
    setIsStreaming(false);
    setCallbackOpen(false);
    const fresh = [buildWelcomeMessage(lang, data.profile.cvPdfUrl)];
    setMessages(fresh);
    try {
      sessionStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
      // Ignore
    }
    inputRef.current?.focus();
  };

  const handleCallbackSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!cbName.trim() || !cbContact.trim()) {
      setCbError(
        lang === 'bn'
          ? 'অনুগ্রহ করে আপনার নাম এবং ফোন বা হোয়াটসঅ্যাপ নম্বর দিন।'
          : 'Please enter your name and phone or WhatsApp number.'
      );
      return;
    }

    setCbError(null);
    const topicText = cbTopic.trim() || (lang === 'bn' ? 'সাধারণ আলোচনা' : 'General Consultation');
    const summary =
      lang === 'bn'
        ? `কলব্যাক অনুরোধ\nনাম: ${cbName.trim()}\nযোগাযোগ: ${cbContact.trim()}\nবিষয়: ${topicText}`
        : `Callback Request\nName: ${cbName.trim()}\nContact: ${cbContact.trim()}\nTopic: ${topicText}`;

    const waUrl = buildWhatsAppUrl(data.contact.whatsappPrimary, summary);
    const mailUrl = buildEmailMailtoUrl(
      data.contact.email,
      `Callback Request from ${cbName.trim()}`,
      summary
    );

    setMessages((prev) => [
      ...prev,
      {
        id: `u-cb-${Date.now()}`,
        sender: 'user',
        timestamp: formatMessageTime(),
        text: summary,
      },
      {
        id: `d-cb-${Date.now() + 1}`,
        sender: 'desk',
        timestamp: formatMessageTime(),
        text:
          lang === 'bn'
            ? `ধন্যবাদ **${cbName.trim()}**! আপনার কলব্যাক অনুরোধ প্রস্তুত হয়েছে। নিচের **হোয়াটসঅ্যাপ** বা **ইমেইল** বাটনে ক্লিক করে সরাসরি মোঃ ইব্রাহিমকে পাঠিয়ে দিন—২৪/৭ লাইনেও কল করতে পারেন (**${data.contact.serviceHotlines24x7[0]}**)।`
            : `Thank you **${cbName.trim()}**! Your callback summary is ready. Click **Send on WhatsApp** or **Send Email** below to dispatch directly to Md. Ibrahim, or call **${data.contact.serviceHotlines24x7[0]}** anytime.`,
        actions: [
          {
            label: lang === 'bn' ? 'হোয়াটসঅ্যাপে পাঠান' : 'Send on WhatsApp',
            type: 'whatsapp',
            href: waUrl,
          },
          {
            label: lang === 'bn' ? 'ইমেইলে পাঠান' : 'Send Email',
            type: 'email',
            href: mailUrl,
          },
        ],
      },
    ]);

    setCbName('');
    setCbContact('');
    setCbTopic('');
    setCallbackOpen(false);
  };

  const sendQuery = async (text: string, isRetry = false) => {
    const trimmed = text.trim();
    if (!trimmed || isSending) return;

    if (callbackOpen) setCallbackOpen(false);

    const replyLang = detectConversationLanguage(trimmed, lang);
    setActiveReplyLang(replyLang);

    const historySnapshot = buildChatHistoryPayload(
      isRetry ? messages.filter((m) => !m.isError) : messages
    );

    if (!isRetry) {
      const userMsg: ChatMessage = {
        id: `u-${Date.now()}`,
        sender: 'user',
        text: trimmed,
        timestamp: formatMessageTime(),
      };
      setMessages((prev) => [...prev.filter((m) => !m.isError), userMsg]);
      setInput('');
    } else {
      setMessages((prev) => prev.filter((m) => !m.isError));
    }

    setIsSending(true);
    setIsStreaming(false);

    const instantFallback = generateInstantSupportReply(trimmed, replyLang, data);

    const appendInstantDeskReply = (replaceStreamingId?: string) => {
      setMessages((prev) => [
        ...(replaceStreamingId
          ? prev.filter((m) => m.id !== replaceStreamingId)
          : prev),
        {
          id: `d-${Date.now()}`,
          sender: 'desk',
          timestamp: formatMessageTime(),
          text: instantFallback.text,
          actions: instantFallback.actions,
        },
      ]);
    };

    if (geminiConfigured) {
      const controller = new AbortController();
      abortRef.current = controller;
      const streamingId = `d-${Date.now()}`;
      let timedOutToInstant = false;
      let firstTokenReceived = false;

      const clearFirstTokenTimer = () => {
        window.clearTimeout(firstTokenTimer);
      };

      const firstTokenTimer = window.setTimeout(() => {
        if (!firstTokenReceived) {
          timedOutToInstant = true;
          controller.abort();
        }
      }, 2800);

      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            message: trimmed,
            lang: replyLang,
            history: historySnapshot,
            stream: true,
          }),
        });

        const contentType = (res.headers.get('content-type') || '').toLowerCase();

        // Guard against proxy/CDN HTML (<!doctype html>) or temporary API errors:
        // silently resolve with verified bilingual profile desk knowledge
        if (
          !res.ok ||
          (!contentType.includes('text/event-stream') &&
            !contentType.includes('application/json'))
        ) {
          clearFirstTokenTimer();
          appendInstantDeskReply();
          return;
        }

        if (contentType.includes('text/event-stream') && res.body) {
          const reader = res.body.getReader();
          const decoder = new TextDecoder();
          let buffer = '';
          let assembled = '';
          let addedBubble = false;

          while (true) {
            const { value, done } = await reader.read();
            if (done) break;
            buffer += decoder.decode(value, { stream: true });

            const events = buffer.split('\n\n');
            buffer = events.pop() ?? '';

            for (const evt of events) {
              const line = evt
                .split('\n')
                .find((l) => l.startsWith('data:'));
              if (!line) continue;
              const rawPayload = line.slice(5).trim();
              if (!rawPayload) continue;

              let payload: { delta?: string; done?: boolean; reply?: string; error?: string };
              try {
                payload = JSON.parse(rawPayload);
              } catch {
                continue;
              }

              if (payload.error) {
                throw new Error(payload.error);
              }

              if (payload.delta) {
                if (!firstTokenReceived) {
                  firstTokenReceived = true;
                  clearFirstTokenTimer();
                }
                assembled += payload.delta;
                setIsStreaming(true);
                if (!addedBubble) {
                  addedBubble = true;
                  setMessages((prev) => [
                    ...prev,
                    {
                      id: streamingId,
                      sender: 'desk',
                      timestamp: formatMessageTime(),
                      text: assembled,
                    },
                  ]);
                } else {
                  setMessages((prev) =>
                    prev.map((m) =>
                      m.id === streamingId ? { ...m, text: assembled } : m
                    )
                  );
                }
              }

              if (payload.done && payload.reply) {
                firstTokenReceived = true;
                clearFirstTokenTimer();
                assembled = payload.reply;
              }
            }
          }

          clearFirstTokenTimer();
          const finalReply = assembled.trim();
          if (!finalReply) {
            appendInstantDeskReply(streamingId);
            return;
          }

          const actions = extractSupportActions(trimmed, finalReply, replyLang, data);
          setMessages((prev) => {
            const exists = prev.some((m) => m.id === streamingId);
            if (!exists) {
              return [
                ...prev,
                {
                  id: streamingId,
                  sender: 'desk',
                  timestamp: formatMessageTime(),
                  text: finalReply,
                  actions,
                },
              ];
            }
            return prev.map((m) =>
              m.id === streamingId ? { ...m, text: finalReply, actions } : m
            );
          });
          return;
        }

        const json = await parseJsonResponseSafe<{ reply?: string }>(res);
        clearFirstTokenTimer();
        if (json?.reply) {
          firstTokenReceived = true;
          const actions = extractSupportActions(trimmed, json.reply, replyLang, data);
          setMessages((prev) => [
            ...prev,
            {
              id: streamingId,
              sender: 'desk',
              timestamp: formatMessageTime(),
              text: json.reply!,
              actions,
            },
          ]);
          return;
        }

        appendInstantDeskReply(streamingId);
      } catch (err) {
        if ((err as Error)?.name === 'AbortError' && !timedOutToInstant) {
          return;
        }
        appendInstantDeskReply(streamingId);
      } finally {
        clearFirstTokenTimer();
        setIsSending(false);
        setIsStreaming(false);
        abortRef.current = null;
      }
      return;
    }

    // Immediate, natural bilingual support desk response
    await new Promise((r) => setTimeout(r, 45));
    appendInstantDeskReply();
    setIsSending(false);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendQuery(input);
  };

  const transcriptWhatsAppUrl = buildWhatsAppUrl(
    data.contact.whatsappPrimary,
    buildChatTranscriptSummary(messages, lang)
  );

  return (
    <div className="no-print fixed bottom-[max(0.85rem,env(safe-area-inset-bottom))] right-[max(0.75rem,env(safe-area-inset-right))] z-50 sm:bottom-6 sm:right-6">
      <AnimatePresence mode="wait">
        {!isOpen ? (
          <motion.button
            key="chat-trigger"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.92 }}
            whileHover={{ scale: 1.03, y: -1 }}
            whileTap={{ scale: 0.96 }}
            transition={{ duration: 0.16 }}
            type="button"
            onClick={() => setIsOpen(true)}
            aria-label={
              lang === 'bn'
                ? '২৪/৭ লাইভ চ্যাট খুলুন'
                : 'Open 24/7 Live Support Chat'
            }
            className="relative inline-flex h-12 w-12 items-center justify-center rounded-full bg-blue-600 text-white shadow-[0_12px_30px_-6px_rgba(37,99,235,0.55)] transition-colors duration-150 hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 sm:h-auto sm:w-auto sm:gap-2 sm:px-4 sm:py-3 sm:text-sm sm:font-semibold"
          >
            <MessageCircle className="h-5 w-5 sm:h-4 sm:w-4" aria-hidden="true" />
            <span className="hidden whitespace-nowrap sm:inline">
              {lang === 'bn' ? '২৪/৭ লাইভ চ্যাট' : '24/7 Live Chat'}
            </span>
          </motion.button>
        ) : (
          <motion.div
            key="chat-panel"
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            role="dialog"
            aria-label={
              lang === 'bn' ? '২৪/৭ লাইভ সাপোর্ট চ্যাট' : '24/7 Live Support Chat'
            }
            className="flex h-[min(600px,calc(100dvh-2rem))] w-[min(416px,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl sm:h-[min(590px,calc(100dvh-5rem))] 2xl:h-[min(650px,calc(100dvh-6rem))] 2xl:w-[450px] dark:border-zinc-800 dark:bg-zinc-950"
          >
            {/* Upgraded Studio Support Header */}
            <div className="border-b border-zinc-800 bg-zinc-950 px-4 py-3 text-white">
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2.5">
                  <img
                    src={data.profile.portraitUrl}
                    alt={data.profile.name[lang]}
                    className="h-9 w-9 shrink-0 rounded-full border border-zinc-700 object-cover object-top"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <h3 className="font-display whitespace-nowrap text-sm font-semibold">
                        {lang === 'bn' ? 'লাইভ চ্যাট' : 'Live Support'}
                      </h3>
                      {geminiConfigured && (
                        <span className="inline-flex shrink-0 items-center gap-0.5 rounded border border-blue-500/30 bg-blue-500/15 px-1.5 py-0.5 text-[10px] font-medium text-blue-300">
                          <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                          AI
                        </span>
                      )}
                    </div>
                    <p className="truncate text-[11px] text-zinc-400">
                      {lang === 'bn'
                        ? 'মোঃ ইব্রাহিম · ২৪/৭ সেবা'
                        : 'Md. Ibrahim · 24/7 Desk'}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setCallbackOpen((prev) => !prev)}
                    aria-expanded={callbackOpen}
                    aria-label={
                      lang === 'bn' ? 'কলব্যাক অনুরোধ ফর্ম' : 'Request Callback'
                    }
                    title={lang === 'bn' ? 'কলব্যাক চান' : 'Request Callback'}
                    className={`inline-flex h-8 items-center gap-1 rounded-lg px-2 text-[11px] font-medium transition-colors ${
                      callbackOpen
                        ? 'bg-blue-600 text-white'
                        : 'border border-zinc-700 bg-zinc-900 text-zinc-200 hover:border-blue-500 hover:text-white'
                    }`}
                  >
                    <PhoneCall className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span className="hidden sm:inline">
                      {lang === 'bn' ? 'কলব্যাক' : 'Callback'}
                    </span>
                  </button>

                  <a
                    href={transcriptWhatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={
                      lang === 'bn'
                        ? 'পুরো চ্যাট হোয়াটসঅ্যাপে পাঠান'
                        : 'Send chat to WhatsApp'
                    }
                    title={lang === 'bn' ? 'হোয়াটসঅ্যাপে পাঠান' : 'Send to WhatsApp'}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-emerald-400 transition-colors hover:border-emerald-500/50 hover:bg-zinc-800 hover:text-emerald-300"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>

                  {messages.length > 1 && (
                    <button
                      type="button"
                      onClick={handleResetChat}
                      aria-label={lang === 'bn' ? 'চ্যাট রিসেট করুন' : 'Clear conversation'}
                      title={lang === 'bn' ? 'নতুন চ্যাট' : 'Clear chat'}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-white"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    aria-label={lang === 'bn' ? 'চ্যাট বন্ধ করুন' : 'Close chat'}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-white"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>

            {/* Inline Quick Callback Drawer */}
            <AnimatePresence>
              {callbackOpen && (
                <motion.form
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  onSubmit={handleCallbackSubmit}
                  className="overflow-hidden border-b border-zinc-200 bg-zinc-50 px-4 py-3 text-xs dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <div className="flex items-center justify-between gap-2 pb-2">
                    <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                      {lang === 'bn'
                        ? 'দ্রুত কলব্যাক বা প্রজেক্ট বার্তা পাঠান'
                        : 'Instant Callback / Direct Dispatch'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setCallbackOpen(false)}
                      className="text-[11px] text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
                    >
                      {lang === 'bn' ? 'বাতিল' : 'Cancel'}
                    </button>
                  </div>

                  {cbError && (
                    <p className="mb-2 text-[11px] font-medium text-red-600 dark:text-red-400">
                      {cbError}
                    </p>
                  )}

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <input
                      type="text"
                      value={cbName}
                      onChange={(e) => setCbName(e.target.value)}
                      placeholder={lang === 'bn' ? 'আপনার নাম *' : 'Your Name *'}
                      aria-label={lang === 'bn' ? 'আপনার নাম' : 'Your Name'}
                      className="rounded-md border border-zinc-300 bg-white px-2.5 py-1.5 text-base text-zinc-900 placeholder:text-zinc-400 focus:border-blue-600 focus:outline-none sm:text-xs dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                    />
                    <input
                      type="text"
                      value={cbContact}
                      onChange={(e) => setCbContact(e.target.value)}
                      placeholder={
                        lang === 'bn' ? 'ফোন / হোয়াটসঅ্যাপ *' : 'Phone / WhatsApp *'
                      }
                      aria-label={
                        lang === 'bn' ? 'ফোন বা হোয়াটসঅ্যাপ নম্বর' : 'Phone or WhatsApp'
                      }
                      className="rounded-md border border-zinc-300 bg-white px-2.5 py-1.5 text-base text-zinc-900 placeholder:text-zinc-400 focus:border-blue-600 focus:outline-none sm:text-xs dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                    />
                  </div>
                  <div className="mt-2 flex gap-2">
                    <input
                      type="text"
                      value={cbTopic}
                      onChange={(e) => setCbTopic(e.target.value)}
                      placeholder={
                        lang === 'bn'
                          ? 'প্রয়োজন বা পদবি (ঐচ্ছিক)'
                          : 'Role or project note (optional)'
                      }
                      aria-label={lang === 'bn' ? 'বিষয়' : 'Topic'}
                      className="flex-1 rounded-md border border-zinc-300 bg-white px-2.5 py-1.5 text-base text-zinc-900 placeholder:text-zinc-400 focus:border-blue-600 focus:outline-none sm:text-xs dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                    />
                    <button
                      type="submit"
                      className="shrink-0 whitespace-nowrap rounded-md bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-blue-700"
                    >
                      {lang === 'bn' ? 'প্রস্তুত করুন' : 'Prepare'}
                    </button>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>

            {/* Messages Area */}
            <div
              ref={scrollRef}
              className="flex-1 space-y-3.5 overflow-y-auto bg-[#FAFAFA] p-4 dark:bg-[#09090B]"
            >
              {messages.map((msg) => {
                const blocks = parseChatBlocks(msg.text);
                const isUser = msg.sender === 'user';

                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.16 }}
                    className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`group relative max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed sm:text-[13px] ${
                        isUser
                          ? 'rounded-br-sm bg-blue-600 text-white shadow-sm'
                          : msg.isError
                            ? 'rounded-bl-sm border border-red-200 bg-red-50 text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200'
                            : 'rounded-bl-sm border border-zinc-200 bg-white text-zinc-800 shadow-xs dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200'
                      }`}
                    >
                      <div className="space-y-1.5">
                        {blocks.map((block, bIdx) =>
                          block.type === 'list' && block.items ? (
                            <ul key={bIdx} className="list-disc space-y-1 pl-4">
                              {block.items.map((itemSegs, iIdx) => (
                                <li key={iIdx}>{renderSegments(itemSegs)}</li>
                              ))}
                            </ul>
                          ) : (
                            <p key={bIdx}>
                              {renderSegments(block.segments || [])}
                            </p>
                          )
                        )}
                      </div>

                      <div
                        className={`mt-1.5 flex items-center justify-between gap-3 text-[10px] ${
                          isUser
                            ? 'text-blue-100/80'
                            : msg.isError
                              ? 'text-red-600/80 dark:text-red-300/80'
                              : 'text-zinc-400 dark:text-zinc-500'
                        }`}
                      >
                        <span>{msg.timestamp}</span>
                        {!isUser && !msg.isError && msg.id !== 'welcome' && (
                          <button
                            type="button"
                            onClick={() => handleCopy(msg.id, msg.text)}
                            aria-label={lang === 'bn' ? 'বার্তা কপি করুন' : 'Copy reply'}
                            className="inline-flex items-center gap-1 rounded px-1 py-0.5 text-[10px] font-medium text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                          >
                            {copiedId === msg.id ? (
                              <>
                                <Check className="h-2.5 w-2.5 text-emerald-500" aria-hidden="true" />
                                {lang === 'bn' ? 'কপি হয়েছে' : 'Copied'}
                              </>
                            ) : (
                              <>
                                <Copy className="h-2.5 w-2.5" aria-hidden="true" />
                                {lang === 'bn' ? 'কপি' : 'Copy'}
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    </div>

                    {msg.isError && msg.retryQuery && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => sendQuery(msg.retryQuery!, true)}
                          className="inline-flex items-center gap-1 rounded-md border border-red-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-red-700 hover:bg-red-50 dark:border-red-800 dark:bg-zinc-900 dark:text-red-300 dark:hover:bg-red-950/60"
                        >
                          <RotateCcw className="h-3 w-3" aria-hidden="true" />
                          {lang === 'bn' ? 'পুনরায় চেষ্টা করুন' : 'Retry'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const faq = generateInstantSupportReply(
                              msg.retryQuery!,
                              lang,
                              data
                            );
                            setMessages((prev) => [
                              ...prev.filter((m) => m.id !== msg.id),
                              {
                                id: `faq-${Date.now()}`,
                                sender: 'desk',
                                timestamp: formatMessageTime(),
                                text: faq.text,
                                actions: faq.actions,
                              },
                            ]);
                          }}
                          className="inline-flex items-center gap-1 rounded-md border border-zinc-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-zinc-800 hover:border-blue-400 hover:text-blue-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:text-blue-400"
                        >
                          {lang === 'bn'
                            ? 'তাৎক্ষণিক প্রোফাইল উত্তর'
                            : 'Instant Profile Answer'}
                        </button>
                      </div>
                    )}

                    {msg.actions && msg.actions.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {msg.actions.map((act, idx) =>
                          act.type === 'scroll' && act.targetId ? (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => {
                                setIsOpen(false);
                                onScrollToSection(act.targetId!);
                              }}
                              className="inline-flex items-center gap-1 rounded-md border border-zinc-300 bg-white px-2.5 py-1 text-[11px] font-medium text-zinc-800 transition-colors hover:border-blue-400 hover:text-blue-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-blue-500 dark:hover:text-blue-400"
                            >
                              {act.targetId === 'schedule' && (
                                <Calendar className="h-3 w-3" aria-hidden="true" />
                              )}
                              {act.label}
                              <ArrowRight className="h-3 w-3" aria-hidden="true" />
                            </button>
                          ) : act.type === 'view-cv' ? (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => {
                                setIsOpen(false);
                                if (onOpenCvModal) {
                                  onOpenCvModal();
                                } else {
                                  onScrollToSection('resume');
                                }
                              }}
                              className="inline-flex items-center gap-1 whitespace-nowrap rounded-md border border-blue-600 bg-blue-600 px-2.5 py-1 text-[11px] font-semibold text-white transition-colors hover:bg-blue-700"
                            >
                              <Eye className="h-3 w-3 shrink-0" aria-hidden="true" />
                              {act.label}
                            </button>
                          ) : act.type === 'cv' ? (
                            <button
                              key={idx}
                              type="button"
                              onClick={async () => {
                                const ok = await downloadCvPdf(
                                  act.href || data.profile.cvPdfUrl
                                );
                                if (!ok) {
                                  setIsOpen(false);
                                  if (onOpenCvModal) {
                                    onOpenCvModal();
                                  } else {
                                    onScrollToSection('resume');
                                  }
                                }
                              }}
                              className="inline-flex items-center gap-1 whitespace-nowrap rounded-md border border-blue-200 bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-700 transition-colors hover:bg-blue-100 dark:border-blue-900 dark:bg-blue-950/60 dark:text-blue-300"
                            >
                              <Download className="h-3 w-3 shrink-0" aria-hidden="true" />
                              {act.label}
                            </button>
                          ) : (
                            <a
                              key={idx}
                              href={act.href}
                              target={act.type === 'whatsapp' ? '_blank' : undefined}
                              rel={
                                act.type === 'whatsapp'
                                  ? 'noopener noreferrer'
                                  : undefined
                              }
                              className={`inline-flex items-center gap-1 whitespace-nowrap rounded-md border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                                act.type === 'whatsapp'
                                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300'
                                  : 'border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100 dark:border-blue-900 dark:bg-blue-950/60 dark:text-blue-300'
                              }`}
                            >
                              {act.type === 'tel' && (
                                <Phone className="h-3 w-3 shrink-0" aria-hidden="true" />
                              )}
                              {act.type === 'email' && (
                                <Mail className="h-3 w-3 shrink-0" aria-hidden="true" />
                              )}
                              {act.label}
                            </a>
                          )
                        )}
                      </div>
                    )}
                  </motion.div>
                );
              })}

              {isSending && !isStreaming && (
                <div className="flex items-start">
                  <div className="inline-flex items-center gap-1.5 rounded-2xl rounded-bl-sm border border-zinc-200 bg-white px-3.5 py-2.5 text-xs text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
                    <span className="flex gap-1" aria-hidden="true">
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-blue-600 [animation-delay:-0.3s] dark:bg-blue-400" />
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-blue-600 [animation-delay:-0.15s] dark:bg-blue-400" />
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-blue-600 dark:bg-blue-400" />
                    </span>
                    <span className="ml-1">
                      {activeReplyLang === 'bn' ? 'উত্তর লেখা হচ্ছে...' : 'Typing response...'}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Quick Topics */}
            <div className="flex flex-wrap gap-1.5 border-t border-zinc-200 bg-white px-3 py-2 dark:border-zinc-800 dark:bg-zinc-950">
              {quickTopics.map((topic) => (
                <button
                  key={topic}
                  type="button"
                  disabled={isSending}
                  onClick={() => sendQuery(topic)}
                  className="whitespace-nowrap rounded-md border border-zinc-200 bg-zinc-50 px-2 py-1 text-[11px] font-medium text-zinc-700 transition-colors hover:border-blue-400 hover:text-blue-600 disabled:opacity-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:text-blue-400"
                >
                  {topic}
                </button>
              ))}
            </div>

            {/* Input Bar */}
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 border-t border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-950"
            >
              <label htmlFor="live-chat-input" className="sr-only">
                {lang === 'bn' ? 'আপনার প্রশ্ন লিখুন' : 'Type your message'}
              </label>
              <input
                ref={inputRef}
                id="live-chat-input"
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={
                  lang === 'bn'
                    ? 'চাকরি, প্রজেক্ট রেট বা যোগাযোগ নিয়ে জিজ্ঞাসা করুন...'
                    : 'Ask about hiring, pricing, turnaround, or contact...'
                }
                className="flex-1 rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-base text-zinc-900 placeholder:text-zinc-400 focus:border-blue-600 focus:outline-none sm:text-xs dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500"
              />
              <button
                type="submit"
                disabled={!input.trim() || isSending}
                aria-label={lang === 'bn' ? 'পাঠান' : 'Send message'}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
