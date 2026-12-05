import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Expand,
  Film,
  Image as ImageIcon,
  Maximize2,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type {
  GalleryCategory,
  GalleryItem,
  Language,
  ProfileVideoReel,
} from '../data/portfolioData';
import { filterGalleryItems } from '../utils/portfolioLogic';
import { BrandMark } from './BrandLogo';

interface GallerySectionProps {
  lang: Language;
  items: GalleryItem[];
  videoReel?: ProfileVideoReel;
}

const SPEED_OPTIONS = [1, 1.25, 1.5] as const;

function formatTimeSec(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const mins = Math.floor(safe / 60);
  const rem = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export function GallerySection({ lang, items, videoReel }: GallerySectionProps) {
  const [activeCategory, setActiveCategory] = useState<GalleryCategory>('all');
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [isPlayingReel, setIsPlayingReel] = useState(false);
  const [isMutedReel, setIsMutedReel] = useState(false);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [currentTimeSec, setCurrentTimeSec] = useState(0);
  const [durationSec, setDurationSec] = useState(30.5);
  const [activeChapterTime, setActiveChapterTime] = useState(0);
  const [isStageHovered, setIsStageHovered] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const stageContainerRef = useRef<HTMLDivElement | null>(null);

  const filteredItems = filterGalleryItems(items, activeCategory);

  const categories: Array<{ id: GalleryCategory; label: string; count: number }> = [
    { id: 'all', label: lang === 'bn' ? 'সবগুলো' : 'All Work', count: items.length },
    {
      id: 'setup',
      label: lang === 'bn' ? 'স্টুডিও ও ক্যাম্পাস' : 'Studio & Campus',
      count: filterGalleryItems(items, 'setup').length,
    },
    {
      id: 'design',
      label: lang === 'bn' ? 'টিম ও ব্র্যান্ডিং' : 'Team & Branding',
      count: filterGalleryItems(items, 'design').length,
    },
    {
      id: 'media',
      label: lang === 'bn' ? 'প্রোডাকশন ও প্রোফাইল' : 'Media & Profile',
      count: filterGalleryItems(items, 'media').length,
    },
  ];

  useEffect(() => {
    if (selectedIndex === null) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedIndex(null);
      } else if (e.key === 'ArrowRight') {
        setSelectedIndex((prev) =>
          prev === null ? null : (prev + 1) % filteredItems.length
        );
      } else if (e.key === 'ArrowLeft') {
        setSelectedIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + filteredItems.length) % filteredItems.length
        );
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedIndex, filteredItems.length]);

  const syncMatchedChapter = (time: number) => {
    if (!videoReel) return;
    let matched = 0;
    for (const ch of videoReel.chapters) {
      if (time >= ch.timeSeconds - 0.15) {
        matched = ch.timeSeconds;
      }
    }
    setActiveChapterTime(matched);
  };

  const handleToggleReelPlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  };

  const handleToggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    const next = !video.muted;
    video.muted = next;
    setIsMutedReel(next);
  };

  const handleCycleSpeed = () => {
    const video = videoRef.current;
    const currentIdx = SPEED_OPTIONS.indexOf(
      playbackRate as (typeof SPEED_OPTIONS)[number]
    );
    const nextRate = SPEED_OPTIONS[(currentIdx + 1) % SPEED_OPTIONS.length];
    setPlaybackRate(nextRate);
    if (video) {
      video.playbackRate = nextRate;
    }
  };

  const handleSeekTo = (nextTime: number) => {
    const clamped = Math.max(0, Math.min(durationSec || 30, nextTime));
    const video = videoRef.current;
    if (video) {
      video.currentTime = clamped;
    }
    setCurrentTimeSec(clamped);
    syncMatchedChapter(clamped);
  };

  const handleStepChapter = (delta: -1 | 1) => {
    if (!videoReel || videoReel.chapters.length === 0) return;
    const chapters = videoReel.chapters;
    const idx = chapters.findIndex((c) => c.timeSeconds === activeChapterTime);
    const baseIdx = idx === -1 ? 0 : idx;
    const targetIdx = (baseIdx + delta + chapters.length) % chapters.length;
    handleJumpChapter(chapters[targetIdx].timeSeconds);
  };

  const handleRequestFullscreen = () => {
    const target = stageContainerRef.current ?? videoRef.current;
    if (!target) return;
    if (typeof target.requestFullscreen === 'function') {
      target.requestFullscreen().catch(() => {});
    }
  };

  const handleJumpChapter = (seconds: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = seconds;
    setCurrentTimeSec(seconds);
    setActiveChapterTime(seconds);
    video.play().catch(() => {});
  };

  const activeChapterIndex = videoReel
    ? Math.max(
        0,
        videoReel.chapters.findIndex((c) => c.timeSeconds === activeChapterTime)
      )
    : 0;
  const activeChapterObj =
    videoReel?.chapters[activeChapterIndex] ?? videoReel?.chapters[0];
  const progressPercent =
    durationSec > 0
      ? Math.min(100, Math.max(0, (currentTimeSec / durationSec) * 100))
      : 0;

  const activeItem =
    selectedIndex !== null ? filteredItems[selectedIndex] ?? null : null;

  return (
    <section
      id="gallery"
      className="scroll-mt-20 border-b border-zinc-200 py-16 sm:py-20 dark:border-zinc-800"
    >
      <div className="studio-container">
        <motion.div
          initial={{ opacity: 0.94, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col justify-between gap-6 border-b border-zinc-200 pb-8 lg:flex-row lg:items-end dark:border-zinc-800"
        >
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-blue-600 dark:text-blue-400">
              {lang === 'bn'
                ? 'ক্রিয়েটিভ এজেন্সি ও টিম শোকেস'
                : 'Creative Agency · Team Showcase & Film'}
            </p>
            <h2 className="font-display mt-2 text-balance text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl dark:text-zinc-50">
              {lang === 'bn'
                ? 'নেতৃত্ব, টিমওয়ার্ক ও বাস্তব ডিজিটাল প্রোডাকশনের মুহূর্ত'
                : 'Craft, Leadership & Behind-the-Scenes Execution'}
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              {lang === 'bn'
                ? 'RNI Graphics টিম পরিচালনা ও সম্মাননা অর্জন থেকে শুরু করে মাল্টি-ডিভাইস স্টুডিও অপারেশন এবং কম্পিউটার সায়েন্স অধ্যয়ন—প্রতিটি ফ্রেমেই আমাদের নিষ্ঠা ও টিমওয়ার্কের প্রতিফলন।'
                : 'From RNI Graphics leadership awards and multi-device studio operations to Computer Science studies—every frame reflects disciplined teamwork and client accountability.'}
            </p>
          </div>

          <div
            role="tablist"
            aria-label={lang === 'bn' ? 'গ্যালারি ফিল্টার' : 'Gallery categories'}
            className="flex shrink-0 flex-wrap items-center gap-1 self-start rounded-lg border border-zinc-200 bg-zinc-100 p-1 sm:flex-nowrap lg:self-end dark:border-zinc-800 dark:bg-zinc-900"
          >
            {categories.map((cat) => {
              const active = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setActiveCategory(cat.id);
                    setSelectedIndex(null);
                  }}
                  className={`relative whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150 ${
                    active
                      ? 'text-zinc-950 dark:text-zinc-50'
                      : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="gallery-tab-pill"
                      transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                      className="absolute inset-0 rounded-md bg-white shadow-sm dark:bg-zinc-800"
                    />
                  )}
                  <span className="relative z-10 inline-flex items-center gap-1.5">
                    <span>{cat.label}</span>
                    <span
                      className={`font-mono-tabular text-[10px] ${
                        active
                          ? 'text-blue-600 dark:text-blue-400'
                          : 'text-zinc-400 dark:text-zinc-500'
                      }`}
                    >
                      {cat.count}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Featured Executive Profile Showreel — Bespoke Cinema Studio Player */}
        {videoReel && (
          <motion.div
            initial={{ opacity: 0.94, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="relative mt-10 overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-[0_24px_60px_-24px_rgba(15,23,42,0.2)] dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-[0_24px_60px_-24px_rgba(0,0,0,0.7)]"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 lg:items-stretch">
              {/* Left 7 Columns: Dedicated Obsidian Cinema Theater Stage (Zero Duplicate Chrome) */}
              <div
                ref={stageContainerRef}
                onMouseEnter={() => setIsStageHovered(true)}
                onMouseLeave={() => setIsStageHovered(false)}
                className="relative flex flex-col justify-between bg-[#09090B] lg:col-span-7"
              >
                {/* Studio Top Strip */}
                <div className="relative z-10 flex items-center justify-between gap-3 border-b border-zinc-800/80 bg-[#09090B]/95 px-4 py-2.5 text-xs text-zinc-300">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <BrandMark className="h-6 w-6 shrink-0" inverted />
                    <span className="font-mono-tabular shrink-0 text-[11px] font-semibold text-blue-400">
                      0{activeChapterIndex + 1}
                    </span>
                    <span aria-hidden="true" className="text-zinc-600">
                      ·
                    </span>
                    <span className="truncate font-medium text-zinc-100">
                      {activeChapterObj
                        ? activeChapterObj.label[lang]
                        : videoReel.kicker[lang]}
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-2 text-[11px] text-zinc-400">
                    <span>720p HD</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular text-zinc-200">
                      {formatTimeSec(currentTimeSec)} / {formatTimeSec(durationSec)}
                    </span>
                  </div>
                </div>

                {/* Cinema Video Surface */}
                <div className="relative flex flex-1 items-center justify-center overflow-hidden bg-black">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-24 left-1/2 h-48 w-96 -translate-x-1/2 rounded-full bg-blue-600/15 blur-3xl"
                  />

                  <video
                    ref={videoRef}
                    src={videoReel.videoUrl}
                    poster={videoReel.posterUrl}
                    playsInline
                    preload="metadata"
                    onClick={handleToggleReelPlay}
                    onLoadedMetadata={(e) => {
                      const d = e.currentTarget.duration;
                      if (Number.isFinite(d) && d > 0) {
                        setDurationSec(d);
                      }
                    }}
                    onPlay={() => setIsPlayingReel(true)}
                    onPause={() => setIsPlayingReel(false)}
                    onEnded={() => {
                      setIsPlayingReel(false);
                      setCurrentTimeSec(0);
                      setActiveChapterTime(0);
                    }}
                    onVolumeChange={(e) => setIsMutedReel(e.currentTarget.muted)}
                    onTimeUpdate={(e) => {
                      const current = e.currentTarget.currentTime;
                      setCurrentTimeSec(current);
                      syncMatchedChapter(current);
                    }}
                    aria-label={videoReel.title[lang]}
                    className="relative z-0 aspect-video w-full cursor-pointer bg-black object-contain"
                  />

                  {/* Centered Interactive Play Trigger Overlay */}
                  <AnimatePresence>
                    {(!isPlayingReel || isStageHovered) && currentTimeSec < 0.25 && !isPlayingReel && (
                      <motion.button
                        type="button"
                        initial={{ opacity: 0, scale: 0.92 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.92 }}
                        whileHover={{ scale: 1.04 }}
                        whileTap={{ scale: 0.96 }}
                        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                        onClick={handleToggleReelPlay}
                        aria-label={
                          lang === 'bn'
                            ? 'প্রোফাইল ভিডিও প্লে করুন'
                            : 'Play Executive Showreel'
                        }
                        className="group/play absolute inset-0 z-10 flex items-center justify-center bg-black/25 transition-colors hover:bg-black/35"
                      >
                        <span className="relative flex h-16 w-16 items-center justify-center">
                          <motion.span
                            aria-hidden="true"
                            animate={{ scale: [1, 1.32, 1], opacity: [0.5, 0, 0.5] }}
                            transition={{
                              duration: 2.6,
                              repeat: Infinity,
                              ease: 'easeInOut',
                            }}
                            className="absolute inset-0 rounded-full bg-blue-500/45"
                          />
                          <span className="relative flex h-16 w-16 items-center justify-center rounded-full border border-white/30 bg-blue-600/95 text-white shadow-[0_14px_36px_rgba(37,99,235,0.6)] backdrop-blur-sm transition-transform duration-200 group-hover/play:scale-105">
                            <Play className="ml-0.5 h-7 w-7 fill-white" aria-hidden="true" />
                          </span>
                        </span>
                      </motion.button>
                    )}
                  </AnimatePresence>

                </div>

                {/* Custom Studio Control Dock & Interactive Seekable Scrubber */}
                <div className="relative z-10 border-t border-zinc-800/80 bg-[#0B0B0E] px-3 pb-3 pt-2.5 text-zinc-200 sm:px-4">
                  {/* Interactive Chapter-Indexed Seek Scrubber */}
                  <div className="group/scrub relative flex h-4 items-center">
                    <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-zinc-800 transition-all group-hover/scrub:h-2">
                      <div
                        className="h-full bg-blue-500 transition-[width] duration-100"
                        style={{ width: `${progressPercent}%` }}
                      />
                      {/* Chapter Marker Ticks */}
                      {videoReel.chapters.slice(1).map((ch) => {
                        const pct =
                          durationSec > 0
                            ? Math.min(99, (ch.timeSeconds / durationSec) * 100)
                            : 0;
                        return (
                          <span
                            key={ch.timeLabel}
                            aria-hidden="true"
                            style={{ left: `${pct}%` }}
                            className="absolute inset-y-0 w-0.5 bg-zinc-950/80"
                          />
                        );
                      })}
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={durationSec || 30.5}
                      step={0.1}
                      value={Math.min(currentTimeSec, durationSec || 30.5)}
                      onChange={(e) => handleSeekTo(Number(e.target.value))}
                      aria-label={lang === 'bn' ? 'ভিডিও টাইমলাইন স্ক্রাবার' : 'Seek showreel timeline'}
                      className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                    />
                  </div>

                  {/* Single-Row Unified Studio Transport Bar */}
                  <div className="mt-1.5 flex items-center justify-between gap-1 sm:gap-2">
                    <div className="flex items-center gap-0.5 sm:gap-1">
                      <button
                        type="button"
                        onClick={handleToggleReelPlay}
                        aria-label={
                          isPlayingReel
                            ? lang === 'bn'
                              ? 'ভিডিও পজ করুন'
                              : 'Pause video'
                            : lang === 'bn'
                              ? 'ভিডিও প্লে করুন'
                              : 'Play video'
                        }
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-blue-600 text-white transition-colors hover:bg-blue-500"
                      >
                        {isPlayingReel ? (
                          <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <Play className="ml-0.5 h-3.5 w-3.5 fill-white" aria-hidden="true" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleStepChapter(-1)}
                        aria-label={lang === 'bn' ? 'আগের দৃশ্য' : 'Previous scene'}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md text-zinc-300 transition-colors hover:bg-zinc-800 hover:text-white"
                      >
                        <SkipBack className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleStepChapter(1)}
                        aria-label={lang === 'bn' ? 'পরের দৃশ্য' : 'Next scene'}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md text-zinc-300 transition-colors hover:bg-zinc-800 hover:text-white"
                      >
                        <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>

                      <span className="font-mono-tabular pl-1.5 text-[11px] text-zinc-400">
                        {formatTimeSec(currentTimeSec)} / {formatTimeSec(durationSec)}
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={handleCycleSpeed}
                        aria-label={
                          lang === 'bn'
                            ? `প্লেব্যাক স্পিড ${playbackRate}x`
                            : `Playback speed ${playbackRate}x`
                        }
                        className="font-mono-tabular inline-flex h-8 items-center justify-center rounded-md px-2 text-[11px] font-semibold text-zinc-300 transition-colors hover:bg-zinc-800 hover:text-white"
                      >
                        {playbackRate}x
                      </button>

                      <button
                        type="button"
                        onClick={handleToggleMute}
                        aria-label={
                          isMutedReel
                            ? lang === 'bn'
                              ? 'শব্দ চালু করুন'
                              : 'Unmute video'
                            : lang === 'bn'
                              ? 'নীরব করুন'
                              : 'Mute video'
                        }
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md text-zinc-300 transition-colors hover:bg-zinc-800 hover:text-white"
                      >
                        {isMutedReel ? (
                          <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={handleRequestFullscreen}
                        aria-label={
                          lang === 'bn' ? 'পূর্ণ স্ক্রিন করুন' : 'Fullscreen video'
                        }
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md text-zinc-300 transition-colors hover:bg-zinc-800 hover:text-white"
                      >
                        <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right 5 Columns: Narrative & Interactive Scene Switcher */}
              <div className="flex flex-col justify-between p-6 sm:p-7 lg:col-span-5">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400">
                    <span className="inline-flex items-center gap-1.5 font-medium text-blue-600 dark:text-blue-400">
                      <Film className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{videoReel.kicker[lang]}</span>
                    </span>
                    <span className="font-mono-tabular shrink-0">{videoReel.durationLabel[lang]}</span>
                  </div>

                  <h3 className="font-display mt-2.5 text-balance text-xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
                    {videoReel.title[lang]}
                  </h3>

                  <p className="mt-2.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
                    {videoReel.tagline[lang]}
                  </p>

                  <div className="mt-5">
                    <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                      {lang === 'bn' ? 'ভিডিও চ্যাপ্টার (ক্লিক করে দেখুন)' : 'Jump to Scene'}
                    </p>
                    <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                      {videoReel.chapters.map((chapter, chIdx) => {
                        const active = activeChapterTime === chapter.timeSeconds;
                        return (
                          <motion.button
                            key={chapter.timeLabel}
                            type="button"
                            whileHover={{ y: -1 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => handleJumpChapter(chapter.timeSeconds)}
                            className={`relative flex items-center justify-between gap-2 overflow-hidden rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                              active
                                ? 'border-blue-600 font-semibold text-blue-700 dark:border-blue-500 dark:text-blue-300'
                                : 'border-zinc-200 text-zinc-700 hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:bg-zinc-800/70'
                            }`}
                          >
                            {active && (
                              <motion.span
                                layoutId="reel-chapter-active"
                                transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                                className="absolute inset-0 bg-blue-50/75 dark:bg-blue-950/50"
                              />
                            )}
                            <span className="relative z-10 flex min-w-0 items-center gap-1.5">
                              <span className="font-mono-tabular text-[10px] opacity-60">
                                0{chIdx + 1}
                              </span>
                              <span className="truncate">{chapter.label[lang]}</span>
                            </span>
                            <span className="relative z-10 shrink-0 font-mono text-[11px] opacity-75 tabular-nums">
                              {chapter.timeLabel}
                            </span>
                          </motion.button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-zinc-200 pt-5 dark:border-zinc-800">
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleToggleReelPlay}
                    className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700"
                  >
                    {isPlayingReel ? (
                      <>
                        <Pause className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{lang === 'bn' ? 'পজ করুন' : 'Pause Video'}</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{lang === 'bn' ? 'ভিডিও প্লে করুন' : 'Play Showreel'}</span>
                      </>
                    )}
                  </motion.button>

                  <motion.a
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    href={videoReel.videoUrl}
                    download="Md_Ibrahim_Profile_Showreel.mp4"
                    className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-zinc-300 bg-white px-4 py-2 text-xs font-semibold text-zinc-900 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:bg-zinc-800"
                  >
                    <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{lang === 'bn' ? 'ভিডিও ডাউনলোড (MP4)' : 'Download MP4'}</span>
                  </motion.a>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Media-First Editorial Bento Grid */}
        <motion.div layout className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {filteredItems.map((item, idx) => {
              const isWide = item.aspect === 'wide' && activeCategory === 'all';
              const hasFailed = Boolean(failedImages[item.id]);

              return (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, scale: 0.96, y: 14 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  whileHover={{ y: -4 }}
                  transition={{ duration: 0.26, delay: idx * 0.04, ease: [0.16, 1, 0.3, 1] }}
                  className={isWide ? 'sm:col-span-2 lg:col-span-2' : 'sm:col-span-1'}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedIndex(idx)}
                    aria-label={`${item.title[lang]} — ${lang === 'bn' ? 'বড় করে দেখুন' : 'Open preview'}`}
                    className="group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-zinc-200/90 bg-white text-left shadow-xs transition-all duration-300 hover:border-blue-300 hover:shadow-[0_18px_40px_-16px_rgba(37,99,235,0.24)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-blue-700/80 dark:hover:shadow-[0_18px_40px_-16px_rgba(37,99,235,0.34)]"
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-zinc-100 lg:aspect-auto lg:h-64 2xl:h-72 dark:bg-zinc-800">
                      {!hasFailed ? (
                        <img
                          src={item.imageUrl}
                          alt={item.title[lang]}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedImages((prev) => ({ ...prev, [item.id]: true }))
                          }
                          className={`h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06] ${
                            item.focalPoint === 'top'
                              ? 'object-top'
                              : item.focalPoint === 'upper'
                                ? 'object-[50%_24%]'
                                : 'object-center'
                          }`}
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-zinc-200 to-zinc-300 p-6 text-center dark:from-zinc-800 dark:to-zinc-900">
                          <ImageIcon className="h-8 w-8 text-zinc-500" aria-hidden="true" />
                          <span className="mt-2 text-sm font-medium text-zinc-700 dark:text-zinc-200">
                            {item.title[lang]}
                          </span>
                        </div>
                      )}

                      {/* Subtle Studio Sheen Sweep on Hover */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/15 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full"
                      />

                      {/* Bottom Studio Gradient Scrim with In-Frame Metadata */}
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t from-black/90 via-black/55 to-transparent px-4 pb-3 pt-12 text-white">
                        <div className="min-w-0">
                          <p className="truncate text-[11px] font-semibold tracking-wide text-sky-200 drop-shadow-xs">
                            {item.subtitle[lang]}
                          </p>
                          <p className="mt-0.5 truncate text-[11px] text-zinc-200 drop-shadow-xs">
                            {item.dateLabel[lang]}
                          </p>
                        </div>
                        <span className="font-mono-tabular shrink-0 text-[11px] font-medium text-white/85">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                      </div>

                      {/* Top-Right Hover Expand Trigger Badge */}
                      <div className="pointer-events-none absolute right-3 top-3 inline-flex translate-y-1 items-center gap-1.5 rounded-lg border border-white/20 bg-zinc-950/70 px-2.5 py-1.5 text-[11px] font-medium text-white opacity-0 backdrop-blur-sm transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100">
                        <Expand className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{lang === 'bn' ? 'দেখুন' : 'View'}</span>
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-5">
                      <div>
                        <h3 className="font-display text-base font-semibold leading-snug text-zinc-950 transition-colors group-hover:text-blue-600 dark:text-zinc-50 dark:group-hover:text-blue-400">
                          {item.title[lang]}
                        </h3>
                        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
                          {item.description[lang]}
                        </p>
                      </div>
                    </div>
                  </button>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* High-Resolution Animated Lightbox Modal with Filmstrip */}
      <AnimatePresence>
        {activeItem && selectedIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            role="dialog"
            aria-modal="true"
            aria-label={activeItem.title[lang]}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/88 p-3 backdrop-blur-md sm:p-5"
            onClick={() => setSelectedIndex(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950 text-white shadow-2xl 2xl:max-w-5xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex shrink-0 items-center justify-between border-b border-zinc-800 px-5 py-3">
                <div className="flex min-w-0 items-center gap-2 text-xs text-zinc-400">
                  <span className="truncate font-medium text-blue-400">
                    {activeItem.subtitle[lang]}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="hidden truncate sm:inline">{activeItem.dateLabel[lang]}</span>
                  <span aria-hidden="true" className="hidden sm:inline">
                    ·
                  </span>
                  <span className="font-mono-tabular shrink-0 text-zinc-200">
                    {selectedIndex + 1} / {filteredItems.length}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedIndex(null)}
                  aria-label={lang === 'bn' ? 'প্রিভিউ বন্ধ করুন' : 'Close preview'}
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-zinc-300 transition-colors hover:bg-zinc-800 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden bg-black px-2 py-2 sm:px-6">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={activeItem.id}
                    src={activeItem.imageUrl}
                    alt={activeItem.title[lang]}
                    referrerPolicy="no-referrer"
                    initial={{ opacity: 0, scale: 0.985 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.985 }}
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    className="mx-auto max-h-[54vh] w-auto rounded-lg object-contain sm:max-h-[58vh]"
                  />
                </AnimatePresence>

                {filteredItems.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedIndex(
                          (selectedIndex - 1 + filteredItems.length) %
                            filteredItems.length
                        )
                      }
                      aria-label={lang === 'bn' ? 'আগের ছবি' : 'Previous photo'}
                      className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full border border-white/15 bg-zinc-900/80 p-2.5 text-white backdrop-blur-sm transition-transform hover:scale-105 hover:bg-zinc-800"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedIndex((selectedIndex + 1) % filteredItems.length)
                      }
                      aria-label={lang === 'bn' ? 'পরের ছবি' : 'Next photo'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full border border-white/15 bg-zinc-900/80 p-2.5 text-white backdrop-blur-sm transition-transform hover:scale-105 hover:bg-zinc-800"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </>
                )}
              </div>

              <div className="shrink-0 border-t border-zinc-800/80 bg-zinc-950 px-5 py-4">
                <h3 className="font-display text-base font-semibold text-white sm:text-lg">
                  {activeItem.title[lang]}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-zinc-300 sm:text-sm">
                  {activeItem.description[lang]}
                </p>

                {filteredItems.length > 1 && (
                  <div
                    role="listbox"
                    aria-label={lang === 'bn' ? 'গ্যালারি থাম্বনেইল' : 'Gallery thumbnails'}
                    className="mt-3.5 flex items-center gap-2 overflow-x-auto pb-1"
                  >
                    {filteredItems.map((thumb, tIdx) => {
                      const isCurrent = tIdx === selectedIndex;
                      return (
                        <button
                          key={thumb.id}
                          type="button"
                          onClick={() => setSelectedIndex(tIdx)}
                          aria-label={thumb.title[lang]}
                          aria-selected={isCurrent}
                          className={`relative h-12 w-16 shrink-0 overflow-hidden rounded-lg border transition-all duration-150 ${
                            isCurrent
                              ? 'scale-[1.03] border-blue-500 ring-2 ring-blue-500/50'
                              : 'border-zinc-800 opacity-60 hover:border-zinc-600 hover:opacity-100'
                          }`}
                        >
                          <img
                            src={thumb.imageUrl}
                            alt=""
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover"
                          />
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
