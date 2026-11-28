// Guards of a public, app-independent build tool:
//  1. src/ imports only what a text and file tool needs: no network, no processes, no packages;
//  2. no private project is named in any file or commit message.
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const SKIP = new Set(['node_modules', 'dist', '.git', '.tmp', 'package-lock.json', 'LICENSE']);

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    if (SKIP.has(name)) return [];
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path) : [path];
  });
}

const ALLOWED_IMPORTS = new Set(['node:crypto', 'node:fs', 'node:path', 'vite']);

describe('sources', () => {
  const sources = files(join(ROOT, 'src')).filter((f) => f.endsWith('.ts'));
  it('exist', () => expect(sources.length).toBeGreaterThanOrEqual(3));
  for (const file of sources) {
    it(`${relative(ROOT, file)} has no way to a network or a process`, () => {
      const text = readFileSync(file, 'utf8');
      const imports = [...text.matchAll(/(?:from|import)\s*\(?\s*['"]([^'"]+)['"]/g)].map((m) =>
        String(m[1]),
      );
      for (const spec of imports) {
        expect(spec.startsWith('./') || ALLOWED_IMPORTS.has(spec), spec).toBe(true);
      }
      expect(text).not.toMatch(/\bfetch\s*\(|\bWebSocket\b|\bXMLHttpRequest\b|\brequire\(/);
    });
  }
});

// Words that identify private projects or their domain. Built from parts so this file is no hit.
const FORBIDDEN = [
  ['tk', 'd'],
  ['trainer', 'buch'],
  ['az', 'p'],
  ['arbeitszeit', 'planer'],
  ['bürger', 'verein'],
  ['buerger', 'verein'],
  ['family', '-patch'],
  ['treff', 'punkt'],
  ['fa', 'ska'],
  ['sport', 'abzeichen'],
  ['kan', 'zlei'],
  ['frage', 'bogen'],
].map((parts) => parts.join(''));

/** The owner's public account contains one of the words; only that exact login is taken out. */
const OWNER = ['tobias', 'heinrich', 'fa', 'ska'].join('');
const clean = (text: string): string => text.toLowerCase().replaceAll(OWNER, '<owner>');

/** Short words only count as whole words, so they do not hit inside other words or hashes. */
const mentions = (text: string, word: string): boolean =>
  word.length <= 3 ? new RegExp(String.raw`\b${word}\b`).test(text) : text.includes(word);

describe('no private names', () => {
  const SELF = join(ROOT, 'tests', 'coupling.test.ts');
  it('in any file', () => {
    for (const file of files(ROOT)) {
      if (file === SELF) continue;
      const text = clean(readFileSync(file, 'utf8'));
      for (const word of FORBIDDEN) {
        expect(mentions(text, word), `${relative(ROOT, file)}: ${word}`).toBe(false);
      }
    }
  });
  const readLog = (): string | null => {
    try {
      return execFileSync('git', ['-C', ROOT, 'log', '--format=%B'], {
        stdio: ['ignore', 'pipe', 'ignore'],
        encoding: 'utf8',
      });
    } catch {
      return null; // not a git checkout, no git, or no commit yet
    }
  };
  const log = readLog();
  // Visibly skipped (not silently green) when there is no log to read.
  it.skipIf(log === null)('in commit messages', () => {
    const checked = clean(String(log));
    for (const word of FORBIDDEN) expect(mentions(checked, word), word).toBe(false);
  });
});
