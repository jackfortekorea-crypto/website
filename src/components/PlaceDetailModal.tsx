import { useEffect, useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  BookOpen,
  ExternalLink,
  Network,
  X,
} from 'lucide-react';
import { getPlaceCategoryShortColor, placeByGid } from '../data/graphEngine';

interface PlaceDetailModalProps {
  placeGid: string | null;
  onClose: () => void;
  isSaved: boolean;
  onToggleSave: (gid: string) => void;
  onOpenInNetwork: (gid: string) => void;
}

export function PlaceDetailModal({
  placeGid,
  onClose,
  isSaved,
  onToggleSave,
  onOpenInNetwork,
}: PlaceDetailModalProps) {
  const [imgError, setImgError] = useState(false);

  const place = placeGid ? placeByGid.get(placeGid) ?? null : null;

  useEffect(() => {
    setImgError(false);
  }, [placeGid]);

  useEffect(() => {
    if (!place) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [place, onClose]);

  if (!place) return null;

  const palette = getPlaceCategoryShortColor(place.tourismCategory);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#1E1B18]/45 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="place-detail-title"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-2xl flex-col overflow-hidden border-l border-[#DDD7CE] bg-[#F9F7F3] shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="flex shrink-0 items-center justify-between border-b border-[#DDD7CE] bg-[#F9F7F3] px-5 py-4 sm:px-7">
          <div className="flex items-center gap-2 text-xs">
            <span className="font-mono font-medium text-[#1E1B18]">{place.gid}</span>
            <span className="text-[#DDD7CE]">·</span>
            <span className={`font-semibold ${palette.text}`}>
              {place.tourismCategoryLabel}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="상세 패널 닫기"
            className="p-1 text-[#665E55] transition-colors hover:text-[#1E1B18]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-7">
          {/* Image Plate */}
          <figure>
            <div className="overflow-hidden border border-[#DDD7CE] bg-[#EFECE6]">
              {imgError ? (
                <div className="flex aspect-[16/9] w-full flex-col items-center justify-center gap-2 p-6 text-[#665E55]">
                  <BookOpen className="h-7 w-7 stroke-[1.25]" aria-hidden="true" />
                  <span className="font-editorial text-base text-[#1E1B18]">
                    {place.nameKo}
                  </span>
                </div>
              ) : (
                <img
                  src={place.imageUrl}
                  alt={`${place.nameKo} (${place.nameOriginal}) 분위기 이미지`}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="aspect-[16/9] w-full object-cover"
                />
              )}
            </div>
            <figcaption className="mt-2 text-[11px] text-[#665E55]">
              {place.imageCaption}
            </figcaption>
          </figure>

          {/* Title */}
          <div className="mt-6 border-b border-[#DDD7CE] pb-5">
            <h2
              id="place-detail-title"
              className="font-editorial text-2xl font-semibold tracking-[-0.02em] text-[#1E1B18] sm:text-3xl"
            >
              {place.nameKo}
            </h2>
            <p className="font-original mt-1 text-base italic text-[#665E55]">
              {place.nameOriginal}
            </p>
            <p className="mt-4 text-sm leading-[1.7] text-[#1E1B18]">
              {place.description}
            </p>
          </div>

          {/* Tourism Verdict Box */}
          <div className="mt-6 border border-[#DDD7CE] bg-white p-5">
            <p className={`text-xs font-semibold ${palette.text}`}>
              관광 연계 판정 — {place.tourismVerdict}
            </p>
            <p className="mt-2 text-sm leading-[1.65] text-[#1E1B18]">
              {place.tourismGuidance}
            </p>
            {place.notes && (
              <p className="mt-3 border-t border-[#EFECE6] pt-3 text-xs leading-[1.6] text-[#665E55]">
                <strong className="font-semibold text-[#1E1B18]">검증 및 좌표 주의:</strong>{' '}
                {place.notes}
              </p>
            )}
          </div>

          {/* Accession Metadata Grid */}
          <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 border-b border-[#DDD7CE] pb-6 text-xs sm:grid-cols-3">
            <div>
              <dt className="text-[#665E55]">공간 유형</dt>
              <dd className="mt-1 font-medium text-[#1E1B18]">{place.placeType}</dd>
            </div>
            <div>
              <dt className="text-[#665E55]">실재성 구분</dt>
              <dd className="mt-1 font-medium text-[#1E1B18]">{place.realityStatus}</dd>
            </div>
            <div>
              <dt className="text-[#665E55]">권장 활용 형식</dt>
              <dd className="mt-1 font-medium text-[#1E1B18]">{place.recommendedFormat}</dd>
            </div>
            <div>
              <dt className="text-[#665E55]">지리적 배경</dt>
              <dd className="mt-1 font-medium text-[#1E1B18]">
                {place.geographicLocation}
              </dd>
            </div>
            <div>
              <dt className="text-[#665E55]">등장 부</dt>
              <dd className="mt-1 font-medium text-[#1E1B18]">
                {place.parts.length > 0 ? `${place.parts.join(' · ')}부` : '미확인'}
              </dd>
            </div>
            <div>
              <dt className="text-[#665E55]">언급 상태</dt>
              <dd className="mt-1 font-medium text-[#1E1B18]">
                {place.mentionCountStatus}
              </dd>
            </div>
          </dl>

          {/* Linked Events */}
          <div className="mt-6 border-b border-[#DDD7CE] pb-6">
            <h3 className="font-editorial text-lg font-semibold text-[#1E1B18]">
              연결된 사건 ({place.allEvents.length}건)
            </h3>
            {place.allEvents.length === 0 ? (
              <p className="mt-2 text-xs leading-[1.6] text-[#665E55]">
                현재 직접 연결된 사건은 없으며, 원문 근거 장에서만 배경 공간으로 언급됩니다.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-[#EFECE6]">
                {place.allEvents.map((evt) => {
                  const isStart = place.departureEvents.some((d) => d.gid === evt.gid);
                  const isEnd = place.arrivalEvents.some((a) => a.gid === evt.gid);
                  const roleLabel = isStart
                    ? '이동 출발지'
                    : isEnd
                      ? '이동 도착지'
                      : '발생 장소';

                  return (
                    <li key={evt.gid} className="py-2.5 text-sm">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="font-medium text-[#1E1B18]">
                          <span className="mr-2 font-mono tabular-nums text-xs text-[#1E3A5F]">
                            {String(evt.sequence).padStart(2, '0')}
                          </span>
                          {evt.nameKo}
                        </span>
                        <span className="text-[11px] text-[#665E55]">
                          {evt.part}부 {evt.chapter}장 · {roleLabel}
                        </span>
                      </div>
                      <p className="font-original mt-0.5 pl-6 text-xs italic text-[#665E55]">
                        {evt.nameOriginal}
                      </p>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Connected Persons */}
          <div className="mt-6 border-b border-[#DDD7CE] pb-6">
            <h3 className="font-editorial text-lg font-semibold text-[#1E1B18]">
              연결된 인물 ({place.connectedPersons.length}명)
            </h3>
            {place.connectedPersons.length === 0 ? (
              <p className="mt-2 text-xs text-[#665E55]">
                연결된 사건을 통해 확인된 주요 인물이 아직 없습니다.
              </p>
            ) : (
              <ul className="mt-3 space-y-2 text-xs">
                {place.connectedPersons.map((p) => (
                  <li key={p.gid} className="flex flex-wrap items-baseline gap-2">
                    <span className="text-sm font-semibold text-[#1E1B18]">
                      {p.nameKo}
                    </span>
                    <span className="font-original italic text-[#665E55]">
                      {p.nameOriginal}
                    </span>
                    <span className="text-[#DDD7CE]">·</span>
                    <span className="text-[#665E55]">{p.role}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Themes */}
          {place.themes.length > 0 && (
            <div className="mt-6 border-b border-[#DDD7CE] pb-6">
              <h3 className="font-editorial text-lg font-semibold text-[#1E1B18]">
                연결된 주제 ({place.themes.length}건)
              </h3>
              <ul className="mt-3 space-y-3">
                {place.themes.map((t) => (
                  <li key={t.gid} className="bg-[#EFECE6]/60 p-3.5 text-xs">
                    <p className="font-semibold text-[#1E1B18]">
                      {t.nameKo}
                      <span className="ml-2 font-normal text-[#665E55]">
                        {t.themeCategory}
                      </span>
                    </p>
                    <p className="mt-1.5 leading-[1.6] text-[#665E55]">
                      {t.interpretation}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Wikisource Evidence */}
          <div className="mt-6">
            <h3 className="font-editorial text-lg font-semibold text-[#1E1B18]">
              원문 근거 ({place.evidenceList.length}개 장)
            </h3>
            <ul className="mt-3 divide-y divide-[#EFECE6] text-xs">
              {place.evidenceList.map((evd) => (
                <li
                  key={evd.gid}
                  className="flex flex-wrap items-center justify-between gap-2 py-2.5"
                >
                  <div>
                    <span className="font-medium text-[#1E1B18]">
                      {evd.part}부 {evd.chapter}장
                    </span>
                    <span className="mx-1.5 text-[#DDD7CE]">·</span>
                    <span className="font-mono text-[11px] text-[#665E55]">
                      {evd.gid}
                    </span>
                  </div>
                  <a
                    href={evd.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-[#1E3A5F] underline decoration-[#1E3A5F]/30 underline-offset-4 hover:text-[#1E1B18]"
                  >
                    <span>Wikisource 열기</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Sticky Footer Actions */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-[#DDD7CE] bg-white px-5 py-4 sm:px-7">
          <button
            type="button"
            onClick={() => {
              onOpenInNetwork(place.gid);
              onClose();
            }}
            className="inline-flex items-center gap-2 border border-[#DDD7CE] bg-white px-4 py-2.5 text-xs font-medium text-[#1E1B18] transition-colors hover:border-[#1E1B18]"
          >
            <Network className="h-3.5 w-3.5" aria-hidden="true" />
            <span>관계망에서 보기</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleSave(place.gid)}
            className={`inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium transition-colors ${
              isSaved
                ? 'border border-[#1E3A5F] bg-[#F9F7F3] text-[#1E3A5F] hover:bg-[#EFECE6]'
                : 'border border-[#1E1B18] bg-[#1E1B18] text-[#F9F7F3] hover:border-[#1E3A5F] hover:bg-[#1E3A5F]'
            }`}
          >
            {isSaved ? (
              <>
                <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
                <span>내 여정에서 제거</span>
              </>
            ) : (
              <>
                <Bookmark className="h-4 w-4" aria-hidden="true" />
                <span>내 여정에 추가</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
