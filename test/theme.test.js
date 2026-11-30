import assert from "node:assert/strict";
import { test } from "node:test";

import { fromPalette, fromSource } from "../theme.js";

const ANSI = ["black", "red", "green", "yellow", "blue", "magenta", "cyan", "white"];

const palette = Object.fromEntries(
  [
    "background",
    "foreground",
    "selection",
    "cursor",
    "accent",
    "accent_foreground",
    ...ANSI,
    ...ANSI.map((name) => `bright_${name}`),
  ].map((name, i) => [name, `#0000${String(i).padStart(2, "0")}`]),
);

const source = {
  background: "#2e3440",
  foreground: "#d8dee9",
  ansi: Array(16).fill("#000000"),
  colors: { accent: "#88c0d0" },
};

test("fromSource keeps the theme as it is", () => {
  assert.equal(fromSource(source), source);
});

test("fromSource rejects a value that is not a theme", () => {
  const broken = [
    null,
    [source],
    { ...source, background: undefined },
    { ...source, foreground: 1 },
    { ...source, ansi: undefined },
    { ...source, ansi: Array(8).fill("#000000") },
  ];
  for (const value of broken) assert.throws(() => fromSource(value), /not a herdr app theme/);
});

test("fromPalette sets background, foreground, selection and cursor", () => {
  const theme = fromPalette(palette);
  assert.equal(theme.background, palette.background);
  assert.equal(theme.foreground, palette.foreground);
  assert.equal(theme.selection, palette.selection);
  assert.equal(theme.cursor, palette.cursor);
});

test("fromPalette orders the 16 colors as normal then bright", () => {
  const { ansi } = fromPalette(palette);
  assert.equal(ansi.length, 16);
  assert.equal(ansi[0], palette.black);
  assert.equal(ansi[5], palette.magenta);
  assert.equal(ansi[7], palette.white);
  assert.equal(ansi[8], palette.bright_black);
  assert.equal(ansi[15], palette.bright_white);
});

test("fromPalette sets the accent colors", () => {
  assert.deepEqual(fromPalette(palette).colors, {
    accent: palette.accent,
    accent_foreground: palette.accent_foreground,
  });
});

test("fromPalette cuts the alpha part", () => {
  const theme = fromPalette({ ...palette, selection: "#33445580", accent: "#11223344", red: "#aabbccdd" });
  assert.equal(theme.selection, "#334455");
  assert.equal(theme.colors.accent, "#112233");
  assert.equal(theme.ansi[1], "#aabbcc");
});

test("fromPalette output is a valid theme", () => {
  assert.doesNotThrow(() => fromSource(fromPalette(palette)));
});
