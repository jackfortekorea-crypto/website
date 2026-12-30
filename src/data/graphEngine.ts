import rawData from './bovaryGraph.json';
import type {
  AnyGraphNode,
  EnrichedEvent,
  EnrichedPlace,
  EventNode,
  EvidenceNode,
  GraphRelationship,
  ItineraryPreset,
  PersonNode,
  PlaceNode,
  RawGraphDataset,
  RecommendationStop,
  ThemeNode,
  TourismLinkCategory,
} from '../types/graph';

const IMAGES = {
  cathedral: '/src/assets/images/normandy_rouen_cathedral_1798609474014.jpg',
  oldTown: '/src/assets/images/rouen_old_town_1798609474323.jpg',
  countryside: '/src/assets/images/normandy_countryside_1798609472913.jpg',
  manuscript: '/src/assets/images/french_manuscript_desk_1798609474560.jpg',
};

const dataset = rawData as RawGraphDataset;

export const allNodes: AnyGraphNode[] = dataset.nodes;
export const allRelationships: GraphRelationship[] = dataset.relationships;

export const persons: PersonNode[] = allNodes.filter(
  (n): n is PersonNode => n.entityType === 'Person',
);
export const rawPlaces: PlaceNode[] = allNodes.filter(
  (n): n is PlaceNode => n.entityType === 'Place',
);
export const rawEvents: EventNode[] = allNodes
  .filter((n): n is EventNode => n.entityType === 'Event')
  .sort((a, b) => a.sequence - b.sequence);
export const evidences: EvidenceNode[] = allNodes.filter(
  (n): n is EvidenceNode => n.entityType === 'Evidence',
);
export const themes: ThemeNode[] = allNodes.filter(
  (n): n is ThemeNode => n.entityType === 'Theme',
);

export const nodeByGid = new Map<string, AnyGraphNode>(allNodes.map((n) => [n.gid, n]));

function classifyTourismLink(place: PlaceNode): {
  category: TourismLinkCategory;
  label: string;
  verdict: string;
  guidance: string;
  format: string;
} {
  if (place.realityStatus === '실제 지명') {
    const isCathedral = place.gid === 'PLC008';
    return {
      category: 'onsite',
      label: '현장 방문형',
      verdict: '실제 관광지 연계 가능',
      guidance: isCathedral
        ? '프랑스 노르망디 루앙에 실재하는 지명과 대응됩니다. 다만 원문은 일반명사 cathédrale로 표기하므로 루앙 노트르담 대성당 내부 동선 대조 후 현장 해설을 구성하세요.'
        : '프랑스 노르망디의 실제 도시와 직접 대응됩니다. 엠마와 레옹의 재회·정기적 만남 등 서사적 장면을 결합한 도보 문학관광 코스로 바로 연계할 수 있습니다.',
      format: '현장 답사 · 도보 해설 코스',
    };
  }
  if (place.realityStatus === '실재 여부 미확인') {
    return {
      category: 'verify',
      label: '검증 대기형',
      verdict: '문헌·지리 대조 후 연계 검토',
      guidance:
        '작품 속 지명과 현실 위치의 동일성이 아직 확인되지 않았습니다. 임의 좌표를 부여하지 않고, 19세기 노르망디 문헌·지역 아카이브 대조가 완료되기 전까지 예비 자원으로 관리합니다.',
      format: '아카이브 대조 · 예비 조사 자원',
    };
  }
  return {
    category: 'digital',
    label: '디지털 해설형',
    verdict: '디지털 문학지도 · 서사 해설 권장',
    guidance:
      place.realityStatus === '서사적 공간'
        ? '고유 지명이 아니라 작품 내부의 미시 주거 공간입니다. 실제 건축물로 단정하지 말고, 채무 집행과 비극적 결말을 설명하는 서사 해설·가상 평면 콘텐츠로 활용하세요.'
        : '작품 속 허구적 공간으로 현실 지명과 동일시할 수 없습니다. 현장 방문지 대신 디지털 문학지도, 장별 인용 카드, 테마 스토리텔링 콘텐츠로 연계하는 것이 적절합니다.',
    format: '디지털 문학지도 · 오디오/텍스트 해설',
  };
}

