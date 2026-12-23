// Builds the game and puts it on the gh-pages branch, which GitHub Pages serves. Usage: npm run publish-game
import { execFileSync, execSync } from 'node:child_process'; import { rmSync } from 'node:fs'; import { resolve } from 'node:path';
const INDEX = resolve('.git/pages-index');
execSync('npx vite build', { stdio: 'inherit' }); const env = { ...process.env, GIT_INDEX_FILE: INDEX, GIT_TERMINAL_PROMPT: '0' }; const git = (...a) => execFileSync('git', a, { env, stdio: ['ignore', 'pipe', 'inherit'] }).toString().trim();
rmSync(INDEX, { force: true }); git('-c', 'core.safecrlf=false', '--work-tree=dist', 'add', '-A', '-f', '.'); const tree = git('write-tree'); rmSync(INDEX, { force: true });
const old = git('ls-remote', 'origin', 'refs/heads/gh-pages').split(/\s/)[0]; if (old) git('fetch', '-q', 'origin', 'gh-pages'); const sha = git('commit-tree', tree, ...(old ? ['-p', old] : []), '-m', `Publish ${git('rev-parse', '--short', 'HEAD')}`); git('push', '-q', 'origin', `${sha}:refs/heads/gh-pages`); console.log('published', sha.slice(0, 7), git('ls-tree', '-r', '--name-only', sha).split('\n').length, 'files');
