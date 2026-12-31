cd /home/claude/blender
timeout 900 /tmp/bl/v/bin/python town3g.py bake > /tmp/blt/gs.txt 2>&1
for s in dutch normandy italy stalin africa russia mongol pacific malaya burma phil; do timeout 500 /tmp/bl/v/bin/python town5.py $s geo > /tmp/blt/g_$s.txt 2>&1; done; echo ok > /tmp/blt/gall
