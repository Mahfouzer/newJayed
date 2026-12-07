#!/usr/bin/env bash
# Post-deploy check of the .htaccess rules. Exits 1 on any mismatch.
# Usage: bash scripts/check-hosting.sh [https://jayed.studio]
set -u
BASE=${1:-https://jayed.studio}
HOST=${BASE#https://}
fail=0

check() { # url expected-status [expected-location]
  read -r code loc < <(curl -s -o /dev/null -w '%{http_code} %{redirect_url}' --max-time 20 "$1")
  if [ "$code" = "$2" ] && [ "${3:-}" = "${loc:-}" ]; then
    echo "PASS $2 $1 ${3:-}"
  else
    echo "FAIL $1: expected $2 ${3:-}, got $code ${loc:-}"
    fail=1
  fi
}

check "https://www.$HOST/about"          301 "$BASE/about"
check "http://$HOST/about"               301 "$BASE/about"
check "$BASE/projects/samama/"           301 "$BASE/projects/samama"
check "$BASE/projects/samama"            200
check "$BASE/index.html"                 301 "$BASE/"
check "$BASE/about/index.html"           301 "$BASE/about"
check "$BASE/work"                       301 "$BASE/projects"
check "$BASE/work/samama"                301 "$BASE/projects/samama"
check "$BASE/blog"                       301 "$BASE/blogs"
check "$BASE/blog/building-for-the-gulf" 301 "$BASE/blogs/building-for-the-gulf"
check "$BASE/no-such-page"               404
check "$BASE/assets/missing.js"          404
check "$BASE/assets/"                    404
check "$BASE/robots.txt"                 200
check "$BASE/sitemap.xml"                200
exit $fail
