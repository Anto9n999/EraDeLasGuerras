# espera a que ningún otro agente tenga vite abierto en este proyecto y entonces lanza el guion
cd /tmp/claude-0/s/813981952464/scratchpad/equipo
for i in $(seq 160); do pgrep -f 'vite --port' >/dev/null || break; sleep 3; done
REPO=$PWD/estable PU=5331 timeout 118 bash conv.sh node $PWD/$1 2>&1 | tail -40
grep -m1 'Found another' vite_5331.log
