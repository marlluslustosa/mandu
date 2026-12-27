#!/usr/bin/env bash
# Publica no Cloudflare: os vídeos no R2 e a ferramenta no Pages.
# Antes, uma vez neste computador, entre na sua conta (abre o navegador):
#   npx --yes wrangler@4.60.0 login
# Uso, com qualquer combinação das três partes (sem nenhuma, faz as três):
#   bash docs/roteiros-videos/publicar/publicar.sh [videos] [site] [conferir]
# SO='1[0-9]' envia só os vídeos com esses números.
# LOCAL=<pasta> ensaia o envio dos vídeos nessa pasta, sem tocar na conta.
set -euo pipefail
balde=mandu
projeto=mandu
endereco=https://webplssem.marllus.com
roteiros="$(cd "$(dirname "$0")/.." && pwd)"
site="$(cd "$roteiros/../../frontend" && pwd)"
export WRANGLER_SEND_METRICS=false
# Versão fixa: as mais novas exigem Node 22.
# WRANGLER=<caminho> usa uma cópia já instalada.
cf() { if [ -n "${WRANGLER:-}" ]; then "$WRANGLER" "$@"; else npx --yes wrangler@4.60.0 "$@"; fi; }

videos() {
  local onde=(--remote) par lang f tela vez
  if [ -n "${LOCAL:-}" ]; then onde=(--local --persist-to "$LOCAL")
  else cf r2 bucket info "$balde" >/dev/null 2>&1 || cf r2 bucket create "$balde"; fi
  for par in "pt:$roteiros/video" "en:$roteiros/en/video"; do
    lang="${par%%:*}"
    for f in "${par#*:}"/${SO:-[0-9][0-9]}-*.mp4; do
      tela="$(basename "$f" | cut -d- -f2)"
      # Se a rede falhar, tenta até três vezes; na terceira falha, para.
      for vez in 1 2 3; do
        cf r2 object put "$balde/$lang/$tela.mp4" --file "$f" --content-type video/mp4 --cache-control "public, max-age=86400" "${onde[@]}" && break
        [ "$vez" -lt 3 ] || return 1
        sleep 5
      done
    done
  done
}

# O zip é o mesmo conteúdo, para quem preferir enviar pelo painel.
site() {
  (cd "$site" && npm run build && rm -f mandu.zip && cd dist && zip -qr ../mandu.zip .)
  cf pages project list | grep -qw "$projeto" || cf pages project create "$projeto" --production-branch main
  # O endereço antigo continua ligado ao projeto antigo: os dois recebem a mesma versão.
  local p
  for p in "$projeto" webplssem; do
    cf pages deploy "$site/dist" --project-name "$p" --branch main --commit-dirty=true --commit-message "Mandu"
  done
}

conferir() {
  local falhas=0 u r
  for u in $(grep -o 'https://[^"]*\.mp4' "$site/public/videos.json"); do
    r="$(curl -s -o /dev/null -r 0-99 -w '%{http_code} %{content_type}' "$u" || true)"
    [ "$r" = "206 video/mp4" ] || { echo "falhou: $u ($r)"; falhas=1; }
  done
  r="$(curl -s -o /dev/null -w '%{http_code}' "$endereco/" || true)"
  [ "$r" = 200 ] || { echo "falhou: $endereco ($r)"; falhas=1; }
  curl -s "$endereco/videos.json" | cmp -s - "$site/public/videos.json" || { echo "falhou: $endereco não mostra a versão deste computador"; falhas=1; }
  r="$(curl -s -o /dev/null -w '%{http_code}' "$endereco/arquivo-que-nao-existe" || true)"
  [ "$r" = 404 ] || { echo "falhou: arquivo que falta deveria responder 404 ($r)"; falhas=1; }
  [ "$falhas" = 0 ] && echo "tudo no ar"
}

[ $# -gt 0 ] || set -- videos site conferir
for parte in "$@"; do
  case "$parte" in videos|site|conferir) "$parte" ;; *) echo "parte desconhecida: $parte" >&2; exit 1 ;; esac
done
