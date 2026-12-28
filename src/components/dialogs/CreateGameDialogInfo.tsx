import { Dialog, Text } from '@chakra-ui/react';

export const CreateGameDialogInfo = () => {
  return (
    <Dialog.Body>
      Masz 6 prób na odgadnięcie 5-literowego słowa po polsku.
      <br />
      Słowo musi istnieć w języku polskim.
      <div>
        Literka oznaczona kolorem{' '}
        <Text fontWeight="bold" display="inline" color="green.500">
          zielonym
        </Text>{' '}
        oznacza prawidłową pozycję.
      </div>
      <div>
        Literka oznaczona kolorem{' '}
        <Text fontWeight="bold" display="inline" color="yellow.500">
          żółtym
        </Text>{' '}
        oznacza nieprawidłową pozycję.
      </div>
      <div>
        Literka oznaczona kolorem{' '}
        <Text fontWeight="bold" display="inline" color="gray.400">
          szarym
        </Text>{' '}
        oznacza, że literka nie występuje w słowie.
      </div>
      Powodzenia!
    </Dialog.Body>
  );
};
