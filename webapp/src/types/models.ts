export interface SongDTO {
  id: string;
  code: string;
  title: string;
  lyrics: string;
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
  items: ServiceItemDTO[];
}

export interface SongListItemViewProps {
  id: string;
  code: string;
  title: string;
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
  items: ServiceItemViewProps[];
}

export interface SongDetailViewProps {
  code: string;
  title: string;
  stanzas: string[];
  hasChords: boolean;
  chordsUrl: string;
  hasMedia: boolean;
  mediaUrl: string;
}
