import { MAX_GUESSES, WORD_LENGTH } from '../../src/constants';
import { AVAILABLE_WORDS, WRONG_WORD } from '../support/constants';
import {
  currentGuess,
  guessCount,
  key,
  keyboard,
  patchStore,
  persistedState,
  playerBoard,
  pressBackspace,
  pressEnter,
  STORAGE_KEY,
  storeValue,
  surrender,
  typeWord,
} from '../support/helpers';
import { sel } from '../support/selectors';

const NOT_A_WORD = 'QQQQQ';
const TIMEOUT = { timeout: 15_000 };

const submit = (word: string) => {
  typeWord(word);
  pressEnter();
};

/** Submits a word and waits until the backend has accepted it. */
const submitAccepted = (word: string, expectedCount: number) => {
  submit(word);
  // keys are disabled while submitting, and stay disabled once the game ends
  storeValue((s) => s.isSubmittingGuess).should('eq', false);
  cy.get(sel.row, TIMEOUT)
    .eq(expectedCount - 1)
    .should('contain.text', word[0]);
  guessCount().should('eq', expectedCount);
};

/** The answer is unknown during the game, so try every seeded answer. */
const guessTheWord = (index = 0) => {
  submitAccepted(AVAILABLE_WORDS[index], index + 1);
  storeValue((s) => s.gameStatus).then((status) => {
    if (status !== 'finished' && index + 1 < AVAILABLE_WORDS.length) {
      guessTheWord(index + 1);
    }
  });
};

const shouldShowResult = (title: 'Wygrana' | 'Przegrana') => {
  cy.contains(title, TIMEOUT).should('be.visible');
  storeValue((s) => s.correctWord)
    .should('not.eq', '')
    .then((word) => {
      cy.contains(new RegExp(String(word), 'i')).should('be.visible');
    });
};

const expectNewGame = () => {
  cy.get(sel.createGameDialog, TIMEOUT).should('not.exist');
  storeValue((s) => s.gameStatus).should('not.eq', 'finished');
  key('A', TIMEOUT).should('be.enabled');
  guessCount().should('eq', 0);
};

// "Zagraj ponownie" starts the next game right away
const playAgain = () => {
  cy.contains('button', 'Zagraj ponownie').click();
  expectNewGame();
};

const cellColor = (row: number) =>
  playerBoard().find(sel.row).eq(row).find(sel.gridCell).first().invoke('css', 'background-color');

describe('Scenarios - loading and creating', () => {
  it('shows a load error for a saved game id that does not exist', () => {
    let sawStaleData = false;

    cy.createSoloGame();
    submitAccepted(WRONG_WORD, 1);

    persistedState().then((persisted) => {
      const broken = { ...persisted, state: { ...persisted.state, gameId: 'does-not-exist' } };

      cy.visit('/', {
        onBeforeLoad(win) {
          win.localStorage.setItem(STORAGE_KEY, JSON.stringify(broken));

          // records any letter that appears on the board, even for one frame
          new win.MutationObserver(() => {
            const cells = win.document.querySelectorAll(sel.gridCell);
            if ([...cells].some((cell) => cell.textContent?.trim())) sawStaleData = true;
          }).observe(win.document, { subtree: true, childList: true, characterData: true });
        },
      });
    });

    cy.get(sel.toaster, TIMEOUT)
      .should('contain.text', 'Nie udało się wczytać gry.')
      .and('contain.text', 'Proszę zakończyć grę i stworzyć nową lub odświeżyć stronę.');
    cy.then(() => expect(sawStaleData, 'stale letters shown').to.eq(false));

    // the way out the toast suggests: end the game, then create a new one
    surrender();
    cy.get(sel.surrenderDialog).contains('button', 'Tak').click();
    cy.get(sel.createGameBtnSolo, TIMEOUT).click();
    expectNewGame();
  });

  // Simulates the failure in the store; the emulator data is left untouched.
  it('recovers when a game cannot be created', () => {
    cy.visit('/');
    patchStore({ createGame: () => Promise.reject(new Error('no answers list')) });

    cy.get(sel.createGameBtnSolo).click();
    cy.get(sel.errorAlert).should('contain.text', 'Nie udało się stworzyć gry');

    cy.reload();
    cy.get(sel.errorAlert).should('not.exist');
    cy.get(sel.createGameBtnSolo).should('be.enabled');
  });

  it('shows an empty board and the keyboard after creating a game', () => {
    cy.createSoloGame();

    keyboard().should('be.visible');
    playerBoard()
      .find(sel.gridCell)
      .should('have.length', MAX_GUESSES * WORD_LENGTH);
    playerBoard().invoke('text').invoke('trim').should('eq', '');
  });
});

