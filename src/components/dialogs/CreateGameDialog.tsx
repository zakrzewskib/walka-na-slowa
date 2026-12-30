import { Button, Dialog, Portal, Stack, VStack } from '@chakra-ui/react';
import { useEffect, useRef, useState } from 'react';
import { CURRENT_USER_ID, ENEMY_USER_ID } from '../../constants';
import { useAppStore } from '../../store/store';
import type { GameMode } from '../../types';
import { ErrorAlert } from '../alerts/ErrorAlert';
import { Confetti } from '../animations/confetti/Confetti';
import { CorrectWord } from '../CorrectWord';
import { gameResultToText } from './CreateGameDialog.utils';
import { CreateGameDialogInfo } from './CreateGameDialogInfo';

export const CreateGameDialog = () => {
  const gameStatus = useAppStore((state) => state.gameStatus);
  const gameId = useAppStore((state) => state.gameId);
  const gameResult = useAppStore((state) => state.gameResult);
  const createGame = useAppStore((state) => state.createGame);

  const gameError = useAppStore((state) => state.gameError);

  const [pendingMode, setPendingMode] = useState<GameMode | null>(null);
  const [error, setError] = useState('');

  const visibleResult = !gameId || gameError || error ? null : gameResult;
  const isOpen = gameStatus == 'waiting_for_opponent' || !gameStatus || gameStatus === 'finished';
  const isGameFinished = gameId && !gameError && !error && gameStatus === 'finished';

  const title = gameResultToText(visibleResult, CURRENT_USER_ID, ENEMY_USER_ID);
  const [titleText, titleEmoji] = title.split(/ (?=😭|🏆$)/);

  const emojiRef = useRef<HTMLDivElement>(null);
  const [confettiLocation, setConfettiLocation] = useState<{ x: number; y: number }>();

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const target = emojiRef.current?.getBoundingClientRect();
      if (!target) return;

      if (gameStatus !== 'finished' || !isOpen) {
        return;
      }

      setConfettiLocation({
        x: target.left + target.width / 2 - 4,
        y: target.top + target.height / 2 - 10,
      });
    });

    return () => {
      setConfettiLocation(undefined);
      cancelAnimationFrame(frame);
    };
  }, [gameStatus, isOpen]);

  async function handleCreateGame(gameMode: GameMode) {
    setPendingMode(gameMode);

    setError('');

    try {
      // On success the store sets gameId, which closes the dialog
      await createGame(gameMode);
    } catch {
      setPendingMode(null);
      setError('Nie udało się stworzyć gry. Proszę spróbować ponownie lub odświeżyć stronę.');
    }
  }
  // todo: Add button to handle login

  function handleOnExitComplete() {
    setPendingMode(null);
  }

  return (
    <Dialog.Root
      open={isOpen}
      // Reset only after the close animation, so the button doesn't flash back
      onExitComplete={handleOnExitComplete}
      closeOnEscape={false}
      closeOnInteractOutside={false}
      placement="center"
      lazyMount
      unmountOnExit
      size={{ smDown: 'xs', sm: 'md' }}
      scrollBehavior="inside"
    >
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content
            data-testid="create-game-dialog"
            aria-label="Dialog pozwalający stworzyć grę"
          >
            <Dialog.Header>
              <Dialog.Title>
                {/* todo: Add Szukanie przeciwnika text */}
                {titleText}
                {titleEmoji && (
                  <>
                    {' '}
                    <span ref={emojiRef}>{titleEmoji}</span>
                  </>
                )}
              </Dialog.Title>
            </Dialog.Header>

            {error && (
              <Dialog.Body>
                <ErrorAlert text={error} />
              </Dialog.Body>
            )}

            {gameError && (
              <Dialog.Body>
                <ErrorAlert text={gameError} />
              </Dialog.Body>
            )}

            {isGameFinished && <CorrectWord />}

            <CreateGameDialogInfo />

            {!gameError &&
              confettiLocation &&
              gameResult &&
              gameResult.mode === 'solo' &&
              gameResult.outcome === 'won' && <Confetti origin={confettiLocation} />}

            {/* todo: Think about losing animation */}
            {/* {!gameError &&
              confettiLocation &&
              gameResult &&
              gameResult.mode === 'solo' &&
              gameResult.outcome === 'lost' && <EmojisFalling origin={confettiLocation} />} */}

            <Dialog.Footer justifyContent="center">
              <VStack>
                <Stack direction={{ smDown: 'column', base: 'row' }} display="flex" gap="1">
                  <Button
                    onClick={() => handleCreateGame('solo')}
                    data-testid="create-game-dialog-btn-solo"
                    colorPalette="blackAlpha" // better for accessibility
                    loading={pendingMode === 'solo'}
                    disabled={pendingMode !== null}
                    loadingText="Tworzenie..."
                  >
                    {/* todo: Change to Zagraj samemu when versus mode is enabled */}
                    {gameResult ? 'Zagraj ponownie' : 'Zagraj'}
                  </Button>

                  <Button
                    data-testid="create-game-dialog-btn-versus"
                    colorPalette="blackAlpha" // better for accessibility
                    loading={pendingMode === 'versus'}
                    disabled={true} // todo: Implement versus mode
                    // onClick={() => handleCreateGame('versus')}
                    loadingText="Tworzenie..."
                  >
                    Znajdź przeciwnika (juz wkrótce 👨🏼‍💻)
                  </Button>
                </Stack>
                {/* <HStack filter="grayscale(100%)">
                  <Image
                    src={facebookLogo}
                    height="6"
                    width="6"
                    cursor="pointer"
                    alt="Zaloguj się przez facebooka"
                  />
                  <Image
                    src={googleLogo}
                    height="8"
                    width="8"
                    cursor="pointer"
                    alt="Zaloguj się przez Google"
                  />
                </HStack> */}
              </VStack>
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
};
