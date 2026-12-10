import type { SaveSongInputDTO, SongOutputDTO } from '../domain/dtos/SongDTO';
import { SongEntity, type SongStanzaProps, type StanzaType } from '../domain/entities/SongEntity';
import { DomainError } from '../domain/errors/DomainError';
import type { ISongRepository } from '../domain/interfaces/ISongRepository';
import { withTelemetrySpan } from '../observability/telemetry';

const ALLOWED_STANZA_TYPES: ReadonlySet<string> = new Set<StanzaType>([
  'verse',
  'chorus',
  'bridge',
  'intro',
  'outro',
  'instrumental',
]);

export class SaveSongUseCase {
  private readonly songRepository: ISongRepository;

  public constructor(songRepository: ISongRepository) {
    this.songRepository = songRepository;
  }

  public async execute(input: SaveSongInputDTO): Promise<SongOutputDTO> {
    return withTelemetrySpan(
      'SaveSongUseCase.execute',
      { requestedByUid: input.requestedByUid, songCode: input.code },
      async (): Promise<SongOutputDTO> => {
        const code: string = input.code.trim();
        const title: string = input.title.trim();
        const key: string = input.key.trim();
        const chordsUrl: string = input.chordsUrl.trim();
        const mediaUrl: string = input.mediaUrl.trim();

        if (!code || code.length > 20 || code.includes('/')) {
          throw new DomainError(
            'VALIDATION_ERROR',
            'Informe um código válido para o louvor (1 a 20 caracteres, sem "/").',
            400,
          );
        }

        if (!title || title.length > 300) {
          throw new DomainError(
            'VALIDATION_ERROR',
            'Informe o título do louvor (máximo de 300 caracteres).',
            400,
          );
        }

        if (key.length > 10) {
          throw new DomainError(
            'VALIDATION_ERROR',
            'O tom informado excede o tamanho máximo (10 caracteres).',
            400,
          );
        }

        const sanitizedStanzas: SongStanzaProps[] = input.stanzas
          .map((stanza: SongStanzaProps): SongStanzaProps => {
            const validType: StanzaType = ALLOWED_STANZA_TYPES.has(stanza.type)
              ? stanza.type
              : 'verse';
            const cleanLines: string[] = stanza.lines
              .map((line: string): string => line.trim())
              .filter((line: string): boolean => line.length > 0);
            return { type: validType, lines: cleanLines };
          })
          .filter((stanza: SongStanzaProps): boolean => stanza.lines.length > 0);

        const nowIso: string = new Date().toISOString();

        const entity = new SongEntity({
          code,
          title,
          key,
          stanzas: sanitizedStanzas,
          chordsUrl,
          mediaUrl,
          updatedAt: nowIso,
          updatedBy: input.requestedByUid,
        });

        const saved: SongEntity = await this.songRepository.save(entity);

        return {
          code: saved.code,
          title: saved.title,
          key: saved.key,
          stanzas: saved.stanzas,
          chordsUrl: saved.chordsUrl,
          mediaUrl: saved.mediaUrl,
          updatedAt: saved.updatedAt,
        };
      },
    );
  }
}
