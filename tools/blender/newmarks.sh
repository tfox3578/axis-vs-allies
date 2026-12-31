cd /home/claude/blender
while pgrep -f newtowns.sh > /dev/null; do sleep 5; done
for s in "$@"; do timeout 2400 /tmp/bl/v/bin/python auto.py bake $s > /tmp/blt/au_$s.txt 2>&1; echo $s >> /tmp/blt/newdone; done
