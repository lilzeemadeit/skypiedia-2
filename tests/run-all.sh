#!/bin/sh
# Runs every check. Nothing is finished until all of these pass.
# Usage: sh tests/run-all.sh [path to a Skypiedia 1 checkout, for the engine comparison]
cd "$(dirname "$0")/.." || exit 2
OLD="${1:-../lilzeemadeit/skypiedia}"
fail=0
echo "== Build"; python3 src/build.py || fail=1
echo "== Plain checks"; node tests/checks.mjs || fail=1
echo "== Engine matches Skypiedia 1"; if [ -d "$OLD/src" ]; then node tests/engine-parity.mjs "$OLD" || fail=1; else echo "SKIPPED: no Skypiedia 1 checkout at $OLD"; fail=1; fi
echo "== Safety"; sh tests/static-checks.sh || fail=1
echo "== Browser (phone + desktop)"; node tests/browser.cjs || fail=1
echo; [ $fail = 0 ] && echo "ALL CHECKS PASS" || echo "SOME CHECKS FAILED"
exit $fail
