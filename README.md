# Words duel (Walka na słowa)

## Setup

Vite + React
node v25.0.0 (as referenced in .nvmrc)
react: ^19.2.0

## Development

How to start: pnpm run dev
How to test: pnpm run test

### Testing

How to run e2e tests with firebase emulators: pnpm run test:e2e
If you want to run only e2e tests of specific file modify your package.json:

```json
"e2e": "cypress run --spec cypress/e2e/<name>.cy.ts",
```

If you want to run only tests of specific file modify your package.json:

```json
"test": "vitest run tests/<name>.test.ts"
```

## Git strategy

Branching strategy:

```
main → production
develop → active work
feature/* → features
fix/* → bugfixes
reformat/* → code cleanup/renaming
```

Branch naming convention:

```
<type>/#<issue number>-branch-name
```

Commit naming convention:

```
#<issue-number>: commit message
```

Code review will be done by AI: by ChatGPT or Claude Sonnet etc.
(CodeRabbit or reviewdog will be considered for the future).

Prompt:

Please review the code like senior frontend dev - I'll give you git diff. Add -<yourName(which llm are you)> v.<your-version> at the end of the comments related to given file. Only add comments with fixes and improvements, list comments with '-', skip positive comments. Ignore todo comments in the code.

How to get diff:

```
git diff "develop...$(git rev-parse --abbrev-ref HEAD)" -- . ':(exclude)pnpm-lock.yaml' | pbcopy
```

Pull request will have CI (checks) and it will be merged with all commits preserved.

## Issues strategy

Github issues with tickets that have labels for story points:

```
story-point:<value>
```

1 story point ≈ 2h of focused work
2 points → 4h
3 points → 6h
5 points → 10h
8 points → 16h

## Useful links

- https://stackoverflow.com/questions/8981194/changing-git-commit-message-after-push-given-that-no-one-pulled-from-remote

## Firebase guide

### Firebase emulators

To run development process with emulators connected run scripts:

```
"emulators:start"
```

and in parallel:

```
"dev:emulators"
```

Important note - to have newest version possible of functions run build script inside functions dir
or run: (also in parallel)

```
"functions:build"
```

You can use

```
dev:full
```

script

emulators data will be preserved in the emulator-data directory

When you run emulators you can add data manually using ui emulator

To have a words config doc run:

```
seed:dev
```

after you run dev:full

To export data run:

```
emulators:export
```

## Deployment

To deploy firebase cloud functions use

```
firebase deploy --only functions
```

and set your plan to Blaze pay-as-you-go

## Info

5 letter polish words:

- https://github.com/MarekRudzki/Slowotok/blob/master/assets/5_letter_words.txt
- https://github.com/bthink/polishWordle/blob/main/src/assets/common_words_array.ts
- https://github.com/MarekRudzki/Slowotok/blob/master/assets/all_words.txt
