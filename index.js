import { asset, exec, fs, log, paths, which } from "themectl";
import { fromPalette, fromSource } from "./theme.js";

function configDir(ctx) {
  const dir = ctx.settings.config_dir;
  return dir ? paths.expand(dir) : `${paths.home}/.config/herdr-app`;
}

function themeFile(ctx) {
  return `${configDir(ctx)}/themes/themectl.json`;
}

function locate(source) {
  if (!source.startsWith("https://")) return asset(source, { from: "theme" });
  try {
    return asset(source);
  } catch (e) {
    log.warn(`used the palette, ${e.message}`);
    return null;
  }
}

function build(ctx) {
  const source = ctx.section?.source;
  if (source === undefined) return fromPalette(ctx.palette);
  if (typeof source !== "string") throw new Error('"source" must be a string');

  const path = locate(source);
  if (path === null) return fromPalette(ctx.palette);
  try {
    return fromSource(JSON.parse(fs.read(path)));
  } catch (e) {
    throw new Error(`${source}: ${e.message}`);
  }
}

// The app keeps one picked theme for light and one for dark, and a pick wins over settings.json
function select() {
  if (!which("herdr-app")) {
    log.debug("herdr-app not found, did not select the theme");
    return;
  }
  try {
    const { code, stdout, stderr } = exec("herdr-app", ["do", "app.theme", "--name", "themectl"]);
    // Exit code 2 means no window is open
    if (code === 2) log.debug("no herdr app window, did not select the theme");
    else if (code !== 0) log.warn(`could not select the theme: ${(stderr || stdout).trim()}`);
  } catch (e) {
    log.warn(`could not select the theme: ${e.message}`);
  }
}

export function check(ctx) {
  const dir = configDir(ctx);
  if (!fs.exists(dir)) throw new Error(`herdr app config folder not found: ${dir}`);
}

export function apply(ctx) {
  const theme = build(ctx);
  fs.write(themeFile(ctx), JSON.stringify(theme, null, 2) + "\n");
  select();
}

export function reset(ctx) {
  fs.remove(themeFile(ctx));
}
