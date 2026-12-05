import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Lock, Plus, RotateCcw, Save, Trash2, Upload, X } from 'lucide-react';
import type { Language, PortfolioData } from '../data/portfolioData';
import { verifyOwnerPasscode } from '../utils/portfolioLogic';

interface OwnerStudioModalProps {
  isOpen: boolean;
  lang: Language;
  data: PortfolioData;
  onClose: () => void;
  onSave: (nextData: PortfolioData, passcode: string) => Promise<void>;
  onReset: (passcode: string) => Promise<void>;
}

export function OwnerStudioModal({
  isOpen,
  lang,
  data,
  onClose,
  onSave,
  onReset,
}: OwnerStudioModalProps) {
  const [passcodeInput, setPasscodeInput] = useState('');
  const [unlockedPasscode, setUnlockedPasscode] = useState<string | null>(null);
  const [authError, setAuthError] = useState('');
  const [draft, setDraft] = useState<PortfolioData>(data);
  const [statusMessage, setStatusMessage] = useState('');
  const [newPhotoTitleEn, setNewPhotoTitleEn] = useState('');
  const [newPhotoTitleBn, setNewPhotoTitleBn] = useState('');
  const [newPhotoUrl, setNewPhotoUrl] = useState('');

  if (!isOpen) return null;

  const handleUnlock = (e: FormEvent) => {
    e.preventDefault();
    if (verifyOwnerPasscode(passcodeInput)) {
      setUnlockedPasscode(passcodeInput.trim());
      setDraft(data);
      setAuthError('');
    } else {
      setAuthError(
        lang === 'bn'
          ? 'পাসকোড সঠিক নয়। শুধুমাত্র ওনার এক্সেস করতে পারবেন।'
          : 'Incorrect passcode. Only the portfolio owner can unlock customization.'
      );
    }
  };

  const handlePortraitFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setDraft((prev) => ({
          ...prev,
          profile: { ...prev.profile, portraitUrl: reader.result as string },
        }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddGalleryPhoto = () => {
    if (!newPhotoUrl.trim() || !newPhotoTitleEn.trim()) return;
    const item = {
      id: `gal-${Date.now()}`,
      category: 'setup' as const,
      imageUrl: newPhotoUrl.trim(),
      title: {
        en: newPhotoTitleEn.trim(),
        bn: newPhotoTitleBn.trim() || newPhotoTitleEn.trim(),
      },
      subtitle: { en: 'Custom Showcase', bn: 'কাস্টম গ্যালারি' },
      description: {
        en: 'Added directly via Owner Studio.',
        bn: 'ওনার স্টুডিও থেকে যুক্ত করা হয়েছে।',
      },
      dateLabel: { en: 'Portfolio Update', bn: 'পোর্টফোলিও আপডেট' },
      aspect: 'standard' as const,
    };
    setDraft((prev) => ({ ...prev, gallery: [...prev.gallery, item] }));
    setNewPhotoTitleEn('');
    setNewPhotoTitleBn('');
    setNewPhotoUrl('');
  };

  const handleSaveAll = async () => {
    if (!unlockedPasscode) return;
    await onSave(draft, unlockedPasscode);
    setStatusMessage(
      lang === 'bn'
        ? 'সব পরিবর্তন সফলভাবে সেভ হয়েছে।'
        : 'All customizations saved successfully.'
    );
    setTimeout(() => setStatusMessage(''), 2500);
  };

  const handleResetAll = async () => {
    if (!unlockedPasscode) return;
    await onReset(unlockedPasscode);
    setStatusMessage(
      lang === 'bn'
        ? 'ডিফল্ট তথ্য পুনরুদ্ধার করা হয়েছে।'
        : 'Restored to default portfolio settings.'
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Owner Studio"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-zinc-950">
        <div className="flex items-center justify-between border-b border-zinc-200 pb-4 dark:border-zinc-800">
          <div className="flex items-center gap-2">
            <Lock className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-zinc-950 dark:text-zinc-50">
              {lang === 'bn'
                ? 'ওনার কাস্টমাইজেশন স্টুডিও'
                : 'Owner Customization Studio'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Owner Studio"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {!unlockedPasscode ? (
          <form onSubmit={handleUnlock} className="mt-6 space-y-4">
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              {lang === 'bn'
                ? 'গ্রাহক বা ভিজিটররা এই প্যানেল পরিবর্তন করতে পারবেন না। শুধুমাত্র ওনার পাসকোড দিয়ে লগইন করে টেক্সট ও ছবি আপডেট করতে পারবেন।'
                : 'Visitors cannot modify this portfolio. Enter your owner passcode to edit texts, profile photo, or gallery images.'}
            </p>
            <div>
              <label
                htmlFor="owner-passcode"
                className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
              >
                {lang === 'bn' ? 'ওনার পাসকোড' : 'Owner Passcode'}
              </label>
              <input
                id="owner-passcode"
                type="password"
                value={passcodeInput}
                onChange={(e) => setPasscodeInput(e.target.value)}
                placeholder="••••••••"
                className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 focus:border-blue-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
              />
              {authError && (
                <p className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                  {authError}
                </p>
              )}
            </div>
            <button
              type="submit"
              className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              {lang === 'bn' ? 'স্টুডিও আনলক করুন' : 'Unlock Owner Studio'}
            </button>
          </form>
        ) : (
          <div className="mt-6 space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  Hero Headline (English)
                </label>
                <input
                  type="text"
                  value={draft.profile.heroHeadline.en}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      profile: {
                        ...prev.profile,
                        heroHeadline: {
                          ...prev.profile.heroHeadline,
                          en: e.target.value,
                        },
                      },
                    }))
                  }
                  className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  Hero Headline (বাংলা)
                </label>
                <input
                  type="text"
                  value={draft.profile.heroHeadline.bn}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      profile: {
                        ...prev.profile,
                        heroHeadline: {
                          ...prev.profile.heroHeadline,
                          bn: e.target.value,
                        },
                      },
                    }))
                  }
                  className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  About Bio (English)
                </label>
                <textarea
                  rows={3}
                  value={draft.profile.aboutSummary.en}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      profile: {
                        ...prev.profile,
                        aboutSummary: {
                          ...prev.profile.aboutSummary,
                          en: e.target.value,
                        },
                      },
                    }))
                  }
                  className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  About Bio (বাংলা)
                </label>
                <textarea
                  rows={3}
                  value={draft.profile.aboutSummary.bn}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      profile: {
                        ...prev.profile,
                        aboutSummary: {
                          ...prev.profile.aboutSummary,
                          bn: e.target.value,
                        },
                      },
                    }))
                  }
                  className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                />
              </div>
            </div>

            {/* Profile Portrait Replacement */}
            <div className="rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
              <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                Profile Portrait Photo
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <input
                  type="text"
                  value={draft.profile.portraitUrl}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      profile: { ...prev.profile, portraitUrl: e.target.value },
                    }))
                  }
                  className="flex-1 rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                />
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-300 px-3 py-2 text-xs font-medium hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-900">
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  Upload Photo
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePortraitFile}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {/* Social Links Editor */}
            <div className="rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
              <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                Social & Profile URLs
              </p>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] font-medium text-zinc-600 dark:text-zinc-400">
                    LinkedIn URL
                  </label>
                  <input
                    type="text"
                    value={draft.contact.linkedin}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        contact: { ...prev.contact, linkedin: e.target.value },
                      }))
                    }
                    className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-zinc-600 dark:text-zinc-400">
                    Facebook URL
                  </label>
                  <input
                    type="text"
                    value={draft.contact.facebook}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        contact: { ...prev.contact, facebook: e.target.value },
                      }))
                    }
                    className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-zinc-600 dark:text-zinc-400">
                    Instagram URL
                  </label>
                  <input
                    type="text"
                    value={draft.contact.instagram}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        contact: { ...prev.contact, instagram: e.target.value },
                      }))
                    }
                    className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-zinc-600 dark:text-zinc-400">
                    Behance URL
                  </label>
                  <input
                    type="text"
                    value={draft.contact.behance}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        contact: { ...prev.contact, behance: e.target.value },
                      }))
                    }
                    className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-900"
                  />
                </div>
              </div>
            </div>

            {/* Gallery Manager */}
            <div className="rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
              <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                Gallery Photos ({draft.gallery.length})
              </p>
              <div className="mt-3 space-y-2">
                {draft.gallery.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-zinc-200 px-3 py-2 text-xs dark:border-zinc-800"
                  >
                    <span className="truncate font-medium text-zinc-800 dark:text-zinc-200">
                      {item.title[lang]}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          gallery: prev.gallery.filter((g) => g.id !== item.id),
                        }))
                      }
                      aria-label={`Remove ${item.title[lang]}`}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
                <input
                  type="text"
                  placeholder="Title (EN)"
                  value={newPhotoTitleEn}
                  onChange={(e) => setNewPhotoTitleEn(e.target.value)}
                  className="rounded-lg border border-zinc-300 bg-white px-2.5 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-900"
                />
                <input
                  type="text"
                  placeholder="শিরোনাম (বাংলা)"
                  value={newPhotoTitleBn}
                  onChange={(e) => setNewPhotoTitleBn(e.target.value)}
                  className="rounded-lg border border-zinc-300 bg-white px-2.5 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-900"
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Image URL"
                    value={newPhotoUrl}
                    onChange={(e) => setNewPhotoUrl(e.target.value)}
                    className="w-full rounded-lg border border-zinc-300 bg-white px-2.5 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-900"
                  />
                  <button
                    type="button"
                    onClick={handleAddGalleryPhoto}
                    aria-label="Add gallery photo"
                    className="inline-flex shrink-0 items-center justify-center rounded-lg bg-zinc-900 px-3 text-white dark:bg-zinc-100 dark:text-zinc-900"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {statusMessage && (
              <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                {statusMessage}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200 pt-4 dark:border-zinc-800">
              <button
                type="button"
                onClick={handleResetAll}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 px-3.5 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset Defaults
              </button>

              <button
                type="button"
                onClick={handleSaveAll}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
              >
                <Save className="h-3.5 w-3.5" aria-hidden="true" />
                Save Changes
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
