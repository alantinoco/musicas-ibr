import express, { type Express, type Request, type Response } from 'express';
import { AdminController, type AdminUseCasesDTO } from './controllers/AdminController';
import { createAuthMiddleware, type AuthenticatedRequest, type TokenVerifier } from './middlewares/authMiddleware';

export interface HttpAppDependenciesDTO {
  useCases: AdminUseCasesDTO;
  tokenVerifier?: TokenVerifier;
}

export function createHttpApp(deps: HttpAppDependenciesDTO): Express {
  const app: Express = express();
  app.use(express.json({ limit: '1mb' }));

  const authMiddleware = createAuthMiddleware(deps.tokenVerifier);
  const adminController = new AdminController(deps.useCases);

  const router = express.Router();

  router.post('/members', authMiddleware, (req: Request, res: Response): void => {
    void adminController.createMember(req as AuthenticatedRequest, res);
  });

  router.post('/songs/crawl', authMiddleware, (req: Request, res: Response): void => {
    void adminController.crawlSong(req as AuthenticatedRequest, res);
  });

  router.post('/songs', authMiddleware, (req: Request, res: Response): void => {
    void adminController.saveSong(req as AuthenticatedRequest, res);
  });

  router.post('/services', authMiddleware, (req: Request, res: Response): void => {
    void adminController.createService(req as AuthenticatedRequest, res);
  });

  // Mount under both /api/admin (Firebase Hosting rewrite) and /admin (direct function URL)
  app.use('/api/admin', router);
  app.use('/admin', router);

  return app;
}
