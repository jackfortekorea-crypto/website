import { useState } from 'react';
import { ArrowRight, ExternalLink } from 'lucide-react';
import {
  enrichedEvents,
  getPlaceCategoryShortColor,
  placeByGid,
} from '../data/graphEngine';

interface TimelineViewProps {
  onSelectPlace: (gid: string) => void;
}

const PART_GROUPS: { part: 'I' | 'II' | 'III'; title: string; subtitle: string }[] = [
  {
    part: 'I',
    title: '제I부 — 결혼과 환상의 시작',
    subtitle: '레 베르토와 토스트에서 시작된 일상, 라 보비에사르 무도회와 용빌 이주',
  },
  {
    part: 'II',
    title: '제II부 — 용빌의 일상과 욕망의 확장',
    subtitle: '보바리 부부의 집, 라 위셰트, 루앙으로 이어지는 사건의 전개',
  },
  {
    part: 'III',
    title: '제III부 — 루앙 재회와 비극적 결말',
    subtitle: '실제 도시 루앙에서의 만남과 용빌에서의 파국',
  },
];

export function TimelineView({ onSelectPlace }: TimelineViewProps) {
  const [selectedPart, setSelectedPart] = useState<'all' | 'I' | 'II' | 'III'>('all');

  const visibleGroups =
    selectedPart === 'all'
      ? PART_GROUPS
      : PART_GROUPS.filter((g) => g.part === selectedPart);

  return (
    <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-12 lg:px-10">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#DDD7CE] pb-6 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-medium tracking-[0.06em] text-[#665E55]">
            원문 서사 흐름과 공간 이동 기록
          </p>
          <h2 className="font-editorial mt-1.5 text-2xl font-semibold tracking-[-0.02em] text-[#1E1B18] sm:text-3xl">
            사건 연대기 (17건)
          </h2>
        </div>

        <div className="flex items-center gap-1" role="group" aria-label="부별 연대기 필터">
          {(['all', 'I', 'II', 'III'] as const).map((p) => {
            const active = selectedPart === p;
            return (
              <button
                key={p}
                type="button"
                onClick={() => setSelectedPart(p)}
                className={`border px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'border-[#1E1B18] bg-[#1E1B18] text-[#F9F7F3]'
                    : 'border-[#DDD7CE] bg-white text-[#665E55] hover:text-[#1E1B18]'
                }`}
              >
                {p === 'all' ? '전체' : `${p}부`}
              </button>
            );
          })}
        </div>
      </div>

      {/* Part Groups */}
      <div className="mt-10 space-y-12">
        {visibleGroups.map((group) => {
          const eventsInPart = enrichedEvents.filter((e) => e.part === group.part);
          if (eventsInPart.length === 0) return null;

          return (
            <div key={group.part}>
              <div className="border-b border-[#1E1B18]/20 pb-3">
                <h3 className="font-editorial text-xl font-semibold text-[#1E1B18]">
                  {group.title}
                </h3>
                <p className="mt-1 text-xs text-[#665E55]">{group.subtitle}</p>
              </div>

              <ol className="divide-y divide-[#DDD7CE]">
                {eventsInPart.map((evt) => {
                  const hasMovement =
                    evt.startPlaces.length > 0 && evt.endPlaces.length > 0;
                  const evd = evt.evidenceList[0];

                  return (
                    <li
                      key={evt.gid}
                      className="grid grid-cols-1 gap-4 py-5 md:grid-cols-12 md:gap-6"
                    >
                      {/* Sequence & Chapter */}
                      <div className="flex items-baseline gap-3 md:col-span-2 md:flex-col md:gap-1">
                        <span className="font-mono tabular-nums text-lg font-medium text-[#1E3A5F]">
                          {String(evt.sequence).padStart(2, '0')}
                        </span>
                        <span className="text-xs text-[#665E55]">
                          {evt.part}부 {evt.chapter}장
                        </span>
                        <span className="text-[11px] text-[#665E55]">
                          {evt.eventType}
                        </span>
                      </div>

                      {/* Event Info */}
                      <div className="md:col-span-7">
                        <h4 className="font-editorial text-lg font-semibold text-[#1E1B18]">
                          {evt.nameKo}
                        </h4>
                        <p className="font-original mt-0.5 text-sm italic text-[#665E55]">
                          {evt.nameOriginal}
                        </p>

                        {/* Movement Arc */}
                        {hasMovement && (
                          <div className="mt-3 flex flex-wrap items-center gap-2 bg-[#EFECE6]/70 px-3 py-2 text-xs text-[#1E1B18]">
                            <span className="font-semibold text-[#8A5A2B]">이동 경로:</span>
                            {evt.startPlaces.map((sp) => (
                              <button
                                key={sp.gid}
                                type="button"
                                onClick={() => onSelectPlace(sp.gid)}
                                className="font-medium underline decoration-[#DDD7CE] underline-offset-4 hover:text-[#1E3A5F]"
                              >
                                {sp.nameKo}
                              </button>
                            ))}
                            <ArrowRight className="h-3.5 w-3.5 text-[#665E55]" aria-hidden="true" />
                            {evt.endPlaces.map((ep) => (
                              <button
                                key={ep.gid}
                                type="button"
                                onClick={() => onSelectPlace(ep.gid)}
                                className="font-medium underline decoration-[#DDD7CE] underline-offset-4 hover:text-[#1E3A5F]"
                              >
                                {ep.nameKo}
                              </button>
                            ))}
                          </div>
                        )}

                        {/* Places & Participants (unboxed text) */}
                        <div className="mt-3 space-y-1.5 text-xs text-[#665E55]">
                          {evt.occursAtPlaces.length > 0 && (
                            <p>
                              <span className="font-medium text-[#1E1B18]">발생 장소:</span>{' '}
                              {evt.occursAtPlaces.map((pl, idx) => {
                                const enriched = placeByGid.get(pl.gid);
                                const palette = enriched
                                  ? getPlaceCategoryShortColor(enriched.tourismCategory)
                                  : null;
                                return (
                                  <span key={pl.gid}>
                                    {idx > 0 && ' · '}
                                    <button
                                      type="button"
                                      onClick={() => onSelectPlace(pl.gid)}
                                      className="font-medium text-[#1E1B18] underline decoration-[#DDD7CE] underline-offset-4 hover:text-[#1E3A5F]"
                                    >
                                      {pl.nameKo}
                                    </button>
                                    {enriched && palette && (
                                      <span className={`ml-1 text-[11px] ${palette.text}`}>
                                        ({enriched.tourismCategoryLabel})
                                      </span>
                                    )}
                                  </span>
                                );
                              })}
                            </p>
                          )}

                          {evt.participants.length > 0 && (
                            <p>
                              <span className="font-medium text-[#1E1B18]">참여 인물:</span>{' '}
                              {evt.participants.map((p) => p.nameKo).join(' · ')}
                            </p>
                          )}

                          {evt.themes.length > 0 && (
                            <p>
                              <span className="font-medium text-[#1E1B18]">연결 주제:</span>{' '}
                              {evt.themes.map((t) => t.nameKo).join(' · ')}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Wikisource Evidence */}
                      <div className="flex items-start md:col-span-3 md:justify-end">
                        {evd?.sourceUrl ? (
                          <a
                            href={evd.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1E3A5F] underline decoration-[#1E3A5F]/30 underline-offset-4 transition-colors hover:text-[#1E1B18] hover:decoration-[#1E1B18]"
                          >
                            <span>Wikisource 원문 ({evd.part}부 {evd.chapter}장)</span>
                            <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                          </a>
                        ) : (
                          <span className="text-xs text-[#665E55]">근거 링크 없음</span>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>
          );
        })}
      </div>
    </section>
  );
}
