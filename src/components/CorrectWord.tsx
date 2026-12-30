import { Dialog, HStack, Text } from '@chakra-ui/react';
import { useAppStore } from '../store/store';

export const CorrectWord = () => {
  const correctWord = useAppStore((state) => state.correctWord);

  return (
    <Dialog.Body display="flex" flexDir="column" alignItems="center">
      <Text mb="1">Poprawne słowo to:</Text>
      <HStack
        gap="1"
        onCopy={(e) => {
          // Overwrite copy functionality to get for LALKA instead L A L K A
          e.preventDefault();
          e.clipboardData.setData('text/plain', correctWord.toUpperCase());
        }}
        aria-label={correctWord}
      >
        {correctWord
          .toUpperCase()
          .split('')
          .map((letter, idx) => (
            <HStack
              key={idx}
              fontSize="24px"
              fontWeight="bolder"
              backgroundColor="green.500"
              color="white"
              height="48px"
              width="48px"
              alignItems="center"
              justifyContent="center"
              rounded="sm"
            >
              {letter}
            </HStack>
          ))}
      </HStack>
    </Dialog.Body>
  );
};
