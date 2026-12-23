import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';

const host = process.env.VITE_FIREBASE_EMULATOR_HOST ?? '127.0.0.1';
const port = process.env.VITE_FIREBASE_FIRESTORE_EMULATOR_PORT ?? '8080';

if (process.env.VITE_USE_FIREBASE_EMULATOR === 'true') {
  process.env.FIRESTORE_EMULATOR_HOST ??= `${host}:${port}`;
} else if (!process.env.FIRESTORE_EMULATOR_HOST) {
  // todo: Add production seed
  throw new Error('Refusing to seed: no emulator configured (production seed not implemented)');
}

const { values: args } = parseArgs({
  options: {
    test: { type: 'boolean' },
    file: { type: 'boolean' },
    project: { type: 'string' },
  },
});

// todo: Validate words file (5 letters and non empty)
function readWords(path: string): string[] {
  const all = readFileSync(path, 'utf8')
    .split(/\r?\n/)
    .map((w) => w.trim().toUpperCase())
    .filter(Boolean);

  return [...new Set(all)];
}

async function seed() {
  let answers: string[];
  let allWords: string[];

  if (args.test) {
    answers = ['LALKA', 'HOTEL', 'FLESZ'];
    allWords = answers;
  } else if (args.file) {
    answers = readWords('assets/answers.txt');
    allWords = readWords('assets/all_words.txt');

    // Guarantee that winning word is in all words:
    allWords = [...new Set([...allWords, ...answers])];
  } else {
    throw new Error('Use --test or --file flag');
  }

  const projectId = args.project ?? process.env.GCLOUD_PROJECT;
  if (!projectId) throw new Error('Pass --project <id> (or run inside emulators:exec)');

  const app = getApps().length ? getApp() : initializeApp({ projectId });
  const db = getFirestore(app);

  const answersRef = db.doc('config/answers');
  const allWordsRef = db.doc('config/allWords');

  // todo: check answers and allWords length to not exceed limit

  await answersRef.set({ list: answers, seededAt: new Date() });
  await allWordsRef.set({ list: allWords, seededAt: new Date() });

  console.log(`Seeded ${answers.length} words to config/answers`);
  console.log(`Seeded ${allWords.length} words to config/allWords`);
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
