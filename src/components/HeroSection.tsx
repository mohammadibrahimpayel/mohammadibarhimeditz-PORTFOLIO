import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Calendar,
  Clock,
  FileText,
  Globe,
  Moon,
  Sun,
} from 'lucide-react';
import type { Language, PortfolioData, ThemeMode } from '../data/portfolioData';

interface HeroSectionProps {
  lang: Language;
  theme: ThemeMode;
  data: PortfolioData;
  onToggleLanguage: (next: Language) => void;
  onToggleTheme: (next: ThemeMode) => void;
  onBookMeeting: () => void;
  onOpenCvModal: () => void;
}

export function HeroSection({
  lang,
  theme,
  data,
  onToggleLanguage,
  onToggleTheme,
  onBookMeeting,
  onOpenCvModal,
}: HeroSectionProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-zinc-200 dark:border-zinc-800"
    >
      {/* Architectural dot canvas & subtle animated ambient lighting */}
      <div
        aria-hidden="true"
        className="bg-studio-grid pointer-events-none absolute inset-0 opacity-75 [mask-image:radial-gradient(ellipse_75%_65%_at_50%_15%,#000_55%,transparent_100%)]"
      />
      <motion.div
        aria-hidden="true"
        animate={{ opacity: [0.22, 0.38, 0.22], scale: [1, 1.07, 1] }}
        transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -top-24 right-[12%] h-80 w-80 rounded-full bg-blue-500/12 blur-3xl dark:bg-blue-500/18"
      />
      <motion.div
        aria-hidden="true"
        animate={{ opacity: [0.14, 0.25, 0.14], scale: [1, 1.05, 1] }}
        transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut', delay: 1.5 }}
        className="pointer-events-none absolute bottom-12 left-[6%] h-64 w-64 rounded-full bg-amber-500/8 blur-3xl dark:bg-amber-400/10"
      />

      <div className="studio-container relative pb-12 pt-5 sm:pb-16 sm:pt-8">
        {/* Workspace Preferences Toolbar */}
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="mb-8 flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200/70 pb-4 dark:border-zinc-800/70"
        >
          <p className="flex items-center gap-2 text-xs font-medium text-zinc-700 dark:text-zinc-300">
            <Clock className="h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden="true" />
            <span>{data.profile.availabilityLabel[lang]}</span>
          </p>

          <div className="flex flex-wrap items-center gap-2.5">
            <div
              role="group"
              aria-label={lang === 'bn' ? 'ভাষা নির্বাচন' : 'Language selector'}
              className="inline-flex items-center rounded-lg border border-zinc-200 bg-white p-0.5 dark:border-zinc-800 dark:bg-zinc-900"
            >
              <button
                type="button"
                onClick={() => onToggleLanguage('en')}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150 ${
                  lang === 'en'
                    ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                    : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
                }`}
              >
                <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                English
              </button>
              <button
                type="button"
                onClick={() => onToggleLanguage('bn')}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150 ${
                  lang === 'bn'
                    ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                    : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
                }`}
              >
                বাংলা
              </button>
            </div>

            <div
              role="group"
              aria-label={lang === 'bn' ? 'থিম নির্বাচন' : 'Theme mode selector'}
              className="inline-flex items-center rounded-lg border border-zinc-200 bg-white p-0.5 dark:border-zinc-800 dark:bg-zinc-900"
            >
              <button
                type="button"
                onClick={() => onToggleTheme('light')}
                aria-label={lang === 'bn' ? 'লাইট মোড' : 'Light mode'}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors duration-150 ${
                  theme === 'light'
                    ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                    : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
                }`}
              >
                <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                {lang === 'bn' ? 'সাদা' : 'Light'}
              </button>
              <button
                type="button"
                onClick={() => onToggleTheme('dark')}
                aria-label={lang === 'bn' ? 'ডার্ক মোড' : 'Dark mode'}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors duration-150 ${
                  theme === 'dark'
                    ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                    : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
                }`}
              >
                <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                {lang === 'bn' ? 'ডার্ক' : 'Dark'}
              </button>
            </div>
          </div>
        </motion.div>

        {/* 2-Column Executive Split Hero */}
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col justify-between lg:col-span-7">
            <div>
              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                className="mb-4 text-sm font-medium text-blue-600 dark:text-blue-400"
              >
                {data.profile.kicker[lang]}
              </motion.p>

              <motion.h1
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
                className="font-display max-w-2xl text-balance text-[clamp(1.85rem,3.5vw,3.4rem)] font-bold leading-[1.13] tracking-tight text-zinc-950 dark:text-zinc-50"
              >
                {data.profile.heroHeadline[lang]}
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
                className="mt-6 max-w-2xl text-base leading-relaxed text-zinc-600 sm:text-[17px] dark:text-zinc-300"
              >
                {data.profile.heroLead[lang]}
              </motion.p>
            </div>

            <div>
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="mt-8 flex flex-wrap items-center gap-3"
              >
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02, y: -1 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ duration: 0.15 }}
                  onClick={onBookMeeting}
                  className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors duration-150 hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                >
                  <Calendar className="h-4 w-4" aria-hidden="true" />
                  {lang === 'bn' ? 'মিটিং সিডিউল করুন' : 'Schedule Consultation'}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </motion.button>

                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02, y: -1 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ duration: 0.15 }}
                  onClick={onOpenCvModal}
                  className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-zinc-300 bg-white px-5 py-3 text-sm font-semibold text-zinc-900 shadow-xs transition-colors duration-150 hover:border-blue-500 hover:text-blue-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-blue-500 dark:hover:text-blue-400"
                >
                  <FileText className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                  {lang === 'bn' ? 'সিভি দেখুন' : 'View CV'}
                </motion.button>
              </motion.div>
            </div>
          </div>

          {/* Studio-Framed Executive Portrait */}
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
            className="relative flex items-stretch lg:col-span-5"
          >
            {/* Soft backplate ambient glow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-3 rounded-3xl bg-gradient-to-tr from-blue-600/12 via-transparent to-amber-500/12 blur-2xl dark:from-blue-500/18 dark:to-amber-400/14"
            />
            <motion.div
              whileHover={{ y: -4 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="group relative flex w-full flex-col overflow-hidden rounded-2xl border border-zinc-200/90 bg-zinc-950 shadow-[0_28px_60px_-18px_rgba(9,9,11,0.28)] ring-1 ring-white/15 sm:min-h-[390px] lg:min-h-[450px] 2xl:min-h-[510px] dark:border-zinc-800 dark:shadow-[0_28px_60px_-18px_rgba(0,0,0,0.8)]"
            >
              {/* Subtle top studio gleam */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 z-10 h-px bg-gradient-to-r from-transparent via-amber-300/60 to-transparent"
              />

              {!imgError ? (
                <div className="relative h-full w-full flex-1 overflow-hidden">
                  <img
                    src={data.profile.portraitUrl}
                    alt={
                      lang === 'bn'
                        ? 'মোঃ ইব্রাহিম — কম্পিউটার সায়েন্স শিক্ষার্থী ও RNI Graphics প্রতিষ্ঠাতা'
                        : 'Md. Ibrahim — Computer Science student and RNI Graphics founder'
                    }
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="h-[360px] w-full object-cover object-[50%_12%] transition-transform duration-700 ease-out group-hover:scale-[1.03] sm:h-[430px] lg:h-full"
                  />
                  {/* Balanced studio lighting vignette & scrim */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09090B]/95 via-[#09090B]/25 to-transparent"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/12 rounded-2xl"
                  />
                </div>
              ) : (
                <div className="flex h-full min-h-[360px] flex-col items-center justify-center bg-gradient-to-br from-zinc-800 to-zinc-950 p-8 text-center">
                  <span className="font-display text-3xl font-bold text-zinc-100">
                    {data.profile.name[lang]}
                  </span>
                  <span className="mt-2 text-sm text-zinc-400">
                    {data.profile.presentAddress[lang]}
                  </span>
                </div>
              )}

              <div className="absolute inset-x-0 bottom-0 z-10 flex items-end justify-between gap-3 p-5 text-white sm:p-6">
                <div>
                  <p className="font-display text-lg font-bold tracking-tight text-white sm:text-xl">
                    {data.profile.name[lang]}
                  </p>
                  <p className="mt-1 text-xs font-medium text-zinc-300">
                    {lang === 'bn'
                      ? 'প্রতিষ্ঠাতা, RNI Graphics · হালিশহর, চট্টগ্রাম'
                      : 'Founder, RNI Graphics · Halishahar, Chattogram'}
                  </p>
                </div>
                <span className="font-mono-tabular shrink-0 text-[11px] font-semibold tracking-wider text-amber-300/90">
                  EST. 2020
                </span>
              </div>
            </motion.div>
          </motion.div>
        </div>

        {/* Full-Width 4-Column Executive Summary Strip */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="mt-10 grid grid-cols-2 divide-y divide-zinc-200 overflow-hidden rounded-2xl border border-zinc-200 bg-white/95 shadow-sm backdrop-blur-sm sm:grid-cols-4 sm:divide-x sm:divide-y-0 dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900/80"
        >
          {data.metrics.map((metric, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.3 + idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
              className="px-5 py-4 transition-colors duration-150 hover:bg-zinc-50 dark:hover:bg-zinc-800/60"
            >
              <div className="font-mono-tabular text-lg font-semibold tracking-tight text-zinc-950 sm:text-xl dark:text-zinc-50">
                {metric.value[lang]}
              </div>
              <div className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
                {metric.label[lang]}
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>

      {/* Animated Editorial Marquee Ribbon Divider */}
      <div className="overflow-hidden border-t border-zinc-200 bg-zinc-100/70 py-3 dark:border-zinc-800 dark:bg-zinc-900/40">
        <div className="animate-marquee items-center gap-8 text-xs font-medium text-zinc-600 dark:text-zinc-400">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex shrink-0 items-center gap-6 px-3">
              <span>{lang === 'bn' ? 'কর্পোরেট গ্রাফিক ডিজাইন' : 'Corporate Graphic Design'}</span>
              <span aria-hidden="true">·</span>
              <span>{lang === 'bn' ? 'কমার্শিয়াল ভিডিও এডিটিং' : 'Commercial Video Editing'}</span>
              <span aria-hidden="true">·</span>
              <span>{lang === 'bn' ? 'ই-কমার্স ও পেজ অপারেশন' : 'E-Commerce Operations'}</span>
              <span aria-hidden="true">·</span>
              <span>{lang === 'bn' ? 'এআই-সমর্থিত ওয়েব ডেভেলপমেন্ট' : 'AI Web Prototyping'}</span>
              <span aria-hidden="true">·</span>
              <span>{lang === 'bn' ? 'অফিস ও হিসাব ব্যবস্থাপনা' : 'Executive Office & Accounts'}</span>
              <span aria-hidden="true">·</span>
              <span>RNI Graphics</span>
              <span aria-hidden="true">·</span>
              <span>{lang === 'bn' ? '২৪/৭ ডিজিটাল সাপোর্ট' : '24/7 Digital Support'}</span>
              <span aria-hidden="true">·</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
