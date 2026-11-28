cd /home/claude/wt/int72
for t in engine-sim logic-audit related72 loc-info move-touch end-match destroy-summon action44 vis-rules sig-deck pa6-chain mass-s5 ui-smoke online-auth; do
  CHROME_PATH=/usr/bin/google-chrome NODE_PATH=/opt/npm-tools/node_modules SHOTS=/tmp/hxs timeout 1500 node tests/$t.mjs > /home/claude/b44/int72_logs/$t.log 2>&1; echo "$t exit=$?" >> /home/claude/b44/int72_logs/summary.txt
done
echo DONE >> /home/claude/b44/int72_logs/summary.txt
