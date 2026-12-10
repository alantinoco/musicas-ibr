import { onRequest } from 'firebase-functions/v2/https';
import { BananaCifrasCrawler } from './infrastructure/crawlers/BananaCifrasCrawler';
import { CifraClubCrawler } from './infrastructure/crawlers/CifraClubCrawler';
import { FirebaseAuthMemberRepository } from './infrastructure/repositories/FirebaseAuthMemberRepository';
import { FirestoreServiceRepository } from './infrastructure/repositories/FirestoreServiceRepository';
import { FirestoreSongRepository } from './infrastructure/repositories/FirestoreSongRepository';
import { createHttpApp } from './presentation/httpApp';
import { CrawlSongUseCase } from './usecases/CrawlSongUseCase';
import { CreateMemberUseCase } from './usecases/CreateMemberUseCase';
import { CreateServiceUseCase } from './usecases/CreateServiceUseCase';
import { SaveSongUseCase } from './usecases/SaveSongUseCase';

export function buildDefaultApp() {
  const memberRepository = new FirebaseAuthMemberRepository();
  const songRepository = new FirestoreSongRepository();
  const serviceRepository = new FirestoreServiceRepository();
  const crawlers = [new CifraClubCrawler(), new BananaCifrasCrawler()];

  return createHttpApp({
    useCases: {
      createMemberUseCase: new CreateMemberUseCase(memberRepository),
      crawlSongUseCase: new CrawlSongUseCase(crawlers),
      saveSongUseCase: new SaveSongUseCase(songRepository),
      createServiceUseCase: new CreateServiceUseCase(serviceRepository),
    },
  });
}

export const api = onRequest(
  { region: 'southamerica-east1', cors: true, invoker: 'public' },
  buildDefaultApp(),
);
