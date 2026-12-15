import React, { useLayoutEffect, useRef, useState } from 'react';

const VIEWPORT_PADDING = 16;
const GAP = 20;

export function CoverHoverPreview({ preview, isDarkMode }) {
  const popupRef = useRef(null);
  const [coords, setCoords] = useState(null);

  const updatePosition = () => {
    if (!preview || !preview.rect || !popupRef.current) return;
    const { rect } = preview;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const popupRect = popupRef.current.getBoundingClientRect();
    const pw = popupRect.width || 440;
    const ph = popupRect.height || 660;

    let left = rect.right + GAP;
    if (left + pw > vw - VIEWPORT_PADDING) {
      left = Math.max(VIEWPORT_PADDING, rect.left - pw - GAP);
    }

    let top = rect.top + rect.height / 2 - ph / 2;
    top = Math.max(VIEWPORT_PADDING, Math.min(top, vh - ph - VIEWPORT_PADDING));

    setCoords({ left, top });
  };

  useLayoutEffect(() => {
    setCoords(null);
    updatePosition();
  }, [preview]);

  if (!preview || !preview.book || !preview.rect) return null;

  const { book, rect } = preview;
  const coverSrc = book.cover || book.coverImage || './covers/ban-tron-chi-mang.jpg';
  const fallbackLeft = rect.right + GAP;
  const fallbackTop = VIEWPORT_PADDING;

  return (
    <div
      ref={popupRef}
      aria-hidden="true"
      style={{
        left: `${coords ? coords.left : fallbackLeft}px`,
        top: `${coords ? coords.top : fallbackTop}px`,
        visibility: coords ? 'visible' : 'hidden',
      }}
      className="fixed z-50 pointer-events-none animate-[coverHoverIn_0.16s_ease-out]"
    >
      <div
        className={`w-fit max-w-[min(460px,calc(100vw-32px))] rounded-xl overflow-hidden border shadow-[0_28px_70px_rgba(0,0,0,0.85)] ${
          isDarkMode
            ? 'bg-[#0E1118]/98 border-[#E5B54F]/45'
            : 'bg-white/98 border-[#E5B54F]/60'
        }`}
      >
        <div className="relative bg-black/40 flex items-center justify-center">
          <img
            src={coverSrc}
            alt={book.title}
            onLoad={updatePosition}
            style={{ maxHeight: 'calc(100vh - 108px)', maxWidth: 'min(460px, calc(100vw - 32px))' }}
            className="w-auto h-auto block object-contain"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = './covers/ban-tron-chi-mang.jpg';
            }}
          />
          <div className="absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-black/70 to-transparent pointer-events-none" />
        </div>
        <div className="px-3.5 py-2.5 border-t border-current/10 max-w-full">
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
