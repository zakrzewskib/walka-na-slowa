import { Box, Portal } from '@chakra-ui/react';
import { keyframes } from '@emotion/react';

// One animation for every piece: the destination comes from --tx / --ty.
// Linear timing, with the slowdown written into the distances as 1 - (1 - t)².
const move = (k: number) =>
  `translate(calc(-50% + var(--tx) * ${k}), calc(-50% + var(--ty) * ${k}))`;

const burst = keyframes`
  0%   { transform: translate(-50%, -50%) scale(0.3); opacity: 0; }
  10%  { transform: ${move(0.19)} scale(1); opacity: 1; }
  25%  { transform: ${move(0.44)} scale(1); }
  50%  { transform: ${move(0.75)} scale(1); }
  75%  { transform: ${move(0.94)} scale(1); opacity: 1; }
  100% { transform: ${move(1)} scale(1); opacity: 0; }
`;

const PIECES = 12;
const RADIUS = 90;

// Twelve points, thirty degrees apart, on a 90px circle
const targets = Array.from({ length: PIECES }, (_, i) => {
  const angle = (i * 2 * Math.PI) / PIECES;
  return {
    tx: `${Math.round(RADIUS * Math.cos(angle))}px`,
    ty: `${Math.round(RADIUS * Math.sin(angle))}px`,
  };
});

type SadConfettiProps = {
  /** Start point in viewport pixels. Defaults to the centre of the positioned parent. */
  origin?: { x: number; y: number };
};

export const SadConfetti = ({ origin }: SadConfettiProps) => (
  <Portal>
    <Box
      aria-hidden="true"
      css={{ '@media (prefers-reduced-motion: reduce)': { display: 'none' } }}
    >
      {targets.map(({ tx, ty }, i) => (
        <Box
          zIndex="max"
          key={i}
          as="span"
          position="fixed"
          top={origin ? `${origin.y}px` : '50%'}
          left={origin ? `${origin.x}px` : '50%'}
          fontSize="18px"
          lineHeight="1"
          opacity={0}
          pointerEvents="none"
          animation={`${burst} 1.8s linear 1`}
          style={{ '--tx': tx, '--ty': ty } as React.CSSProperties}
        >
          😭
        </Box>
      ))}
    </Box>
  </Portal>
);
