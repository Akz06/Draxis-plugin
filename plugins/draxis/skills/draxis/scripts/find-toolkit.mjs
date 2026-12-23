#!/usr/bin/env node
// Finds Zoho's official Creator plugin (the build toolkit) on this computer and prints
// the paths the DRAXIS skill needs. Zoho's licence forbids shipping it with DRAXIS, so
// each person installs it themselves.
//
//   node find-toolkit.mjs          KIT= / CLI= / DOCS= / COMPONENTS= / JAVA= lines
//   node find-toolkit.mjs --json   the same as JSON
//
// Exit 0 = found, 3 = missing (what to install is printed). Runs nothing but `java -version`.
// Set DRAXIS_ZOHO_KIT to a plugin folder to use that one only.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const KIT_DIR = path.join('skills', 'build-deploy', 'kit');
const OLD_KIT_DIR = path.join('skills', 'zoho-creator', 'kit');
const CLI_JS = path.join('cli', 'bin', 'zcreator.js');

const isFile = (p) => { try { return fs.statSync(p).isFile(); } catch { return false; } };
const readJson = (p) => { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return null; } };
const subfolders = (dir) => {
  try {
    return fs.readdirSync(dir, { withFileTypes: true })
      .filter((d) => (d.isDirectory() || d.isSymbolicLink()) && d.name !== 'node_modules' && d.name !== '.git')
      .map((d) => path.join(dir, d.name));
  } catch { return []; }
};

export const isOfficial = (dir) =>
  isFile(path.join(dir, KIT_DIR, CLI_JS)) && isFile(path.join(dir, 'scripts', 'zohocreator'));
const isOld = (dir) => isFile(path.join(dir, OLD_KIT_DIR, CLI_JS));

// The folder and everything up to `depth` levels below it; stops inside a toolkit.
function* walk(dir, depth) {
  yield dir;
  if (depth === 0 || isOfficial(dir) || isOld(dir)) return;
  for (const sub of subfolders(dir)) yield* walk(sub, depth - 1);
}

// Newest build first, so an update wins over the copy it replaced.
const builtAt = (dir) => String(readJson(path.join(dir, 'BUNDLE.json'))?.builtAt || '');
const newest = (dirs) => [...dirs].sort((a, b) => builtAt(b).localeCompare(builtAt(a)))[0];

export function findToolkit({ env = process.env, home = os.homedir(), here = path.dirname(fileURLToPath(import.meta.url)) } = {}) {
  if (env.DRAXIS_ZOHO_KIT) {
    const dir = path.resolve(env.DRAXIS_ZOHO_KIT);
    return { kit: isOfficial(dir) ? dir : null, old: isOld(dir) ? [dir] : [], forced: dir };
  }
  const claude = env.CLAUDE_CONFIG_DIR || path.join(home, '.claude');
  const codex = env.CODEX_HOME || path.join(home, '.codex');
  const installed = Object.values(readJson(path.join(claude, 'plugins', 'installed_plugins.json'))?.plugins || {})
    .flat().map((p) => p?.installPath).filter(Boolean);
  // In order of preference; the first group holding the official plugin wins.
  const groups = [
    // A DRAXIS checkout: <engine>/.claude/skills/draxis/scripts → <engine>/vendor
    [path.resolve(here, '../../../../vendor/zoho-creator-official')],
    installed,
    [...walk(path.join(codex, 'plugins', 'cache'), 3)],
    [...walk(path.join(claude, 'plugins', 'cache'), 3)],
    [...walk(path.join(claude, 'plugins', 'marketplaces'), 2)],
  ];
  const old = new Set();
  for (const group of groups) {
    const kit = newest(group.filter(isOfficial));
    if (kit) return { kit, old: [] };
    // The real path, so one folder reached two ways (or in another letter case) is listed once.
    group.filter(isOld).forEach((d) => old.add(fs.realpathSync.native(d)));
  }
  return { kit: null, old: [...old] };
}

export function toolkitPaths(kit, platform = process.platform) {
  return {
    KIT: kit,
    CLI: path.join(kit, 'scripts', platform === 'win32' ? 'zohocreator.cmd' : 'zohocreator'),
    DOCS: path.join(kit, KIT_DIR, 'docs'),
    COMPONENTS: path.join(kit, KIT_DIR, 'resources', 'components.json'),
  };
}

function javaState(env = process.env) {
  const r = spawnSync(env.JAVA_BIN || 'java', ['-version'], { encoding: 'utf8', timeout: 20000 });
  const major = Number(/version "(\d+)/.exec(`${r.stderr || ''}${r.stdout || ''}`)?.[1] || 0);
  if (major >= 21) return `${major} (ok)`;
  return `${major || 'none'} (install Java 21 or later, or set JAVA_BIN: the compiler needs it)`;
}

const INSTALL = `Install Zoho's official Creator plugin, then run this again.

  Claude Code:
    claude plugin marketplace add zoho/ZohoCreator-ClaudeCode-plugin
    claude plugin install zoho-creator@zoho-creator-marketplace

  Codex, or any other tool: clone it and point DRAXIS_ZOHO_KIT at the folder:
    git clone https://github.com/zoho/ZohoCreator-ClaudeCode-plugin`;

function main() {
  const json = process.argv.includes('--json');
  const { kit, old, forced } = findToolkit();
  if (!kit) {
    const lines = [forced
      ? `DRAXIS_ZOHO_KIT is ${forced}, which isn't Zoho's official Creator plugin.`
      : "Zoho's official Creator plugin isn't on this computer."];
    if (old.length) {
      lines.push('Only an older copy was found. DRAXIS does not use it, because it downloads every page empty:');
      old.forEach((d) => lines.push(`  ${d}`));
    }
    if (json) console.log(JSON.stringify({ found: false, old }, null, 2));
    console.error([...lines, '', INSTALL].join('\n'));
    process.exitCode = 3;
    return;
  }
  const out = { ...toolkitPaths(kit), JAVA: javaState() };
  console.log(json ? JSON.stringify({ found: true, ...out }, null, 2)
    : Object.entries(out).map(([k, v]) => `${k}=${v}`).join('\n'));
}

// realpath: plugin folders can be reached through a link.
if (process.argv[1] && import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href) main();
