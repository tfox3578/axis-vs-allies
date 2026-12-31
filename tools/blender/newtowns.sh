cd /home/claude/blender
for s in "$@"; do timeout 2400 /tmp/bl/v/bin/python town5.py $s bake > /tmp/blt/b5_$s.txt 2>&1; timeout 500 /tmp/bl/v/bin/python town5.py $s geo > /tmp/blt/g_$s.txt 2>&1; echo $s >> /tmp/blt/newdone; done
