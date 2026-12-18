const SNOWFLAKES = [
  { id: 1, left: '4%', size: 4, duration: 13, delay: -2, sway: 18, opacity: 0.65 },
  { id: 2, left: '9%', size: 6, duration: 17, delay: -9, sway: -24, opacity: 0.5 },
  { id: 3, left: '15%', size: 3, duration: 11, delay: -5, sway: 14, opacity: 0.7 },
  { id: 4, left: '21%', size: 7, duration: 19, delay: -12, sway: -20, opacity: 0.45 },
  { id: 5, left: '27%', size: 5, duration: 14, delay: -4, sway: 22, opacity: 0.6 },
  { id: 6, left: '33%', size: 4, duration: 12, delay: -8, sway: -16, opacity: 0.55 },
  { id: 7, left: '39%', size: 8, duration: 21, delay: -15, sway: 26, opacity: 0.42 },
  { id: 8, left: '45%', size: 3, duration: 10, delay: -1, sway: -12, opacity: 0.72 },
  { id: 9, left: '51%', size: 6, duration: 16, delay: -7, sway: 20, opacity: 0.52 },
  { id: 10, left: '57%', size: 5, duration: 15, delay: -11, sway: -22, opacity: 0.6 },
  { id: 11, left: '63%', size: 4, duration: 12, delay: -3, sway: 16, opacity: 0.68 },
  { id: 12, left: '69%', size: 7, duration: 18, delay: -14, sway: -24, opacity: 0.46 },
  { id: 13, left: '75%', size: 3, duration: 11, delay: -6, sway: 12, opacity: 0.7 },
  { id: 14, left: '81%', size: 6, duration: 16, delay: -10, sway: -18, opacity: 0.54 },
  { id: 15, left: '87%', size: 8, duration: 20, delay: -16, sway: 24, opacity: 0.4 },
  { id: 16, left: '93%', size: 4, duration: 13, delay: -5, sway: -14, opacity: 0.66 },
  { id: 17, left: '12%', size: 5, duration: 15, delay: -13, sway: 18, opacity: 0.55 },
  { id: 18, left: '30%', size: 6, duration: 18, delay: -6, sway: -20, opacity: 0.48 },
  { id: 19, left: '48%', size: 4, duration: 13, delay: -9, sway: 15, opacity: 0.62 },
  { id: 20, left: '66%', size: 5, duration: 14, delay: -2, sway: -18, opacity: 0.58 },
  { id: 21, left: '84%', size: 7, duration: 19, delay: -8, sway: 22, opacity: 0.44 },
  { id: 22, left: '96%', size: 3, duration: 11, delay: -4, sway: -12, opacity: 0.68 },
];

export default function Snowfall() {
  return (
    <div className="snowfall-layer" aria-hidden="true">
      {SNOWFLAKES.map((flake) => (
        <span
          key={flake.id}
          className="snowflake"
          style={{
            left: flake.left,
            width: `${flake.size}px`,
            height: `${flake.size}px`,
            opacity: flake.opacity,
            animationDuration: `${flake.duration}s`,
            animationDelay: `${flake.delay}s`,
            '--sway': `${flake.sway}px`,
          }}
        />
      ))}
    </div>
  );
}
