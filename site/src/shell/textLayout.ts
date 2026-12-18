import { useEffect, useState } from "react";

/*
 * Win95 lays out icon labels with whole-pixel positions: each line is centred at
 * floor((cellWidth - lineWidth) / 2). CSS centring would put odd-width lines on
 * half pixels and blur them, so labels are measured and wrapped here instead.
 */

const FONT = '"W95FA Grid"';
let ctx: CanvasRenderingContext2D | null = null;

export function measureText(text: string, bold = false): number {
  ctx ??= document.createElement("canvas").getContext("2d");
  if (!ctx) return text.length * 6;
  ctx.font = `${bold ? "700 " : ""}11px ${FONT}`;
  return Math.round(ctx.measureText(text).width);
}

/** Re-renders once the pixel font has loaded, so measurements use the real glyph widths. */
export function useFontReady() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let live = true;
    Promise.all([document.fonts.load(`11px ${FONT}`), document.fonts.load(`700 11px ${FONT}`)]).then(
      () => live && setReady(true),
    );
    return () => {
      live = false;
    };
  }, []);
  return ready;
}

export interface LabelLine {
  text: string;
  width: number;
}

/**
 * Greedy word wrap at maxWidth. Words wider than a line are broken by character.
 * With maxLines, the text is cut there and the last line ends in "...".
 */
export function wrapLabel(text: string, maxWidth: number, maxLines?: number): LabelLine[] {
  const lines: string[] = [];
  let line = "";
  const push = () => {
    if (line) lines.push(line);
    line = "";
  };
  for (const word of text.split(" ")) {
    const candidate = line ? `${line} ${word}` : word;
    if (measureText(candidate) <= maxWidth) {
      line = candidate;
      continue;
    }
    push();
    if (measureText(word) <= maxWidth) {
      line = word;
      continue;
    }
    for (const ch of word) {
      if (measureText(line + ch) > maxWidth) push();
      line += ch;
    }
  }
  push();

  if (maxLines && lines.length > maxLines) {
    let last = lines[maxLines - 1];
    while (last && measureText(`${last}...`) > maxWidth) last = last.slice(0, -1);
    lines.length = maxLines;
    lines[maxLines - 1] = `${last.trimEnd()}...`;
  }
  return lines.map((t) => ({ text: t, width: measureText(t) }));
}