function getPlaceImage(place: PlaceNode): { url: string; caption: string } {
  switch (place.gid) {
    case 'PLC008':
      return {
        url: IMAGES.cathedral,
        caption: 'Fig. — 노르망디 루앙 대성당 전경 이미지 (원문 표현 대조 권장)',
      };
    case 'PLC005':
    case 'PLC009':
      return {
        url: IMAGES.oldTown,
        caption:
          place.gid === 'PLC005'
            ? 'Fig. — 루앙 구시가지의 19세기 거리 분위기 이미지'
            : 'Fig. — 루앙 체류 서사를 환기하는 구시가지 풍경 (실제 시설 미확인)',
      };
    case 'PLC001':
    case 'PLC002':
    case 'PLC003':
    case 'PLC006':
      return {
        url: IMAGES.countryside,
        caption: `Fig. — 19세기 노르망디 농촌·영지 배경 이미지 (${place.realityStatus})`,
      };
    default:
      return {
        url: IMAGES.manuscript,
        caption: `Fig. — 디지털 문학지도 및 원문 근거 해설 이미지 (${place.realityStatus})`,
      };
  }
}

export const enrichedEvents: EnrichedEvent[] = rawEvents.map((evt) => {
  const occursAtPlaces = allRelationships
    .filter((r) => r.relType === 'OCCURS_AT' && r.sourceGid === evt.gid)
    .map((r) => nodeByGid.get(r.targetGid))
    .filter((n): n is PlaceNode => Boolean(n && n.entityType === 'Place'));

  const startPlaces = allRelationships
    .filter((r) => r.relType === 'STARTS_AT' && r.sourceGid === evt.gid)
    .map((r) => nodeByGid.get(r.targetGid))
    .filter((n): n is PlaceNode => Boolean(n && n.entityType === 'Place'));

  const endPlaces = allRelationships
    .filter((r) => r.relType === 'ENDS_AT' && r.sourceGid === evt.gid)
    .map((r) => nodeByGid.get(r.targetGid))
    .filter((n): n is PlaceNode => Boolean(n && n.entityType === 'Place'));

  const participantGids = new Set(
    allRelationships
      .filter((r) => r.relType === 'PARTICIPATES_IN' && r.targetGid === evt.gid)
      .map((r) => r.sourceGid),
  );
  const participants = persons.filter((p) => participantGids.has(p.gid));

  const evidenceGids = new Set(
    allRelationships
      .filter((r) => r.relType === 'EVENT_DOCUMENTED_IN' && r.sourceGid === evt.gid)
      .map((r) => r.targetGid),
  );
  const evidenceList = evidences.filter((e) => evidenceGids.has(e.gid));

  const themeGids = new Set(
    allRelationships
      .filter((r) => r.relType === 'INTERPRETED_AS' && r.sourceGid === evt.gid)
      .map((r) => r.targetGid),
  );
  const linkedThemes = themes.filter((t) => themeGids.has(t.gid));

  const nextEventGids = allRelationships
    .filter((r) => r.relType === 'PRECEDES' && r.sourceGid === evt.gid)
    .map((r) => r.targetGid);
  const prevEventGids = allRelationships
    .filter((r) => r.relType === 'PRECEDES' && r.targetGid === evt.gid)
    .map((r) => r.sourceGid);

  return {
    ...evt,
    occursAtPlaces,
    startPlaces,
    endPlaces,
    participants,
    evidenceList,
    themes: linkedThemes,
    nextEventGids,
    prevEventGids,
  };
});

