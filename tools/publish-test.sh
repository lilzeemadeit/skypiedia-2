#!/bin/sh
# Puts the built test version on main: ONLY the test/ folder, nothing else on main changes.
# Usage: sh tools/publish-test.sh "what changed"
set -e
cd "$(dirname "$0")/.."
python3 src/build.py >/dev/null; python3 src/build.py --test
node tests/pieces.cjs
git fetch -q origin main
W=$(mktemp -d); trap 'git worktree remove --force "$W" 2>/dev/null' EXIT
git worktree add -q --detach "$W" origin/main
mkdir -p "$W/test"; cp test/index.html test/version.json test/arts.json "$W/test/"
cd "$W"; git add -f test
[ -z "$(git diff --cached --name-only | grep -v '^test/')" ] || { echo "something outside test/ would change; stopped"; exit 1; }
git diff --cached --quiet && { echo "already up to date"; exit 0; }
git commit -q -m "Test version: ${1:-update}" -m "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01RvYuKdr8AtbseN6wNGhxeJ"
git push origin HEAD:main
