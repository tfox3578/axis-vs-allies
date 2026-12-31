cd /home/claude/blender; rm -f /tmp/blt/vall
A=$(ls veh/us_*.json veh/de_*.json veh/uk_*.json veh/su_*.json veh/it_*.json veh/jp_*.json | xargs -n1 basename | sed 's/.json//')
for n in $A; do timeout 400 /tmp/bl/v/bin/python vbake.py $n >> /tmp/blt/vbake.txt 2>&1; done; echo ok > /tmp/blt/vall
