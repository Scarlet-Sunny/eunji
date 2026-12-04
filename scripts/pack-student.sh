#!/bin/bash
# 학생 본인 깃허브 리포에 올릴 zip — 깃허브 웹 업로드는 한 번에 100개가 넘으면 거부한다(2026-12-04 애본님).
# 그래서 두 묶음으로 나눈다: 1_먼저_올리기(사이트 + 문서 미리보기 preview-docs) · 2_다음_올리기(슬라이드 미리보기 preview-slides).
# 묶음마다 100개 미만인지 세고, 넘으면 멈춘다. 사용: bash scripts/pack-student.sh  → ~/Downloads/eunji-github-pages.zip
set -euo pipefail
cd "$(dirname "$0")/.."
npm run build:student >/dev/null
OUT=build/pack; rm -rf "$OUT"; mkdir -p "$OUT/1_먼저_올리기" "$OUT/2_다음_올리기"
rsync -a --exclude /preview-slides build/student/ "$OUT/1_먼저_올리기/"
rsync -a build/student/preview-slides "$OUT/2_다음_올리기/"
for d in "$OUT"/*/; do
  n=$(find "$d" -type f | wc -l | tr -d ' ')
  echo "$(basename "$d"): $n 개"
  [ "$n" -lt 100 ] || { echo "HOLD: $(basename "$d") 가 100개 이상 — 더 나눠야 합니다"; exit 1; }
done
cat > "$OUT/올리는 순서.txt" <<'TXT'
깃허브 리포에 올리는 순서 (깃허브 웹은 한 번에 100개까지만 받습니다)

1. 리포 화면에서 Add file → Upload files
2. 「1_먼저_올리기」 폴더 "안의 것"을 모두 끌어다 놓고 Commit changes
3. 다시 Add file → Upload files
4. 「2_다음_올리기」 폴더 "안의" preview-slides 폴더를 끌어다 놓고 Commit changes
5. Settings → Pages → Branch: main / (root) → Save
TXT
ZIP=~/Downloads/eunji-github-pages.zip; rm -f "$ZIP"
(cd "$OUT" && zip -qr "$ZIP" .)
echo "→ $ZIP"
