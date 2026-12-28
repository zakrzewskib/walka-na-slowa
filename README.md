# Words duel (Walka na słowa)

## Dependencies

Vite + React
node v25.0.0 (as referenced in .nvmrc)
react: ^19.2.0

## Development

How to start: `pnpm run dev`
How to test: `pnpm run test`

### Testing

How to run e2e tests with firebase emulators: `pnpm run test:e2e`

If you want to run only tests of specific file you can modify your package.json: `"test": "vitest run tests/<name>.test.ts"`

## Git strategy

Branching strategy:

```
main - production
develop - active work
feature/* - features
fix/* - bugfixes
reformat/* - code cleanup/renaming
```

Branch naming convention: `<type>/#<issue number>-branch-name`

Commit naming convention: `#<issue-number>: commit message`

### Code Review:

Code review will be done by AI: by ChatGPT or Claude Sonnet etc. (CodeRabbit or reviewdog will be considered for the future).

Prompt:

`Please review the code like senior frontend dev - I'll give you git diff. Add -<yourName(which llm are you)> v.<your-version> at the end of the comments related to given file. Only add comments with fixes and improvements, list comments with '-', skip positive comments. Ignore todo comments in the code.`

How to get diff:

`git diff "develop...$(git rev-parse --abbrev-ref HEAD)" -- . ':(exclude)pnpm-lock.yaml' | pbcopy`

Pull request will have CI (checks) and it will be merged with all commits preserved.

## Issues strategy

Github issues + Github projects will be used to tract issues.
Default sizing will be used: XS, S, M, L, XL.

Story points can be used additionally and will be estimated like described below:

1 story point ≈ 2h of focused work
2 points → 4h
3 points → 6h
5 points → 10h
8 points → 16h

## Firebase guide

### Firebase emulators

To run development process with emulators connected run `dev:full`. This script includes ` "concurrently -k \"pnpm run functions:build\" \"pnpm run emulators:start\" \"pnpm run dev:emulators\""`: building functions subproject, running emulators and running vite.

Emulators data can be preserved in the emulator-data directory using `emulators:export`.

When you run emulators you can add data manually using ui emulator on a given port.

To have a words config doc run `seed:dev` after you run `dev:full`. `seed:dev` runs in a second terminal and needs functions/assets/answers.txt and all_words.txt, which are gitignored.

## Deployment

- Set firebase project plan to Blaze (pay-as-you-go), then add a budget alert.
- Register a web app and put its config in `.env` with `VITE_USE_FIREBASE_EMULATOR=false`.
- Log in and link the project: `pnpm exec firebase login`, then `pnpm exec firebase use --add`.
- Log in for seeding (requires the Google Cloud CLI auth): `gcloud auth application-default login`.

- Deploy rules and indexes: `pnpm exec firebase deploy --only firestore`
- Seed the database (first release and whenever the word lists change): `pnpm seed:prod --project walka-na-slowa`
- Build the app and functions: `pnpm build && pnpm functions:build:once`
- Deploy functions: `pnpm exec firebase deploy --only functions`
- Deploy hoisting: `pnpm exec firebase deploy --only hosting`

### Test

- Run `pnpm dev` and play against the real backend with all settings in the `.env` file.

### Disable

To disable hoisting run: `pnpm exec firebase hosting:disable --project walka-na-slowa`

## Resources

5 letter polish words:

- https://github.com/MarekRudzki/Slowotok/blob/master/assets/5_letter_words.txt
- https://github.com/bthink/polishWordle/blob/main/src/assets/common_words_array.ts
- https://github.com/MarekRudzki/Slowotok/blob/master/assets/all_words.txt

## Useful links

- https://stackoverflow.com/questions/8981194/changing-git-commit-message-after-push-given-that-no-one-pulled-from-remote
