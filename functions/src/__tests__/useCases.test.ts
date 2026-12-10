import { describe, expect, it, vi } from 'vitest';
import { MemberEntity } from '../domain/entities/MemberEntity';
import { ServiceEntity } from '../domain/entities/ServiceEntity';
import { SongEntity } from '../domain/entities/SongEntity';
import type { IMemberRepository } from '../domain/interfaces/IMemberRepository';
import type { IServiceRepository } from '../domain/interfaces/IServiceRepository';
import type { ISongCrawler } from '../domain/interfaces/ISongCrawler';
import type { ISongRepository } from '../domain/interfaces/ISongRepository';
import { CrawlSongUseCase } from '../usecases/CrawlSongUseCase';
import { CreateMemberUseCase } from '../usecases/CreateMemberUseCase';
import { CreateServiceUseCase } from '../usecases/CreateServiceUseCase';
import { SaveSongUseCase } from '../usecases/SaveSongUseCase';

describe('Admin UseCases', (): void => {
  it('CreateMemberUseCase validates credentials and delegates to IMemberRepository', async (): Promise<void> => {
    const createMemberMock = vi.fn(
      async (params: { email: string; password: string; displayName: string }) =>
        new MemberEntity({
          uid: 'uid-123',
          email: params.email,
          displayName: params.displayName,
        }),
    );
    const repo: IMemberRepository = { createMember: createMemberMock };
    const useCase = new CreateMemberUseCase(repo);

    await expect(
      useCase.execute({ email: 'invalido', password: '123456', requestedByUid: 'admin-1' }),
    ).rejects.toThrow('Informe um endereço de e-mail válido.');

    await expect(
      useCase.execute({ email: 'membro@ibr.org', password: '123', requestedByUid: 'admin-1' }),
    ).rejects.toThrow('A senha deve possuir no mínimo 6 caracteres.');

    const output = await useCase.execute({
      email: '  Membro@IBR.org ',
      password: 'secretPassword',
      displayName: 'João Músico',
      requestedByUid: 'admin-1',
    });

    expect(output).toEqual({
      uid: 'uid-123',
      email: 'membro@ibr.org',
      displayName: 'João Músico',
    });
    expect(createMemberMock).toHaveBeenCalledTimes(1);
  });

  it('CrawlSongUseCase selects matching crawler by hostname and rejects unknown domains', async (): Promise<void> => {
    const ccCrawler: ISongCrawler = {
      canHandle: (host: string): boolean => host.includes('cifraclub'),
      crawl: vi.fn(async (url: string) => ({
        source: 'cifraclub' as const,
        title: 'Digno é o Senhor',
        key: 'G',
        stanzas: [{ type: 'verse' as const, lines: ['[G]Graças eu Te dou'] }],
        chordsUrl: url,
      })),
    };

    const bananaCrawler: ISongCrawler = {
      canHandle: (host: string): boolean => host.includes('bananacifras'),
      crawl: vi.fn(async (url: string) => ({
        source: 'bananacifras' as const,
        title: 'A Ele a Glória',
        key: 'Em',
        stanzas: [{ type: 'chorus' as const, lines: ['[Em]A Ele a glória'] }],
        chordsUrl: url,
      })),
    };

    const useCase = new CrawlSongUseCase([ccCrawler, bananaCrawler]);

    const ccResult = await useCase.execute({
      url: 'https://www.cifraclub.com.br/aline-barros/digno/',
      requestedByUid: 'admin-1',
    });
    expect(ccResult.source).toBe('cifraclub');

    const bananaResult = await useCase.execute({
      url: 'https://www.bananacifras.com/cifra/diante-do-trono/a-ele-a-gloria',
      requestedByUid: 'admin-1',
    });
    expect(bananaResult.source).toBe('bananacifras');

    await expect(
      useCase.execute({ url: 'https://www.youtube.com/watch?v=123', requestedByUid: 'admin-1' }),
    ).rejects.toThrow('Fonte não suportada');
  });

  it('SaveSongUseCase sanitizes stanzas and persists via ISongRepository', async (): Promise<void> => {
    const saveMock = vi.fn(async (song: SongEntity) => song);
    const repo: ISongRepository = {
      save: saveMock,
      findByCode: vi.fn(async () => null),
    };

    const useCase = new SaveSongUseCase(repo);

    const saved = await useCase.execute({
      code: ' 200 ',
      title: ' Novo Louvor - IBR ',
      key: ' D ',
      stanzas: [{ type: 'verse', lines: ['  [D]Linha 1  ', ''] }],
      chordsUrl: ' https://www.cifraclub.com.br/ibr/novo/ ',
      mediaUrl: '',
      requestedByUid: 'admin-1',
    });

    expect(saved.code).toBe('200');
    expect(saved.title).toBe('Novo Louvor - IBR');
    expect(saved.key).toBe('D');
    expect(saved.stanzas).toEqual([{ type: 'verse', lines: ['[D]Linha 1'] }]);
    expect(saveMock).toHaveBeenCalledTimes(1);
  });

  it('CreateServiceUseCase saves raw textarea content and rejects empty submissions', async (): Promise<void> => {
    const createMock = vi.fn(
      async (entity: ServiceEntity) =>
        new ServiceEntity({
          id: 'srv-99',
          date: entity.date,
          content: entity.content,
          createdAt: entity.createdAt,
          createdBy: entity.createdBy,
        }),
    );
    const repo: IServiceRepository = { create: createMock };
    const useCase = new CreateServiceUseCase(repo);

    await expect(
      useCase.execute({ content: '   ', requestedByUid: 'admin-1' }),
    ).rejects.toThrow('O conteúdo do culto não pode estar vazio.');

    const created = await useCase.execute({
      content: '1 - Digno é o Senhor\n4 - A Ele a Glória',
      requestedByUid: 'admin-1',
    });

    expect(created.id).toBe('srv-99');
    expect(created.content).toBe('1 - Digno é o Senhor\n4 - A Ele a Glória');
    expect(createMock).toHaveBeenCalledTimes(1);
  });
});
