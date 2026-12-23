import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import { deleteDoc, doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { readFileSync } from 'fs';
import { afterAll, beforeAll, beforeEach, test } from 'vitest';

let env: RulesTestEnvironment;

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-test',
    firestore: {
      rules: readFileSync('firestore.rules', 'utf8'),
      host: '127.0.0.1',
      port: 8080,
    },
  });
});

afterAll(() => env.cleanup());
beforeEach(() => env.clearFirestore());

// Seed data bypassing rules (like the Admin SDK would)
async function seed() {
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await setDoc(doc(db, 'config/allWords'), { list: ['secret'] });
    await setDoc(doc(db, 'config/answers'), { list: ['secret'] });
    await setDoc(doc(db, 'games/g1'), { gameStatus: 'in_progress' });
    await setDoc(doc(db, 'gameSecrets/g1'), { correctWord: 'secret' });
  });
}

const clientDb = () => env.unauthenticatedContext().firestore();

test('client can read a game', async () => {
  await seed();
  await assertSucceeds(getDoc(doc(clientDb(), 'games/g1')));
});

test('client cannot read gameSecrets', async () => {
  await seed();
  await assertFails(getDoc(doc(clientDb(), 'gameSecrets/g1')));
});

test('client cannot read config', async () => {
  await seed();
  await assertFails(getDoc(doc(clientDb(), 'config/main')));
});

test('client cannot create a game', async () => {
  await assertFails(setDoc(doc(clientDb(), 'games/g2'), { gameStatus: 'active' }));
});

// todo: Add rules for surrendering the game and move updating gameResult to cloud

test('client can surrender an active game', async () => {
  await seed();
  await assertSucceeds(updateDoc(doc(clientDb(), 'games/g1'), { gameStatus: 'finished' }));
});

test('client cannot delete a game', async () => {
  await seed();
  await assertFails(deleteDoc(doc(clientDb(), 'games/g1')));
});

test('client cannot write gameSecrets or config', async () => {
  await assertFails(setDoc(doc(clientDb(), 'gameSecrets/g2'), { list: ['x'] }));
  await assertFails(setDoc(doc(clientDb(), 'config/answers'), { list: ['x'] }));
  await assertFails(setDoc(doc(clientDb(), 'config/allWords'), { list: ['x'] }));
});
