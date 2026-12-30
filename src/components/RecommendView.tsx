import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Compass,
  Plus,
} from 'lucide-react';
import {
  buildRecommendedItinerary,
  getPlaceCategoryShortColor,
  itineraryPresets,
  persons,
  themes,
} from '../data/graphEngine';

interface RecommendViewProps {
  savedPlaceGids: string[];
  onToggleSave: (gid: string) => void;
  onSaveMultiple: (gids: string[]) => void;
  onSelectPlace: (gid: string) => void;
}

const FEATURED_PERSONS = persons.filter((p) =>
  ['PER001', 'PER002', 'PER003', 'PER004'].includes(p.gid),
);

const SCOPE_OPTIONS: {
  id: 'all' | 'onsite' | 'hybrid';
  label: string;
  desc: string;
}[] = [
  { id: 'all', label: '전체 포함', desc: '현장 · 검증 대기 · 디지털 해설' },
  { id: 'hybrid', label: '현장 + 서사 핵심', desc: '실제 지명 및 사건 발생지 중심' },
  { id: 'onsite', label: '현장 방문 우선', desc: '실제 지명이 확인된 곳만' },
];

export function RecommendView({
  savedPlaceGids,
  onToggleSave,
  onSaveMultiple,
  onSelectPlace,
}: RecommendViewProps) {
  const [selectedTheme, setSelectedTheme] = useState<string>('THM005');
  const [selectedPerson, setSelectedPerson] = useState<string>('all');
  const [scope, setScope] = useState<'all' | 'onsite' | 'hybrid'>('hybrid');
  const [activePresetId, setActivePresetId] = useState<string>('mobility-full');

  const stops = useMemo(
    () =>
      buildRecommendedItinerary({
        themeGid: selectedTheme,
        personGid: selectedPerson,
        scope,
      }),
    [selectedTheme, selectedPerson, scope],
  );

  const applyPreset = (presetId: string) => {
    const preset = itineraryPresets.find((p) => p.id === presetId);
    if (!preset) return;
    setActivePresetId(preset.id);
    setSelectedTheme(preset.themeGid);
    setSelectedPerson(preset.personGid);
    setScope(preset.scope);
  };

  const handleSaveAll = () => {
    onSaveMultiple(stops.map((s) => s.place.gid));
  };

  const unsavedCount = stops.filter(
    (s) => !savedPlaceGids.includes(s.place.gid),
  ).length;

  return (
    <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-12 lg:px-10">
      {/* Header */}
      <div className="border-b border-[#DDD7CE] pb-6">
        <p className="text-xs font-medium tracking-[0.06em] text-[#665E55]">
          주제 · 인물 · 현실 대응성 기반 추천
        </p>
        <h2 className="font-editorial mt-1.5 text-2xl font-semibold tracking-[-0.02em] text-[#1E1B18] sm:text-3xl">
          맞춤 문학 여정 추천
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-[1.65] text-[#665E55]">
          『마담 보바리』 지식그래프의 사건·주제·이동 경로를 계산해 서사 순서에 따른 관광 및 디지털 해설 동선을 구성합니다.
        </p>
      </div>

      {/* Curated Presets */}
      <div className="mt-8">
        <h3 className="text-xs font-semibold tracking-[0.05em] text-[#665E55]">
          추천 테마 코스 프리셋
        </h3>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {itineraryPresets.map((preset) => {
            const active = activePresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset.id)}
                className={`flex flex-col border p-4 text-left transition-colors ${
                  active
                    ? 'border-[#1E3A5F] bg-[#1E3A5F] text-[#F9F7F3]'
                    : 'border-[#DDD7CE] bg-white text-[#1E1B18] hover:border-[#1E1B18]/45'
                }`}
              >
                <span className="font-editorial text-base font-semibold">
                  {preset.title}
                </span>
                <span
                  className={`mt-1.5 text-xs leading-[1.55] ${
                    active ? 'text-[#F9F7F3]/85' : 'text-[#665E55]'
                  }`}
                >
                  {preset.subtitle}
                </span>
                <span
                  className={`mt-auto pt-3 text-[11px] font-medium ${
                    active ? 'text-[#F9F7F3]/90' : 'text-[#1E3A5F]'
                  }`}
                >
                  {preset.estimatedDuration}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Filter Builder */}
      <div className="mt-8 grid grid-cols-1 gap-6 border border-[#DDD7CE] bg-[#EFECE6]/45 p-5 sm:p-6 lg:grid-cols-3">
        <div>
          <label
            htmlFor="rec-theme"
            className="block text-xs font-semibold text-[#1E1B18]"
          >
            관심 주제
          </label>
          <select
            id="rec-theme"
            value={selectedTheme}
            onChange={(e) => {
              setSelectedTheme(e.target.value);
              setActivePresetId('');
            }}
            className="mt-2 w-full border border-[#DDD7CE] bg-white px-3 py-2.5 text-sm text-[#1E1B18] focus:border-[#1E3A5F] focus:outline-none"
          >
            <option value="all">모든 주제</option>
            {themes.map((t) => (
              <option key={t.gid} value={t.gid}>
                {t.nameKo} ({t.themeCategory})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="rec-person"
            className="block text-xs font-semibold text-[#1E1B18]"
          >
            따라갈 인물
          </label>
          <select
            id="rec-person"
            value={selectedPerson}
            onChange={(e) => {
              setSelectedPerson(e.target.value);
              setActivePresetId('');
            }}
            className="mt-2 w-full border border-[#DDD7CE] bg-white px-3 py-2.5 text-sm text-[#1E1B18] focus:border-[#1E3A5F] focus:outline-none"
          >
            <option value="all">전체 주요 인물</option>
            {FEATURED_PERSONS.map((p) => (
              <option key={p.gid} value={p.gid}>
                {p.nameKo} ({p.role})
              </option>
            ))}
          </select>
        </div>

        <div>
          <span className="block text-xs font-semibold text-[#1E1B18]">
            동선 구성 범위
          </span>
          <div className="mt-2 flex gap-1.5">
            {SCOPE_OPTIONS.map((opt) => {
              const active = scope === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setScope(opt.id);
                    setActivePresetId('');
                  }}
                  title={opt.desc}
                  className={`flex-1 border px-2 py-2.5 text-center text-xs font-medium transition-colors ${
                    active
                      ? 'border-[#1E1B18] bg-[#1E1B18] text-[#F9F7F3]'
                      : 'border-[#DDD7CE] bg-white text-[#665E55] hover:text-[#1E1B18]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Results Header */}
      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-b border-[#DDD7CE] pb-4">
        <div className="flex items-center gap-2.5">
          <Compass className="h-4 w-4 text-[#1E3A5F]" aria-hidden="true" />
          <h3 className="font-editorial text-xl font-semibold text-[#1E1B18]">
            추천 동선{' '}
            <span className="tabular-nums font-mono text-base font-medium text-[#1E3A5F]">
              {stops.length}
            </span>
            곳
          </h3>
        </div>
        {stops.length > 0 && (
          <button
            type="button"
            onClick={handleSaveAll}
            disabled={unsavedCount === 0}
            className={`inline-flex items-center gap-1.5 border px-4 py-2 text-xs font-medium transition-colors ${
              unsavedCount === 0
                ? 'cursor-default border-[#DDD7CE] bg-[#EFECE6] text-[#665E55]'
                : 'border-[#1E1B18] bg-[#1E1B18] text-[#F9F7F3] hover:border-[#1E3A5F] hover:bg-[#1E3A5F]'
            }`}
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {unsavedCount === 0
                ? '모든 장소가 내 여정에 담겼습니다'
                : `추천 코스 전체 담기 (${unsavedCount}곳 추가)`}
            </span>
          </button>
        )}
      </div>

      {/* Ordered Itinerary Stops */}
      {stops.length === 0 ? (
        <div className="my-8 border border-[#DDD7CE] bg-[#EFECE6]/45 px-6 py-12 text-center">
          <p className="font-editorial text-lg text-[#1E1B18]">
            선택한 조건과 직접 연결되는 장소가 없습니다
          </p>
          <p className="mt-2 text-sm text-[#665E55]">
            관심 주제나 인물을 &ldquo;모든 주제 / 전체 주요 인물&rdquo;로 완화하거나 범위를 &ldquo;전체 포함&rdquo;으로 변경해 보세요.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedTheme('all');
              setSelectedPerson('all');
              setScope('all');
              setActivePresetId('');
            }}
            className="mt-5 border border-[#1E1B18] bg-[#1E1B18] px-4 py-2 text-xs font-medium text-[#F9F7F3] hover:bg-[#1E3A5F] hover:border-[#1E3A5F]"
          >
            조건 초기화하기
          </button>
        </div>
      ) : (
        <ol className="mt-6 space-y-0">
          {stops.map((stop, idx) => {
            const palette = getPlaceCategoryShortColor(stop.place.tourismCategory);
            const isSaved = savedPlaceGids.includes(stop.place.gid);

            return (
              <li key={stop.place.gid}>
                {idx > 0 && stop.movementFromPrev && (
                  <div className="flex items-center gap-2.5 py-3 pl-5 text-xs text-[#665E55] sm:pl-7">
                    <ArrowDown className="h-3.5 w-3.5 text-[#1E3A5F]" aria-hidden="true" />
                    <span>{stop.movementFromPrev}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-5 border border-[#DDD7CE] bg-white p-5 sm:grid-cols-12 sm:p-6">
                  {/* Order Marker */}
                  <div className="flex items-baseline gap-3 sm:col-span-2 sm:flex-col sm:gap-1">
                    <span className="font-mono tabular-nums text-2xl font-medium text-[#1E3A5F]">
                      {String(stop.order).padStart(2, '0')}
                    </span>
                    <span className={`text-xs font-semibold ${palette.text}`}>
                      {stop.place.tourismCategoryLabel}
                    </span>
                  </div>

                  {/* Details */}
                  <div className="sm:col-span-7">
                    <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                      <button
                        type="button"
                        onClick={() => onSelectPlace(stop.place.gid)}
                        className="font-editorial text-xl font-semibold text-[#1E1B18] transition-colors hover:text-[#1E3A5F]"
                      >
                        {stop.place.nameKo}
                      </button>
                      <span className="font-original text-sm italic text-[#665E55]">
                        {stop.place.nameOriginal}
                      </span>
                    </div>

                    <p className="mt-2 text-xs text-[#665E55]">
                      {stop.place.realityStatus}
                      <span className="mx-1.5 text-[#DDD7CE]">·</span>
                      {stop.place.tourismVerdict}
                    </p>

                    <p className="mt-3 text-sm leading-[1.6] text-[#1E1B18]">
                      <span className="font-semibold text-[#1E3A5F]">추천 근거:</span>{' '}
                      {stop.reason}
                    </p>

                    {stop.linkedEvents.length > 0 && (
                      <p className="mt-2 text-xs leading-[1.6] text-[#665E55]">
                        관련 사건:{' '}
                        {stop.linkedEvents
                          .slice(0, 3)
                          .map((e) => `${e.nameKo} (${e.part}부 ${e.chapter}장)`)
                          .join(' · ')}
                        {stop.linkedEvents.length > 3 &&
                          ` 외 ${stop.linkedEvents.length - 3}건`}
                      </p>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-4 border-t border-[#DDD7CE]/70 pt-3 sm:col-span-3 sm:flex-col sm:items-end sm:justify-center sm:gap-2.5 sm:border-t-0 sm:pt-0">
                    <button
                      type="button"
                      onClick={() => onSelectPlace(stop.place.gid)}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1E1B18] transition-colors hover:text-[#1E3A5F]"
                    >
                      <span>장소 상세 보기</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleSave(stop.place.gid)}
                      className={`inline-flex items-center gap-1.5 text-xs font-medium transition-colors ${
                        isSaved
                          ? 'text-[#1E3A5F]'
                          : 'text-[#665E55] hover:text-[#1E1B18]'
                      }`}
                    >
                      {isSaved ? (
                        <>
                          <BookmarkCheck className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>내 여정에 담김</span>
                        </>
                      ) : (
                        <>
                          <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>내 여정에 추가</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
