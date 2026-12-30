export function Footer() {
  return (
    <footer className="mt-16 border-t border-[#DDD7CE] bg-[#EFECE6]/55">
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 px-5 py-8 text-xs leading-[1.6] text-[#665E55] sm:flex-row sm:items-end sm:px-8 lg:px-10">
        <div>
          <p className="font-editorial text-sm font-semibold text-[#1E1B18]">
            문학장소 아틀라스
          </p>
          <p className="mt-1">
            『마담 보바리(Madame Bovary)』 문학관광 지식그래프 파일럿 기반 탐색 서비스 · 정상호 (관광컨벤션학과)
          </p>
        </div>
        <p className="sm:text-right">
          현실 대응이 확인되지 않은 허구 · 미확인 장소에는 임의 좌표를 부여하지 않습니다.
        </p>
      </div>
    </footer>
  );
}
