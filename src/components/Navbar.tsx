import { useEffect, useState } from 'react';
import { motion, useScroll, useSpring } from 'motion/react';
import { Menu, X } from 'lucide-react';
import type { Language } from '../data/portfolioData';
import { BrandLogo } from './BrandLogo';

interface NavbarProps {
  lang: Language;
  brandTitle: string;
  onScheduleClick: () => void;
}

export function Navbar({ lang, brandTitle, onScheduleClick }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeId, setActiveId] = useState<string>('about');
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  const navLinks = [
    { id: 'about', href: '#about', label: lang === 'bn' ? 'পরিচিতি' : 'About' },
    { id: 'services', href: '#services', label: lang === 'bn' ? 'সেবাসমূহ' : 'Services' },
    { id: 'gallery', href: '#gallery', label: lang === 'bn' ? 'গ্যালারি' : 'Gallery' },
    { id: 'reviews', href: '#reviews', label: lang === 'bn' ? 'রিভিউ' : 'Reviews' },
    { id: 'resume', href: '#resume', label: lang === 'bn' ? 'সিভি' : 'Resume' },
    { id: 'faq', href: '#faq', label: lang === 'bn' ? 'জিজ্ঞাসা' : 'FAQ' },
    { id: 'schedule', href: '#schedule', label: lang === 'bn' ? 'যোগাযোগ' : 'Contact' },
  ];

  useEffect(() => {
    const ids = ['about', 'services', 'gallery', 'reviews', 'resume', 'faq', 'schedule'];
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.35] }
    );

    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const handleNavClick = () => {
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-[#FAFAFA]/90 backdrop-blur-md dark:border-zinc-800/80 dark:bg-[#09090B]/90">
      <div className="studio-container flex items-center justify-between gap-4 py-3.5 sm:gap-6">
        <a
          href="#top"
          aria-label={brandTitle}
          className="group flex shrink-0 items-center whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600"
        >
          <BrandLogo
            title={brandTitle}
            size="md"
            showWordmark
          />
        </a>

        <nav
          aria-label={lang === 'bn' ? 'প্রধান নেভিগেশন' : 'Primary Navigation'}
          className="hidden items-center gap-5 lg:gap-6 md:flex"
        >
          {navLinks.map((item) => {
            const isActive = activeId === item.id;
            return (
              <a
                key={item.href}
                href={item.href}
                className={`relative shrink-0 whitespace-nowrap py-1 text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 ${
                  isActive
                    ? 'text-blue-600 dark:text-blue-400'
                    : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-50'
                }`}
              >
                {item.label}
                {isActive && (
                  <motion.span
                    layoutId="nav-active-underline"
                    transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                    className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-blue-600 dark:bg-blue-400"
                  />
                )}
              </a>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={onScheduleClick}
            className="hidden shrink-0 whitespace-nowrap rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all duration-150 hover:bg-blue-700 hover:shadow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 sm:inline-flex"
          >
            {lang === 'bn' ? 'মিটিং সিডিউল' : 'Book Meeting'}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={lang === 'bn' ? 'মেনু খুলুন বা বন্ধ করুন' : 'Toggle navigation menu'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-200 text-zinc-700 transition-colors hover:bg-zinc-100 md:hidden dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Scroll Progress Accent */}
      <motion.div
        style={{ scaleX }}
        aria-hidden="true"
        className="h-[2px] origin-left bg-blue-600/80 dark:bg-blue-400/80"
      />

      {mobileOpen && (
        <div className="border-t border-zinc-200 bg-[#FAFAFA] px-4 py-4 md:hidden dark:border-zinc-800 dark:bg-[#09090B]">
          <nav className="flex flex-col gap-2">
            {navLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={handleNavClick}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-900"
              >
                {item.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onScheduleClick();
              }}
              className="mt-2 w-full rounded-lg bg-blue-600 px-4 py-2.5 text-center text-sm font-medium text-white hover:bg-blue-700"
            >
              {lang === 'bn' ? 'মিটিং সিডিউল করুন' : 'Book Meeting'}
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