export const enrichedPlaces: EnrichedPlace[] = rawPlaces.map((place) => {
  const linkInfo = classifyTourismLink(place);
  const img = getPlaceImage(place);

  const occursEventGids = new Set(
    allRelationships
      .filter((r) => r.relType === 'OCCURS_AT' && r.targetGid === place.gid)
      .map((r) => r.sourceGid),
  );
  const startEventGids = new Set(
    allRelationships
      .filter((r) => r.relType === 'STARTS_AT' && r.targetGid === place.gid)
      .map((r) => r.sourceGid),
  );
  const endEventGids = new Set(
    allRelationships
      .filter((r) => r.relType === 'ENDS_AT' && r.targetGid === place.gid)
      .map((r) => r.sourceGid),
  );

  const allEventGids = new Set([...occursEventGids, ...startEventGids, ...endEventGids]);

  const occursEvents = rawEvents.filter((e) => occursEventGids.has(e.gid));
  const departureEvents = rawEvents.filter((e) => startEventGids.has(e.gid));
  const arrivalEvents = rawEvents.filter((e) => endEventGids.has(e.gid));
  const allEvents = rawEvents.filter((e) => allEventGids.has(e.gid));

  const evidenceGids = new Set(
    allRelationships
      .filter((r) => r.relType === 'MENTIONED_IN' && r.sourceGid === place.gid)
      .map((r) => r.targetGid),
  );
  const evidenceList = evidences
    .filter((e) => evidenceGids.has(e.gid))
    .sort((a, b) => {
      const pOrder: Record<string, number> = { I: 1, II: 2, III: 3 };
      return (pOrder[a.part] || 9) - (pOrder[b.part] || 9) || Number(a.chapter) - Number(b.chapter);
    });

  const personGids = new Set(
    allRelationships
      .filter((r) => r.relType === 'PARTICIPATES_IN' && allEventGids.has(r.targetGid))
      .map((r) => r.sourceGid),
  );
  const connectedPersons = persons.filter((p) => personGids.has(p.gid));

  const themeGids = new Set(
    allRelationships
      .filter((r) => r.relType === 'ASSOCIATED_WITH' && r.sourceGid === place.gid)
      .map((r) => r.targetGid),
  );
  const linkedThemes = themes.filter((t) => themeGids.has(t.gid));

  const partsSet = new Set<string>();
  allEvents.forEach((e) => {
    if (e.part) partsSet.add(e.part);
  });
  evidenceList.forEach((ev) => {
    if (ev.part) partsSet.add(ev.part);
  });
  const partOrder = ['I', 'II', 'III'];
  const parts = partOrder.filter((p) => partsSet.has(p));

  const centralityScore =
    allEvents.length * 3 + connectedPersons.length * 2 + evidenceList.length + linkedThemes.length;

  return {
    ...place,
    tourismCategory: linkInfo.category,
    tourismCategoryLabel: linkInfo.label,
    tourismVerdict: linkInfo.verdict,
    tourismGuidance: linkInfo.guidance,
    recommendedFormat: linkInfo.format,
    imageUrl: img.url,
    imageCaption: img.caption,
    occursEvents,
    departureEvents,
    arrivalEvents,
    allEvents,
    evidenceList,
    connectedPersons,
    themes: linkedThemes,
    parts,
    directEventCount: occursEvents.length,
    linkedEventCount: allEvents.length,
    evidenceCount: evidenceList.length,
    personCount: connectedPersons.length,
    themeCount: linkedThemes.length,
    centralityScore,
  };
});

export const placeByGid = new Map<string, EnrichedPlace>(enrichedPlaces.map((p) => [p.gid, p]));

export interface SearchMatchResult {
  place: EnrichedPlace;
  matchReasons: string[];
  score: number;
}

