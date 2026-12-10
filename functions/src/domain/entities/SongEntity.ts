export type StanzaType = 'verse' | 'chorus' | 'bridge' | 'intro' | 'outro' | 'instrumental';

export interface SongStanzaProps {
  type: StanzaType;
  lines: string[];
}

export interface SongEntityProps {
  code: string;
  title: string;
  key: string;
  stanzas: SongStanzaProps[];
  chordsUrl: string;
  mediaUrl: string;
  updatedAt: string;
  updatedBy: string;
}

export class SongEntity {
  public readonly code: string;
  public readonly title: string;
  public readonly key: string;
  public readonly stanzas: SongStanzaProps[];
  public readonly chordsUrl: string;
  public readonly mediaUrl: string;
  public readonly updatedAt: string;
  public readonly updatedBy: string;

  public constructor(props: SongEntityProps) {
    this.code = props.code;
    this.title = props.title;
    this.key = props.key;
    this.stanzas = props.stanzas;
    this.chordsUrl = props.chordsUrl;
    this.mediaUrl = props.mediaUrl;
    this.updatedAt = props.updatedAt;
    this.updatedBy = props.updatedBy;
  }
}
