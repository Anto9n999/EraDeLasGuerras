# arranca vite solo mientras dura la prueba y lo para al acabar
cd /home/user/EraDeLasGuerras; node node_modules/.bin/vite --port 5199 --strictPort > /tmp/claude-0/s/813981952464/scratchpad/vite.log 2>&1 & V=$!
for i in $(seq 40); do curl -s -o /dev/null localhost:5199/ && break; sleep .5; done
cd /tmp/claude-0/s/813981952464/scratchpad; timeout 105 "$@"; kill $V; wait $V 2>/dev/null
