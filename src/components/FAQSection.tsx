import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, ChevronDown, HelpCircle } from 'lucide-react';
import type { FaqCategory, FaqItem, Language } from '../data/portfolioData';
import { filterFaqItems } from '../utils/portfolioLogic';

interface FAQSectionProps {
  lang: Language;
  faqs: FaqItem[];
  onAskQuestion: () => void;
}

export function FAQSection({ lang, faqs, onAskQuestion }: FAQSectionProps) {
  const [activeCategory, setActiveCategory] = useState<FaqCategory>('all');
  const [openId, setOpenId] = useState<string | null>(faqs[0]?.id ?? null);

  const tabs: Array<{ id: FaqCategory; label: string }> = [
    { id: 'all', label: lang === 'bn' ? 'সব প্রশ্ন' : 'All Questions' },
    { id: 'it-web', label: lang === 'bn' ? 'আইটি ও ওয়েব' : 'IT & Web' },
    { id: 'agency-design', label: lang === 'bn' ? 'ডিজাইন ও পেজ' : 'Design & E-Commerce' },
    { id: 'hiring', label: lang === 'bn' ? 'নিয়োগ ও প্রক্রিয়া' : 'Hiring & Process' },
  ];

  const visibleFaqs = filterFaqItems(faqs, activeCategory);

  return (
    <section
      id="faq"
      className="no-print scroll-mt-20 border-b border-zinc-200 py-16 sm:py-20 dark:border-zinc-800"
    >
      <div className="studio-container">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Sticky Column */}
          <motion.div
            initial={{ opacity: 0.94, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <div className="lg:sticky lg:top-24">
              <p className="text-sm font-medium text-blue-600 dark:text-blue-400">
                {lang === 'bn'
                  ? 'সাধারণ জিজ্ঞাসা ও সমাধান'
                  : 'IT Support & Service FAQ'}
              </p>
              <h2 className="font-display mt-2 text-balance text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl dark:text-zinc-50">
                {lang === 'bn'
                  ? 'আইটি সাপোর্ট, সার্ভিস ও নিয়োগ নিয়ে সাধারণ প্রশ্নোত্তর'
                  : 'Clear Answers on IT Support, Agency Workflow & Hiring'}
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                {lang === 'bn'
                  ? 'প্রজেক্ট ডেলিভারি সময়, ই-কমার্স পেজ মডারেশন, অফিস সাপোর্ট এবং ২৪/৭ যোগাযোগ সংক্রান্ত গুরুত্বপূর্ণ তথ্য এখানে সাজানো হয়েছে।'
                  : 'Quick answers regarding turnaround times, e-commerce page operations, website prototyping, Chattogram & remote availability, and 24/7 support.'}
              </p>

              {/* Category Filter Tabs */}
              <div
                role="tablist"
                aria-label={lang === 'bn' ? 'প্রশ্নোত্তর বিভাগ' : 'FAQ categories'}
                className="mt-6 flex flex-wrap gap-1.5 rounded-lg border border-zinc-200 bg-white p-1 dark:border-zinc-800 dark:bg-zinc-900"
              >
                {tabs.map((tab) => {
                  const active = activeCategory === tab.id;
                  return (
                    <button
                      key={tab.id}
                      role="tab"
                      type="button"
                      aria-selected={active}
                      onClick={() => {
                        setActiveCategory(tab.id);
                        const nextList = filterFaqItems(faqs, tab.id);
                        if (
                          nextList.length > 0 &&
                          !nextList.some((f) => f.id === openId)
                        ) {
                          setOpenId(nextList[0].id);
                        }
                      }}
                      className={`relative whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150 ${
                        active
                          ? 'text-white dark:text-zinc-900'
                          : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="faq-tab-pill"
                          transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                          className="absolute inset-0 rounded-md bg-zinc-900 dark:bg-zinc-100"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-6 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/70">
                <div className="flex items-start gap-3">
                  <HelpCircle
                    className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                      {lang === 'bn'
                        ? 'আপনার নির্দিষ্ট কোনো প্রশ্ন রয়েছে?'
                        : 'Have a specific role or IT requirement?'}
                    </p>
                    <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
                      {lang === 'bn'
                        ? 'সরাসরি মিটিং সিডিউল করুন অথবা নিচের ডানদিকের লাইভ চ্যাটে জিজ্ঞাসা করুন।'
                        : 'Schedule a direct call or ask via the 24/7 Live Chat anytime.'}
                    </p>
                    <button
                      type="button"
                      onClick={onAskQuestion}
                      className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 transition-colors hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
                    >
                      <span>
                        {lang === 'bn'
                          ? 'সরাসরি যোগাযোগ সেকশনে যান'
                          : 'Go to Contact & Scheduler'}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Accordion Column */}
          <motion.div
            initial={{ opacity: 0.94, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.45, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7"
          >
            <div className="divide-y divide-zinc-200 overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900/70">
              {visibleFaqs.map((item) => {
                const isOpen = openId === item.id;
                const panelId = `faq-panel-${item.id}`;
                return (
                  <div key={item.id} className="transition-colors hover:bg-zinc-50/70 dark:hover:bg-zinc-900">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpenId(isOpen ? null : item.id)}
                      className="flex w-full items-start justify-between gap-4 px-5 py-5 text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-blue-600 sm:px-6"
                    >
                      <span className="font-display text-sm font-semibold leading-snug text-zinc-950 sm:text-base dark:text-zinc-50">
                        {item.question[lang]}
                      </span>
                      <ChevronDown
                        className={`mt-0.5 h-4 w-4 shrink-0 text-zinc-500 transition-transform duration-200 dark:text-zinc-400 ${
                          isOpen ? 'rotate-180 text-blue-600 dark:text-blue-400' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          id={panelId}
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                          className="overflow-hidden"
                        >
                          <div className="px-5 pb-5 text-sm leading-relaxed text-zinc-600 sm:px-6 dark:text-zinc-300">
                            {item.answer[lang]}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
