import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import {
  getPlaceCategoryShortColor,
  searchPlaces,
} from '../data/graphEngine';
import type { TourismLinkCategory } from '../types/graph';

export type SortOption = 'centrality' | 'events' | 'evidence' | 'status' | 'name';

interface ExploreViewProps {
  query: string;
  onQueryChange: (q: string) => void;
  categoryFilter: 'all' | TourismLinkCategory;
  onCategoryFilterChange: (c: 'all' | TourismLinkCategory) => void;
  partFilter: 'all' | 'I' | 'II' | 'III';
  onPartFilterChange: (p: 'all' | 'I' | 'II' | 'III') => void;
  sortBy: SortOption;
  onSortByChange: (s: SortOption) => void;
  savedPlaceGids: string[];
  onToggleSave: (gid: string) => void;
  onSelectPlace: (gid: string) => void;
}

const CATEGORY_OPTIONS: { id: 'all' | TourismLinkCategory; label: string }[] = [
  { id: 'all', label: '전체' },
  { id: 'onsite', label: '현장 방문형' },
  { id: 'verify', label: '검증 대기형' },
  { id: 'digital', label: '디지털 해설형' },
];

const PART_OPTIONS: { id: 'all' | 'I' | 'II' | 'III'; label: string }[] = [
  { id: 'all', label: '전체 부' },
  { id: 'I', label: 'I부' },
  { id: 'II', label: 'II부' },
  { id: 'III', label: 'III부' },
];

