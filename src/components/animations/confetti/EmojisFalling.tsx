import { Box, Portal } from '@chakra-ui/react';
import { keyframes } from '@emotion/react';

const fall = keyframes`
  0% {
    transform: translate(-50%, 0);
    opacity: 1;
  }
  100% {
    transform: translate(-50%, 180px);
    opacity: 0;
  }
`;

const EMOJIS = ['😢', '🥺', '😭', '😞', '☹️'];

type EmojisFallingProps = {
  origin?: { x: number; y: number };
};

export const EmojisFalling = ({ origin }: EmojisFallingProps) => (
  <Portal>
    <Box
      aria-hidden="true"
      position="fixed"
      inset="0"
      overflow="hidden"
      pointerEvents="none"
      zIndex="max"
      css={{
        '@media (prefers-reduced-motion: reduce)': {
          display: 'none',
        },
      }}
    >
      {EMOJIS.map((emoji, i) => (
        <Box
          key={i}
          as="span"
          position="absolute"
          top={origin ? `${origin.y}px` : '40%'}
          left={origin ? `${origin.x + (i - 2) * 40}px` : `calc(50% + ${(i - 2) * 40}px)`}
          fontSize="18px"
          lineHeight="1"
          opacity={0}
          animation={`${fall} 1.8s ease-out 1 forwards`}
        >
          {emoji}
        </Box>
      ))}
    </Box>
  </Portal>
);
