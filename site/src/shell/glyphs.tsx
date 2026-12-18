/** Caption-button and menu glyphs, drawn on the pixel grid. */

const svg = (w: number, h: number, children: React.ReactNode) => (
  <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} fill="currentColor" aria-hidden>
    {children}
  </svg>
);

const rects = (list: [number, number, number, number][]) =>
  list.map(([x, y, w, h], i) => <rect key={i} x={x} y={y} width={w} height={h} />);

export const CloseGlyph = () =>
  svg(
    8,
    7,
    <path d="M0 0h2v1h1v1h2V1h1V0h2v1H7v1H6v1H5v1h1v1h1v1h1v1H6V6H5V5H3v1H2v1H0V6h1V5h1V4h1V3H2V2H1V1H0z" />,
  );

export const MinimizeGlyph = () => <span style={{ marginTop: 6 }}>{svg(6, 2, rects([[0, 0, 6, 2]]))}</span>;

export const MaximizeGlyph = () =>
  svg(9, 9, <path fillRule="evenodd" d="M0 0h9v9H0zM1 2v6h7V2z" />);

export const RestoreGlyph = () =>
  svg(
    8,
    9,
    rects([
      // back window
      [2, 0, 6, 2],
      [7, 2, 1, 4],
      [6, 5, 2, 1],
      [2, 2, 1, 1],
      // front window
      [0, 3, 6, 2],
      [0, 5, 1, 4],
      [5, 5, 1, 4],
      [0, 8, 6, 1],
    ]),
  );

/** Submenu arrow (4x7 solid triangle) */
export const ArrowGlyph = () =>
  svg(4, 7, rects([[0, 0, 1, 7], [1, 1, 1, 5], [2, 2, 1, 3], [3, 3, 1, 1]]));
