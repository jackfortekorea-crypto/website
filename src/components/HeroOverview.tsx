import { useState, type FormEvent } from 'react';
import { ArrowRight, BookOpen, Search } from 'lucide-react';
import { datasetSummary } from '../data/graphEngine';
import type { TourismLinkCategory } from '../types/graph';

interface HeroOverviewProps {
  onQuickSearch: (query: string) => void;
  onSelectCategoryKpi: (category: 'all' | TourismLinkCategory) => void;
  onGoToTimeline: () => void;
  onGoToRecommend: () => void;
}

const HERO_IMAGE = '/src/assets/images/normandy_rouen_cathedral_1798609474014.jpg';

const SAMPLE_QUERIES = ['루앙', '용빌 라바예', '레옹', '공간 이동', '라 위셰트'];

export function HeroOverview({
  onQuickSearch,
  onSelectCategoryKpi,
  onGoToTimeline,
  onGoToRecommend,
}: HeroOverviewProps) {
  const [draft, setDraft] = useState('');
  const [imgError, setImgError] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onQuickSearch(draft.trim());
  };

  return (
    <section className="border-b border-[#DDD7CE] bg-[#F9F7F3]">
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14 lg:px-10 lg:py-16">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Editorial Column */}
          <div className="lg:col-span-6">
            <p className="text-xs font-medium tracking-[0.06em] text-[#665E55]">
              『마담 보바리』 문학관광 지식그래프 · 노드 {datasetSummary.totalNodes} · 관계 {datasetSummary.totalRelationships}
            </p>

            <h1 className="font-editorial mt-4 text-3xl font-semibold leading-[1.22] tracking-[-0.025em] text-[#1E1B18] sm:text-4xl lg:text-[42px]">
              문장 속 공간이
              <br />
              실제 여정이 되기까지
            </h1>

            <p className="mt-5 max-w-xl text-[15px] leading-[1.7] text-[#665E55] sm:text-base">
              원문 속 장소가 실제 관광지로 이어지는지, 문헌 검증이 필요한지, 디지털 해설로 만나야 하는지 확인하고 인물·사건·주제에 맞춘 문학 여정을 추천받으세요.
            </p>

            {/* Quick Search Bar */}
            <form onSubmit={handleSubmit} className="mt-7 max-w-xl">
              <div className="flex flex-col gap-2 sm:flex-row">
                <div className="relative flex-1">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#665E55]"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder="장소명, 프랑스어 원명, 인물, 사건, 주제 검색"
                    aria-label="문학 장소 통합 검색"
                    className="w-full border border-[#1E1B18]/25 bg-white py-3 pr-3.5 pl-10 text-sm text-[#1E1B18] placeholder:text-[#665E55]/75 transition-colors focus:border-[#1E3A5F] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap bg-[#1E3A5F] px-5 py-3 text-sm font-medium text-[#F9F7F3] transition-colors hover:bg-[#1E1B18]"
                >
                  <span>장소 찾기</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </form>

            {/* Unboxed text quick links */}
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#665E55]">
              <span className="font-medium text-[#1E1B18]">빠른 검색:</span>
              {SAMPLE_QUERIES.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => onQuickSearch(term)}
                  className="underline decoration-[#DDD7CE] underline-offset-4 transition-colors hover:text-[#1E3A5F] hover:decoration-[#1E3A5F]"
                >
                  {term}
                </button>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-6 border-t border-[#DDD7CE] pt-5 text-sm">
              <button
                type="button"
                onClick={onGoToRecommend}
                className="inline-flex items-center gap-1.5 font-medium text-[#1E3A5F] transition-colors hover:text-[#1E1B18]"
              >
                <span>맞춤 문학 여정 추천받기</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onGoToTimeline}
                className="font-medium text-[#665E55] transition-colors hover:text-[#1E1B18]"
              >
                원문 연대기 보기 (17건)
              </button>
            </div>
          </div>

          {/* Right Archival Plate */}
          <figure className="lg:col-span-6">
            <div className="overflow-hidden border border-[#DDD7CE] bg-[#EFECE6]">
              {imgError ? (
                <div className="flex aspect-[16/10] w-full flex-col items-center justify-center gap-3 p-8 text-center text-[#665E55]">
                  <BookOpen className="h-8 w-8 stroke-[1.25]" aria-hidden="true" />
                  <p className="font-editorial text-lg text-[#1E1B18]">
                    Rouen &amp; Normandie
                  </p>
                  <p className="text-xs">노르망디 문학장소 아카이브 도판</p>
                </div>
              ) : (
                <img
                  src={HERO_IMAGE}
                  alt="프랑스 노르망디 루앙 대성당 전경"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="aspect-[16/10] w-full object-cover"
                />
              )}
            </div>
            <figcaption className="mt-2.5 flex flex-wrap items-baseline justify-between gap-2 text-xs text-[#665E55]">
              <span>
                <span className="font-mono font-medium text-[#1E1B18]">Fig. 1</span>{' '}
                루앙 대성당 및 구시가지 풍경 — <span className="font-original italic">Rouen, Normandie</span>
              </span>
              <span className="text-[11px]">실제 지명 대응 장소 예시 (PLC005 · PLC008)</span>
            </figcaption>
          </figure>
        </div>

        {/* 4-Column Hairline-Divided KPI Strip */}
        <div className="mt-12 grid grid-cols-2 border-t border-[#DDD7CE] pt-7 sm:mt-14 lg:grid-cols-4">
          <button
            type="button"
            onClick={() => onSelectCategoryKpi('onsite')}
            className="group border-r border-b border-[#DDD7CE] pr-4 pb-5 text-left transition-colors hover:bg-[#EFECE6]/50 lg:border-b-0 lg:px-5 lg:py-2 lg:first:pl-0"
          >
            <p className="text-xs font-medium text-[#1E3A5F]">현장 방문 연계</p>
            <p className="font-editorial tabular-nums mt-1.5 text-3xl font-semibold text-[#1E1B18]">
              {datasetSummary.onsiteCount}
              <span className="ml-1 text-base font-normal text-[#665E55]">곳</span>
            </p>
            <p className="mt-1 text-xs text-[#665E55] group-hover:text-[#1E1B18]">
              실제 지명 확인 · 도보 연계 가능
            </p>
          </button>

          <button
            type="button"
            onClick={() => onSelectCategoryKpi('verify')}
            className="group border-b border-[#DDD7CE] pb-5 pl-4 text-left transition-colors hover:bg-[#EFECE6]/50 lg:border-r lg:border-b-0 lg:px-5 lg:py-2"
          >
            <p className="text-xs font-medium text-[#8A5A2B]">문헌 검증 대기</p>
            <p className="font-editorial tabular-nums mt-1.5 text-3xl font-semibold text-[#1E1B18]">
              {datasetSummary.verifyCount}
              <span className="ml-1 text-base font-normal text-[#665E55]">곳</span>
            </p>
            <p className="mt-1 text-xs text-[#665E55] group-hover:text-[#1E1B18]">
              실재 여부 미확인 · 좌표 부여 보류
            </p>
          </button>

          <button
            type="button"
            onClick={() => onSelectCategoryKpi('digital')}
            className="group border-r border-[#DDD7CE] pt-5 pr-4 text-left transition-colors hover:bg-[#EFECE6]/50 lg:px-5 lg:py-2"
          >
            <p className="text-xs font-medium text-[#4E5A65]">디지털 해설 공간</p>
            <p className="font-editorial tabular-nums mt-1.5 text-3xl font-semibold text-[#1E1B18]">
              {datasetSummary.digitalCount}
              <span className="ml-1 text-base font-normal text-[#665E55]">곳</span>
            </p>
            <p className="mt-1 text-xs text-[#665E55] group-hover:text-[#1E1B18]">
              허구 · 서사 공간 해설 권장
            </p>
          </button>

          <button
            type="button"
            onClick={onGoToTimeline}
            className="group pt-5 pl-4 text-left transition-colors hover:bg-[#EFECE6]/50 lg:px-5 lg:py-2 lg:last:pr-0"
          >
            <p className="text-xs font-medium text-[#665E55]">전체 서사 사건</p>
            <p className="font-editorial tabular-nums mt-1.5 text-3xl font-semibold text-[#1E1B18]">
              {datasetSummary.eventCount}
              <span className="ml-1 text-base font-normal text-[#665E55]">건</span>
            </p>
            <p className="mt-1 text-xs text-[#665E55] group-hover:text-[#1E1B18]">
              원문 근거 {datasetSummary.evidenceCount}장 · 인물 {datasetSummary.personCount}명 연결
            </p>
          </button>
        </div>
      </div>
    </section>
  );
}
