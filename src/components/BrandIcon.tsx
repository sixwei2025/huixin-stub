import React from 'react';

interface BrandIconProps {
  iconKey: string;
  size?: number;
  className?: string;
  brandColor?: string;
}

export const BrandIcon: React.FC<BrandIconProps> = ({
  iconKey,
  size = 44,
  className = '',
  brandColor = '#3B82F6',
}) => {
  const radius = Math.round(size * 0.25);

  const renderInner = () => {
    switch (iconKey) {
      case 'claude':
        return (
          <svg viewBox="0 0 48 48" className="w-full h-full">
            <rect width="48" height="48" rx="11" fill="#D96846" />
            <g stroke="#FFF8F3" strokeWidth="2.8" strokeLinecap="round">
              <line x1="24" y1="10" x2="24" y2="38" />
              <line x1="10" y1="24" x2="38" y2="24" />
              <line x1="14" y1="14" x2="34" y2="34" />
              <line x1="34" y1="14" x2="14" y2="34" />
              <line x1="18.6" y1="11.2" x2="29.4" y2="36.8" strokeWidth="2" />
              <line x1="29.4" y1="11.2" x2="18.6" y2="36.8" strokeWidth="2" />
              <line x1="11.2" y1="18.6" x2="36.8" y2="29.4" strokeWidth="2" />
              <line x1="11.2" y1="29.4" x2="36.8" y2="18.6" strokeWidth="2" />
            </g>
            <circle cx="24" cy="24" r="3.4" fill="#D96846" />
          </svg>
        );

      case 'openai':
        return (
          <svg viewBox="0 0 48 48" className="w-full h-full">
            <rect width="48" height="48" rx="11" fill="#10A37F" />
            <g fill="none" stroke="#FFFFFF" strokeWidth="2.3" strokeLinejoin="round">
              <circle cx="24" cy="17.5" r="6.5" />
              <circle cx="29.6" cy="20.7" r="6.5" />
              <circle cx="29.6" cy="27.3" r="6.5" />
              <circle cx="24" cy="30.5" r="6.5" />
              <circle cx="18.4" cy="27.3" r="6.5" />
              <circle cx="18.4" cy="20.7" r="6.5" />
            </g>
            <polygon points="24,19.8 27.6,21.9 27.6,26.1 24,28.2 20.4,26.1 20.4,21.9" fill="#10A37F" />
          </svg>
        );

      case 'gemini':
        return (
          <svg viewBox="0 0 48 48" className="w-full h-full">
            <rect width="48" height="48" rx="11" fill="#FFFFFF" />
            <defs>
              <linearGradient id="gemGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#4285F4" />
                <stop offset="50%" stopColor="#9B72CB" />
                <stop offset="100%" stopColor="#D96570" />
              </linearGradient>
            </defs>
            <path
              d="M24 8 C24.8 18.2 29.8 23.2 40 24 C29.8 24.8 24.8 29.8 24 40 C23.2 29.8 18.2 24.8 8 24 C18.2 23.2 23.2 18.2 24 8 Z"
              fill="url(#gemGrad)"
            />
          </svg>
        );

      case 'cursor':
        return (
          <svg viewBox="0 0 48 48" className="w-full h-full">
            <rect width="48" height="48" rx="11" fill="#181A20" />
            <polygon points="24,9 38,17 38,31 24,39 10,31 10,17" fill="#2A2E3B" stroke="#FFFFFF" strokeWidth="1.8" />
            <polygon points="24,9 38,17 24,25 10,17" fill="#FFFFFF" fillOpacity="0.92" />
            <polygon points="24,25 38,17 38,31 24,39" fill="#94A3B8" fillOpacity="0.55" />
          </svg>
        );

      case 'windsurf':
        return (
          <svg viewBox="0 0 48 48" className="w-full h-full">
            <rect width="48" height="48" rx="11" fill="#0D9488" />
            <path d="M12 31 C16 21, 22 15, 35 13 C31 22, 26 27, 16 33 Z" fill="#FFFFFF" />
            <path d="M18 35 C23 28, 28 24, 37 23 C34 29, 29 33, 21 36 Z" fill="#99F6E4" />
          </svg>
        );

      case 'github':
        return (
          <svg viewBox="0 0 48 48" className="w-full h-full">
            <rect width="48" height="48" rx="11" fill="#FFFFFF" />
            <path
              fill="#1F2328"
              d="M24 10c-7.73 0-14 6.27-14 14 0 6.19 4.01 11.43 9.57 13.28.7.13.96-.3.96-.67 0-.33-.01-1.22-.02-2.39-3.89.85-4.71-1.88-4.71-1.88-.64-1.62-1.56-2.05-1.56-2.05-1.27-.87.1-.85.1-.85 1.41.1 2.15 1.45 2.15 1.45 1.25 2.14 3.28 1.52 4.08 1.16.13-.91.49-1.52.89-1.87-3.11-.35-6.38-1.55-6.38-6.92 0-1.53.55-2.78 1.44-3.76-.14-.35-.62-1.78.14-3.71 0 0 1.18-.38 3.85 1.44 1.12-.31 2.31-.47 3.5-.47 1.19 0 2.39.16 3.5.47 2.67-1.81 3.85-1.44 3.85-1.44.76 1.93.28 3.36.14 3.71.9.98 1.44 2.23 1.44 3.76 0 5.38-3.28 6.56-6.4 6.91.5.43.95 1.29.95 2.6 0 1.88-.02 3.39-.02 3.85 0 .37.25.81.96.67C33.99 35.43 38 30.19 38 24c0-7.73-6.27-14-14-14z"
            />
          </svg>
        );

      case 'x':
        return (
          <svg viewBox="0 0 48 48" className="w-full h-full">
            <rect width="48" height="48" rx="11" fill="#111111" />
            <path
              fill="#FFFFFF"
              d="M27.3 21.8 36.2 11.5h-2.1l-7.7 8.9-6.2-8.9H13l9.3 13.5L13 36.5h2.1l8.1-9.4 6.5 9.4H37l-9.7-14.7zm-2.9 3.4-.9-1.4-7.4-10.6h3.2l6 8.6.9 1.4 7.8 11.1h-3.2l-6.4-9.1z"
            />
          </svg>
        );

      case 'youtube':
        return (
          <svg viewBox="0 0 48 48" className="w-full h-full">
            <rect width="48" height="48" rx="11" fill="#FFFFFF" />
            <rect x="9" y="14" width="30" height="20" rx="6" fill="#FF1E1E" />
            <polygon points="21,19 30,24 21,29" fill="#FFFFFF" />
          </svg>
        );

      case 'spotify':
        return (
          <svg viewBox="0 0 48 48" className="w-full h-full">
            <rect width="48" height="48" rx="11" fill="#1DB954" />
            <path d="M14 19.5c6-1.8 14.5-1.5 20.5 1.5" stroke="#111" strokeWidth="3.2" strokeLinecap="round" fill="none" />
            <path d="M15.8 25.5c4.8-1.4 11.8-1.1 16.5 1.3" stroke="#111" strokeWidth="2.8" strokeLinecap="round" fill="none" />
            <path d="M17.5 31.2c3.8-1 9.2-.8 12.8 1.1" stroke="#111" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          </svg>
        );

      case 'cloudflare':
        return (
          <svg viewBox="0 0 48 48" className="w-full h-full">
            <rect width="48" height="48" rx="11" fill="#FFFFFF" />
            <path
              d="M15 32h19.5a5.5 5.5 0 0 0 1-10.9A8.5 8.5 0 0 0 19.2 19a6.5 6.5 0 0 0-4.2 13Z"
              fill="#F38020"
            />
            <path
              d="M32 32h4a4 4 0 0 0 .5-7.9 5 5 0 0 0-6.5-1.5"
              fill="#FBAE40"
            />
          </svg>
        );

      case 'icloud':
        return (
          <svg viewBox="0 0 48 48" className="w-full h-full">
            <rect width="48" height="48" rx="11" fill="#FFFFFF" />
            <path
              d="M15.5 33h17.5a6.5 6.5 0 0 0 1.4-12.8A9 9 0 0 0 17.6 18a6.8 6.8 0 0 0-2.1 15Z"
              fill="#389BFF"
            />
          </svg>
        );

      case 'manus':
        return (
          <svg viewBox="0 0 48 48" className="w-full h-full">
            <rect width="48" height="48" rx="11" fill="#1F242D" />
            <path d="M14 33V16l10 10 10-10v17" stroke="#FFFFFF" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <circle cx="24" cy="13" r="2.2" fill="#F59E0B" />
          </svg>
        );

      case 'openrouter':
        return (
          <svg viewBox="0 0 48 48" className="w-full h-full">
            <rect width="48" height="48" rx="11" fill="#5B5CE6" />
            <circle cx="15" cy="24" r="3.5" fill="#FFFFFF" />
            <circle cx="33" cy="15" r="3.5" fill="#FFFFFF" />
            <circle cx="33" cy="33" r="3.5" fill="#FFFFFF" />
            <path d="M18.5 22.5 L29.5 16.5 M18.5 25.5 L29.5 31.5" stroke="#C7D2FE" strokeWidth="2.6" strokeLinecap="round" />
          </svg>
        );

      case 'perplexity':
        return (
          <svg viewBox="0 0 48 48" className="w-full h-full">
            <rect width="48" height="48" rx="11" fill="#1D7A8A" />
            <path d="M24 11v26M14 17h20v14H14zM14 17l10 7 10-7M14 31l10-7 10 7" stroke="#FFFFFF" strokeWidth="2" fill="none" strokeLinejoin="round" />
          </svg>
        );

      case 'midjourney':
        return (
          <svg viewBox="0 0 48 48" className="w-full h-full">
            <rect width="48" height="48" rx="11" fill="#2E3440" />
            <path d="M14 31c4-9 8-14 12-17 1 6 3 11 7 17H14Z" fill="#E5E9F0" />
            <path d="M12 34h24" stroke="#88C0D0" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        );

      case 'jimeng':
        return (
          <svg viewBox="0 0 48 48" className="w-full h-full">
            <defs>
              <linearGradient id="jmGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#7C3AED" />
                <stop offset="100%" stopColor="#EC4899" />
              </linearGradient>
            </defs>
            <rect width="48" height="48" rx="11" fill="url(#jmGrad)" />
            <path d="M24 12l3.2 8.8L36 24l-8.8 3.2L24 36l-3.2-8.8L12 24l8.8-3.2Z" fill="#FFFFFF" />
          </svg>
        );

      case 'kling':
        return (
          <svg viewBox="0 0 48 48" className="w-full h-full">
            <rect width="48" height="48" rx="11" fill="#059669" />
            <path d="M16 14v20M16 24l14-10M22 20l10 14" stroke="#FFFFFF" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        );

      case 'deepseek':
        return (
          <svg viewBox="0 0 48 48" className="w-full h-full">
            <rect width="48" height="48" rx="11" fill="#3B6BF2" />
            <path d="M13 27c2-7 9-12 17-10 3 1 5 4 4 7-1 4-6 7-12 7-4 0-7-1-9-4Z" fill="#FFFFFF" />
            <circle cx="29" cy="22" r="2" fill="#3B6BF2" />
          </svg>
        );

      case 'suno':
        return (
          <svg viewBox="0 0 48 48" className="w-full h-full">
            <rect width="48" height="48" rx="11" fill="#D97706" />
            <circle cx="24" cy="24" r="10" fill="none" stroke="#FFFBEB" strokeWidth="3.2" />
            <circle cx="24" cy="24" r="4" fill="#FFFBEB" />
          </svg>
        );

      case 'elevenlabs':
        return (
          <svg viewBox="0 0 48 48" className="w-full h-full">
            <rect width="48" height="48" rx="11" fill="#18181B" />
            <rect x="18" y="13" width="4.5" height="22" rx="2" fill="#FFFFFF" />
            <rect x="25.5" y="13" width="4.5" height="22" rx="2" fill="#FFFFFF" />
          </svg>
        );

      case 'grok':
        return (
          <svg viewBox="0 0 48 48" className="w-full h-full">
            <rect width="48" height="48" rx="11" fill="#18181B" />
            <circle cx="24" cy="24" r="10" fill="none" stroke="#FFFFFF" strokeWidth="3" />
            <line x1="15" y1="34" x2="34" y2="14" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
          </svg>
        );

      case 'vercel':
        return (
          <svg viewBox="0 0 48 48" className="w-full h-full">
            <rect width="48" height="48" rx="11" fill="#111111" />
            <polygon points="24,13 36,34 12,34" fill="#FFFFFF" />
          </svg>
        );

      case 'coze':
        return (
          <svg viewBox="0 0 48 48" className="w-full h-full">
            <rect width="48" height="48" rx="11" fill="#4F46E5" />
            <circle cx="20" cy="24" r="6" fill="#FFFFFF" />
            <circle cx="29" cy="24" r="6" fill="#A5B4FC" />
          </svg>
        );

      case 'dify':
        return (
          <svg viewBox="0 0 48 48" className="w-full h-full">
            <rect width="48" height="48" rx="11" fill="#155EEF" />
            <path d="M16 15h8a9 9 0 0 1 0 18h-8V15Z" fill="#FFFFFF" />
          </svg>
        );

      case 'n8n':
        return (
          <svg viewBox="0 0 48 48" className="w-full h-full">
            <rect width="48" height="48" rx="11" fill="#EA4B71" />
            <circle cx="15" cy="24" r="4" fill="#FFFFFF" />
            <circle cx="24" cy="18" r="4" fill="#FFFFFF" />
            <circle cx="33" cy="28" r="4" fill="#FFFFFF" />
            <path d="M18 22l3-2M27 20l4 5" stroke="#FFFFFF" strokeWidth="2.4" />
          </svg>
        );

      case 'notion':
        return (
          <svg viewBox="0 0 48 48" className="w-full h-full">
            <rect width="48" height="48" rx="11" fill="#FFFFFF" />
            <rect x="11" y="11" width="26" height="26" rx="4" fill="none" stroke="#18181B" strokeWidth="2.6" />
            <path d="M18 30V18l12 12V18" stroke="#18181B" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </svg>
        );

      case 'proxy':
        return (
          <svg viewBox="0 0 48 48" className="w-full h-full">
            <rect width="48" height="48" rx="11" fill="#0284C7" />
            <path d="M12 25l24-11-6 22-6.5-6.5L18 35v-7.5L31 18l-13 8.5Z" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="1" strokeLinejoin="round" />
          </svg>
        );

      case 'vps':
        return (
          <svg viewBox="0 0 48 48" className="w-full h-full">
            <rect width="48" height="48" rx="11" fill={brandColor || '#0F766E'} />
            <rect x="11" y="13" width="26" height="9" rx="2.5" fill="#FFFFFF" fillOpacity="0.95" />
            <rect x="11" y="26" width="26" height="9" rx="2.5" fill="#FFFFFF" fillOpacity="0.82" />
            <circle cx="16" cy="17.5" r="1.8" fill={brandColor || '#0F766E'} />
            <circle cx="16" cy="30.5" r="1.8" fill={brandColor || '#0F766E'} />
            <rect x="28" y="16.5" width="5" height="2" rx="1" fill={brandColor || '#0F766E'} />
            <rect x="28" y="29.5" width="5" height="2" rx="1" fill={brandColor || '#0F766E'} />
          </svg>
        );

      default: {
        const letter = (iconKey || 'A').slice(0, 1).toUpperCase();
        return (
          <svg viewBox="0 0 48 48" className="w-full h-full">
            <rect width="48" height="48" rx="11" fill={brandColor} />
            <text
              x="24"
              y="30"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="20"
              fontWeight="700"
              fontFamily="-apple-system, sans-serif"
            >
              {letter}
            </text>
          </svg>
        );
      }
    }
  };

  return (
    <div
      style={{ width: size, height: size, borderRadius: radius }}
      className={`inline-flex items-center justify-center overflow-hidden shrink-0 shadow-[0_2px_8px_rgba(0,0,0,0.12)] ${className}`}
    >
      {renderInner()}
    </div>
  );
};