export function searchPlaces(
  query: string,
  categoryFilter: 'all' | TourismLinkCategory,
  partFilter: 'all' | 'I' | 'II' | 'III',
  sortBy: 'centrality' | 'events' | 'evidence' | 'name' | 'status',
): SearchMatchResult[] {
  const q = query.trim().toLowerCase();

  const results: SearchMatchResult[] = [];

  for (const place of enrichedPlaces) {
    if (categoryFilter !== 'all' && place.tourismCategory !== categoryFilter) {
      continue;
    }
    if (partFilter !== 'all' && !place.parts.includes(partFilter)) {
      continue;
    }

    const matchReasons: string[] = [];
    let score = 0;

    if (!q) {
      results.push({ place, matchReasons, score: place.centralityScore });
      continue;
    }

    if (
      place.nameKo.toLowerCase().includes(q) ||
      place.nameOriginal.toLowerCase().includes(q) ||
      place.gid.toLowerCase().includes(q)
    ) {
      matchReasons.push(`장소명 일치`);
      score += 100;
    }

    if (
      place.placeType.toLowerCase().includes(q) ||
      place.realityStatus.toLowerCase().includes(q) ||
      place.geographicLocation.toLowerCase().includes(q) ||
      place.description.toLowerCase().includes(q) ||
      place.tourismVerdict.toLowerCase().includes(q)
    ) {
      if (!matchReasons.includes('장소명 일치')) {
        matchReasons.push(`유형 · 설명 일치`);
      }
      score += 40;
    }

    const matchedPersons = place.connectedPersons.filter(
      (p) =>
        p.nameKo.toLowerCase().includes(q) ||
        p.nameOriginal.toLowerCase().includes(q) ||
        p.role.toLowerCase().includes(q),
    );
    if (matchedPersons.length > 0) {
      matchReasons.push(
        `인물 연계: ${matchedPersons.map((p) => p.nameKo).join(', ')}`,
      );
      score += 60;
    }

    const matchedEvents = place.allEvents.filter(
      (e) =>
        e.nameKo.toLowerCase().includes(q) ||
        e.nameOriginal.toLowerCase().includes(q) ||
        e.eventType.toLowerCase().includes(q),
    );
    if (matchedEvents.length > 0) {
      matchReasons.push(
        `사건 연계: ${matchedEvents.map((e) => e.nameKo).slice(0, 2).join(', ')}`,
      );
      score += 50;
    }

    const matchedThemes = place.themes.filter(
      (t) =>
        t.nameKo.toLowerCase().includes(q) ||
        t.nameOriginal.toLowerCase().includes(q) ||
        t.themeCategory.toLowerCase().includes(q),
    );
    if (matchedThemes.length > 0) {
      matchReasons.push(
        `주제 연계: ${matchedThemes.map((t) => t.nameKo).join(', ')}`,
      );
      score += 45;
    }

    if (score > 0) {
      results.push({ place, matchReasons, score });
    }
  }

  const statusOrder: Record<TourismLinkCategory, number> = {
    onsite: 0,
    verify: 1,
    digital: 2,
  };

  results.sort((a, b) => {
    if (q && b.score !== a.score) return b.score - a.score;
    switch (sortBy) {
      case 'events':
        return b.place.linkedEventCount - a.place.linkedEventCount || b.place.evidenceCount - a.place.evidenceCount;
      case 'evidence':
        return b.place.evidenceCount - a.place.evidenceCount || b.place.linkedEventCount - a.place.linkedEventCount;
      case 'name':
        return a.place.nameKo.localeCompare(b.place.nameKo, 'ko');
      case 'status':
        return statusOrder[a.place.tourismCategory] - statusOrder[b.place.tourismCategory] || b.place.centralityScore - a.place.centralityScore;
      case 'centrality':
      default:
        return b.place.centralityScore - a.place.centralityScore;
    }
  });

  return results;
}

