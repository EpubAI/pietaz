import React from 'react';

const MAX_POPUP_WIDTH = 440;
const MIN_POPUP_WIDTH = 300;
const FOOTER_HEIGHT = 58;
const VIEWPORT_PADDING = 16;
const GAP = 20;

export function CoverHoverPreview({ preview, isDarkMode }) {
  if (!preview || !preview.book || !preview.rect) return null;

  const { book, rect } = preview;
  const coverSrc = book.cover || book.coverImage || './covers/ban-tron-chi-mang.jpg';
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1440;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 900;

  const popupWidth = Math.min(
    MAX_POPUP_WIDTH,
    Math.max(MIN_POPUP_WIDTH, Math.floor((vh - VIEWPORT_PADDING * 2 - FOOTER_HEIGHT) / 1.4))
  );
  const popupHeight = Math.round(popupWidth * 1.4) + FOOTER_HEIGHT;

  let left = rect.right + GAP;
  if (left + popupWidth > vw - VIEWPORT_PADDING) {
    left = Math.max(VIEWPORT_PADDING, rect.left - popupWidth - GAP);
  }

  let top = rect.top + rect.height / 2 - popupHeight / 2;
  top = Math.max(VIEWPORT_PADDING, Math.min(top, vh - popupHeight - VIEWPORT_PADDING));

  return (
    <div
      aria-hidden="true"
      style={{ left: `${left}px`, top: `${top}px`, width: `${popupWidth}px` }}
      className="fixed z-50 pointer-events-none transition-all duration-200 ease-out animate-[coverHoverIn_0.16s_ease-out]"
    >
      <div
        className={`rounded-xl overflow-hidden border shadow-[0_28px_70px_rgba(0,0,0,0.85)] ${
          isDarkMode
            ? 'bg-[#0E1118]/98 border-[#E5B54F]/45'
            : 'bg-white/98 border-[#E5B54F]/60'
        }`}
      >
        <div className="aspect-[3/4.2] w-full relative overflow-hidden bg-black/40">
          <img
            src={coverSrc}
            alt={book.title}
            className="w-full h-full object-cover object-center"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = './covers/ban-tron-chi-mang.jpg';
            }}
          />
          <div className="absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-black/75 to-transparent pointer-events-none" />
        </div>
        <div className="px-3.5 py-2.5 border-t border-current/10">
          <p className="font-title-book text-sm font-bold leading-snug line-clamp-1 text-[#E5B54F]">
            {book.title}
          </p>
          <p className="text-[11px] font-mono opacity-70 truncate mt-0.5">
            {book.author}
          </p>
        </div>
      </div>
    </div>
  );
}
