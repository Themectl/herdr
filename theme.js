const ANSI = ["black", "red", "green", "yellow", "blue", "magenta", "cyan", "white"];

export function fromSource(value) {
  const valid =
    typeof value?.background === "string" &&
    typeof value.foreground === "string" &&
    Array.isArray(value.ansi) &&
    value.ansi.length === 16;
  if (!valid) throw new Error("not a herdr app theme");
  return value;
}

export function fromPalette(p) {
  // The app documents theme file colors only as #rrggbb
  const rgb = (value) => value.slice(0, 7);

  return {
    background: rgb(p.background),
    foreground: rgb(p.foreground),
    selection: rgb(p.selection),
    cursor: rgb(p.cursor),
    ansi: [...ANSI, ...ANSI.map((name) => `bright_${name}`)].map((name) => rgb(p[name])),
    colors: { accent: rgb(p.accent), accent_foreground: rgb(p.accent_foreground) },
  };
}
