import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { cert, getApps, initializeApp, type App, type ServiceAccount } from 'firebase-admin/app';
import { getAuth, type Auth } from 'firebase-admin/auth';
import { getFirestore, type Firestore } from 'firebase-admin/firestore';

function initFirebaseAdminApp(): App {
  const existingApps: App[] = getApps();
  if (existingApps.length > 0) {
    return existingApps[0];
  }

  // In local development, auto-discover the service account key inside ../scripts if present
  if (!process.env.GOOGLE_APPLICATION_CREDENTIALS && !process.env.K_SERVICE) {
    const scriptsDir: string = resolve(__dirname, '../../../scripts');
    if (existsSync(scriptsDir)) {
      const keyFile: string | undefined = readdirSync(scriptsDir).find(
        (fileName: string): boolean =>
          fileName.includes('firebase-adminsdk') && fileName.endsWith('.json'),
      );
      if (keyFile) {
        const parsed = JSON.parse(readFileSync(resolve(scriptsDir, keyFile), 'utf-8')) as ServiceAccount;
        return initializeApp({ credential: cert(parsed) });
      }
    }
  }

  return initializeApp();
}

export function getAdminAuth(): Auth {
  return getAuth(initFirebaseAdminApp());
}

export function getAdminFirestore(): Firestore {
  return getFirestore(initFirebaseAdminApp());
}
