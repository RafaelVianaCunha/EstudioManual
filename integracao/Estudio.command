#!/bin/zsh
set -eu
cd "$(dirname "$0")/EstudioManual"
export PATH="/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin:$PATH"
export PYTHONNOUSERSITE=1
umask 077
if [[ "${1:-}" == '--verificar' && -x '.venv/bin/python' ]]; then
  exec .venv/bin/python -m tools.conferir --integral
fi
# A conta existente do YouTube está vinculada ao ambiente da videoteca no macOS.
interprete=../../.venv/bin/python
export PYTHONWARNINGS="ignore:urllib3 v2 only supports OpenSSL"
if [[ ! -x "$interprete" || ! -e 'public/app.js' ]]; then
  print 'A instalação do Estúdio precisa de reparo. Abra EstudioManual/AGENTS.md.'
  exit 1
fi
case "${1:-}" in
  --verificar) exec "$interprete" -m tools.conferir --integral ;;
  --sem-abrir) exec "$interprete" -m estudio.server ;;
  '') exec "$interprete" -m estudio.server --open ;;
  *) print 'Use --verificar ou --sem-abrir.'; exit 2 ;;
esac
