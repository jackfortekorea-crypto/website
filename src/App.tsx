import { useCallback, useEffect, useState } from 'react';
import { ExploreView, type SortOption } from './components/ExploreView';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroOverview } from './components/HeroOverview';
import { ItineraryDrawer } from './components/ItineraryDrawer';
import { NetworkView } from './components/NetworkView';
import { PlaceDetailModal } from './components/PlaceDetailModal';
import { RecommendView } from './components/RecommendView';
import { TimelineView } from './components/TimelineView';
import { placeByGid } from './data/graphEngine';
import type { ActiveTab, TourismLinkCategory } from './types/graph';

const STORAGE_KEY = 'literary-atlas-itinerary';

function loadSavedPlaces(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id): id is string => typeof id === 'string' && placeByGid.has(id));
  } catch {
    return [];
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('explore');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | TourismLinkCategory>('all');
  const [partFilter, setPartFilter] = useState<'all' | 'I' | 'II' | 'III'>('all');
  const [sortBy, setSortBy] = useState<SortOption>('centrality');

  const [selectedPlaceGid, setSelectedPlaceGid] = useState<string | null>(null);
  const [networkFocusGid, setNetworkFocusGid] = useState<string | null>(null);

  const [savedPlaceGids, setSavedPlaceGids] = useState<string[]>(() => loadSavedPlaces());
  const [isItineraryOpen, setIsItineraryOpen] = useState(false);

  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedPlaceGids));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedPlaceGids]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = useCallback((message: string) => {
    setToast(message);
  }, []);

  const scrollToWorkspace = () => {
    const el = document.getElementById('workspace-top');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleToggleSave = (gid: string) => {
    const place = placeByGid.get(gid);
    setSavedPlaceGids((prev) => {
      if (prev.includes(gid)) {
        if (place) showToast(`‘${place.nameKo}’을(를) 내 여정에서 제거했습니다.`);
        return prev.filter((id) => id !== gid);
      }
      if (place) showToast(`‘${place.nameKo}’을(를) 내 여정에 추가했습니다.`);
      return [...prev, gid];
    });
  };

  const handleSaveMultiple = (gids: string[]) => {
    setSavedPlaceGids((prev) => {
      const additions = gids.filter((id) => !prev.includes(id));
      if (additions.length === 0) {
        showToast('선택된 모든 장소가 이미 내 여정에 담겨 있습니다.');
        return prev;
      }
      showToast(`${additions.length}개 장소를 내 여정에 추가했습니다.`);
      return [...prev, ...additions];
    });
  };

  const handleMoveItem = (index: number, direction: -1 | 1) => {
    setSavedPlaceGids((prev) => {
      const nextIndex = index + direction;
      if (nextIndex < 0 || nextIndex >= prev.length) return prev;
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(nextIndex, 0, moved);
      return copy;
    });
  };

  const handleRemoveItem = (gid: string) => {
    setSavedPlaceGids((prev) => prev.filter((id) => id !== gid));
  };

  const handleClearAll = () => {
    setSavedPlaceGids([]);
    showToast('내 여정 목록을 비웠습니다.');
  };

  const handleQuickSearch = (query: string) => {
    setSearchQuery(query);
    setCategoryFilter('all');
    setPartFilter('all');
    setActiveTab('explore');
    window.setTimeout(scrollToWorkspace, 30);
  };

  const handleSelectCategoryKpi = (category: 'all' | TourismLinkCategory) => {
    setCategoryFilter(category);
    setSearchQuery('');
    setPartFilter('all');
    setActiveTab('explore');
    window.setTimeout(scrollToWorkspace, 30);
  };

  const handleOpenInNetwork = (gid: string) => {
    setNetworkFocusGid(gid);
    setActiveTab('network');
    window.setTimeout(scrollToWorkspace, 30);
  };

  const handleGoHome = () => {
    setActiveTab('explore');
    setSearchQuery('');
    setCategoryFilter('all');
    setPartFilter('all');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F9F7F3] text-[#1E1B18]">
      <Header
        activeTab={activeTab}
        onTabChange={(tab) => {
          setActiveTab(tab);
          window.setTimeout(scrollToWorkspace, 30);
        }}
        savedCount={savedPlaceGids.length}
        onOpenItinerary={() => setIsItineraryOpen(true)}
        onGoHome={handleGoHome}
      />

      <main className="flex-1">
        {activeTab === 'explore' && (
          <HeroOverview
            onQuickSearch={handleQuickSearch}
            onSelectCategoryKpi={handleSelectCategoryKpi}
            onGoToRecommend={() => {
              setActiveTab('recommend');
              window.setTimeout(scrollToWorkspace, 30);
            }}
            onGoToTimeline={() => {
              setActiveTab('timeline');
              window.setTimeout(scrollToWorkspace, 30);
            }}
          />
        )}

        <div id="workspace-top" className="scroll-mt-16">
          {activeTab === 'explore' && (
            <ExploreView
              query={searchQuery}
              onQueryChange={setSearchQuery}
              categoryFilter={categoryFilter}
              onCategoryFilterChange={setCategoryFilter}
              partFilter={partFilter}
              onPartFilterChange={setPartFilter}
              sortBy={sortBy}
              onSortByChange={setSortBy}
              savedPlaceGids={savedPlaceGids}
              onToggleSave={handleToggleSave}
              onSelectPlace={setSelectedPlaceGid}
            />
          )}

          {activeTab === 'recommend' && (
            <RecommendView
              savedPlaceGids={savedPlaceGids}
              onToggleSave={handleToggleSave}
              onSaveMultiple={handleSaveMultiple}
              onSelectPlace={setSelectedPlaceGid}
            />
          )}

          {activeTab === 'network' && (
            <NetworkView
              focusGid={networkFocusGid}
              onClearFocus={() => setNetworkFocusGid(null)}
              onSelectPlace={setSelectedPlaceGid}
            />
          )}

          {activeTab === 'timeline' && (
            <TimelineView onSelectPlace={setSelectedPlaceGid} />
          )}
        </div>
      </main>

      <Footer />

      <PlaceDetailModal
        placeGid={selectedPlaceGid}
        onClose={() => setSelectedPlaceGid(null)}
        isSaved={selectedPlaceGid !== null && savedPlaceGids.includes(selectedPlaceGid)}
        onToggleSave={handleToggleSave}
        onOpenInNetwork={handleOpenInNetwork}
      />

      <ItineraryDrawer
        isOpen={isItineraryOpen}
        onClose={() => setIsItineraryOpen(false)}
        savedPlaceGids={savedPlaceGids}
        onMoveItem={handleMoveItem}
        onRemoveItem={handleRemoveItem}
        onClearAll={handleClearAll}
        onSelectPlace={setSelectedPlaceGid}
        onNotify={showToast}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 z-[60] -translate-x-1/2 border border-[#1E1B18] bg-[#1E1B18] px-4 py-2.5 text-xs font-medium text-[#F9F7F3] shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
