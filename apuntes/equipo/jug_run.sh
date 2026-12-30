# sirve mi compilación propia (no usa vite: evita el bloqueo con los demás)
cd /tmp/claude-0/s/813981952464/scratchpad/equipo
python3 -I -m http.server 5311 --bind 127.0.0.1 -d jug_dist >/dev/null 2>&1 & S=$!
sleep 1; PU=5311 timeout ${LIM:-150} node "$@"; kill $S
