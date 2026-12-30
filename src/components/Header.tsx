import { Bookmark } from 'lucide-react';
import type { ActiveTab } from '../types/graph';

interface HeaderProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  savedCount: number;
  onOpenItinerary: () => void;
  onGoHome: () => void;
}

const NAV_ITEMS: { id: ActiveTab; label: string }[] = [
  { id: 'explore', label: '탐색' },
  { id: 'recommend', label: '추천' },
  { id: 'network', label: '관계망' },
  { id: 'timeline', label: '연대기' },
];

export function Header({
  activeTab,
  onTabChange,
  savedCount,
  onOpenItinerary,
  onGoHome,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-[#DDD7CE] bg-[#F9F7F3]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:gap-8 sm:px-8 lg:px-10">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={onGoHome}
          className="font-editorial shrink-0 whitespace-nowrap text-left text-lg font-semibold tracking-[-0.02em] text-[#1E1B18] transition-colors hover:text-[#1E3A5F] sm:text-xl"
        >
          문학장소 아틀라스
        </button>

        {/* Zone 2: Single-line Primary Navigation (Desktop) */}
        <nav
          aria-label="주요 메뉴"
          className="hidden shrink-0 items-center gap-7 md:flex"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`relative shrink-0 whitespace-nowrap py-1 text-sm font-medium transition-colors ${
                  isActive
                    ? 'text-[#1E1B18]'
                    : 'text-[#665E55] hover:text-[#1E1B18]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute right-0 -bottom-[21px] left-0 h-[2px] bg-[#1E3A5F]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <button
          type="button"
          onClick={onOpenItinerary}
          className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap border border-[#1E1B18] bg-[#1E1B18] px-3.5 py-2 text-xs font-medium tracking-[0.01em] text-[#F9F7F3] transition-colors hover:bg-[#1E3A5F] hover:border-[#1E3A5F] sm:px-4 sm:text-sm"
        >
          <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
          <span>내 여정</span>
          {savedCount > 0 && (
            <span className="tabular-nums font-mono text-xs text-[#F9F7F3]/90">
              {savedCount}
            </span>
          )}
        </button>
      </div>

      {/* Mobile Compact Secondary Navigation Row */}
      <nav
        aria-label="모바일 주요 메뉴"
        className="flex items-center justify-between border-t border-[#DDD7CE]/70 bg-[#F9F7F3] px-5 md:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onTabChange(item.id)}
              className={`relative flex-1 whitespace-nowrap py-2.5 text-center text-xs font-medium transition-colors ${
                isActive ? 'text-[#1E3A5F]' : 'text-[#665E55]'
              }`}
            >
              {item.label}
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute right-3 bottom-0 left-3 h-[2px] bg-[#1E3A5F]"
                />
              )}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