export const itineraryPresets: ItineraryPreset[] = [
  {
    id: 'rouen-onsite',
    title: '루앙 현장 문학 산책',
    subtitle: '실제 지명이 확인된 도시 공간 중심으로 엠마와 레옹의 재회 동선을 따라갑니다.',
    themeGid: 'THM005',
    personGid: 'PER003',
    scope: 'onsite',
    estimatedDuration: '반나절 (약 3~4시간)',
  },
  {
    id: 'mobility-full',
    title: '공간 이동 전체 서사 여정',
    subtitle: '토스트에서 용빌, 라 위셰트, 루앙으로 확장되는 서사적 이동을 연대기순으로 탐색합니다.',
    themeGid: 'THM005',
    personGid: 'all',
    scope: 'hybrid',
    estimatedDuration: '1일 (현장 + 디지털 해설)',
  },
  {
    id: 'desire-and-class',
    title: '욕망과 계층 상승의 공간들',
    subtitle: '라 보비에사르 무도회에서 라 위셰트까지 이상과 현실의 간극이 드러난 장소를 묶었습니다.',
    themeGid: 'THM001',
    personGid: 'PER004',
    scope: 'all',
    estimatedDuration: '디지털 해설 약 45분',
  },
  {
    id: 'provincial-tragedy',
    title: '지방사회와 비극의 미시공간',
    subtitle: '용빌 라바예와 보바리 부부의 집을 중심으로 공적 일상과 경제적 몰락을 읽습니다.',
    themeGid: 'THM002',
    personGid: 'PER002',
    scope: 'all',
    estimatedDuration: '디지털 해설 약 35분',
  },
];

export function buildRecommendedItinerary(options: {
  themeGid: string;
  personGid: string;
  scope: 'all' | 'onsite' | 'hybrid';
}): RecommendationStop[] {
  const { themeGid, personGid, scope } = options;

  let candidates = [...enrichedPlaces];

  if (scope === 'onsite') {
    candidates = candidates.filter((p) => p.tourismCategory === 'onsite');
  } else if (scope === 'hybrid') {
    candidates = candidates.filter(
      (p) => p.tourismCategory === 'onsite' || p.linkedEventCount > 0,
    );
  }

  const scored = candidates
    .map((place) => {
      const matchingThemes =
        themeGid === 'all'
          ? place.themes
          : place.themes.filter((t) => t.gid === themeGid);

      const themeViaEvent =
        themeGid === 'all'
          ? []
          : enrichedEvents
              .filter(
                (evt) =>
                  evt.themes.some((t) => t.gid === themeGid) &&
                  (evt.occursAtPlaces.some((p) => p.gid === place.gid) ||
                    evt.startPlaces.some((p) => p.gid === place.gid) ||
                    evt.endPlaces.some((p) => p.gid === place.gid)),
              )
              .map((e) => e.nameKo);

      const matchingPersons =
        personGid === 'all'
          ? place.connectedPersons
          : place.connectedPersons.filter((p) => p.gid === personGid);

      let fit = 0;
      if (place.tourismCategory === 'onsite') fit += 3;
      if (themeGid !== 'all') {
        if (matchingThemes.length > 0) fit += 6;
        if (themeViaEvent.length > 0) fit += 3;
      }
      if (personGid !== 'all') {
        if (matchingPersons.length > 0) fit += 6;
      }
      fit += place.linkedEventCount;

      return {
        place,
        matchingThemes,
        matchingPersons,
        themeViaEvent,
        fit,
        minSeq:
          place.allEvents.length > 0
            ? Math.min(...place.allEvents.map((e) => e.sequence))
            : place.evidenceList.length > 0
              ? (({ I: 1, II: 2, III: 3 }[place.evidenceList[0].part] || 3) * 10 +
                  Number(place.evidenceList[0].chapter || 0))
              : 99,
      };
    })
    .filter((item) => {
      if (scope === 'onsite') return true;
      if (themeGid === 'all' && personGid === 'all') return true;
      if (themeGid !== 'all' && personGid !== 'all') {
        return (
          item.matchingThemes.length > 0 ||
          item.themeViaEvent.length > 0 ||
          item.matchingPersons.length > 0
        );
      }
      if (themeGid !== 'all') {
        return item.matchingThemes.length > 0 || item.themeViaEvent.length > 0;
      }
      return item.matchingPersons.length > 0;
    })
    .sort((a, b) => a.minSeq - b.minSeq || b.fit - a.fit);

  return scored.map((item, idx) => {
    const reasons: string[] = [];
    if (themeGid !== 'all' && item.matchingThemes.length > 0) {
      reasons.push(`직접 연관 주제 '${item.matchingThemes[0].nameKo}'`);
    } else if (themeGid !== 'all' && item.themeViaEvent.length > 0) {
      reasons.push(`사건(${item.themeViaEvent[0]})을 통한 주제 연계`);
    }
    if (personGid !== 'all' && item.matchingPersons.length > 0) {
      reasons.push(`${item.matchingPersons[0].nameKo} 참여 사건 발생지`);
    }
    if (reasons.length === 0) {
      reasons.push(
        item.place.tourismCategory === 'onsite'
          ? '현실 지명 대응 확인 · 핵심 도시 방문지'
          : `연결 사건 ${item.place.linkedEventCount}건 · 근거 장 ${item.place.evidenceCount}개`,
      );
    }

    let movementFromPrev: string | undefined;
    if (idx > 0) {
      const prevPlace = scored[idx - 1].place;
      const linkingEvt = enrichedEvents.find(
        (e) =>
          e.startPlaces.some((p) => p.gid === prevPlace.gid) &&
          e.endPlaces.some((p) => p.gid === item.place.gid),
      );
      if (linkingEvt) {
        movementFromPrev = `원문 이동 사건: ${linkingEvt.nameKo} (${linkingEvt.part}부 ${linkingEvt.chapter}장)`;
      } else {
        movementFromPrev = '서사 연대기 순서 기반 연계';
      }
    }

    return {
      order: idx + 1,
      place: item.place,
      reason: reasons.join(' · '),
      linkedEvents: item.place.allEvents,
      matchingThemes: item.matchingThemes,
      matchingPersons: item.matchingPersons,
      movementFromPrev,
    };
  });
}

