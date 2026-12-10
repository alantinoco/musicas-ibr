import type { Response } from 'express';
import { DomainError } from '../../domain/errors/DomainError';
import type { SongStanzaProps } from '../../domain/entities/SongEntity';
import type { CrawlSongUseCase } from '../../usecases/CrawlSongUseCase';
import type { CreateMemberUseCase } from '../../usecases/CreateMemberUseCase';
import type { CreateServiceUseCase } from '../../usecases/CreateServiceUseCase';
import type { SaveSongUseCase } from '../../usecases/SaveSongUseCase';
import type { AuthenticatedRequest } from '../middlewares/authMiddleware';

export interface AdminUseCasesDTO {
  createMemberUseCase: CreateMemberUseCase;
  crawlSongUseCase: CrawlSongUseCase;
  saveSongUseCase: SaveSongUseCase;
  createServiceUseCase: CreateServiceUseCase;
}

export class AdminController {
  private readonly useCases: AdminUseCasesDTO;

  public constructor(useCases: AdminUseCasesDTO) {
    this.useCases = useCases;
  }

  public async createMember(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const body = (req.body ?? {}) as Record<string, unknown>;
      const result = await this.useCases.createMemberUseCase.execute({
        email: typeof body.email === 'string' ? body.email : '',
        password: typeof body.password === 'string' ? body.password : '',
        displayName: typeof body.displayName === 'string' ? body.displayName : '',
        requestedByUid: req.authUser?.uid ?? '',
      });
      res.status(201).json({ data: result });
    } catch (error: unknown) {
      this.handleError(error, res);
    }
  }

  public async crawlSong(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const body = (req.body ?? {}) as Record<string, unknown>;
      const result = await this.useCases.crawlSongUseCase.execute({
        url: typeof body.url === 'string' ? body.url : '',
        requestedByUid: req.authUser?.uid ?? '',
      });
      res.status(200).json({ data: result });
    } catch (error: unknown) {
      this.handleError(error, res);
    }
  }

  public async saveSong(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const body = (req.body ?? {}) as Record<string, unknown>;
      const rawStanzas: unknown[] = Array.isArray(body.stanzas) ? body.stanzas : [];
      const stanzas: SongStanzaProps[] = rawStanzas
        .filter((item: unknown): item is Record<string, unknown> => typeof item === 'object' && item !== null)
        .map(
          (item: Record<string, unknown>): SongStanzaProps => ({
            type: (typeof item.type === 'string' ? item.type : 'verse') as SongStanzaProps['type'],
            lines: Array.isArray(item.lines)
              ? item.lines.filter((line: unknown): line is string => typeof line === 'string')
              : [],
          }),
        );

      const result = await this.useCases.saveSongUseCase.execute({
        code: typeof body.code === 'string' ? body.code : '',
        title: typeof body.title === 'string' ? body.title : '',
        key: typeof body.key === 'string' ? body.key : '',
        stanzas,
        chordsUrl: typeof body.chordsUrl === 'string' ? body.chordsUrl : '',
        mediaUrl: typeof body.mediaUrl === 'string' ? body.mediaUrl : '',
        requestedByUid: req.authUser?.uid ?? '',
      });

      res.status(200).json({ data: result });
    } catch (error: unknown) {
      this.handleError(error, res);
    }
  }

  public async createService(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const body = (req.body ?? {}) as Record<string, unknown>;
      const result = await this.useCases.createServiceUseCase.execute({
        content: typeof body.content === 'string' ? body.content : '',
        requestedByUid: req.authUser?.uid ?? '',
      });
      res.status(201).json({ data: result });
    } catch (error: unknown) {
      this.handleError(error, res);
    }
  }

  private handleError(error: unknown, res: Response): void {
    if (error instanceof DomainError) {
      res.status(error.httpStatus).json({
        error: {
          code: error.code,
          message: error.message,
        },
      });
      return;
    }

    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Ocorreu um erro interno ao processar a solicitação.',
      },
    });
  }
}
