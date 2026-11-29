#!/bin/zsh
set -eu

project_dir=${0:A:h}
app_url=http://127.0.0.1:4179
job_label=local.kadr-studio.4179
site_dir="$HOME/Library/Caches/KadrStudio/site"

if [[ ! -f "$project_dir/dist/index.html" ]]; then
  print -u2 'Сначала соберите Kadr Studio командой bun run build.'
  exit 1
fi

/bin/mkdir -p "$site_dir"
/bin/cp -R "$project_dir/dist/." "$site_dir/"

if ! /usr/bin/curl -fsS "$app_url/" 2>/dev/null | /usr/bin/grep -q '<title>Kadr Studio'; then
  /bin/launchctl submit -l "$job_label" -e "${TMPDIR:-/tmp}/kadr-studio-4179.log" -- \
    /usr/bin/python3 -m http.server 4179 --bind 127.0.0.1 --directory "$site_dir" || true
  for _ in {1..20}; do
    if /usr/bin/curl -fsS "$app_url/" 2>/dev/null | /usr/bin/grep -q '<title>Kadr Studio'; then
      break
    fi
    /bin/sleep 0.2
  done
fi

if ! /usr/bin/curl -fsS "$app_url/" 2>/dev/null | /usr/bin/grep -q '<title>Kadr Studio'; then
  print -u2 'Kadr Studio не запустилась. Проверьте, свободен ли порт 4179.'
  exit 1
fi

/usr/bin/open "$app_url/"
