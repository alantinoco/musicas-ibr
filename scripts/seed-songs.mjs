import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { applicationDefault, cert, initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const MAX_BATCH_SIZE = 500;
const songsFilePath = resolve(__dirname, '../songs.json');
const rootKeyPath = resolve(__dirname, '../serviceAccountKey.json');
const localKeyPath = resolve(__dirname, './serviceAccountKey.json');

function resolveCredential() {
  if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    console.log('[seed-songs] Usando credencial de GOOGLE_APPLICATION_CREDENTIALS.');
    return applicationDefault();
  }

  const keyFilePath = existsSync(rootKeyPath)
    ? rootKeyPath
    : existsSync(localKeyPath)
      ? localKeyPath
      : null;

  if (keyFilePath) {
    console.log(`[seed-songs] Usando arquivo de credencial: ${keyFilePath}`);
    const serviceAccount = JSON.parse(readFileSync(keyFilePath, 'utf-8'));
    return cert(serviceAccount);
  }

  throw new Error(
    'Credencial do Firebase Admin não encontrada. Defina GOOGLE_APPLICATION_CREDENTIALS ou adicione serviceAccountKey.json.',
  );
}

function mapRawSongToDocument(item) {
  const docId = String(item.id ?? '').trim();
  if (!docId) {
    throw new Error(`Item sem id válido em songs.json: ${JSON.stringify(item)}`);
  }

  return {
    docId,
    payload: {
      code: docId,
      title: typeof item.title === 'string' ? item.title : '',
      lyrics: typeof item.lyrics === 'string' ? item.lyrics : '',
      chordsUrl: item.chords || '',
      mediaUrl: item.media || '',
    },
  };
}

async function seedSongs() {
  if (!existsSync(songsFilePath)) {
    throw new Error(`Arquivo songs.json não encontrado em: ${songsFilePath}`);
  }

  const rawContent = readFileSync(songsFilePath, 'utf-8');
  const rawSongs = JSON.parse(rawContent);

  if (!Array.isArray(rawSongs)) {
    throw new Error('O conteúdo de songs.json deve ser um array JSON.');
  }

  initializeApp({
    credential: resolveCredential(),
  });

  const db = getFirestore();
  const mappedSongs = rawSongs.map(mapRawSongToDocument);
  const totalSongs = mappedSongs.length;

  console.log(`[seed-songs] Iniciando importação de ${totalSongs} louvores...`);

  let importedCount = 0;

  for (let start = 0; start < totalSongs; start += MAX_BATCH_SIZE) {
    const chunk = mappedSongs.slice(start, start + MAX_BATCH_SIZE);
    const batch = db.batch();

    for (const song of chunk) {
      const docRef = db.collection('songs').doc(song.docId);
      batch.set(docRef, song.payload);
    }

    await batch.commit();
    importedCount += chunk.length;
    console.log(`[seed-songs] Progresso: ${importedCount}/${totalSongs} louvores gravados.`);
  }

  console.log(`[seed-songs] Concluído com sucesso! Total importado: ${importedCount} louvores.`);
}

seedSongs().catch((error) => {
  console.error('[seed-songs] Erro durante a importação:', error.message || error);
  process.exit(1);
});
