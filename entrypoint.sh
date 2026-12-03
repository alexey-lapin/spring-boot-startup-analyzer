#!/bin/sh
set -e
: "${UI_PUBLIC_PATH:=}"

# The build uses a placeholder base path: every prerendered page, script and stylesheet has it.
find /usr/share/nginx/html -type f \( -name '*.html' -o -name '*.js' -o -name '*.css' \) \
  -exec sed -i "s@/__PUBLIC_PATH_REPLACE__@$UI_PUBLIC_PATH@g" {} +
