import type { Auth, UserRecord } from 'firebase-admin/auth';
import { MemberEntity } from '../../domain/entities/MemberEntity';
import { DomainError } from '../../domain/errors/DomainError';
import type {
  CreateAuthUserParamsDTO,
  IMemberRepository,
} from '../../domain/interfaces/IMemberRepository';
import { getAdminAuth } from '../firebaseAdmin';

export class FirebaseAuthMemberRepository implements IMemberRepository {
  private readonly auth: Auth;

  public constructor(auth?: Auth) {
    this.auth = auth ?? getAdminAuth();
  }

  public async createMember(params: CreateAuthUserParamsDTO): Promise<MemberEntity> {
    try {
      const userRecord: UserRecord = await this.auth.createUser({
        email: params.email,
        password: params.password,
        displayName: params.displayName || undefined,
      });

      return new MemberEntity({
        uid: userRecord.uid,
        email: userRecord.email ?? params.email,
        displayName: userRecord.displayName ?? params.displayName,
      });
    } catch (error: unknown) {
      const firebaseCode: string =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code: unknown }).code)
          : '';

      if (firebaseCode === 'auth/email-already-exists') {
        throw new DomainError('CONFLICT', 'Já existe um membro cadastrado com este e-mail.', 409);
      }
      if (firebaseCode === 'auth/invalid-email') {
        throw new DomainError('VALIDATION_ERROR', 'O endereço de e-mail informado é inválido.', 400);
      }
      if (firebaseCode === 'auth/invalid-password' || firebaseCode === 'auth/weak-password') {
        throw new DomainError(
          'VALIDATION_ERROR',
          'A senha deve ter pelo menos 6 caracteres.',
          400,
        );
      }

      throw error;
    }
  }
}
