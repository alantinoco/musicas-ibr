import { initializeApp, type FirebaseApp } from 'firebase/app';
import { getFirestore, type Firestore } from 'firebase/firestore';

export interface FirebaseEnvConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
}

const envConfig: FirebaseEnvConfig = {
  apiKey: (import.meta.env.VITE_FIREBASE_API_KEY as string | undefined) ?? '',
  authDomain: (import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined) ?? '',
  projectId: (import.meta.env.VITE_FIREBASE_PROJECT_ID as string | undefined) ?? '',
  storageBucket: (import.meta.env.VITE_FIREBASE_STORAGE_BUCKET as string | undefined) ?? '',
  messagingSenderId: (import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID as string | undefined) ?? '',
  appId: (import.meta.env.VITE_FIREBASE_APP_ID as string | undefined) ?? '',
};

export function isFirebaseConfigured(): boolean {
  return Boolean(envConfig.apiKey && envConfig.projectId && envConfig.appId);
}

let cachedDb: Firestore | null = null;

// Lazy initialization ensures missing env vars produce a controlled UI error state instead of crashing module boot.
export function getFirestoreDb(): Firestore {
  if (!isFirebaseConfigured()) {
    throw new Error('Configuração do Firebase ausente. Verifique as variáveis VITE_FIREBASE_*.');
  }
  if (!cachedDb) {
    const app: FirebaseApp = initializeApp(envConfig);
    cachedDb = getFirestore(app);
  }
  return cachedDb;
}
