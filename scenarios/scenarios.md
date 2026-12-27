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
