E=/tmp/claude-0/s/813981952464/scratchpad/equipo
cd $E/bus_dist && python3 -I -m http.server 5321 >/dev/null 2>&1 & V=$!
sleep 1; cd $E; PU=5321 timeout ${LIM:-112} node "$@"; R=$?; kill $V 2>/dev/null; exit $R
