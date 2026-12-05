import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CalendarCheck,
  Check,
  Copy,
  Mail,
  MessageSquare,
  Phone,
} from 'lucide-react';
import {
  BehanceIcon,
  FacebookIcon,
  InstagramIcon,
  LinkedInIcon,
} from './SocialIcons';
import type { Language, PortfolioData } from '../data/portfolioData';
import {
  buildEmailMailtoUrl,
  buildMeetingSummaryText,
  buildWhatsAppUrl,
  getContactEmails,
  normalizeExternalUrl,
  validateMeetingForm,
  type MeetingFormValues,
} from '../utils/portfolioLogic';

interface MeetingSchedulerProps {
  lang: Language;
  data: PortfolioData;
  preselectedTopic: string;
}

export function MeetingScheduler({
  lang,
  data,
  preselectedTopic,
}: MeetingSchedulerProps) {
  const defaultTopic =
    lang === 'bn'
      ? 'চাকরি / সাক্ষাৎকার ও অফিস অপারেশন'
      : 'Job Interview & Office Operations';

  const [form, setForm] = useState<MeetingFormValues>({
    name: '',
    organization: '',
    contact: '',
    topic: preselectedTopic || defaultTopic,
    date: '',
    timeSlot: '11:00 AM BST',
    notes: '',
  });

  const [errors, setErrors] = useState<
    Partial<Record<keyof MeetingFormValues, string>>
  >({});
  const [confirmedSummary, setConfirmedSummary] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    if (preselectedTopic) {
      setForm((prev) => ({ ...prev, topic: preselectedTopic }));
    }
  }, [preselectedTopic]);

  const topicOptions = [
    lang === 'bn'
      ? 'চাকরি / সাক্ষাৎকার ও অফিস অপারেশন'
      : 'Job Interview & Office Operations',
    ...data.services.map((s) => s.title[lang]),
  ];

  const timeSlots = [
    '10:00 AM BST',
    '11:00 AM BST',
    '02:00 PM BST',
    '04:30 PM BST',
    '08:00 PM BST',
    '10:00 PM BST (24/7)',
  ];

  const todayIso = new Date().toISOString().split('T')[0];

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Ignore clipboard permission errors in restricted contexts
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validation = validateMeetingForm(form, lang);
    setErrors(validation.errors);
    if (!validation.valid) {
      setConfirmedSummary(null);
      return;
    }

    const summary = buildMeetingSummaryText(form, lang);
    setConfirmedSummary(summary);
  };

  const whatsappDispatchUrl = confirmedSummary
    ? buildWhatsAppUrl(data.contact.whatsappPrimary, confirmedSummary)
    : buildWhatsAppUrl(
        data.contact.whatsappPrimary,
        lang === 'bn'
          ? 'আসসালামু আলাইকুম ইব্রাহিম, আমি একটি মিটিং সিডিউল করতে চাই।'
          : 'Hello Md. Ibrahim, I would like to schedule a meeting.'
      );

  const emailDispatchUrl = confirmedSummary
    ? buildEmailMailtoUrl(
        data.contact.email,
        lang === 'bn'
          ? `মিটিং অনুরোধ: ${form.topic} — ${form.name}`
          : `Meeting Request: ${form.topic} — ${form.name}`,
        confirmedSummary
      )
    : buildEmailMailtoUrl(
        data.contact.email,
        'Portfolio Inquiry — Md. Ibrahim',
        ''
      );

  return (
    <section id="schedule" className="scroll-mt-20 py-16 sm:py-20">
      <div className="studio-container">
        <motion.div
          initial={{ opacity: 0.94, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="mb-10 border-b border-zinc-200 pb-8 dark:border-zinc-800"
        >
          <p className="text-sm font-medium text-blue-600 dark:text-blue-400">
            {lang === 'bn' ? '২৪/৭ যোগাযোগ ও এক্সিকিউটিভ সিডিউল' : '24/7 Executive Contact & Scheduling'}
          </p>
          <h2 className="font-display mt-2 max-w-2xl text-balance text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl dark:text-zinc-50">
            {lang === 'bn'
              ? 'সরাসরি ইন্টারভিউ বা প্রজেক্ট কনসালটেশন সিডিউল করুন'
              : 'Schedule an Executive Interview or Project Consultation'}
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left 7 Columns: Meeting Booking Form */}
          <motion.div
            initial={{ opacity: 0.94, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8 lg:col-span-7 dark:border-zinc-800 dark:bg-zinc-900/70"
          >
            <h3 className="font-display text-lg font-semibold text-zinc-950 dark:text-zinc-50">
              {lang === 'bn' ? 'মিটিং বুকিং ফর্ম' : 'Request a Meeting Slot'}
            </h3>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              {lang === 'bn'
                ? 'তথ্য পূরণ করে সাবমিট করলে এক ক্লিকেই আমার হোয়াটসঅ্যাপ ও ইমেইলে সরাসরি পাঠাতে পারবেন।'
                : 'Complete the details below to generate a one-click WhatsApp and Email dispatch directly to Md. Ibrahim.'}
            </p>

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="meet-name"
                    className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                  >
                    {lang === 'bn' ? 'আপনার নাম *' : 'Full Name *'}
                  </label>
                  <input
                    id="meet-name"
                    type="text"
                    value={form.name}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, name: e.target.value }))
                    }
                    placeholder={
                      lang === 'bn' ? 'যেমনঃ তারিকুল ইসলাম' : 'e.g. Tariqul Islam'
                    }
                    className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 focus:border-blue-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                  />
                  {errors.name && (
                    <p className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="meet-org"
                    className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                  >
                    {lang === 'bn'
                      ? 'প্রতিষ্ঠানের নাম (ঐচ্ছিক)'
                      : 'Company / Organization'}
                  </label>
                  <input
                    id="meet-org"
                    type="text"
                    value={form.organization}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        organization: e.target.value,
                      }))
                    }
                    placeholder={
                      lang === 'bn'
                        ? 'যেমনঃ অ্যাপেক্স কমার্স'
                        : 'e.g. Apex Commerce Ltd.'
                    }
                    className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 focus:border-blue-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="meet-contact"
                    className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                  >
                    {lang === 'bn'
                      ? 'ফোন / হোয়াটসঅ্যাপ / ইমেইল *'
                      : 'Phone / WhatsApp / Email *'}
                  </label>
                  <input
                    id="meet-contact"
                    type="text"
                    value={form.contact}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, contact: e.target.value }))
                    }
                    placeholder="+880 1XXX-XXXXXX"
                    className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 focus:border-blue-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                  />
                  {errors.contact && (
                    <p className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">
                      {errors.contact}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="meet-topic"
                    className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                  >
                    {lang === 'bn' ? 'আলোচনার বিষয়' : 'Consultation Topic'}
                  </label>
                  <select
                    id="meet-topic"
                    value={form.topic}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, topic: e.target.value }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 focus:border-blue-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                  >
                    {topicOptions.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="meet-date"
                    className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                  >
                    {lang === 'bn' ? 'পছন্দের তারিখ *' : 'Preferred Date *'}
                  </label>
                  <input
                    id="meet-date"
                    type="date"
                    min={todayIso}
                    value={form.date}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, date: e.target.value }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 focus:border-blue-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                  />
                  {errors.date && (
                    <p className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">
                      {errors.date}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="meet-time"
                    className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                  >
                    {lang === 'bn' ? 'সময় নির্বাচন *' : 'Time Slot *'}
                  </label>
                  <select
                    id="meet-time"
                    value={form.timeSlot}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, timeSlot: e.target.value }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 focus:border-blue-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                  >
                    {timeSlots.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                  {errors.timeSlot && (
                    <p className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">
                      {errors.timeSlot}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="meet-notes"
                  className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                >
                  {lang === 'bn'
                    ? 'সংক্ষিপ্ত বার্তা (ঐচ্ছিক)'
                    : 'Brief Agenda or Notes'}
                </label>
                <textarea
                  id="meet-notes"
                  rows={3}
                  value={form.notes}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, notes: e.target.value }))
                  }
                  placeholder={
                    lang === 'bn'
                      ? 'আপনার প্রতিষ্ঠান, চাকরির ধরন বা প্রজেক্ট সম্পর্কে সংক্ষেপে লিখুন...'
                      : 'Share brief details about the role, project scope, or call link...'
                  }
                  className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 focus:border-blue-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                />
              </div>

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-blue-700"
              >
                <CalendarCheck className="h-4 w-4" aria-hidden="true" />
                {lang === 'bn'
                  ? 'মিটিং সামারি তৈরি করুন'
                  : 'Prepare Meeting Dispatch'}
              </button>
            </form>

            {/* Confirmed Summary & Direct WhatsApp / Email Dispatch */}
            <AnimatePresence>
              {confirmedSummary && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                  data-testid="meeting-confirmation"
                  className="mt-6 rounded-xl border border-blue-200 bg-blue-50/70 p-5 dark:border-blue-900/60 dark:bg-blue-950/30"
                >
                <p className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                  {lang === 'bn'
                    ? 'মিটিং অনুরোধ প্রস্তুত! এখনই পাঠান:'
                    : 'Meeting Request Ready — Send Directly:'}
                </p>
                <pre className="mt-2.5 whitespace-pre-wrap rounded-lg border border-zinc-200 bg-white p-3 text-xs leading-relaxed text-zinc-800 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200">
                  {confirmedSummary}
                </pre>

                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                  <a
                    href={whatsappDispatchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-700"
                  >
                    <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                    {lang === 'bn' ? 'হোয়াটসঅ্যাপে পাঠান' : 'Send via WhatsApp'}
                  </a>
                  <a
                    href={emailDispatchUrl}
                    className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-zinc-900 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
                  >
                    <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                    {lang === 'bn' ? 'ইমেইলে পাঠান' : 'Send via Email'}
                  </a>
                  <button
                    type="button"
                    onClick={() => handleCopy('summary', confirmedSummary)}
                    className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
                  >
                    {copiedKey === 'summary' ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                        {lang === 'bn' ? 'কপি হয়েছে' : 'Copied'}
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        {lang === 'bn' ? 'কপি করুন' : 'Copy Details'}
                      </>
                    )}
                  </button>
                </div>
              </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Right 5 Columns: Direct 24/7 Hotlines, Personal & Social Profiles */}
          <motion.div
            initial={{ opacity: 0.94, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.4, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-6 lg:col-span-5"
          >
            <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900/70">
              <h3 className="font-display text-base font-semibold text-zinc-950 dark:text-zinc-50">
                {lang === 'bn'
                  ? '২৪/৭ সার্ভিস হটলাইন'
                  : '24/7 Service Hotlines'}
              </h3>
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                {lang === 'bn'
                  ? 'জরুরি প্রয়োজনে দিন-রাত যেকোনো সময় কল করতে পারেন।'
                  : 'Round-the-clock support lines for business inquiries and urgent assistance.'}
              </p>
              <div className="mt-4 space-y-2.5">
                {data.contact.serviceHotlines24x7.map((num) => (
                  <div
                    key={num}
                    className="flex items-center justify-between gap-2 rounded-lg border border-zinc-200 px-3.5 py-2.5 dark:border-zinc-800"
                  >
                    <a
                      href={`tel:${num}`}
                      className="font-mono-tabular flex items-center gap-2 text-sm font-semibold text-zinc-900 hover:text-blue-600 dark:text-zinc-100 dark:hover:text-blue-400"
                    >
                      <Phone className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                      {num}
                    </a>
                    <button
                      type="button"
                      onClick={() => handleCopy(num, num)}
                      aria-label={`Copy ${num}`}
                      className="text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                    >
                      {copiedKey === num
                        ? lang === 'bn'
                          ? 'কপি হয়েছে'
                          : 'Copied'
                        : lang === 'bn'
                          ? 'কপি'
                          : 'Copy'}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900/70">
              <h3 className="font-display text-base font-semibold text-zinc-950 dark:text-zinc-50">
                {lang === 'bn'
                  ? 'ব্যক্তিগত ফোন, হোয়াটসঅ্যাপ ও ইমেইল'
                  : 'Direct Phone, WhatsApp & Email'}
              </h3>

              <div className="mt-4 space-y-2.5">
                {data.contact.personalNumbers.map((num) => (
                  <div
                    key={num}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-zinc-200 px-3.5 py-2.5 dark:border-zinc-800"
                  >
                    <a
                      href={`tel:${num}`}
                      className="font-mono-tabular flex min-w-0 items-center gap-2 text-sm font-medium text-zinc-900 hover:text-blue-600 dark:text-zinc-100 dark:hover:text-blue-400"
                    >
                      <Phone className="h-3.5 w-3.5 text-zinc-500" aria-hidden="true" />
                      {num}
                    </a>
                    <div className="flex items-center gap-2">
                      <a
                        href={buildWhatsAppUrl(
                          num,
                          lang === 'bn'
                            ? 'আসসালামু আলাইকুম ইব্রাহিম, আপনার পোর্টফোলিও থেকে মেসেজ করছি।'
                            : 'Hello Md. Ibrahim, reaching out from your portfolio.'
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 dark:text-emerald-400"
                      >
                        WhatsApp
                      </a>
                    </div>
                  </div>
                ))}

                {getContactEmails(data.contact).map((addr) => {
                  const addrDispatchUrl = confirmedSummary
                    ? buildEmailMailtoUrl(
                        addr,
                        lang === 'bn'
                          ? `মিটিং অনুরোধ: ${form.topic} — ${form.name}`
                          : `Meeting Request: ${form.topic} — ${form.name}`,
                        confirmedSummary
                      )
                    : buildEmailMailtoUrl(addr, 'Portfolio Inquiry — Md. Ibrahim', '');

                  return (
                    <div
                      key={addr}
                      className="flex items-center justify-between gap-2 rounded-lg border border-zinc-200 px-3.5 py-2.5 dark:border-zinc-800"
                    >
                      <a
                        href={addrDispatchUrl}
                        className="flex min-w-0 items-center gap-2 truncate text-sm font-medium text-zinc-900 hover:text-blue-600 dark:text-zinc-100 dark:hover:text-blue-400"
                      >
                        <Mail className="h-3.5 w-3.5 shrink-0 text-zinc-500" aria-hidden="true" />
                        <span className="truncate">{addr}</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => handleCopy(`email:${addr}`, addr)}
                        aria-label={`Copy ${addr}`}
                        className="shrink-0 text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                      >
                        {copiedKey === `email:${addr}`
                          ? lang === 'bn'
                            ? 'কপি হয়েছে'
                            : 'Copied'
                          : lang === 'bn'
                            ? 'কপি'
                            : 'Copy'}
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Clean Social Icon Bar */}
              <div className="mt-5 flex items-center gap-2.5 border-t border-zinc-100 pt-4 dark:border-zinc-800">
                {[
                  {
                    id: 'linkedin',
                    label: 'LinkedIn',
                    url: normalizeExternalUrl(data.contact.linkedin),
                    Icon: LinkedInIcon,
                    hoverClass:
                      'hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600 dark:hover:border-blue-800 dark:hover:bg-blue-950/60 dark:hover:text-blue-400',
                  },
                  {
                    id: 'facebook',
                    label: 'Facebook',
                    url: normalizeExternalUrl(data.contact.facebook),
                    Icon: FacebookIcon,
                    hoverClass:
                      'hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600 dark:hover:border-blue-800 dark:hover:bg-blue-950/60 dark:hover:text-blue-400',
                  },
                  {
                    id: 'instagram',
                    label: 'Instagram',
                    url: normalizeExternalUrl(data.contact.instagram),
                    Icon: InstagramIcon,
                    hoverClass:
                      'hover:border-pink-300 hover:bg-pink-50 hover:text-pink-600 dark:hover:border-pink-800 dark:hover:bg-pink-950/60 dark:hover:text-pink-400',
                  },
                  {
                    id: 'behance',
                    label: 'Behance',
                    url: normalizeExternalUrl(data.contact.behance),
                    Icon: BehanceIcon,
                    hoverClass:
                      'hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-600 dark:hover:border-indigo-800 dark:hover:bg-indigo-950/60 dark:hover:text-indigo-400',
                  },
                ].map(({ id, label, url, Icon, hoverClass }) => (
                  <motion.a
                    key={id}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    title={label}
                    whileHover={{ y: -2, scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-zinc-700 transition-colors dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 ${hoverClass}`}
                  >
                    <Icon className="h-[18px] w-[18px]" />
                  </motion.a>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
