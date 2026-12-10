import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { MemberEntity } from '../domain/entities/MemberEntity';
import { ServiceEntity } from '../domain/entities/ServiceEntity';
import { SongEntity } from '../domain/entities/SongEntity';
import { createHttpApp } from '../presentation/httpApp';
import { CrawlSongUseCase } from '../usecases/CrawlSongUseCase';
import { CreateMemberUseCase } from '../usecases/CreateMemberUseCase';
import { CreateServiceUseCase } from '../usecases/CreateServiceUseCase';
import { SaveSongUseCase } from '../usecases/SaveSongUseCase';

describe('Admin HTTP Endpoints & Auth Middleware', (): void => {
  let server: Server;
  let baseUrl = '';

  beforeAll(async (): Promise<void> => {
    const app = createHttpApp({
      tokenVerifier: async (token: string) => {
        if (token === 'valid-admin-token') {
          return { uid: 'admin-uid-1', email: 'admin@ibr.org' };
        }
        throw new Error('Invalid token');
      },
      useCases: {
        createMemberUseCase: new CreateMemberUseCase({
          createMember: vi.fn(
            async (params) =>
              new MemberEntity({
                uid: 'new-uid',
                email: params.email,
                displayName: params.displayName,
              }),
          ),
        }),
        crawlSongUseCase: new CrawlSongUseCase([
          {
            canHandle: (host: string): boolean => host.includes('cifraclub'),
            crawl: vi.fn(async (url: string) => ({
              source: 'cifraclub' as const,
              title: 'Louvor Importado',
              key: 'C',
              stanzas: [{ type: 'verse' as const, lines: ['[C]Aleluia'] }],
              chordsUrl: url,
            })),
          },
        ]),
        saveSongUseCase: new SaveSongUseCase({
          save: vi.fn(async (song: SongEntity) => song),
          findByCode: vi.fn(async () => null),
        }),
        createServiceUseCase: new CreateServiceUseCase({
          create: vi.fn(
            async (service: ServiceEntity) =>
              new ServiceEntity({
                id: 'service-1',
                date: service.date,
                content: service.content,
                createdAt: service.createdAt,
                createdBy: service.createdBy,
              }),
          ),
        }),
      },
    });

    server = createServer(app);
    await new Promise<void>((resolve) => {
      server.listen(0, '127.0.0.1', () => resolve());
    });
    const address = server.address() as AddressInfo;
    baseUrl = `http://127.0.0.1:${address.port}`;
  });

  afterAll(async (): Promise<void> => {
    await new Promise<void>((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
  });

  it('rejects requests without a valid Bearer token with 401', async (): Promise<void> => {
    const noAuthRes = await fetch(`${baseUrl}/api/admin/services`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: 'Culto Domingo' }),
    });
    expect(noAuthRes.status).toBe(401);

    const badTokenRes = await fetch(`${baseUrl}/api/admin/services`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer wrong-token',
      },
      body: JSON.stringify({ content: 'Culto Domingo' }),
    });
    expect(badTokenRes.status).toBe(401);
  });

  it('executes all 4 authenticated admin endpoints successfully', async (): Promise<void> => {
    const authHeaders = {
      'Content-Type': 'application/json',
      Authorization: 'Bearer valid-admin-token',
    };

    const memberRes = await fetch(`${baseUrl}/api/admin/members`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        email: 'novo@ibr.org',
        password: 'password123',
        displayName: 'Novo Membro',
      }),
    });
    expect(memberRes.status).toBe(201);
    const memberJson = (await memberRes.json()) as { data: { uid: string; email: string } };
    expect(memberJson.data.email).toBe('novo@ibr.org');

    const crawlRes = await fetch(`${baseUrl}/api/admin/songs/crawl`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ url: 'https://www.cifraclub.com.br/ibr/louvor/' }),
    });
    expect(crawlRes.status).toBe(200);
    const crawlJson = (await crawlRes.json()) as { data: { title: string; key: string } };
    expect(crawlJson.data.title).toBe('Louvor Importado');

    const saveSongRes = await fetch(`${baseUrl}/api/admin/songs`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        code: '201',
        title: 'Louvor Importado',
        key: 'C',
        stanzas: [{ type: 'verse', lines: ['[C]Aleluia'] }],
        chordsUrl: 'https://www.cifraclub.com.br/ibr/louvor/',
        mediaUrl: '',
      }),
    });
    expect(saveSongRes.status).toBe(200);

    const createServiceRes = await fetch(`${baseUrl}/api/admin/services`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ content: 'Ordem do Culto de Domingo\n1 - Digno é o Senhor' }),
    });
    expect(createServiceRes.status).toBe(201);
    const serviceJson = (await createServiceRes.json()) as { data: { id: string; content: string } };
    expect(serviceJson.data.id).toBe('service-1');
  });
});