export const datasetSummary = {
  totalNodes: allNodes.length,
  totalRelationships: allRelationships.length,
  personCount: persons.length,
  placeCount: enrichedPlaces.length,
  eventCount: rawEvents.length,
  evidenceCount: evidences.length,
  themeCount: themes.length,
  onsiteCount: enrichedPlaces.filter((p) => p.tourismCategory === 'onsite').length,
  verifyCount: enrichedPlaces.filter((p) => p.tourismCategory === 'verify').length,
  digitalCount: enrichedPlaces.filter((p) => p.tourismCategory === 'digital').length,
};

export const relationshipLabelKo: Record<GraphRelationship['relType'], string> = {
  PARTICIPATES_IN: '사건 참여',
  INTERACTS_WITH: '인물 상호작용',
  OCCURS_AT: '사건 발생지',
  STARTS_AT: '이동 출발지',
  ENDS_AT: '이동 도착지',
  PRECEDES: '서사 선후',
  MENTIONED_IN: '장소 근거 언급',
  PARTICIPANT_MENTIONED_IN: '인물 근거 언급',
  EVENT_DOCUMENTED_IN: '사건 근거 기록',
  ASSOCIATED_WITH: '주제 연관',
  INTERPRETED_AS: '주제 해석',
};

export function getPlaceCategoryShortColor(category: TourismLinkCategory): {
  text: string;
  bg: string;
  border: string;
  dotHex: string;
} {
  switch (category) {
    case 'onsite':
      return {
        text: 'text-[#1E3A5F]',
        bg: 'bg-[#1E3A5F]/8',
        border: 'border-[#1E3A5F]/25',
        dotHex: '#1E3A5F',
      };
    case 'verify':
      return {
        text: 'text-[#8A5A2B]',
        bg: 'bg-[#8A5A2B]/8',
        border: 'border-[#8A5A2B]/25',
        dotHex: '#8A5A2B',
      };
    case 'digital':
    default:
      return {
        text: 'text-[#4E5A65]',
        bg: 'bg-[#4E5A65]/8',
        border: 'border-[#4E5A65]/25',
        dotHex: '#4E5A65',
      };
  }
}
