import { Dialog, List, Text } from '@chakra-ui/react';

export const CreateGameDialogInfo = () => {
  return (
    <Dialog.Body>
      <List.Root listStyle="inside">
        <List.Item>
          Masz 6 prób na odgadnięcie 5-literowego słowa po polsku. Słowo musi istnieć w języku
          polskim.
        </List.Item>
        <List.Item>Słowo musi istnieć w języku polskim.</List.Item>
        <List.Item>Mozesz grać dowolną ilość razy.</List.Item>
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
          oznacza nieprawidłową pozycję.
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
      <br />
      Powodzenia!
    </Dialog.Body>
  );
};
