interface BrandLogoProps {
  title?: string;
  subtitle?: string;
  size?: 'sm' | 'md' | 'lg';
  inverted?: boolean;
  showWordmark?: boolean;
}

export const OFFICIAL_LOGO_IMAGE_URL =
  '/assets/brand/md-ibrahim-emblem.png';

export function BrandMark({
  className = 'h-9 w-9',
  inverted = false,
  imageSrc = OFFICIAL_LOGO_IMAGE_URL,
  imageAlt = '',
  imageClassName,
}: {
  className?: string;
  inverted?: boolean;
  imageSrc?: string;
  imageAlt?: string;
  imageClassName?: string;
}) {
  const isCustomImage = imageSrc !== OFFICIAL_LOGO_IMAGE_URL;

  return (
    <span
      aria-hidden={imageAlt ? undefined : 'true'}
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-xl shadow-[0_6px_16px_-6px_rgba(9,9,11,0.45)] ring-1 transition-all duration-200 ${
        isCustomImage ? 'bg-zinc-900' : 'bg-[#070707] p-0.5'
      } ${
        inverted
          ? 'ring-amber-400/45'
          : 'ring-amber-500/30 group-hover:ring-amber-500/60 dark:ring-amber-400/35 dark:group-hover:ring-amber-400/65'
      } ${className}`}
    >
      <img
        src={imageSrc}
        alt={imageAlt}
        draggable={false}
        className={
          imageClassName ??
          'h-full w-full rounded-[9px] object-contain select-none'
        }
      />
    </span>
  );
}

export function BrandLogo({
  title = 'MD. IBRAHIM',
  subtitle,
  size = 'md',
  inverted = false,
  showWordmark = true,
}: BrandLogoProps) {
  const emblemSize =
    size === 'sm'
      ? 'h-8 w-8'
      : size === 'lg'
        ? 'h-12 w-12'
        : 'h-10 w-10';

  const dividerHeight =
    size === 'sm' ? 'h-5' : size === 'lg' ? 'h-8' : 'h-6';

  const titleSize =
    size === 'sm'
      ? 'text-[13px]'
      : size === 'lg'
        ? 'text-[17px]'
        : 'text-[14px] sm:text-[15px]';

  return (
    <span className="inline-flex shrink-0 items-center gap-2.5 sm:gap-3">
      <BrandMark className={emblemSize} inverted={inverted} />

      {showWordmark && (
        <>
          <span
            aria-hidden="true"
            className={`w-[1.5px] shrink-0 rounded-full bg-gradient-to-b from-amber-500/85 via-amber-400 to-amber-600/45 ${dividerHeight}`}
          />

          <span className="flex flex-col leading-none">
            <span
              className={`font-display flex items-center gap-1 whitespace-nowrap font-bold uppercase tracking-[0.11em] ${titleSize} ${
                inverted ? 'text-white' : 'text-zinc-950 dark:text-zinc-50'
              }`}
            >
              <span>MD</span>
              <span
                aria-hidden="true"
                className="inline-block h-1.5 w-1.5 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)]"
              />
              <span>IBRAHIM</span>
            </span>

            {subtitle && (
              <span
                className={`mt-1 whitespace-nowrap text-[10px] font-medium tracking-[0.06em] uppercase ${
                  inverted
                    ? 'text-zinc-400'
                    : 'text-zinc-500 dark:text-zinc-400'
                }`}
              >
                {subtitle}
              </span>
            )}
          </span>
        </>
      )}

      {!showWordmark && title && <span className="sr-only">{title}</span>}
    </span>
  );
}
