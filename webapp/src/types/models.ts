export type StanzaType = 'verse' | 'chorus' | 'bridge' | 'intro' | 'outro' | 'instrumental';

export interface SongStanzaDTO {
  type: StanzaType;
  lines: string[];
}

export interface SongDTO {
  id: string;
  code: string;
  title: string;
  key: string;
  stanzas: SongStanzaDTO[];
  chordsUrl: string;
  mediaUrl: string;
}

export interface ServiceItemDTO {
  order: number;
  songId: string;
  code: string;
  title: string;
}

export interface ServiceDTO {
  id: string;
  date: string;
  title: string;
  content: string;
  items: ServiceItemDTO[];
}

export interface SongListItemViewProps {
  id: string;
  code: string;
  title: string;
  isPending: boolean;
  href: string;
}

export interface ServiceItemViewProps {
  orderLabel: string;
  code: string;
  title: string;
  href: string;
}

export interface ServiceViewProps {
  title: string;
  formattedDate: string;
  hasContent: boolean;
  content: string;
  items: ServiceItemViewProps[];
}

export interface ChordSegmentViewProps {
  chord: string | null;
  text: string;
}

export interface SongLineViewProps {
  plainText: string;
  hasChords: boolean;
  isInstrumentalOnly: boolean;
  segments: ChordSegmentViewProps[];
}

export interface SongStanzaViewProps {
  type: StanzaType;
  lines: SongLineViewProps[];
}

export interface SongDetailViewProps {
  code: string;
  title: string;
  musicalKey: string;
  hasMusicalKey: boolean;
  hasInlineChords: boolean;
  stanzas: SongStanzaViewProps[];
  hasChordsUrl: boolean;
  chordsUrl: string;
  hasMediaUrl: boolean;
  mediaUrl: string;
}

export interface AuthSessionDTO {
  uid: string;
  email: string;
  displayName: string;
}

export interface LoginCredentialsDTO {
  email: string;
  password: string;
}

export interface CreateMemberRequestDTO {
  email: string;
  password: string;
  displayName: string;
}

export interface CreatedMemberDTO {
  uid: string;
  email: string;
  displayName: string;
}

export interface CrawledSongPayloadDTO {
  source: 'cifraclub' | 'bananacifras';
  title: string;
  key: string;
  stanzas: SongStanzaDTO[];
  chordsUrl: string;
}

export interface SaveSongRequestDTO {
  code: string;
  title: string;
  key: string;
  stanzas: SongStanzaDTO[];
  chordsUrl: string;
  mediaUrl: string;
}

export interface AdminSongOptionViewProps {
  code: string;
  label: string;
}