describe('Scenarios - guessing', () => {
  beforeEach(() => {
    cy.createSoloGame();
  });

  it('rejects a word that is not in the dictionary and allows another guess', () => {
    submit(NOT_A_WORD);

    cy.contains('Podane słowo nie znajduje się w naszym słowniku.', TIMEOUT).should('be.visible');
    guessCount().should('eq', 0);

    key('Backspace').should('be.enabled');
    for (let i = 0; i < WORD_LENGTH; i++) pressBackspace();
    currentGuess().should('eq', '');

    submitAccepted(WRONG_WORD, 1);
  });

  it('colors the board and the keyboard for a valid word', () => {
    key(WRONG_WORD[0]).invoke('attr', 'aria-label').as('labelBefore', { type: 'static' });

    submitAccepted(WRONG_WORD, 1);

    playerBoard().find(sel.row).first().should('contain.text', WRONG_WORD[0]);
    cellColor(1).then((emptyColor) => {
      cellColor(0).should('not.eq', emptyColor);
    });
    cy.get<string>('@labelBefore').then((before) => {
      key(WRONG_WORD[0]).invoke('attr', 'aria-label').should('not.eq', before);
    });
  });

  it('does not submit a word shorter than the word length', () => {
    const shortWord = WRONG_WORD.slice(0, WORD_LENGTH - 1);
    key(shortWord[0]).invoke('attr', 'aria-label').as('labelBefore', { type: 'static' });

    submit(shortWord);

    guessCount().should('eq', 0);
    currentGuess().should('eq', shortWord);
    cy.get<string>('@labelBefore').then((before) => {
      key(shortWord[0]).should('have.attr', 'aria-label', before);
    });
  });

  it('shows the loss after the last wrong guess, keeps it on reload, and restarts', () => {
    for (let i = 1; i <= MAX_GUESSES; i++) submitAccepted(WRONG_WORD, i);

    shouldShowResult('Przegrana');
    cy.reload();
    shouldShowResult('Przegrana');
    playAgain();
  });

  it('shows the win, keeps it on reload, and restarts', () => {
    guessTheWord();

    shouldShowResult('Wygrana');
    cy.reload();
    shouldShowResult('Wygrana');
    playAgain();
  });
});

describe('Scenarios - surrendering', () => {
  beforeEach(() => {
    cy.createSoloGame();
  });

  it('shows the word and the loss, then restarts', () => {
    surrender();
    cy.get(sel.surrenderDialog).contains('button', 'Tak').click();

    shouldShowResult('Przegrana');
    playAgain();
  });

  it('handles surrendering a game that does not exist', () => {
    patchStore({ gameId: 'does-not-exist' });

    surrender();
    cy.get(sel.surrenderDialog).contains('button', 'Tak').click();

    cy.contains('Rozpocznij grę', TIMEOUT).should('be.visible');
    cy.contains('Nie udało się zakończyć: gry nie odnaleziono. Proszę stworzyć nową grę.').should(
      'be.visible',
    );
    // this path shows the create dialog instead of "Zagraj ponownie"
    cy.get(sel.createGameBtnSolo).click();
    expectNewGame();
  });
});
