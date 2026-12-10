import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from 'firebase/auth';
import { getFirebaseAuth } from '../lib/firebase';
import type { AuthSessionDTO, LoginCredentialsDTO } from '../types/models';

function mapFirebaseUser(user: User): AuthSessionDTO {
  return {
    uid: user.uid,
    email: user.email ?? '',
    displayName: user.displayName ?? '',
  };
}

function mapFirebaseAuthError(error: unknown): Error {
  const code: string =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code: unknown }).code)
      : '';

  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-email':
      return new Error('E-mail ou senha inválidos.');
    case 'auth/too-many-requests':
      return new Error('Muitas tentativas falhas. Aguarde alguns instantes e tente novamente.');
    default:
      return error instanceof Error
        ? error
        : new Error('Não foi possível autenticar. Verifique sua conexão.');
  }
}

export async function signInWithEmail(credentials: LoginCredentialsDTO): Promise<AuthSessionDTO> {
  try {
    const auth = getFirebaseAuth();
    const result = await signInWithEmailAndPassword(
      auth,
      credentials.email.trim(),
      credentials.password,
    );
    return mapFirebaseUser(result.user);
  } catch (error: unknown) {
    throw mapFirebaseAuthError(error);
  }
}

export async function signOutUser(): Promise<void> {
  const auth = getFirebaseAuth();
  await signOut(auth);
}

export function subscribeToAuthChanges(
  listener: (session: AuthSessionDTO | null) => void,
): () => void {
  const auth = getFirebaseAuth();
  return onAuthStateChanged(auth, (user: User | null): void => {
    listener(user ? mapFirebaseUser(user) : null);
  });
}

export async function getCurrentIdToken(): Promise<string> {
  const auth = getFirebaseAuth();
  const currentUser: User | null = auth.currentUser;
  if (!currentUser) {
    throw new Error('Sessão expirada. Faça login novamente.');
  }
  return currentUser.getIdToken();
}
