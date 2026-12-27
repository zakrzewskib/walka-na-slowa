## Game with given id does not exist

**Type:** Negative

**Context:**

- Id in the localStorage does not match any id in the database
- Loading game happens in onRehydrateStorage

**Steps:**

- User loads main page

**Expected result:**

- User sees error: "Nie udało się wczytać gry. Proszę stworzyć nową grę lub odświeżyć stronę."
- User does not see any flashing data
- User can click 'Zagraj ponownie' and create new game

## Cannot create - without answers list

**Type:** Negative

**Context:**

- Database has possible answers lists

**Steps:**

- User loads main page

**Expected result:**

- User sees error: "Nie udało się wczytać gry. Proszę stworzyć nową grę lub odświeżyć stronę."
- User does not see any flashing data
- User can click 'Zagraj samemu' and create new game
- When user refreshes the page error is gone

## User creates the game

**Type:** Positive

**Steps:**

- User creates new game by clicking 'Zagraj samemu'

**Expected result:**

- User sees empty game board
- User sees keyboard

## User submits word that does not exist in polish dictionary

**Type:** Negative

**Steps:**

- User types word
- User clicks Enter

**Expected result:**

- User sees popup with text 'Podane słowo nie znajduje się w naszym słowniku.'
- User can delete guess and guess again

## User submits word that exists in polish dictionary

**Type:** Positive

**Steps:**

- User types word
- User clicks Enter

**Expected result:**

- User sees word with colored letters in the correct row in the game board
- User sees keyboard with colored letter

## User cannot word with length less than 5

**Type:** Neutral

**Steps:**

- User types word with 4 or less letters
- User clicks Enter

**Expected result:**

- Uses does not see updated game board or keyboard

## User submits word for the sixth time without guessing

**Type:** Neutral

**Context:**

- User guesses 5 times without finding correct world

**Steps:**

- User types word
- User clicks Enter

**Expected result:**

- User sees word with colored letters in the last row in the game board
- User sees keyboard with colored letter

- User sees popup with correct word
- User sees 'Przegrana' text
- When user refresh the page sees the same popup
- User can play again by clicking 'Zagraj ponownie'

## User guesses the word

**Type:** Positive

**Steps:**

- User types word
- User clicks Enter

**Expected result:**

- User sees word with colored letters in the last row in the game board
- User sees keyboard with colored letter

- User sees popup with correct word
- User sees 'Wygrana' text
- When user refresh the page sees the same popup
- User can play again by clicking 'Zagraj ponownie'

## User can finish the game

**Type:** Positive

**Steps:**

- User clicks 'Zakończ grę'
- User confirms ending the game in the popup

**Expected result:**

- User sees popup with correct word
- Users sees 'Przegrana'
- User can play again by clicking 'Zagraj ponownie'

## User cannot finish the game with non existing id

**Type:** Negative

**Steps:**

- User clicks 'Zakończ grę'
- User confirms ending the game in the popup

**Expected result:**

- User sees 'Rozpocznij grę'
- User sees 'Nie udało się zakończyć: gry nie odnaleziono. Proszę stworzyć nową grę.'
- User can play again by clicking 'Zagraj ponownie'
