#!/bin/sh
# Runs every check. Nothing is finished until all of these pass.
# Usage: sh tests/run-all.sh [path to a Skypiedia 1 checkout, for the engine comparison]
cd "$(dirname "$0")/.." || exit 2
OLD="${1:-../lilzeemadeit/skypiedia}"
fail=0
echo "== Build"; python3 src/build.py || fail=1
# the checks don't depend on each other, so they run side by side; each one's result is shown in order
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
run(){ n=$1; shift; ( "$@" >"$T/$n" 2>&1; echo $? >"$T/$n.code" ) & }
run plain node tests/checks.mjs
if [ -d "$OLD/src" ]; then run parity node tests/engine-parity.mjs "$OLD"; else echo "SKIPPED: no Skypiedia 1 checkout at $OLD" >"$T/parity"; echo 1 >"$T/parity.code"; fi
run safety sh tests/static-checks.sh
run phone env SIZE=phone node tests/browser.cjs
run desktop env SIZE=desktop node tests/browser.cjs
python3 src/build.py --test >/dev/null; run pieces node tests/pieces.cjs
wait
show(){ echo "== $2"; cat "$T/$1"; [ "$(cat "$T/$1.code")" = 0 ] || fail=1; }
show plain "Plain checks"; show parity "Engine matches Skypiedia 1"; show safety "Safety"
show phone "Browser, phone"; show desktop "Browser, desktop"; show pieces "Pieces and the test version"
echo; [ $fail = 0 ] && echo "ALL CHECKS PASS" || echo "SOME CHECKS FAILED"
exit $fail
