import { useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BadgeCheck,
  CheckCircle2,
  MessageSquarePlus,
  Quote,
  Star,
  X,
} from 'lucide-react';
import type { Language, ReviewItem } from '../data/portfolioData';
import {
  computeInitials,
  validateReviewForm,
  type ReviewFormValues,
} from '../utils/portfolioLogic';

interface TestimonialsSectionProps {
  lang: Language;
  reviews: ReviewItem[];
  onAddReview: (review: ReviewItem) => void;
}

export function TestimonialsSection({
  lang,
  reviews,
  onAddReview,
}: TestimonialsSectionProps) {
  const [formOpen, setFormOpen] = useState(false);
  const [submittedNotice, setSubmittedNotice] = useState(false);
  const [values, setValues] = useState<ReviewFormValues>({
    authorName: '',
    organization: '',
    serviceTag: 'E-Commerce & Page Moderation',
    rating: 5,
    quote: '',
  });
  const [errors, setErrors] = useState<
    Partial<Record<keyof ReviewFormValues, string>>
  >({});

  const avgRating =
    reviews.length > 0
      ? (
          reviews.reduce((sum, r) => sum + (r.rating || 5), 0) / reviews.length
        ).toFixed(1)
      : '5.0';

  const serviceOptions =
    lang === 'bn'
      ? [
          'ই-কমার্স ও পেজ মডারেশন',
          'গ্রাফিক ডিজাইন ও ব্র্যান্ডিং',
          'প্রোমোশনাল ভিডিও এডিটিং',
          'ওয়েবসাইট ডিজাইন ও আইটি সাপোর্ট',
          'অফিস অ্যাডমিন ও হিসাব ব্যবস্থাপনা',
        ]
      : [
          'E-Commerce & Page Moderation',
          'Graphic Design & Branding',
          'Promotional Video Editing',
          'Website Design & IT Support',
          'Office Admin & Accounts Support',
        ];

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const res = validateReviewForm(values, lang);
    setErrors(res.errors);
    if (!res.valid) return;

    const cleanName = values.authorName.trim();
    const cleanOrg = values.organization.trim();
    const cleanQuote = values.quote.trim();

    const newReview: ReviewItem = {
      id: `rev-${Date.now()}`,
      authorName: { en: cleanName, bn: cleanName },
      authorRole: {
        en: 'Client Feedback',
        bn: 'গ্রাহক মতামত',
      },
      organization: { en: cleanOrg, bn: cleanOrg },
      initials: computeInitials(cleanName),
      serviceTag: { en: values.serviceTag, bn: values.serviceTag },
      rating: values.rating,
      dateLabel: { en: 'Just Added', bn: 'সদ্য যুক্ত' },
      quote: { en: cleanQuote, bn: cleanQuote },
      verifiedLabel: { en: 'Submitted Review', bn: 'জমা দেওয়া রিভিউ' },
    };

    onAddReview(newReview);
    setValues({
      authorName: '',
      organization: '',
      serviceTag: serviceOptions[0],
      rating: 5,
      quote: '',
    });
    setFormOpen(false);
    setSubmittedNotice(true);
    setTimeout(() => setSubmittedNotice(false), 4500);
  };

  return (
    <section
      id="reviews"
      className="no-print scroll-mt-20 border-b border-zinc-200 py-16 sm:py-20 dark:border-zinc-800"
    >
      <div className="studio-container">
        <motion.div
          initial={{ opacity: 0.94, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="mb-10 flex flex-col justify-between gap-6 border-b border-zinc-200 pb-8 lg:flex-row lg:items-end dark:border-zinc-800"
        >
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-blue-600 dark:text-blue-400">
              {lang === 'bn'
                ? 'গ্রাহক ও পার্টনারদের আস্থা'
                : 'Client & Partner Trust'}
            </p>
            <h2 className="font-display mt-2 text-balance text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl dark:text-zinc-50">
              {lang === 'bn'
                ? 'ক্লায়েন্ট, ব্যবসা ও এজেন্সি টিমের অভিজ্ঞতা'
                : 'Trusted by Businesses & Agency Collaborators'}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 dark:border-zinc-800 dark:bg-zinc-900/80">
              <div className="flex items-center gap-0.5 text-amber-500" aria-hidden="true">
                {[0, 1, 2, 3, 4].map((i) => (
                  <Star key={i} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <div className="text-xs">
                <span className="font-mono-tabular font-bold text-zinc-950 dark:text-zinc-50">
                  {avgRating} / 5.0
                </span>
                <span className="mx-1.5 text-zinc-400">·</span>
                <span className="text-zinc-600 dark:text-zinc-400">
                  {lang === 'bn'
                    ? `${reviews.length}টি রিভিউ`
                    : `${reviews.length} Reviews`}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setFormOpen((prev) => !prev)}
              aria-expanded={formOpen}
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-xs font-semibold text-zinc-800 transition-colors hover:border-blue-500 hover:text-blue-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-blue-500 dark:hover:text-blue-400"
            >
              {formOpen ? (
                <X className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <MessageSquarePlus className="h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden="true" />
              )}
              <span>
                {formOpen
                  ? lang === 'bn'
                    ? 'ফর্ম বন্ধ করুন'
                    : 'Close Form'
                  : lang === 'bn'
                    ? 'আপনার রিভিউ দিন'
                    : 'Submit Review'}
              </span>
            </button>
          </div>
        </motion.div>

        {submittedNotice && (
          <div className="mb-8 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-200">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              {lang === 'bn'
                ? 'আপনার মূল্যবান রিভিউ সফলভাবে যুক্ত হয়েছে! কৃতজ্ঞতা।'
                : 'Thank you! Your review has been published to the client feedback board.'}
            </span>
          </div>
        )}

        <AnimatePresence>
          {formOpen && (
            <motion.form
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              onSubmit={handleSubmit}
              noValidate
              className="mb-10 rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-900/80"
            >
              <div className="mb-5 flex items-center justify-between gap-4 border-b border-zinc-200 pb-4 dark:border-zinc-800">
                <div>
                  <h3 className="font-display text-base font-semibold text-zinc-950 dark:text-zinc-50">
                    {lang === 'bn'
                      ? 'কাজের অভিজ্ঞতা শেয়ার করুন'
                      : 'Share Verified Project Feedback'}
                  </h3>
                  <p className="mt-0.5 text-xs text-zinc-600 dark:text-zinc-400">
                    {lang === 'bn'
                      ? 'আমাদের সাথে কাজ করার বাস্তব অভিজ্ঞতা এখানে লিখুন।'
                      : 'Leave honest feedback based on work delivered with Md. Ibrahim or RNI Graphics.'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label
                    htmlFor="review-name"
                    className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                  >
                    {lang === 'bn' ? 'আপনার নাম *' : 'Your Name *'}
                  </label>
                  <input
                    id="review-name"
                    type="text"
                    value={values.authorName}
                    onChange={(e) =>
                      setValues((prev) => ({ ...prev, authorName: e.target.value }))
                    }
                    placeholder={lang === 'bn' ? 'যেমন: আরিফুর রহমান' : 'e.g. Arifur Rahman'}
                    className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-[#FAFAFA] px-3 py-2 text-sm text-zinc-900 focus:border-blue-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                  />
                  {errors.authorName && (
                    <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                      {errors.authorName}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="review-org"
                    className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                  >
                    {lang === 'bn' ? 'প্রতিষ্ঠান / পদবি *' : 'Company / Role *'}
                  </label>
                  <input
                    id="review-org"
                    type="text"
                    value={values.organization}
                    onChange={(e) =>
                      setValues((prev) => ({
                        ...prev,
                        organization: e.target.value,
                      }))
                    }
                    placeholder={
                      lang === 'bn' ? 'যেমন: চট্টগ্রাম অনলাইন শপ' : 'e.g. Apex Commerce BD'
                    }
                    className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-[#FAFAFA] px-3 py-2 text-sm text-zinc-900 focus:border-blue-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                  />
                  {errors.organization && (
                    <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                      {errors.organization}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="review-service"
                    className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                  >
                    {lang === 'bn' ? 'গৃহীত সার্ভিস' : 'Service Category'}
                  </label>
                  <select
                    id="review-service"
                    value={values.serviceTag}
                    onChange={(e) =>
                      setValues((prev) => ({ ...prev, serviceTag: e.target.value }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-[#FAFAFA] px-3 py-2 text-sm text-zinc-900 focus:border-blue-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                  >
                    {serviceOptions.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <span className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                    {lang === 'bn' ? 'রেটিং নির্বাচন' : 'Rating'}
                  </span>
                  <div className="mt-2 flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setValues((prev) => ({ ...prev, rating: num }))}
                        aria-label={`${num} ${lang === 'bn' ? 'স্টার' : 'stars'}`}
                        className="rounded p-1 transition-transform hover:scale-110"
                      >
                        <Star
                          className={`h-5 w-5 ${
                            num <= values.rating
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-zinc-300 dark:text-zinc-600'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-4">
                <label
                  htmlFor="review-quote"
                  className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                >
                  {lang === 'bn' ? 'আপনার মতামত *' : 'Your Review *'}
                </label>
                <textarea
                  id="review-quote"
                  rows={2}
                  value={values.quote}
                  onChange={(e) =>
                    setValues((prev) => ({ ...prev, quote: e.target.value }))
                  }
                  placeholder={
                    lang === 'bn'
                      ? 'কাজের মান, সময়ানুবর্তিতা ও যোগাযোগ সম্পর্কে লিখুন...'
                      : 'Share brief details about turnaround, quality, and communication...'
                  }
                  className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-[#FAFAFA] px-3 py-2 text-sm text-zinc-900 focus:border-blue-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                />
                {errors.quote && (
                  <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                    {errors.quote}
                  </p>
                )}
              </div>

              <div className="mt-4 flex justify-end">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
                >
                  {lang === 'bn' ? 'রিভিউ প্রকাশ করুন' : 'Publish Review'}
                </button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>

        {/* Reviews Grid */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {reviews.map((review, idx) => (
            <motion.article
              key={review.id}
              initial={{ opacity: 0.94, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              whileHover={{ y: -2 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{
                duration: 0.35,
                delay: (idx % 4) * 0.05,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-6 transition-shadow duration-200 hover:shadow-[0_14px_30px_-14px_rgba(37,99,235,0.14)] dark:border-zinc-800 dark:bg-zinc-900/70 dark:hover:border-zinc-700"
            >
              <div>
                <div className="mb-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-1" aria-label={`${review.rating} out of 5 stars`}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`h-3.5 w-3.5 ${
                          star <= review.rating
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-zinc-300 dark:text-zinc-700'
                        }`}
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                    {review.dateLabel[lang]}
                  </span>
                </div>

                <div className="relative">
                  <Quote
                    className="mb-2 h-5 w-5 text-blue-600/35 dark:text-blue-400/35"
                    aria-hidden="true"
                  />
                  <p className="text-sm leading-relaxed text-zinc-700 sm:text-[15px] dark:text-zinc-200">
                    “{review.quote[lang]}”
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-100 pt-4 dark:border-zinc-800">
                <div className="flex items-center gap-3">
                  <div
                    aria-hidden="true"
                    className="font-display flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-blue-200 bg-blue-50 text-xs font-bold text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-300"
                  >
                    {review.initials}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h3 className="font-display text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                        {review.authorName[lang]}
                      </h3>
                      <BadgeCheck
                        className="h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-blue-400"
                        aria-label={review.verifiedLabel[lang]}
                      />
                    </div>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      {review.authorRole[lang]} · {review.organization[lang]}
                    </p>
                  </div>
                </div>

                <span className="rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-[11px] font-medium text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
                  {review.serviceTag[lang]}
                </span>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
