// The geometric series as a proof without words: a unit square filled by a half,
// a quarter, an eighth and so on. Once full it is also the end-of-proof mark,
// LemmaSlop's logo. It draws itself once when the notebook opens.

const SIZE = 256;
const PIECES = 9;

const pieces = (() => {
  let [x, y, w, h] = [0, 0, SIZE, SIZE];
  return Array.from({length: PIECES}, (_, i) => {
    const across = i % 2 === 0;
    const last = i === PIECES - 1;
    const piece = {x, y, w: across && !last ? w / 2 : w, h: across || last ? h : h / 2, across, n: 2 ** (i + 1)};
    if (across) {
      x += w / 2;
      w /= 2;
    } else {
      y += h / 2;
      h /= 2;
    }
    return piece;
  });
})();

export function HalvingSquare({onAsk}: {onAsk: () => void}) {
  return (
    <button type="button" className="halving" onClick={onAsk}>
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} aria-hidden="true">
        {pieces.map((p, i) => (
          <g key={p.n} style={{'--i': i} as React.CSSProperties}>
            <rect
              className="halving-piece"
              data-across={p.across || undefined}
              x={p.x}
              y={p.y}
              width={p.w}
              height={p.h}
            />
            {i < 5 ? (
              <g className="halving-label" transform={`translate(${p.x + p.w / 2} ${p.y + p.h / 2}) scale(${[1, 0.8, 0.62, 0.48, 0.36][i]})`}>
                <text y="-9">1</text>
                <line x1={-9 * String(p.n).length - 3} x2={9 * String(p.n).length + 3} y1="0" y2="0" />
                <text y="37">{p.n}</text>
              </g>
            ) : null}
          </g>
        ))}
      </svg>
      <span className="halving-caption">Why does this fill the square?</span>
    </button>
  );
}
