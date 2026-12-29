// https://purecss.com/confetti

// https://purecss.com/confetti/#variant-1-code
import { Box, Portal } from '@chakra-ui/react';
import { keyframes } from '@emotion/react';

// One keyframe block for every piece and both directions:
// --dir mirrors the shot, and the arc is written into the numbers.
const step = (x: number, y: number, rotate: number, scale = 1) =>
  `translate(calc(var(--dx) * ${x} * var(--dir)), calc(var(--peak) * ${y})) rotate(${rotate}deg) scale(${scale})`;

const cannon = keyframes`
  0%   { transform: ${step(0, 0, 0, 0.35)}; opacity: 0; }
  8%   { transform: ${step(0.12, -0.42, 60)}; opacity: 1; }
  25%  { transform: ${step(0.33, -0.82, 170)}; }
  45%  { transform: ${step(0.55, -1, 300)}; }
  65%  { transform: ${step(0.75, -0.82, 420)}; opacity: 1; }
  85%  { transform: ${step(0.91, -0.3, 530)}; }
  100% { transform: ${step(1, 0.55, 620)}; opacity: 0; }
`;

const COLORS = [
  '#c084fc',
  '#ffd444',
  '#f472b6',
  '#57d9a3',
  '#ff9040',
  '#ff6b6b',
  '#b8ff57',
  '#38bdf8',
];
const WIDTHS = [6, 10, 14, 8, 12];
const DURATIONS = [1.45, 1.58, 1.71, 1.84, 1.97];

// [distance, peak height, piece height]
const SHOTS = [
  [386, 35, 14],
  [422, 46, 10],
  [455, 58, 6],
  [486, 71, 8],
  [514, 85, 6],
  [381, 71, 10],
  [407, 85, 14],
  [430, 100, 8],
  [450, 116, 12],
  [328, 93, 8],
  [346, 108, 14],
  [360, 124, 10],
  [371, 141, 6],
  [264, 111, 8],
  [273, 127, 6],
  [279, 143, 10],
  [280, 160, 14],
  [193, 123, 8],
];

type ConfettiProps = {
  /** Start point in viewport pixels. Defaults to the bottom centre of the screen. */
  origin?: { x: number; y: number };
};

export const Confetti = ({ origin }: ConfettiProps) => (
  <Portal>
    <Box
      aria-hidden="true"
      css={{ '@media (prefers-reduced-motion: reduce)': { display: 'none' } }}
    >
      {SHOTS.map(([dx, peak, height], i) => {
        const width = WIDTHS[i % WIDTHS.length];

        return (
          <Box
            key={i}
            position="fixed"
            left={origin ? `${origin.x - width / 2}px` : '50%'}
            top={origin ? `${origin.y - height / 2}px` : undefined}
            bottom={origin ? undefined : '16px'}
            width={`${width}px`}
            height={`${height}px`}
            bg={COLORS[i % COLORS.length]}
            borderRadius={i % 4 === 2 ? '50%' : '2px'}
            opacity={0}
            pointerEvents="none"
            animation={`${cannon} ${DURATIONS[i % DURATIONS.length]}s linear ${(i % 6) * 0.035}s 1 forwards`}
            style={
              {
                '--dx': `${dx}px`,
                '--peak': `${peak}px`,
                '--dir': i % 2 === 0 ? 1 : -1,
                zIndex: 2147483647,
              } as React.CSSProperties
            }
          />
        );
      })}
    </Box>
  </Portal>
);
