import { initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';

const WORD_PATTERN = /^[A-ZĄĆĘŁŃÓŚŹŻ]{5}$/; // exactly 5 letters, Polish ones included
const MAX_LIST_BYTES = 1_000_000; // Firestore document limit is 1 MiB

const { values: args } = parseArgs({
  options: {
    test: { type: 'boolean' },
    file: { type: 'boolean' },
    prod: { type: 'boolean' },
    project: { type: 'string' },
  },
});

function configureTarget(): string {
  const useEmulator = process.env.VITE_USE_FIREBASE_EMULATOR === 'true';

  if (args.prod) {
    if (useEmulator || process.env.FIRESTORE_EMULATOR_HOST) {
      throw new Error('--prod used, but the emulator is configured in this shell');
    }
    if (args.test) throw new Error('Test words cannot be seeded to production');
    // No fallback to env variables: the production target must be typed explicitly
    if (!args.project) throw new Error('--prod requires --project <id>');
    return args.project;
  }

  if (useEmulator) {
    const host = process.env.VITE_FIREBASE_EMULATOR_HOST ?? '127.0.0.1';
    const port = process.env.VITE_FIREBASE_FIRESTORE_EMULATOR_PORT ?? '8080';
    process.env.FIRESTORE_EMULATOR_HOST ??= `${host}:${port}`;
  }
  if (!process.env.FIRESTORE_EMULATOR_HOST) {
    throw new Error('No emulator configured. Use --prod to seed a real project');
  }

  const projectId = args.project ?? process.env.GCLOUD_PROJECT;
  if (!projectId) throw new Error('Pass --project <id> (or run inside emulators:exec)');
  return projectId;
}

function readWords(path: string): string[] {
  const words: string[] = [];
  const invalid: string[] = [];

  readFileSync(path, 'utf8')
    .split(/\r?\n/)
    .forEach((line, index) => {
      const word = line.trim().normalize('NFC').toUpperCase();
      if (!word) return;
      if (WORD_PATTERN.test(word)) words.push(word);
      else invalid.push(`line ${index + 1}: "${word}"`);
    });

  if (invalid.length) {
    throw new Error(
      `${path} has ${invalid.length} invalid words:\n${invalid.slice(0, 10).join('\n')}`,
    );
  }
  if (!words.length) throw new Error(`${path} has no words`);

  return [...new Set(words)];
}

// Firestore counts a string as its UTF-8 bytes + 1
function assertFits(name: string, words: string[]) {
  const bytes = words.reduce((sum, w) => sum + Buffer.byteLength(w, 'utf8') + 1, 0);
  console.log(`${name}: ${words.length} words, ~${Math.ceil(bytes / 1024)} KiB`);
  if (bytes > MAX_LIST_BYTES) throw new Error(`${name} is too big for one document`);
}

function loadWords() {
  if (args.test === args.file) throw new Error('Use exactly one of --test or --file');

  if (args.test) {
    const answers = ['LALKA', 'HOTEL', 'FLESZ'];
    const words = ['LALKA', 'HOTEL', 'FLESZ', 'KOTEK'];
    return { answers: answers, allWords: words };
  }

  const answers = readWords('assets/answers.txt');
  // Guarantee that every winning word is also an allowed guess
  const allWords = [...new Set([...readWords('assets/all_words.txt'), ...answers])];
  return { answers, allWords };
}

async function seed() {
  const projectId = configureTarget();
  const { answers, allWords } = loadWords();

  assertFits('config/answers', answers);
  assertFits('config/allWords', allWords);

  const db = getFirestore(initializeApp({ projectId }));
  const seededAt = new Date();

  console.log(`Seeding ${args.prod ? 'PRODUCTION' : 'emulator'} project ${projectId}`);

  // A batch writes both documents or neither
  await db
    .batch()
    .set(db.doc('config/answers'), { list: answers, seededAt })
    .set(db.doc('config/allWords'), { list: allWords, seededAt })
    .commit();

  console.log('Done');
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
