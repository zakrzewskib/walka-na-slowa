import { HStack, VStack } from '@chakra-ui/react';
import { useMemo } from 'react';
import { useAppStore } from '../../store/store';
import type { KeyboardKey } from '../../types';
import { useGuessInput } from '../hooks/useGuessInput';
import { KeyboardKeyItem } from '../KeyboardKeyItem/KeyboardKeyItem';
import { KEYBOARD_ROWS } from './Keyboard.constants';
import { calculateKeyboardState, isPolishLetter } from './Keyboard.utils';

// todo: add auth and storing user and separate guesses
export const Keyboard = () => {
  const guesses = useAppStore((state) => state.guesses);
  const keyboardState = useMemo(() => calculateKeyboardState(guesses), [guesses]);
  const { isDisabled, isLoading, handleKey } = useGuessInput();

  const getStatus = (key: KeyboardKey) =>
    isPolishLetter(key) ? keyboardState[key].status : 'unused';

  return (
    <VStack
      gap={{ base: '2px', sm: '4px' }}
      mdDown={{ width: 'full', alignItems: 'stretch' }}
      role="group"
      aria-label="Klawiatura"
      data-testid="keyboard"
      marginTop="auto"
    >
      {KEYBOARD_ROWS.map((row, rowIndex) => (
        <HStack key={rowIndex} gap={{ base: '2px', sm: '4px' }}>
          {row.map((key) => (
            <KeyboardKeyItem
              key={key}
              value={key}
              status={getStatus(key)}
              row={rowIndex}
              disabled={isDisabled}
              isLoading={isLoading}
              onPress={handleKey}
            />
          ))}
        </HStack>
      ))}
    </VStack>
  );
};
