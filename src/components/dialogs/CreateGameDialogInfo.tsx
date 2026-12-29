import { Dialog, List, Text } from '@chakra-ui/react';
import { MAX_GUESSES, WORD_LENGTH } from '../../constants';

export const CreateGameDialogInfo = () => {
  return (
    <Dialog.Body>
      <List.Root listStyle="inside">
        <List.Item>
          Masz {MAX_GUESSES} prób na odgadnięcie {WORD_LENGTH}-literowego słowa po polsku. Słowo
          musi istnieć w języku polskim.
        </List.Item>
        <List.Item>Słowo musi istnieć w języku polskim.</List.Item>
        <List.Item>Możesz grać dowolną liczbę razy.</List.Item>
        <List.Item>
          Literka oznaczona kolorem{' '}
          <Text fontWeight="bold" display="inline" color="green.500">
            zielonym
          </Text>{' '}
          oznacza prawidłową pozycję.
        </List.Item>
        <List.Item>
          Literka oznaczona kolorem{' '}
          <Text fontWeight="bold" display="inline" color="yellow.500">
            żółtym
          </Text>{' '}
          oznacza, że literka występuje w słowie, ale jest na nieprawidłowej pozycji.
        </List.Item>
        <List.Item>
          Literka oznaczona kolorem{' '}
          <Text fontWeight="bold" display="inline" color="gray.400">
            szarym
          </Text>{' '}
          oznacza, że literka nie występuje w słowie.
        </List.Item>
      </List.Root>
      <Text fontStyle="italic">
        Gra jest w fazie rozwoju, już niedługo zostanie dodana gra z przeciwnikiem oraz możliwość
        zalogowania się na swoje konto :).
      </Text>

      <Text>Powodzenia!</Text>
    </Dialog.Body>
  );
};
