import { motion } from 'motion/react';
import {
  ArrowUpRight,
  Check,
  Clapperboard,
  Code2,
  Cpu,
  FileSpreadsheet,
  Palette,
  ShoppingBag,
} from 'lucide-react';
import type { Language, ServiceItem } from '../data/portfolioData';

interface ServicesSectionProps {
  lang: Language;
  services: ServiceItem[];
  onSelectServiceTopic: (topicTitle: string) => void;
}

const SERVICE_ICONS: Record<string, typeof ShoppingBag> = {
  'srv-ecommerce': ShoppingBag,
  'srv-branding': Palette,
  'srv-web': Code2,
  'srv-video': Clapperboard,
  'srv-admin': FileSpreadsheet,
  'srv-research': Cpu,
};

export function ServicesSection({
  lang,
  services,
  onSelectServiceTopic,
}: ServicesSectionProps) {
  return (
    <section
      id="services"
      className="scroll-mt-20 border-b border-zinc-200 py-16 sm:py-20 dark:border-zinc-800"
    >
      <div className="studio-container">
        <motion.div
          initial={{ opacity: 0.94, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col justify-between gap-4 border-b border-zinc-200 pb-8 md:flex-row md:items-end dark:border-zinc-800"
        >
          <div>
            <p className="text-sm font-medium text-blue-600 dark:text-blue-400">
              {lang === 'bn'
                ? 'প্রাতিষ্ঠানিক ও ক্লায়েন্ট সক্ষমতা'
                : 'Employer & Client Capabilities'}
            </p>
            <h2 className="font-display mt-2 max-w-2xl text-balance text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl dark:text-zinc-50">
              {lang === 'bn'
                ? 'আপনার প্রতিষ্ঠানের যেসব কাজে সরাসরি অবদান রাখতে পারি'
                : 'Practical Digital Execution Built for Employers & Businesses'}
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            {lang === 'bn'
              ? 'যেকোনো সেবার ওপর ক্লিক করলে সরাসরি সেই বিষয়ে মিটিং সিডিউল ফর্মে চলে যেতে পারবেন।'
              : 'Select any capability below to schedule a direct consultation or interview for that role.'}
          </p>
        </motion.div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
          {services.map((service, idx) => {
            const Icon = SERVICE_ICONS[service.id] ?? Cpu;
            return (
              <motion.article
                key={service.id}
                initial={{ opacity: 0.94, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                whileHover={{ y: -4 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{
                  duration: 0.28,
                  delay: idx * 0.04,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-zinc-200 bg-white p-6 transition-all duration-200 hover:border-blue-300 hover:shadow-[0_14px_34px_-14px_rgba(37,99,235,0.22)] dark:border-zinc-800 dark:bg-zinc-900/80 dark:hover:border-blue-800 dark:hover:shadow-[0_14px_34px_-14px_rgba(37,99,235,0.3)]"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-blue-100 bg-blue-50/80 text-blue-600 transition-colors group-hover:bg-blue-600 group-hover:text-white dark:border-blue-900/60 dark:bg-blue-950/60 dark:text-blue-400 dark:group-hover:bg-blue-600 dark:group-hover:text-white">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="font-mono-tabular text-xs font-semibold text-zinc-400 transition-colors group-hover:text-blue-600 dark:text-zinc-500 dark:group-hover:text-blue-400">
                      {service.index}
                    </span>
                  </div>
                  <h3 className="font-display mt-4 text-lg font-semibold leading-snug text-zinc-950 dark:text-zinc-50">
                    {service.title[lang]}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
                    {service.summary[lang]}
                  </p>

                  <ul className="mt-5 space-y-2 border-t border-zinc-100 pt-4 dark:border-zinc-800">
                    {service.deliverables[lang].map((item, itemIdx) => (
                      <li
                        key={itemIdx}
                        className="flex items-start gap-2 text-xs font-medium text-zinc-700 dark:text-zinc-300"
                      >
                        <Check
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-blue-400"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 pt-2">
                  <button
                    type="button"
                    onClick={() => onSelectServiceTopic(service.title[lang])}
                    className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-blue-600 transition-colors hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
                  >
                    {lang === 'bn' ? 'এই বিষয়ে কথা বলুন' : 'Inquire about this role'}
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                  </button>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
