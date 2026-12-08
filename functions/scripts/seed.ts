import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';

const host = process.env.VITE_FIREBASE_EMULATOR_HOST ?? '127.0.0.1';
const port = process.env.VITE_FIREBASE_FIRESTORE_EMULATOR_PORT ?? '8080';
process.env.FIRESTORE_EMULATOR_HOST ??= `${host}:${port}`;

const { values: args } = parseArgs({
  options: {
    test: { type: 'boolean' }, // 3 words, for e2e/CI
    file: { type: 'string' }, // words file
    project: { type: 'string' },
  },
});

function readWords(path: string): string[] {
  const all = readFileSync(path, 'utf8')
    .split(/\r?\n/)
    .map((w) => w.trim().toUpperCase())
    .filter(Boolean);

  return [...new Set(all)];
}

async function seed() {
  let list: string[];
  if (args.test) {
    list = ['LALKA', 'HOTEL', 'FLESZ'];
  } else if (args.file) {
    list = readWords(args.file);
  } else {
    throw new Error('Use --test or --file <path>');
  }

  const projectId = args.project ?? process.env.GCLOUD_PROJECT;
  if (!projectId) throw new Error('Pass --project <id> (or run inside emulators:exec)');

  const app = getApps().length ? getApp() : initializeApp({ projectId });
  const db = getFirestore(app);

  const ref = db.doc('config/words');
  await ref.set({ list, seededAt: new Date() });
  console.log(`Seeded ${list.length} words to config/words`);
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
