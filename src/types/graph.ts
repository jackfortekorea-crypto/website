export type EntityType = 'Person' | 'Place' | 'Event' | 'Evidence' | 'Theme';

export type TourismLinkCategory = 'onsite' | 'verify' | 'digital';

export type ActiveTab = 'explore' | 'recommend' | 'network' | 'timeline';

export interface PersonNode {
  gid: string;
  rawId: string;
  entityType: 'Person';
  nameKo: string;
  nameOriginal: string;
  role: string;
  description: string;
  firstAppearancePart: string;
  firstAppearanceChapter: string;
  notes: string;
}

export interface PlaceNode {
  gid: string;
  rawId: string;
  entityType: 'Place';
  nameKo: string;
  nameOriginal: string;
  placeType: string;
  realityStatus: string;
  geographicLocation: string;
  description: string;
  mentionCountStatus: string;
  notes: string;
}

export interface EventNode {
  gid: string;
  rawId: string;
  entityType: 'Event';
  rawLabel?: string;
  nameKo: string;
  nameOriginal: string;
  part: string;
  chapter: string;
  sequence: number;
  eventType: string;
  notes: string;
}

export interface EvidenceNode {
  gid: string;
  rawId: string;
  entityType: 'Evidence';
  rawLabel?: string;
  workTitle: string;
  sourceUrl: string;
  part: string;
  chapter: string;
  passageStatus: string;
  notes: string;
}

export interface ThemeNode {
  gid: string;
  rawId: string;
  entityType: 'Theme';
  nameKo: string;
  nameOriginal: string;
  themeCategory: string;
  interpretation: string;
  analyticalBasis: string;
  interpretationStatus: string;
  notes: string;
}

export type AnyGraphNode = PersonNode | PlaceNode | EventNode | EvidenceNode | ThemeNode;

export interface GraphRelationship {
  edgeId: string;
  relType:
    | 'INTERACTS_WITH'
    | 'PARTICIPANT_MENTIONED_IN'
    | 'PARTICIPATES_IN'
    | 'MENTIONED_IN'
    | 'ASSOCIATED_WITH'
    | 'OCCURS_AT'
    | 'PRECEDES'
    | 'EVENT_DOCUMENTED_IN'
    | 'INTERPRETED_AS'
    | 'ENDS_AT'
    | 'STARTS_AT';
  sourceGid: string;
  targetGid: string;
  meaning: string;
  relationType: string;
  evidenceId: string;
  evidenceStatus: string;
  judgmentCriteria: string;
}

export interface RawGraphDataset {
  nodes: AnyGraphNode[];
  relationships: GraphRelationship[];
}

export interface EnrichedPlace extends PlaceNode {
  tourismCategory: TourismLinkCategory;
  tourismCategoryLabel: string;
  tourismVerdict: string;
  tourismGuidance: string;
  recommendedFormat: string;
  imageUrl: string;
  imageCaption: string;
  occursEvents: EventNode[];
  departureEvents: EventNode[];
  arrivalEvents: EventNode[];
  allEvents: EventNode[];
  evidenceList: EvidenceNode[];
  connectedPersons: PersonNode[];
  themes: ThemeNode[];
  parts: string[];
  directEventCount: number;
  linkedEventCount: number;
  evidenceCount: number;
  personCount: number;
  themeCount: number;
  centralityScore: number;
}

export interface EnrichedEvent extends EventNode {
  occursAtPlaces: PlaceNode[];
  startPlaces: PlaceNode[];
  endPlaces: PlaceNode[];
  participants: PersonNode[];
  evidenceList: EvidenceNode[];
  themes: ThemeNode[];
  nextEventGids: string[];
  prevEventGids: string[];
}

export interface RecommendationStop {
  order: number;
  place: EnrichedPlace;
  reason: string;
  linkedEvents: EventNode[];
  matchingThemes: ThemeNode[];
  matchingPersons: PersonNode[];
  movementFromPrev?: string;
}

export interface ItineraryPreset {
  id: string;
  title: string;
  subtitle: string;
  themeGid: string;
  personGid: string;
  scope: 'all' | 'onsite' | 'hybrid';
  estimatedDuration: string;
}
