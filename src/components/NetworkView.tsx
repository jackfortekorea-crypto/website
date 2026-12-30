import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import {
  allRelationships,
  enrichedPlaces,
  evidences,
  getPlaceCategoryShortColor,
  nodeByGid,
  persons,
  placeByGid,
  rawEvents,
  relationshipLabelKo,
  themes,
} from '../data/graphEngine';
import type { AnyGraphNode, EntityType } from '../types/graph';

interface NetworkViewProps {
  focusGid: string | null;
  onClearFocus: () => void;
  onSelectPlace: (gid: string) => void;
}

interface PositionedNode {
  node: AnyGraphNode;
  x: number;
  y: number;
  label: string;
}

const COLUMN_COLORS: Record<EntityType, string> = {
  Person: '#6B4C35',
  Event: '#4E5A65',
  Place: '#1E3A5F',
  Theme: '#8A5A2B',
  Evidence: '#7A7268',
};

const ENTITY_LABEL_KO: Record<EntityType, string> = {
  Person: '인물',
  Event: '사건',
  Place: '장소',
  Theme: '주제',
  Evidence: '원문 근거',
};

function getShortLabel(node: AnyGraphNode): string {
  switch (node.entityType) {
    case 'Person':
      return node.nameKo;
    case 'Place':
      return node.nameKo;
    case 'Event':
      return `${String(node.sequence).padStart(2, '0')}. ${
        node.nameKo.length > 13 ? `${node.nameKo.slice(0, 12)}…` : node.nameKo
      }`;
    case 'Theme':
      return node.nameKo;
    case 'Evidence':
      return `${node.part}부 ${node.chapter}장`;
  }
}

