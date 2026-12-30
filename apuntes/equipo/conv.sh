# arranca vite solo mientras dura la prueba y lo para al acabar
cd ${REPO:-/home/user/EraDeLasGuerras}; node node_modules/.bin/vite --port ${PU:-5199} --strictPort > /tmp/claude-0/s/813981952464/scratchpad/equipo/vite_${PU:-5199}.log 2>&1 & V=$!
for i in $(seq 40); do curl -s -o /dev/null localhost:${PU:-5199}/ && break; sleep .5; done
cd /tmp/claude-0/s/813981952464/scratchpad/equipo; timeout ${LIM:-105} "$@"; kill $V; wait $V 2>/dev/null
