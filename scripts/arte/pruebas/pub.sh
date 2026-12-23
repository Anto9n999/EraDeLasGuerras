#!/bin/bash
# pub.sh version "texto" "texto mapa". Hay otra sesión (PC) publicando: primero se trae lo suyo, luego se numera.
cd /home/user/EraDeLasGuerras
git fetch -q origin main
if [ -n "$(git log --oneline HEAD..origin/main)" ]; then echo "HAY CAMBIOS NUEVOS EN MAIN: commit, merge y pruebas antes de publicar"; git log --oneline HEAD..origin/main; exit 2; fi
python3 scripts/version.py "$1" "$2" "$3" 2>/dev/null | tail -1
npm run build >/tmp/build.out 2>&1 || { tail -20 /tmp/build.out; exit 1; }
git add -A && git commit -qm "v$1: $3

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01Nx9wcwjrpD1GWV6ooFvUCB" && git push -q origin HEAD:main && git push -q origin HEAD:claude/gracious-thompson-jqp5xo
git status -sb | head -1; git log --oneline -1
