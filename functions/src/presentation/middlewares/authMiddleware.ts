import type { NextFunction, Request, Response } from 'express';
import { getAdminAuth } from '../../infrastructure/firebaseAdmin';

export interface AuthenticatedUserDTO {
  uid: string;
  email: string;
}

export type TokenVerifier = (token: string) => Promise<AuthenticatedUserDTO>;

export interface AuthenticatedRequest extends Request {
  authUser?: AuthenticatedUserDTO;
}

async function defaultTokenVerifier(token: string): Promise<AuthenticatedUserDTO> {
  const decoded = await getAdminAuth().verifyIdToken(token);
  return {
    uid: decoded.uid,
    email: decoded.email ?? '',
  };
}

export function createAuthMiddleware(verifier: TokenVerifier = defaultTokenVerifier) {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    const authHeader: string | undefined = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({
        error: {
          code: 'UNAUTHORIZED',
          message: 'Autenticação obrigatória.',
        },
      });
      return;
    }

    const idToken: string = authHeader.slice('Bearer '.length).trim();
    if (!idToken) {
      res.status(401).json({
        error: {
          code: 'UNAUTHORIZED',
          message: 'Token de autenticação ausente.',
        },
      });
      return;
    }

    try {
      req.authUser = await verifier(idToken);
      next();
    } catch {
      res.status(401).json({
        error: {
          code: 'UNAUTHORIZED',
          message: 'Sessão inválida ou expirada. Faça login novamente.',
        },
      });
    }
  };
}
