#!/usr/bin/env bash
# Khởi chạy prototype và mở trình duyệt. Dùng: ./start.sh [port]
cd "$(dirname "$0")"
PORT="${1:-5173}"
URL="http://localhost:$PORT"
if command -v node >/dev/null 2>&1; then
  (sleep 1; open "$URL" 2>/dev/null || xdg-open "$URL" 2>/dev/null) &
  exec node scripts/serve.js "$PORT"
elif command -v python3 >/dev/null 2>&1; then
  echo "Prototype chạy tại $URL  (Ctrl+C để dừng)"
  (sleep 1; open "$URL" 2>/dev/null || xdg-open "$URL" 2>/dev/null) &
  exec python3 -m http.server "$PORT" --bind 127.0.0.1
else
  echo "Không thấy node hoặc python3. Mở thẳng file index.html cũng chạy được."
  open index.html 2>/dev/null || xdg-open index.html
fi