export function ExploreView({
  query,
  onQueryChange,
  categoryFilter,
  onCategoryFilterChange,
  partFilter,
  onPartFilterChange,
  sortBy,
  onSortByChange,
  savedPlaceGids,
  onToggleSave,
  onSelectPlace,
}: ExploreViewProps) {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const results = useMemo(
    () => searchPlaces(query, categoryFilter, partFilter, sortBy),
    [query, categoryFilter, partFilter, sortBy],
  );

  const hasFilters =
    query.trim().length > 0 || categoryFilter !== 'all' || partFilter !== 'all';

  const resetAll = () => {
    onQueryChange('');
    onCategoryFilterChange('all');
    onPartFilterChange('all');
    onSortByChange('centrality');
  };

  return (
    <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-12 lg:px-10">
      {/* Section Heading */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#DDD7CE] pb-6 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-medium tracking-[0.06em] text-[#665E55]">
            장소 검색 및 관광 연계 판별
          </p>
          <h2 className="font-editorial mt-1.5 text-2xl font-semibold tracking-[-0.02em] text-[#1E1B18] sm:text-3xl">
            문학장소 목록
          </h2>
        </div>
        <p className="text-sm text-[#665E55]">
          총 <span className="tabular-nums font-mono font-medium text-[#1E1B18]">{results.length}</span>개 장소
          {query.trim() && (
            <span> · 검색어 &ldquo;{query.trim()}&rdquo; 기준</span>
          )}
        </p>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="mt-6 space-y-4 border-b border-[#DDD7CE] pb-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#665E55]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="예: 루앙, 용빌, Rouen, 레옹, 무도회, 공간 이동, PLC005"
              aria-label="장소 검색어 입력"
              className="w-full border border-[#DDD7CE] bg-white py-2.5 pr-9 pl-10 text-sm text-[#1E1B18] placeholder:text-[#665E55]/75 transition-colors focus:border-[#1E3A5F] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => onQueryChange('')}
                aria-label="검색어 지우기"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 p-1 text-[#665E55] hover:text-[#1E1B18]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <label htmlFor="sort-places" className="text-xs font-medium text-[#665E55]">
              정렬
            </label>
            <select
              id="sort-places"
              value={sortBy}
              onChange={(e) => onSortByChange(e.target.value as SortOption)}
              className="border border-[#DDD7CE] bg-white px-3 py-2.5 text-sm text-[#1E1B18] focus:border-[#1E3A5F] focus:outline-none"
            >
              <option value="centrality">서사 중심성순</option>
              <option value="events">연결 사건순</option>
              <option value="evidence">근거 장순</option>
              <option value="status">연계 유형순</option>
              <option value="name">이름순</option>
            </select>
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {/* Segmented Linkage Category Filter */}
          <div className="flex flex-wrap items-center gap-1" role="group" aria-label="관광 연계 유형 필터">
            {CATEGORY_OPTIONS.map((opt) => {
              const active = categoryFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onCategoryFilterChange(opt.id)}
                  className={`border px-3 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? 'border-[#1E1B18] bg-[#1E1B18] text-[#F9F7F3]'
                      : 'border-[#DDD7CE] bg-transparent text-[#665E55] hover:border-[#1E1B18]/40 hover:text-[#1E1B18]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Segmented Part Filter */}
            <div className="flex items-center gap-1" role="group" aria-label="원문 부별 필터">
              {PART_OPTIONS.map((opt) => {
                const active = partFilter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onPartFilterChange(opt.id)}
                    className={`border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? 'border-[#1E3A5F] bg-[#1E3A5F] text-[#F9F7F3]'
                        : 'border-[#DDD7CE] bg-transparent text-[#665E55] hover:border-[#1E3A5F]/40 hover:text-[#1E1B18]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {hasFilters && (
              <button
                type="button"
                onClick={resetAll}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#665E55] underline decoration-[#DDD7CE] underline-offset-4 hover:text-[#1E1B18]"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>초기화</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Results Grid / Empty State */}
      {results.length === 0 ? (
        <div className="my-12 border border-[#DDD7CE] bg-[#EFECE6]/45 px-6 py-14 text-center">
          <p className="font-editorial text-xl font-medium text-[#1E1B18]">
            조건에 맞는 문학장소가 없습니다
          </p>
          <p className="mt-2 text-sm text-[#665E55]">
            장소명, 인물명(엠마·레옹·샤를·로돌프), 또는 필터 조건을 넓혀 다시 검색해 보세요.
          </p>
          <button
            type="button"
            onClick={resetAll}
            className="mt-6 inline-flex items-center gap-2 border border-[#1E1B18] bg-[#1E1B18] px-4 py-2 text-sm font-medium text-[#F9F7F3] transition-colors hover:bg-[#1E3A5F] hover:border-[#1E3A5F]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>전체 목록 보기</span>
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          {results.map(({ place, matchReasons }) => {
            const palette = getPlaceCategoryShortColor(place.tourismCategory);
            const isSaved = savedPlaceGids.includes(place.gid);
            const hasImgError = failedImages[place.gid];

            return (
              <article
                key={place.gid}
                className="group flex flex-col border border-[#DDD7CE] bg-white transition-colors hover:border-[#1E1B18]/40"
              >
                {/* Media Plate */}
                <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-[#DDD7CE] bg-[#EFECE6]">
                  {hasImgError ? (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-6 text-[#665E55]">
                      <BookOpen className="h-7 w-7 stroke-[1.25]" aria-hidden="true" />
                      <span className="font-editorial text-base text-[#1E1B18]">
                        {place.nameKo}
                      </span>
                      <span className="font-original text-xs italic">
                        {place.nameOriginal}
                      </span>
                    </div>
                  ) : (
                    <img
                      src={place.imageUrl}
                      alt={`${place.nameKo} (${place.nameOriginal}) 분위기 도판`}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [place.gid]: true }))
                      }
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                    />
                  )}
                </div>

                {/* Editorial Content */}
                <div className="flex flex-1 flex-col p-5 sm:p-6">
                  {/* Top Unboxed Metadata Row (Zero-Pill) */}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className={`font-semibold ${palette.text}`}>
                      {place.tourismCategoryLabel}
                      <span className="mx-1.5 text-[#DDD7CE]">·</span>
                      <span className="font-normal text-[#665E55]">
                        {place.realityStatus}
                      </span>
                    </span>
                    <span className="font-mono text-[11px] text-[#665E55]">
                      {place.gid}
                      {place.parts.length > 0 && (
                        <>
                          <span className="mx-1.5 text-[#DDD7CE]">·</span>
                          {place.parts.join(' · ')}부
                        </>
                      )}
                    </span>
                  </div>

                  {/* Title & Original Name */}
                  <div className="mt-2.5">
                    <button
                      type="button"
                      onClick={() => onSelectPlace(place.gid)}
                      className="text-left"
                    >
                      <h3 className="font-editorial text-xl font-semibold tracking-[-0.015em] text-[#1E1B18] transition-colors group-hover:text-[#1E3A5F]">
                        {place.nameKo}
                      </h3>
                      <p className="font-original mt-0.5 text-sm italic text-[#665E55]">
                        {place.nameOriginal}
                      </p>
                    </button>
                  </div>

                  {/* Description */}
                  <p className="mt-3 text-sm leading-[1.65] text-[#665E55]">
                    {place.description}
                  </p>

                  {/* Explicit Tourism Verdict */}
                  <div className="mt-4 border-t border-[#DDD7CE]/70 pt-3">
                    <p className="text-xs font-medium text-[#1E1B18]">
                      관광 연계 판정:{' '}
                      <span className={palette.text}>{place.tourismVerdict}</span>
                    </p>
                    <p className="mt-1 text-xs text-[#665E55]">
                      권장 활용: {place.recommendedFormat}
                    </p>
                  </div>

                  {/* 2-Hop Search Path Explanation */}
                  {matchReasons.length > 0 && (
                    <div className="mt-3 bg-[#EFECE6]/70 px-3 py-2 text-xs text-[#1E1B18]">
                      <span className="font-semibold text-[#1E3A5F]">검색 경로:</span>{' '}
                      {matchReasons.join(' · ')}
                    </div>
                  )}

                  {/* Footer Metrics & Actions */}
                  <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-[#DDD7CE] pt-4 text-xs">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[#665E55]">
                      <span>
                        사건{' '}
                        <strong className="tabular-nums font-mono font-medium text-[#1E1B18]">
                          {place.linkedEventCount}
                        </strong>
                      </span>
                      <span aria-hidden="true" className="text-[#DDD7CE]">·</span>
                      <span>
                        근거 장{' '}
                        <strong className="tabular-nums font-mono font-medium text-[#1E1B18]">
                          {place.evidenceCount}
                        </strong>
                      </span>
                      <span aria-hidden="true" className="text-[#DDD7CE]">·</span>
                      <span>
                        인물{' '}
                        <strong className="tabular-nums font-mono font-medium text-[#1E1B18]">
                          {place.personCount}
                        </strong>
                      </span>
                      {place.themeCount > 0 && (
                        <>
                          <span aria-hidden="true" className="text-[#DDD7CE]">·</span>
                          <span>
                            주제{' '}
                            <strong className="tabular-nums font-mono font-medium text-[#1E1B18]">
                              {place.themeCount}
                            </strong>
                          </span>
                        </>
                      )}
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => onToggleSave(place.gid)}
                        className={`inline-flex items-center gap-1 font-medium transition-colors ${
                          isSaved
                            ? 'text-[#1E3A5F]'
                            : 'text-[#665E55] hover:text-[#1E1B18]'
                        }`}
                      >
                        {isSaved ? (
                          <>
                            <BookmarkCheck className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>담김</span>
                          </>
                        ) : (
                          <>
                            <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>여정 담기</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectPlace(place.gid)}
                        className="inline-flex items-center gap-1 font-semibold text-[#1E1B18] transition-colors hover:text-[#1E3A5F]"
                      >
                        <span>상세 보기</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
