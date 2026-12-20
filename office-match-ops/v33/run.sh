#!/bin/sh
# Node 24+. Run the browser suites separately with a local HTTP server.
set -eu
cd "$(dirname "$0")"
node solve.mjs > evidence/solve.log
gzip -9nc audit.json > evidence/audit.json.gz
node replay.mjs > evidence/replay.log
node acceptance.mjs > evidence/engine.log
node --test --test-reporter=tap ./*.test.mjs > evidence/rules.tap
node --test --test-reporter=tap ../tests/*.test.mjs > evidence/free.tap
tail -1 evidence/engine.log
tail -8 evidence/rules.tap
tail -8 evidence/free.tap
