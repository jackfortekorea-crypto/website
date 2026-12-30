import { useEffect } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Download,
  Trash2,
  X,
} from 'lucide-react';
import { getPlaceCategoryShortColor, placeByGid } from '../data/graphEngine';
import type { EnrichedPlace } from '../types/graph';

interface ItineraryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  savedPlaceGids: string[];
  onMoveItem: (index: number, direction: -1 | 1) => void;
  onRemoveItem: (gid: string) => void;
  onClearAll: () => void;
  onSelectPlace: (gid: string) => void;
  onNotify: (message: string) => void;
}

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? '');
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function ItineraryDrawer({
  isOpen,
  onClose,
  savedPlaceGids,
  onMoveItem,
  onRemoveItem,
  onClearAll,
  onSelectPlace,
  onNotify,
}: ItineraryDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const places: EnrichedPlace[] = savedPlaceGids
    .map((gid) => placeByGid.get(gid))
    .filter((p): p is EnrichedPlace => Boolean(p));

  const onsiteCount = places.filter((p) => p.tourismCategory === 'onsite').length;
  const verifyCount = places.filter((p) => p.tourismCategory === 'verify').length;
  const digitalCount = places.filter((p) => p.tourismCategory === 'digital').length;

  const handleCopySummary = async () => {
    const lines = [
      '[문학장소 아틀라스 — 내 『마담 보바리』 여정]',
      `총 ${places.length}곳 (현장 방문 ${onsiteCount} · 검증 대기 ${verifyCount} · 디지털 해설 ${digitalCount})`,
      '',
      ...places.map(
        (p, idx) =>
          `${idx + 1}. ${p.nameKo} (${p.nameOriginal}) — ${p.tourismCategoryLabel} | ${p.tourismVerdict}`,
      ),
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      onNotify('여정 요약을 클립보드에 복사했습니다.');
    } catch {
      onNotify('클립보드 복사를 사용할 수 없습니다. CSV 다운로드를 이용해 주세요.');
    }
  };

  const handleDownloadCsv = () => {
    const header = [
      '순서',
      'GID',
      '장소명',
      '원명(프랑스어)',
      '관광연계유형',
      '실재성구분',
      '연계판정',
      '권장형식',
      '연결사건수',
      '근거장수',
      '비고',
    ];
    const rows = places.map((p, idx) => [
      idx + 1,
      p.gid,
      p.nameKo,
      p.nameOriginal,
      p.tourismCategoryLabel,
      p.realityStatus,
      p.tourismVerdict,
      p.recommendedFormat,
      p.linkedEventCount,
      p.evidenceCount,
      p.notes,
    ]);

    const csvContent =
      '\uFEFF' +
      [header, ...rows]
        .map((row) => row.map(escapeCsvCell).join(','))
        .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'literary-atlas-itinerary.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onNotify('여정 CSV 파일을 다운로드했습니다.');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#1E1B18]/45 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="itinerary-drawer-title"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-md flex-col border-l border-[#DDD7CE] bg-[#F9F7F3] shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-[#DDD7CE] px-5 py-4 sm:px-6">
          <div>
            <h2
              id="itinerary-drawer-title"
              className="font-editorial text-xl font-semibold text-[#1E1B18]"
            >
              내 문학 여정
            </h2>
            <p className="mt-0.5 text-xs text-[#665E55]">
              브라우저에 자동 저장 · 총{' '}
              <span className="tabular-nums font-mono font-medium text-[#1E1B18]">
                {places.length}
              </span>
              곳
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="내 여정 닫기"
            className="p-1 text-[#665E55] transition-colors hover:text-[#1E1B18]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Breakdown Bar */}
        {places.length > 0 && (
          <div className="grid shrink-0 grid-cols-3 border-b border-[#DDD7CE] bg-[#EFECE6]/55 px-5 py-3 text-center text-xs sm:px-6">
            <div>
              <span className="block text-[#1E3A5F]">현장 방문</span>
              <strong className="tabular-nums font-mono text-sm font-semibold text-[#1E1B18]">
                {onsiteCount}
              </strong>
            </div>
            <div className="border-x border-[#DDD7CE]">
              <span className="block text-[#8A5A2B]">검증 대기</span>
              <strong className="tabular-nums font-mono text-sm font-semibold text-[#1E1B18]">
                {verifyCount}
              </strong>
            </div>
            <div>
              <span className="block text-[#4E5A65]">디지털 해설</span>
              <strong className="tabular-nums font-mono text-sm font-semibold text-[#1E1B18]">
                {digitalCount}
              </strong>
            </div>
          </div>
        )}

        {/* Saved Items List */}
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
          {places.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <p className="font-editorial text-lg text-[#1E1B18]">
                아직 담은 장소가 없습니다
              </p>
              <p className="mt-2 max-w-xs text-xs leading-[1.6] text-[#665E55]">
                탐색이나 추천 화면에서 관심 있는 문학장소를 추가하면 나만의 방문 · 해설 여정을 구성하고 CSV로 내보낼 수 있습니다.
              </p>
            </div>
          ) : (
            <ol className="divide-y divide-[#DDD7CE]">
              {places.map((place, idx) => {
                const palette = getPlaceCategoryShortColor(place.tourismCategory);

                return (
                  <li key={place.gid} className="flex items-start gap-3 py-4">
                    <span className="font-mono tabular-nums pt-0.5 text-sm font-medium text-[#1E3A5F]">
                      {String(idx + 1).padStart(2, '0')}
                    </span>

                    <div className="min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => {
                          onSelectPlace(place.gid);
                          onClose();
                        }}
                        className="text-left"
                      >
                        <p className="font-editorial text-base font-semibold text-[#1E1B18] hover:text-[#1E3A5F]">
                          {place.nameKo}
                        </p>
                        <p className="font-original truncate text-xs italic text-[#665E55]">
                          {place.nameOriginal}
                        </p>
                      </button>
                      <p className="mt-1 text-[11px] text-[#665E55]">
                        <span className={`font-semibold ${palette.text}`}>
                          {place.tourismCategoryLabel}
                        </span>
                        <span className="mx-1.5 text-[#DDD7CE]">·</span>
                        <span>사건 {place.linkedEventCount}건</span>
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-0.5">
                      <button
                        type="button"
                        onClick={() => onMoveItem(idx, -1)}
                        disabled={idx === 0}
                        aria-label={`${place.nameKo} 위로 이동`}
                        className="p-1 text-[#665E55] transition-colors hover:text-[#1E1B18] disabled:opacity-30"
                      >
                        <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onMoveItem(idx, 1)}
                        disabled={idx === places.length - 1}
                        aria-label={`${place.nameKo} 아래로 이동`}
                        className="p-1 text-[#665E55] transition-colors hover:text-[#1E1B18] disabled:opacity-30"
                      >
                        <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(place.gid)}
                        aria-label={`${place.nameKo} 제거`}
                        className="p-1 text-[#665E55] transition-colors hover:text-[#8A5A2B]"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </div>

        {/* Footer Export Actions */}
        {places.length > 0 && (
          <div className="shrink-0 space-y-2.5 border-t border-[#DDD7CE] bg-white px-5 py-4 sm:px-6">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleCopySummary}
                className="inline-flex items-center justify-center gap-1.5 border border-[#DDD7CE] bg-[#F9F7F3] px-3 py-2.5 text-xs font-medium text-[#1E1B18] transition-colors hover:border-[#1E1B18]"
              >
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>요약 복사</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadCsv}
                className="inline-flex items-center justify-center gap-1.5 border border-[#1E1B18] bg-[#1E1B18] px-3 py-2.5 text-xs font-medium text-[#F9F7F3] transition-colors hover:border-[#1E3A5F] hover:bg-[#1E3A5F]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>CSV 다운로드</span>
              </button>
            </div>
            <button
              type="button"
              onClick={onClearAll}
              className="w-full py-1 text-center text-[11px] font-medium text-[#665E55] underline decoration-[#DDD7CE] underline-offset-4 hover:text-[#8A5A2B]"
            >
              여정 목록 전체 비우기
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
