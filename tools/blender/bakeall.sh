cd /home/claude/blender
for s in "$@"; do [ -f out/town_$s.json ] || timeout 2400 /tmp/bl/v/bin/python town5.py $s bake > /tmp/blt/b5_$s.txt 2>&1; done
