import { Lock } from 'lucide-react';
import type { Language, PortfolioData } from '../data/portfolioData';
import { getContactEmails, normalizeExternalUrl } from '../utils/portfolioLogic';
import { BrandLogo } from './BrandLogo';
import {
  BehanceIcon,
  FacebookIcon,
  InstagramIcon,
  LinkedInIcon,
} from './SocialIcons';

interface FooterProps {
  lang: Language;
  data: PortfolioData;
  onOpenOwnerStudio: () => void;
}

export function Footer({ lang, data, onOpenOwnerStudio }: FooterProps) {
  const socials = [
    {
      label: 'LinkedIn',
      href: normalizeExternalUrl(data.contact.linkedin),
      Icon: LinkedInIcon,
    },
    {
      label: 'Instagram',
      href: normalizeExternalUrl(data.contact.instagram),
      Icon: InstagramIcon,
    },
    {
      label: 'Facebook',
      href: normalizeExternalUrl(data.contact.facebook),
      Icon: FacebookIcon,
    },
    {
      label: 'Behance',
      href: normalizeExternalUrl(data.contact.behance),
      Icon: BehanceIcon,
    },
  ];

  return (
    <footer className="border-t border-zinc-200 bg-white py-10 dark:border-zinc-800 dark:bg-zinc-950">
      <div className="studio-container flex flex-col justify-between gap-6 md:flex-row md:items-center">
        <div className="flex flex-col gap-2">
          <BrandLogo
            title={data.profile.name[lang]}
            subtitle={
              lang === 'bn'
                ? `${data.profile.presentAddress.bn} · ২৪/৭ হেল্পলাইন: ${data.contact.serviceHotlines24x7.join(' / ')}`
                : `${data.profile.presentAddress.en} · 24/7: ${data.contact.serviceHotlines24x7.join(' / ')}`
            }
            size="md"
            showWordmark
          />
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 pl-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            <span className="font-medium text-zinc-600 dark:text-zinc-300">Gmail:</span>
            {getContactEmails(data.contact).map((addr, idx) => (
              <span key={addr} className="inline-flex items-center gap-2.5">
                {idx > 0 && <span aria-hidden="true">·</span>}
                <a
                  href={`mailto:${addr}`}
                  className="transition-colors hover:text-blue-600 dark:hover:text-blue-400"
                >
                  {addr}
                </a>
              </span>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {socials.map(({ label, href, Icon }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              title={label}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-zinc-700 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-blue-800 dark:hover:bg-blue-950/60 dark:hover:text-blue-400"
            >
              <Icon className="h-4 w-4" />
            </a>
          ))}
        </div>
      </div>

      <div className="studio-container mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-zinc-100 pt-6 text-xs text-zinc-500 dark:border-zinc-900 dark:text-zinc-400">
        <p>
          © {new Date().getFullYear()} {data.profile.name[lang]}.{' '}
          {lang === 'bn' ? 'সর্বস্বত্ব সংরক্ষিত।' : 'All rights reserved.'}
        </p>

        <button
          type="button"
          onClick={onOpenOwnerStudio}
          className="inline-flex items-center gap-1.5 text-xs text-zinc-400 transition-colors hover:text-zinc-700 dark:text-zinc-600 dark:hover:text-zinc-300"
        >
          <Lock className="h-3 w-3" aria-hidden="true" />
          {lang === 'bn' ? 'ওনার স্টুডিও' : 'Owner Studio'}
        </button>
      </div>
    </footer>
  );
}