export function NetworkView({
  focusGid,
  onClearFocus,
  onSelectPlace,
}: NetworkViewProps) {
  const [selectedGid, setSelectedGid] = useState<string | null>(focusGid ?? 'PLC004');
  const [showPersons, setShowPersons] = useState(true);
  const [showEvents, setShowEvents] = useState(true);
  const [showThemes, setShowThemes] = useState(true);
  const [showEvidence, setShowEvidence] = useState(false);

  useEffect(() => {
    if (focusGid) {
      setSelectedGid(focusGid);
    }
  }, [focusGid]);

  // Keep layout readable: default to core narrative entities connected to places/events
  const corePersons = useMemo(() => {
    const activeSet = new Set(
      allRelationships
        .filter((r) => r.relType === 'PARTICIPATES_IN')
        .map((r) => r.sourceGid),
    );
    return persons.filter((p) => activeSet.has(p.gid) || selectedGid === p.gid);
  }, [selectedGid]);

  const { nodes: positionedNodes, width, height, columns } = useMemo(() => {
    const activeColumns: { type: EntityType; label: string; items: AnyGraphNode[] }[] = [];

    if (showPersons) {
      activeColumns.push({ type: 'Person', label: '인물', items: corePersons });
    }
    if (showEvents) {
      activeColumns.push({ type: 'Event', label: '사건 (연대기순)', items: rawEvents });
    }
    activeColumns.push({
      type: 'Place',
      label: '장소 (문학공간)',
      items: enrichedPlaces,
    });
    if (showThemes) {
      activeColumns.push({ type: 'Theme', label: '주제', items: themes });
    }
    if (showEvidence) {
      activeColumns.push({ type: 'Evidence', label: '원문 근거 (장)', items: evidences });
    }

    const colCount = activeColumns.length;
    const svgWidth = Math.max(960, colCount * 220);
    const maxItems = Math.max(...activeColumns.map((c) => c.items.length), 1);
    const svgHeight = Math.max(540, maxItems * 32 + 96);
    const topPad = 62;
    const bottomPad = 34;
    const leftPad = 105;
    const rightPad = 105;

    const placed: PositionedNode[] = [];
    const colMeta: { type: EntityType; label: string; x: number; count: number }[] = [];

    activeColumns.forEach((col, cIdx) => {
      const x =
        colCount === 1
          ? svgWidth / 2
          : leftPad + (cIdx * (svgWidth - leftPad - rightPad)) / (colCount - 1);
      colMeta.push({ type: col.type, label: col.label, x, count: col.items.length });

      const usableH = svgHeight - topPad - bottomPad;
      col.items.forEach((node, nIdx) => {
        const y =
          col.items.length === 1
            ? topPad + usableH / 2
            : topPad + (nIdx * usableH) / (col.items.length - 1);
        placed.push({ node, x, y, label: getShortLabel(node) });
      });
    });

    return { nodes: placed, width: svgWidth, height: svgHeight, columns: colMeta };
  }, [corePersons, showPersons, showEvents, showThemes, showEvidence]);

  const posByGid = useMemo(
    () => new Map<string, PositionedNode>(positionedNodes.map((n) => [n.node.gid, n])),
    [positionedNodes],
  );

  // Filter relationships whose endpoints are visible (skip noisy PRECEDES & duplicate mention edges)
  const visibleEdges = useMemo(() => {
    const allowedRelTypes = new Set([
      'PARTICIPATES_IN',
      'OCCURS_AT',
      'STARTS_AT',
      'ENDS_AT',
      'ASSOCIATED_WITH',
      'INTERPRETED_AS',
      ...(showEvidence
        ? ['MENTIONED_IN', 'EVENT_DOCUMENTED_IN', 'PARTICIPANT_MENTIONED_IN']
        : []),
    ]);

    return allRelationships.filter(
      (r) =>
        allowedRelTypes.has(r.relType) &&
        posByGid.has(r.sourceGid) &&
        posByGid.has(r.targetGid),
    );
  }, [posByGid, showEvidence]);

  // 1-hop & 2-hop neighborhood highlights
  const highlightSet = useMemo(() => {
    if (!selectedGid) return null;
    const set = new Set<string>([selectedGid]);
    const direct = new Set<string>();

    for (const edge of visibleEdges) {
      if (edge.sourceGid === selectedGid) {
        set.add(edge.targetGid);
        direct.add(edge.targetGid);
      } else if (edge.targetGid === selectedGid) {
        set.add(edge.sourceGid);
        direct.add(edge.sourceGid);
      }
    }

    // If a place is selected, lightly expand one more hop through connected events to show people/themes
    const selectedNode = nodeByGid.get(selectedGid);
    if (selectedNode?.entityType === 'Place') {
      for (const edge of visibleEdges) {
        if (direct.has(edge.targetGid) && nodeByGid.get(edge.targetGid)?.entityType === 'Event') {
          set.add(edge.sourceGid);
        } else if (
          direct.has(edge.sourceGid) &&
          nodeByGid.get(edge.sourceGid)?.entityType === 'Event'
        ) {
          set.add(edge.targetGid);
        }
      }
    }

    return set;
  }, [selectedGid, visibleEdges]);

  const selectedNode = selectedGid ? nodeByGid.get(selectedGid) ?? null : null;
  const selectedPlace = selectedGid ? placeByGid.get(selectedGid) ?? null : null;

  const selectedConnections = useMemo(() => {
    if (!selectedGid) return [];
    return allRelationships
      .filter((r) => r.sourceGid === selectedGid || r.targetGid === selectedGid)
      .filter((r) => r.relType !== 'PRECEDES' && r.relType !== 'PARTICIPANT_MENTIONED_IN')
      .map((r) => {
        const otherGid = r.sourceGid === selectedGid ? r.targetGid : r.sourceGid;
        const otherNode = nodeByGid.get(otherGid);
        return {
          edge: r,
          otherNode,
        };
      })
      .filter((item): item is { edge: (typeof allRelationships)[number]; otherNode: AnyGraphNode } =>
        Boolean(item.otherNode),
      )
      .slice(0, 14);
  }, [selectedGid]);

  // Comparison Chart Data (Evidence Count vs Linked Events)
  const chartPlaces = useMemo(
    () =>
      [...enrichedPlaces].sort(
        (a, b) =>
          b.evidenceCount + b.linkedEventCount - (a.evidenceCount + a.linkedEventCount),
      ),
    [],
  );
  const maxChartValue = Math.max(
    ...chartPlaces.map((p) => Math.max(p.evidenceCount, p.linkedEventCount)),
    1,
  );

  return (
    <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-12 lg:px-10">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#DDD7CE] pb-6 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-medium tracking-[0.06em] text-[#665E55]">
            온톨로지 기반 인물 · 사건 · 장소 · 주제 구조
          </p>
          <h2 className="font-editorial mt-1.5 text-2xl font-semibold tracking-[-0.02em] text-[#1E1B18] sm:text-3xl">
            문학장소 관계망
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-[1.65] text-[#665E55]">
            노드를 클릭하면 연결된 인물·사건·장소·주제가 강조됩니다. 어떤 장소가 서사의 허브인지 한눈에 확인해 보세요.
          </p>
        </div>

        {/* Layer Toggles */}
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="관계망 레이어 선택">
          <button
            type="button"
            onClick={() => setShowPersons((v) => !v)}
            className={`border px-2.5 py-1.5 text-xs font-medium transition-colors ${
              showPersons
                ? 'border-[#6B4C35] bg-[#6B4C35] text-[#F9F7F3]'
                : 'border-[#DDD7CE] bg-white text-[#665E55]'
            }`}
          >
            인물
          </button>
          <button
            type="button"
            onClick={() => setShowEvents((v) => !v)}
            className={`border px-2.5 py-1.5 text-xs font-medium transition-colors ${
              showEvents
                ? 'border-[#4E5A65] bg-[#4E5A65] text-[#F9F7F3]'
                : 'border-[#DDD7CE] bg-white text-[#665E55]'
            }`}
          >
            사건
          </button>
          <button
            type="button"
            onClick={() => setShowThemes((v) => !v)}
            className={`border px-2.5 py-1.5 text-xs font-medium transition-colors ${
              showThemes
                ? 'border-[#8A5A2B] bg-[#8A5A2B] text-[#F9F7F3]'
                : 'border-[#DDD7CE] bg-white text-[#665E55]'
            }`}
          >
            주제
          </button>
          <button
            type="button"
            onClick={() => setShowEvidence((v) => !v)}
            className={`border px-2.5 py-1.5 text-xs font-medium transition-colors ${
              showEvidence
                ? 'border-[#7A7268] bg-[#7A7268] text-[#F9F7F3]'
                : 'border-[#DDD7CE] bg-white text-[#665E55]'
            }`}
          >
            원문 근거
          </button>
          {selectedGid && (
            <button
              type="button"
              onClick={() => {
                setSelectedGid(null);
                onClearFocus();
              }}
              className="ml-1 inline-flex items-center gap-1 text-xs font-medium text-[#665E55] underline decoration-[#DDD7CE] underline-offset-4 hover:text-[#1E1B18]"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>선택 해제</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Graph + Inspector Grid */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* SVG Layered Diagram */}
        <div className="overflow-x-auto border border-[#DDD7CE] bg-white p-3 sm:p-4 lg:col-span-8">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="h-auto w-full min-w-[680px]"
            role="img"
            aria-label="마담 보바리 인물 사건 장소 주제 관계망 다이어그램"
          >
            {/* Subtle Column Headers */}
            {columns.map((col) => (
              <g key={col.type}>
                <line
                  x1={col.x}
                  y1={42}
                  x2={col.x}
                  y2={height - 20}
                  stroke="#EFECE6"
                  strokeWidth={1}
                />
                <text
                  x={col.x}
                  y={24}
                  textAnchor="middle"
                  fill="#665E55"
                  fontSize="11"
                  fontWeight="600"
                >
                  {col.label} ({col.count})
                </text>
              </g>
            ))}

            {/* Curved Bezier Links */}
            <g fill="none">
              {visibleEdges.map((edge) => {
                const src = posByGid.get(edge.sourceGid);
                const tgt = posByGid.get(edge.targetGid);
                if (!src || !tgt) return null;

                const isDirectSelected =
                  selectedGid !== null &&
                  (edge.sourceGid === selectedGid || edge.targetGid === selectedGid);
                const isInNeighborhood =
                  highlightSet !== null &&
                  highlightSet.has(edge.sourceGid) &&
                  highlightSet.has(edge.targetGid);

                const midX = (src.x + tgt.x) / 2;
                const d = `M ${src.x} ${src.y} C ${midX} ${src.y}, ${midX} ${tgt.y}, ${tgt.x} ${tgt.y}`;

                let stroke = '#DDD7CE';
                let strokeWidth = 1;
                let opacity = 0.7;

                if (selectedGid) {
                  if (isDirectSelected) {
                    stroke =
                      edge.relType === 'STARTS_AT' || edge.relType === 'ENDS_AT'
                        ? '#8A5A2B'
                        : '#1E3A5F';
                    strokeWidth = 2;
                    opacity = 0.95;
                  } else if (isInNeighborhood) {
                    stroke = '#4E5A65';
                    strokeWidth = 1.25;
                    opacity = 0.45;
                  } else {
                    opacity = 0.14;
                  }
                }

                return (
                  <path
                    key={edge.edgeId}
                    d={d}
                    stroke={stroke}
                    strokeWidth={strokeWidth}
                    strokeDasharray={
                      edge.relType === 'STARTS_AT' || edge.relType === 'ENDS_AT'
                        ? '4 3'
                        : undefined
                    }
                    opacity={opacity}
                  />
                );
              })}
            </g>

            {/* Nodes */}
            <g>
              {positionedNodes.map((item) => {
                const isSelected = selectedGid === item.node.gid;
                const isActive =
                  highlightSet === null || highlightSet.has(item.node.gid);
                const nodeColor =
                  item.node.entityType === 'Place'
                    ? getPlaceCategoryShortColor(
                        placeByGid.get(item.node.gid)?.tourismCategory ?? 'digital',
                      ).dotHex
                    : COLUMN_COLORS[item.node.entityType];
                const isPlace = item.node.entityType === 'Place';

                return (
                  <g
                    key={item.node.gid}
                    transform={`translate(${item.x}, ${item.y})`}
                    onClick={() => setSelectedGid(item.node.gid)}
                    className="cursor-pointer"
                    opacity={isActive ? 1 : 0.25}
                  >
                    <circle
                      r={isSelected ? 8 : isPlace ? 6 : 4.5}
                      fill={isSelected ? nodeColor : '#FFFFFF'}
                      stroke={nodeColor}
                      strokeWidth={isSelected ? 2.5 : isPlace ? 2 : 1.5}
                    />
                    <text
                      x={isPlace ? 11 : 9}
                      y={4}
                      fill={isSelected ? '#1E1B18' : isPlace ? '#1E1B18' : '#4E4740'}
                      fontSize={isPlace ? '11.5' : '10.5'}
                      fontWeight={isSelected || isPlace ? '600' : '400'}
                    >
                      {item.label}
                    </text>
                  </g>
                );
              })}
            </g>
          </svg>
          <p className="mt-2 border-t border-[#EFECE6] pt-2.5 text-[11px] text-[#665E55]">
            실선: 참여 · 발생 · 주제 연계 / 점선: 이동 출발·도착(STARTS_AT · ENDS_AT). 장소 색상: 남색 현장 방문형 · 황동색 검증 대기형 · 회청색 디지털 해설형.
          </p>
        </div>

        {/* Selected Node Inspector */}
        <aside className="flex flex-col border border-[#DDD7CE] bg-[#EFECE6]/45 p-5 lg:col-span-4">
          {selectedNode ? (
            <>
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-[#1E3A5F]">
                  {ENTITY_LABEL_KO[selectedNode.entityType]}
                </span>
                <span className="font-mono text-[#665E55]">{selectedNode.gid}</span>
              </div>

              <h3 className="font-editorial mt-2 text-xl font-semibold text-[#1E1B18]">
                {selectedNode.entityType === 'Evidence'
                  ? `${selectedNode.part}부 ${selectedNode.chapter}장`
                  : selectedNode.nameKo}
              </h3>
              {selectedNode.entityType !== 'Evidence' && (
                <p className="font-original mt-0.5 text-sm italic text-[#665E55]">
                  {selectedNode.nameOriginal}
                </p>
              )}

              {selectedPlace && (
                <div className="mt-3 border-y border-[#DDD7CE] py-3 text-xs">
                  <p className="font-semibold text-[#1E1B18]">
                    {selectedPlace.tourismCategoryLabel} · {selectedPlace.realityStatus}
                  </p>
                  <p className="mt-1 text-[#665E55]">{selectedPlace.tourismVerdict}</p>
                </div>
              )}

              {selectedNode.entityType === 'Person' && (
                <p className="mt-3 text-xs leading-[1.6] text-[#665E55]">
                  {selectedNode.role} — {selectedNode.description}
                </p>
              )}
              {selectedNode.entityType === 'Theme' && (
                <p className="mt-3 text-xs leading-[1.6] text-[#665E55]">
                  {selectedNode.interpretation}
                </p>
              )}
              {selectedNode.entityType === 'Event' && (
                <p className="mt-3 text-xs leading-[1.6] text-[#665E55]">
                  {selectedNode.part}부 {selectedNode.chapter}장 · 순서 #{selectedNode.sequence} · {selectedNode.eventType}
                </p>
              )}

              {selectedPlace && (
                <button
                  type="button"
                  onClick={() => onSelectPlace(selectedPlace.gid)}
                  className="mt-4 inline-flex items-center justify-center gap-1.5 bg-[#1E1B18] px-4 py-2.5 text-xs font-medium text-[#F9F7F3] transition-colors hover:bg-[#1E3A5F]"
                >
                  <span>이 장소 상세 정보 보기</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}

              <div className="mt-5 flex-1">
                <p className="text-[11px] font-semibold tracking-[0.04em] text-[#665E55]">
                  연결 관계 ({selectedConnections.length}건)
                </p>
                <ul className="mt-2.5 divide-y divide-[#DDD7CE]/80 text-xs">
                  {selectedConnections.map(({ edge, otherNode }) => (
                    <li key={edge.edgeId} className="py-2">
                      <button
                        type="button"
                        onClick={() => setSelectedGid(otherNode.gid)}
                        className="flex w-full items-baseline justify-between gap-2 text-left transition-colors hover:text-[#1E3A5F]"
                      >
                        <span className="truncate font-medium text-[#1E1B18]">
                          {otherNode.entityType === 'Evidence'
                            ? `${otherNode.part}부 ${otherNode.chapter}장`
                            : otherNode.nameKo}
                        </span>
                        <span className="shrink-0 text-[11px] text-[#665E55]">
                          {relationshipLabelKo[edge.relType]}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </>
          ) : (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center text-sm text-[#665E55]">
              <p className="font-editorial text-lg text-[#1E1B18]">
                노드를 선택해 보세요
              </p>
              <p className="mt-2 text-xs leading-[1.6]">
                좌측 관계망에서 장소·인물·사건·주제를 클릭하면 연결 구조와 관광 연계 정보를 확인할 수 있습니다.
              </p>
            </div>
          )}
        </aside>
      </div>

      {/* Centrality Comparison Chart (Evidence vs Linked Events) */}
      <div className="mt-12 border-t border-[#DDD7CE] pt-10">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium tracking-[0.06em] text-[#665E55]">
              장소별 서사 밀도 비교
            </p>
            <h3 className="font-editorial mt-1 text-xl font-semibold text-[#1E1B18] sm:text-2xl">
              원문 근거 장 수 vs 연결 사건 수
            </h3>
          </div>
          <div className="flex items-center gap-4 text-xs text-[#665E55]">
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 bg-[#1E3A5F]" aria-hidden="true" />
              근거 장 수
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 bg-[#8A5A2B]" aria-hidden="true" />
              연결 사건 수 (발생 · 출발 · 도착)
            </span>
          </div>
        </div>

        <div className="mt-6 space-y-3 border border-[#DDD7CE] bg-white p-5 sm:p-6">
          {chartPlaces.map((place) => {
            const evdPct = (place.evidenceCount / maxChartValue) * 100;
            const evtPct = (place.linkedEventCount / maxChartValue) * 100;
            const palette = getPlaceCategoryShortColor(place.tourismCategory);

            return (
              <div
                key={place.gid}
                className="grid grid-cols-1 items-center gap-2 border-b border-[#EFECE6] pb-3 last:border-b-0 last:pb-0 sm:grid-cols-12 sm:gap-4"
              >
                <button
                  type="button"
                  onClick={() => onSelectPlace(place.gid)}
                  className="text-left sm:col-span-4"
                >
                  <span className="text-sm font-semibold text-[#1E1B18] hover:text-[#1E3A5F]">
                    {place.nameKo}
                  </span>
                  <span className={`ml-2 text-[11px] font-medium ${palette.text}`}>
                    {place.tourismCategoryLabel}
                  </span>
                </button>

                <div className="space-y-1.5 sm:col-span-6">
                  <div className="h-2 w-full bg-[#EFECE6]">
                    <div
                      className="h-2 bg-[#1E3A5F] transition-all"
                      style={{ width: `${evdPct}%` }}
                    />
                  </div>
                  <div className="h-2 w-full bg-[#EFECE6]">
                    <div
                      className="h-2 bg-[#8A5A2B] transition-all"
                      style={{ width: `${evtPct}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center gap-3 text-xs sm:col-span-2 sm:justify-end">
                  <span className="tabular-nums font-mono text-[#1E3A5F]">
                    근거 {place.evidenceCount}
                  </span>
                  <span className="tabular-nums font-mono text-[#8A5A2B]">
                    사건 {place.linkedEventCount}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <p className="mt-3 text-xs leading-[1.6] text-[#665E55]">
          <strong className="font-semibold text-[#1E1B18]">해석 노트:</strong>{' '}
          용빌 라바예(근거 6장·사건 4건)는 허구적 공간이지만 작품 서사의 중심 허브이며, 루앙(근거 5장·사건 2건)은 실제 지명으로서 현장 방문 연계 가치가 가장 높습니다. 리옹 도르 여관은 현재 원문 언급(2장)만 확인된 배경 공간입니다.
        </p>
      </div>
    </section>
  );
}
