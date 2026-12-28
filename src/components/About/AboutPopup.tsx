import { Button, Popover, Portal, Text } from '@chakra-ui/react';

export const AboutPopup = () => {
  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <Button size="sm" variant="ghost">
          O stronie
        </Button>
      </Popover.Trigger>
      <Portal>
        <Popover.Positioner>
          <Popover.Content>
            <Popover.Arrow />
            <Popover.Body>
              <Popover.Title fontWeight="medium">Walka na słowa</Popover.Title>
              <Text my="4">
                Projekt i realizacja: Bartosz Zakrzewski. © {new Date().getFullYear()}
              </Text>
            </Popover.Body>
          </Popover.Content>
        </Popover.Positioner>
      </Portal>
    </Popover.Root>
  );
};
