import { useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import {
  DEFAULT_PORTFOLIO_DATA,
  type Language,
  type PortfolioData,
  type ReviewItem,
  type ThemeMode,
} from './data/portfolioData';
import {
  mergePortfolioDataWithDefaults,
  parseJsonResponseSafe,
} from './utils/portfolioLogic';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ServicesSection } from './components/ServicesSection';
import { GallerySection } from './components/GallerySection';
import { TestimonialsSection } from './components/TestimonialsSection';
import { AboutAndCVSection } from './components/AboutAndCVSection';
import { FAQSection } from './components/FAQSection';
import { MeetingScheduler } from './components/MeetingScheduler';
import { LiveChatWidget } from './components/LiveChatWidget';
import { OwnerStudioModal } from './components/OwnerStudioModal';
import { Footer } from './components/Footer';

const STORAGE_DATA_KEY = 'ibrahim_portfolio_data_v1';
const STORAGE_LANG_KEY = 'ibrahim_portfolio_lang_v1';
const STORAGE_THEME_KEY = 'ibrahim_portfolio_theme_v1';

export default function App() {
  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem(STORAGE_LANG_KEY);
    return saved === 'bn' ? 'bn' : 'en';
  });

  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem(STORAGE_THEME_KEY);
    return saved === 'dark' ? 'dark' : 'light';
  });

  const [portfolioData, setPortfolioData] = useState<PortfolioData>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_DATA_KEY);
      if (saved) {
        return mergePortfolioDataWithDefaults(
          JSON.parse(saved) as Partial<PortfolioData>
        );
      }
    } catch {
      // Ignore corrupt local storage
    }
    return DEFAULT_PORTFOLIO_DATA;
  });

  const [preselectedTopic, setPreselectedTopic] = useState('');
  const [cvModalOpen, setCvModalOpen] = useState(false);
  const [ownerStudioOpen, setOwnerStudioOpen] = useState(() => {
    if (typeof window !== 'undefined') {
      return new URLSearchParams(window.location.search).get('studio') === '1';
    }
    return false;
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem(STORAGE_THEME_KEY, theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = lang;
    localStorage.setItem(STORAGE_LANG_KEY, lang);
  }, [lang]);

  useEffect(() => {
    let active = true;
    fetch('/api/portfolio')
      .then((res) =>
        res.ok
          ? parseJsonResponseSafe<{ overrides?: Partial<PortfolioData> }>(res)
          : null
      )
      .then((json) => {
        if (active && json?.overrides) {
          const merged = mergePortfolioDataWithDefaults(
            json.overrides as Partial<PortfolioData>
          );
          setPortfolioData(merged);
          localStorage.setItem(STORAGE_DATA_KEY, JSON.stringify(merged));
        }
      })
      .catch(() => {
        // Offline or server unavailable; keep local state
      });
    return () => {
      active = false;
    };
  }, []);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSelectServiceTopic = (topicTitle: string) => {
    setPreselectedTopic(topicTitle);
    scrollToSection('schedule');
  };

  const handleSavePortfolio = async (
    nextData: PortfolioData,
    passcode: string
  ) => {
    setPortfolioData(nextData);
    localStorage.setItem(STORAGE_DATA_KEY, JSON.stringify(nextData));
    await fetch('/api/portfolio', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passcode, data: nextData }),
    }).catch(() => {});
  };

  const handleResetPortfolio = async (passcode: string) => {
    setPortfolioData(DEFAULT_PORTFOLIO_DATA);
    localStorage.removeItem(STORAGE_DATA_KEY);
    await fetch('/api/portfolio', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passcode }),
    }).catch(() => {});
  };

  const handleAddReview = (review: ReviewItem) => {
    setPortfolioData((prev) => {
      const next: PortfolioData = {
        ...prev,
        reviews: [review, ...prev.reviews],
      };
      try {
        localStorage.setItem(STORAGE_DATA_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#FAFAFA] text-zinc-900 transition-colors duration-200 dark:bg-[#09090B] dark:text-zinc-100">
        <Navbar
          lang={lang}
          brandTitle={portfolioData.profile.brandTitle[lang]}
          onScheduleClick={() => scrollToSection('schedule')}
        />

        <main>
          <div className="no-print">
            <HeroSection
              lang={lang}
              theme={theme}
              data={portfolioData}
              onToggleLanguage={setLang}
              onToggleTheme={setTheme}
              onBookMeeting={() => scrollToSection('schedule')}
              onOpenCvModal={() => setCvModalOpen(true)}
            />

            <ServicesSection
              lang={lang}
              services={portfolioData.services}
              onSelectServiceTopic={handleSelectServiceTopic}
            />

            <GallerySection
              lang={lang}
              items={portfolioData.gallery}
              videoReel={portfolioData.videoReel}
            />
          </div>

          <TestimonialsSection
            lang={lang}
            reviews={portfolioData.reviews}
            onAddReview={handleAddReview}
          />

          <AboutAndCVSection
            lang={lang}
            data={portfolioData}
            cvPreviewOpen={cvModalOpen}
            onOpenCvModal={() => setCvModalOpen(true)}
            onCloseCvModal={() => setCvModalOpen(false)}
          />

          <FAQSection
            lang={lang}
            faqs={portfolioData.faqs}
            onAskQuestion={() => scrollToSection('schedule')}
          />

          <div className="no-print">
            <MeetingScheduler
              lang={lang}
              data={portfolioData}
              preselectedTopic={preselectedTopic}
            />
          </div>
        </main>

        <Footer
          lang={lang}
          data={portfolioData}
          onOpenOwnerStudio={() => setOwnerStudioOpen(true)}
        />

        <LiveChatWidget
          lang={lang}
          data={portfolioData}
          onScrollToSection={scrollToSection}
          onOpenCvModal={() => setCvModalOpen(true)}
        />

        <OwnerStudioModal
          isOpen={ownerStudioOpen}
          lang={lang}
          data={portfolioData}
          onClose={() => setOwnerStudioOpen(false)}
          onSave={handleSavePortfolio}
          onReset={handleResetPortfolio}
        />
      </div>
    </MotionConfig>
  );
}
