import { clsx } from 'clsx';

interface BrandLogoProps {
  className?: string;
  showText?: boolean;
  inverted?: boolean;
  subtitle?: string;
}

export function BrandLogo({
  className,
  showText = true,
  inverted = false,
  subtitle,
}: BrandLogoProps) {
  return (
    <div className={clsx('inline-flex items-center gap-3', className)}>
      <svg
        width="36"
        height="36"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="flex-shrink-0"
      >
        <rect
          width="36"
          height="36"
          rx="9"
          fill={inverted ? '#FFFFFF' : '#254D3A'}
        />
        {/* Left page */}
        <path
          d="M8 11.5C8 10.6716 8.67157 10 9.5 10H16.5C17.3284 10 18 10.6716 18 11.5V25.5C18 24.9477 17.3284 24.5 16.5 24.5H9.5C8.67157 24.5 8 23.8284 8 23V11.5Z"
          stroke={inverted ? '#254D3A' : '#F8F5EF'}
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        {/* Right page */}
        <path
          d="M28 11.5C28 10.6716 27.3284 10 26.5 10H19.5C18.6716 10 18 10.6716 18 11.5V25.5C18 24.9477 18.6716 24.5 19.5 24.5H26.5C27.3284 24.5 28 23.8284 28 23V11.5Z"
          stroke={inverted ? '#254D3A' : '#F8F5EF'}
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        {/* Terracotta bookmark / locator pin */}
        <path
          d="M21.5 9.5V18.5L23.5 17L25.5 18.5V9.5H21.5Z"
          fill="#C8754D"
        />
        <circle cx="23.5" cy="13" r="1" fill="#F8F5EF" />
      </svg>

      {showText && (
        <div className="leading-tight">
          <span
            className={clsx(
              'font-display font-semibold tracking-tight text-base sm:text-lg block',
              inverted ? 'text-white' : 'text-[#252923]'
            )}
          >
            Next-Gen <span className={inverted ? 'text-[#E8A98A]' : 'text-[#254D3A]'}>Smart Library</span>
          </span>
          {subtitle && (
            <span
              className={clsx(
                'text-[11px] block',
                inverted ? 'text-[#E9E3D9]/80' : 'text-[#77766F]'
              )}
            >
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
