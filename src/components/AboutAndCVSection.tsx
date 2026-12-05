import { useEffect, useState, type MouseEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Printer,
  ShieldCheck,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { Language, PortfolioData } from '../data/portfolioData';
import { downloadCvPdf } from '../utils/portfolioLogic';
import { BrandMark } from './BrandLogo';
import resumeCardPortrait from '../assets/images/regenerated_image_1796132979821.jpg';

interface AboutAndCVSectionProps {
  lang: Language;
  data: PortfolioData;
  cvPreviewOpen: boolean;
  onOpenCvModal: () => void;
  onCloseCvModal: () => void;
}

const OFFICIAL_CV_IMAGE_URL = '/assets/cv/md-ibrahim-cv-page-1.png';
const OFFICIAL_CV_DOWNLOAD_PDF_URL = '/api/cv/download';

export function AboutAndCVSection({
  lang,
  data,
  cvPreviewOpen,
  onOpenCvModal,
  onCloseCvModal,
}: AboutAndCVSectionProps) {
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [printFeedback, setPrintFeedback] = useState<string | null>(null);
  const [cvImageFailed, setCvImageFailed] = useState(false);
  const [viewerMode, setViewerMode] = useState<'image' | 'pdf'>('image');
  const [zoomed, setZoomed] = useState(false);

  const handleDownloadPdf = async (e?: MouseEvent) => {
    e?.stopPropagation();
    if (downloadingPdf) return;
    setDownloadingPdf(true);
    const ok = await downloadCvPdf(data.profile.cvPdfUrl);
    setDownloadingPdf(false);
    if (ok) {
      setPrintFeedback(
        lang === 'bn'
          ? 'সিভি ডাউনলোড সম্পন্ন হয়েছে।'
          : 'CV PDF downloaded.'
      );
      window.setTimeout(() => setPrintFeedback(null), 4000);
    } else {
      onOpenCvModal();
    }
  };

  const handlePrintCv = (e?: MouseEvent) => {
    e?.stopPropagation();
    let beforePrintFired = false;
    const onBeforePrint = () => {
      beforePrintFired = true;
    };
    window.addEventListener('beforeprint', onBeforePrint, { once: true });

    try {
      window.print();
    } catch {
      // Fallback handled below
    }

    window.setTimeout(async () => {
      window.removeEventListener('beforeprint', onBeforePrint);
      if (beforePrintFired) {
        setPrintFeedback(
          lang === 'bn'
            ? 'অফিশিয়াল সিভির প্রিন্ট / সেভ ডায়ালগ খোলা হয়েছে।'
            : 'Print / Save PDF dialog opened for your official CV.'
        );
        return;
      }

      onOpenCvModal();
      await downloadCvPdf(data.profile.cvPdfUrl);
      setPrintFeedback(
        lang === 'bn'
          ? 'অফিশিয়াল সিভি পিডিএফ সেভ হয়েছে এবং প্রিভিউ খোলা হয়েছে।'
          : 'Official CV PDF saved and full-document preview opened.'
      );
    }, 260);
  };

  useEffect(() => {
    if (!cvPreviewOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCloseCvModal();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [cvPreviewOpen, onCloseCvModal]);

  return (
    <section
      id="about"
      className="scroll-mt-20 border-b border-zinc-200 py-16 sm:py-20 dark:border-zinc-800"
    >
      <div className="studio-container">
        {/* Executive Narrative Header */}
        <motion.div
          initial={{ opacity: 0.94, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="no-print grid grid-cols-1 gap-10 border-b border-zinc-200 pb-14 lg:grid-cols-12 dark:border-zinc-800"
        >
          <div className="lg:col-span-5">
            <p className="text-sm font-medium text-blue-600 dark:text-blue-400">
              {lang === 'bn' ? 'প্রোফাইল ও কর্মদর্শন' : 'Executive Profile & Background'}
            </p>
            <h2 className="font-display mt-2 text-balance text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl dark:text-zinc-50">
              {lang === 'bn'
                ? 'কম্পিউটার সায়েন্স অধ্যয়ন ও বাস্তব এজেন্সি নেতৃত্বের সমন্বয়'
                : 'Bridging Computer Science Training with Proven Agency Leadership'}
            </h2>
          </div>
          <div className="lg:col-span-7">
            <p className="text-base leading-relaxed text-zinc-700 dark:text-zinc-300">
              {data.profile.aboutSummary[lang]}
            </p>

            {/* Continuous 2016–Present IT, ICT Research & Agency Career Milestones */}
            <div className="mt-8 space-y-4">
              {data.experience.map((exp, idx) => (
                <div
                  key={exp.id}
                  className="rounded-xl border border-zinc-200/90 bg-white/90 p-5 shadow-xs transition-colors hover:border-blue-300 dark:border-zinc-800 dark:bg-zinc-900/60 dark:hover:border-blue-800"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono-tabular text-xs font-semibold text-blue-600 dark:text-blue-400">
                        0{idx + 1}
                      </span>
                      <h3 className="font-display text-base font-bold text-zinc-950 dark:text-zinc-50">
                        {exp.role[lang]}
                      </h3>
                    </div>
                    <span className="font-mono-tabular text-xs font-medium text-zinc-500 dark:text-zinc-400">
                      {exp.period[lang]}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-medium text-zinc-600 dark:text-zinc-400">
                    {exp.organization[lang]}
                  </p>
                  <ul className="mt-2.5 space-y-1.5 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
                    {exp.highlights[lang].map((item, hIdx) => (
                      <li key={hIdx} className="flex items-start gap-2">
                        <span
                          aria-hidden="true"
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-600 dark:bg-blue-400"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Interactive Click-to-View & Download Curriculum Vitae Vault (Hidden inline preview per user preference) */}
        <div id="resume" className="scroll-mt-24 pt-14">
          <motion.div
            initial={{ opacity: 0.96, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="group relative overflow-hidden rounded-2xl border border-zinc-200 bg-white p-6 shadow-[0_20px_50px_-24px_rgba(15,23,42,0.16)] transition-all duration-200 hover:border-blue-300 sm:p-8 dark:border-zinc-800 dark:bg-zinc-900/90 dark:shadow-[0_20px_50px_-24px_rgba(0,0,0,0.75)] dark:hover:border-blue-700"
          >
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
              <button
                type="button"
                onClick={onOpenCvModal}
                aria-label={
                  lang === 'bn'
                    ? 'মোঃ ইব্রাহিমের সিভি দেখুন'
                    : "View Md. Ibrahim's Curriculum Vitae"
                }
                className="flex flex-1 items-start gap-4 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600"
              >
                <BrandMark
                  className="mt-0.5 h-12 w-12 shrink-0 transition-transform duration-200 group-hover:scale-105"
                  imageSrc={resumeCardPortrait}
                  imageClassName="h-full w-full rounded-[11px] object-cover object-top select-none"
                />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-blue-600 dark:text-blue-400">
                    <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      {lang === 'bn'
                        ? 'কারিকুলাম ভিটা (PDF)'
                        : 'Curriculum Vitae (PDF)'}
                    </span>
                  </div>
                  <h3 className="font-display mt-1.5 text-xl font-bold tracking-tight text-zinc-950 transition-colors group-hover:text-blue-600 sm:text-2xl dark:text-zinc-50 dark:group-hover:text-blue-400">
                    {lang === 'bn'
                      ? 'মোঃ ইব্রাহিম — জীবনবৃত্তান্ত (CV)'
                      : 'Md. Ibrahim — Curriculum Vitae'}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {lang === 'bn'
                      ? 'পূর্ণাঙ্গ সিভি দেখতে অথবা PDF কপি সংরক্ষণ করতে নিচের অপশন ব্যবহার করুন।'
                      : 'Open the full A4 document preview or save the PDF copy directly.'}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                    <FileText className="h-3.5 w-3.5 shrink-0 text-zinc-400" aria-hidden="true" />
                    <span className="font-mono-tabular">Curriculum_Vitae_Md_Ibrahim.pdf</span>
                    <span aria-hidden="true">·</span>
                    <span>{lang === 'bn' ? 'A4 (১ পৃষ্ঠা)' : 'A4 Single Page'}</span>
                  </div>
                </div>
              </button>

              <div className="flex shrink-0 flex-wrap items-center gap-2.5 lg:justify-end">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={onOpenCvModal}
                  className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-blue-700"
                >
                  <Eye className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{lang === 'bn' ? 'সিভি দেখুন' : 'View CV'}</span>
                </motion.button>

                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleDownloadPdf}
                  disabled={downloadingPdf}
                  className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-zinc-300 bg-white px-5 py-2.5 text-xs font-semibold text-zinc-900 transition-colors hover:border-blue-400 hover:text-blue-600 disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:border-blue-500 dark:hover:text-blue-400"
                >
                  <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    {downloadingPdf
                      ? lang === 'bn'
                        ? 'ডাউনলোড হচ্ছে...'
                        : 'Downloading...'
                      : lang === 'bn'
                        ? 'PDF ডাউনলোড'
                        : 'Download PDF'}
                  </span>
                </motion.button>
              </div>
            </div>

            <AnimatePresence>
              {printFeedback && !cvPreviewOpen && (
                <motion.div
                  role="status"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  className="mt-5 inline-flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-medium text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-200"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{printFeedback}</span>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>

      {/* Interactive Official PDF CV Preview & Download Modal */}
      <AnimatePresence>
        {cvPreviewOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={lang === 'bn' ? 'অফিশিয়াল সিভি প্রিভিউ' : 'Official PDF CV Preview'}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onCloseCvModal}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-2 backdrop-blur-sm sm:p-6"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="flex h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-zinc-700 bg-zinc-950 text-white shadow-2xl sm:h-[90vh] 2xl:max-w-5xl"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 px-4 py-3 sm:px-5">
                <div className="flex min-w-0 items-center gap-2.5">
                  <BrandMark className="h-8 w-8 shrink-0" inverted />
                  <div className="min-w-0">
                    <p className="font-display truncate text-sm font-semibold text-white">
                      {lang === 'bn'
                        ? 'মোঃ ইব্রাহিম — অফিশিয়াল কারিকুলাম ভিটা (PDF)'
                        : 'Md. Ibrahim — Official Curriculum Vitae (PDF)'}
                    </p>
                    <p className="truncate text-[11px] text-zinc-400">
                      Curriculum_Vitae_Md_Ibrahim.pdf · A4 Single Page
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {/* View Mode Switcher: HD Image vs Native Interactive PDF */}
                  <div
                    role="tablist"
                    aria-label={lang === 'bn' ? 'ভিউ মোড' : 'CV view mode'}
                    className="inline-flex items-center rounded-lg border border-zinc-700 bg-zinc-900 p-0.5"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={viewerMode === 'image' && !cvImageFailed}
                      onClick={() => setViewerMode('image')}
                      className={`whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                        viewerMode === 'image' && !cvImageFailed
                          ? 'bg-zinc-800 text-white shadow-xs'
                          : 'text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      {lang === 'bn' ? 'স্পষ্ট ভিউ' : 'HD View'}
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={viewerMode === 'pdf' || cvImageFailed}
                      onClick={() => setViewerMode('pdf')}
                      className={`whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                        viewerMode === 'pdf' || cvImageFailed
                          ? 'bg-zinc-800 text-white shadow-xs'
                          : 'text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      {lang === 'bn' ? 'PDF রিডার' : 'PDF Reader'}
                    </button>
                  </div>

                  {viewerMode === 'image' && !cvImageFailed && (
                    <button
                      type="button"
                      onClick={() => setZoomed((prev) => !prev)}
                      className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:bg-zinc-800"
                    >
                      {zoomed ? (
                        <>
                          <ZoomOut className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{lang === 'bn' ? 'ফিট পেজ' : 'Fit Page'}</span>
                        </>
                      ) : (
                        <>
                          <ZoomIn className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{lang === 'bn' ? 'জুম করুন' : 'Zoom In'}</span>
                        </>
                      )}
                    </button>
                  )}

                  <a
                    href={data.profile.cvPdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:bg-zinc-800"
                  >
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{lang === 'bn' ? 'নতুন ট্যাবে PDF' : 'Open PDF'}</span>
                  </a>

                  <button
                    type="button"
                    onClick={handlePrintCv}
                    className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:bg-zinc-800"
                  >
                    <Printer className="h-3.5 w-3.5 shrink-0 text-blue-400" aria-hidden="true" />
                    <span>{lang === 'bn' ? 'প্রিন্ট / সেভ' : 'Print / Save'}</span>
                  </button>

                  <a
                    href={OFFICIAL_CV_DOWNLOAD_PDF_URL}
                    download="Curriculum_Vitae_Md_Ibrahim.pdf"
                    onClick={(e) => {
                      e.preventDefault();
                      handleDownloadPdf();
                    }}
                    className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-blue-700"
                  >
                    <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      {downloadingPdf
                        ? lang === 'bn'
                          ? 'ডাউনলোড হচ্ছে...'
                          : 'Saving...'
                        : lang === 'bn'
                          ? 'ডাউনলোড PDF'
                          : 'Download PDF'}
                    </span>
                  </a>

                  <button
                    type="button"
                    onClick={onCloseCvModal}
                    aria-label={lang === 'bn' ? 'প্রিভিউ বন্ধ করুন' : 'Close CV preview'}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-700 bg-zinc-900 text-zinc-200 transition-colors hover:bg-zinc-800"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {printFeedback && (
                <div
                  role="status"
                  className="flex items-center justify-between gap-3 border-b border-emerald-900/50 bg-emerald-950/60 px-4 py-2 text-xs text-emerald-200 sm:px-5"
                >
                  <span className="inline-flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" aria-hidden="true" />
                    <span>{printFeedback}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setPrintFeedback(null)}
                    className="text-[11px] font-medium text-emerald-300 underline-offset-2 hover:underline"
                  >
                    {lang === 'bn' ? 'বন্ধ করুন' : 'Dismiss'}
                  </button>
                </div>
              )}

              <div className="flex-1 overflow-auto bg-zinc-900 p-4 sm:p-6">
                {viewerMode === 'image' && !cvImageFailed ? (
                  <div className="flex justify-center">
                    <img
                      src={OFFICIAL_CV_IMAGE_URL}
                      alt={
                        lang === 'bn'
                          ? 'মোঃ ইব্রাহিম — অফিশিয়াল কারিকুলাম ভিটা (PDF)'
                          : 'Md. Ibrahim — Official Curriculum Vitae (PDF)'
                      }
                      onError={() => setCvImageFailed(true)}
                      className={`h-auto rounded-lg border border-zinc-700 bg-white shadow-2xl transition-all duration-200 ${
                        zoomed ? 'w-[1040px] max-w-none' : 'w-full max-w-3xl'
                      }`}
                    />
                  </div>
                ) : (
                  <iframe
                    src={`${data.profile.cvPdfUrl}#view=FitH`}
                    title={
                      lang === 'bn'
                        ? 'মোঃ ইব্রাহিম — অফিশিয়াল সিভি (PDF)'
                        : 'Md. Ibrahim — Official CV (PDF)'
                    }
                    className="h-full min-h-[70vh] w-full rounded-lg border border-zinc-700 bg-white"
                  />
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
