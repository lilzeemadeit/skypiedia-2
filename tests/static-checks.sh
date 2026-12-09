#!/bin/sh
# Guards that must always hold. Run: sh tests/static-checks.sh
cd "$(dirname "$0")/.." || exit 2
fail=0
# 1. every browser storage key is a skypiedia2.* key (never Skypiedia 1's skypiedia.*)
if grep -nE "['\"]skypiedia\.[a-z]" src/*.js src/lib/*.js src/screens/*.js; then echo "FAIL: old skypiedia.* storage key above"; fail=1; fi
# 2. no hard-coded address of the site itself
if grep -nE "github\.io|raw\.githubusercontent\.com" src/*.js src/lib/*.js src/screens/*.js src/build.py; then echo "FAIL: hard-coded site address above"; fail=1; fi
# 3. never the Bounty Board database
if grep -rn "ebsgqefxokkgihfjrvvh" src tools .github; then echo "FAIL: Bounty Board project referenced above"; fail=1; fi
[ $fail = 0 ] && echo "static checks: all pass"
exit $fail
