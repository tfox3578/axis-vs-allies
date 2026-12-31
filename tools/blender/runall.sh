cd /home/claude/blender
P=/tmp/bl/v/bin/python
$P sherman.py bake > /tmp/blt/l_sh.txt 2>&1
$P hq.py bake > /tmp/blt/l_hq.txt 2>&1
$P hq.py bake snow > /tmp/blt/l_hqs.txt 2>&1
$P town.py bake > /tmp/blt/l_town.txt 2>&1
