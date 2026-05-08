#!/bin/bash
# 오늘의쓱 - GitHub Pages 배포 스크립트
# 사용법: bash deploy.sh YOUR_GITHUB_USERNAME

set -e

USERNAME=${1:-"your-username"}
REPO="today-ssuk"

echo "🧺 오늘의쓱 GitHub Pages 배포 시작..."

# 1. 메인 브랜치 설정
git branch -m main 2>/dev/null || true

# 2. GitHub 레포 생성 (gh CLI 필요)
if command -v gh &> /dev/null; then
  gh repo create "$REPO" --public --source=. --remote=origin 2>/dev/null || true
else
  echo ""
  echo "⚠️  GitHub CLI가 없습니다. 수동으로 레포를 생성해 주세요:"
  echo "   1. https://github.com/new 에서 '$REPO' 레포 생성 (Public)"
  echo "   2. 아래 명령어 실행:"
  echo "      git remote add origin https://github.com/$USERNAME/$REPO.git"
  echo ""
  read -p "레포 생성 후 Enter를 눌러주세요..."
fi

# 3. 메인 브랜치 푸시
git push -u origin main

# 4. 프론트엔드 빌드
echo "📦 프론트엔드 빌드 중..."
cd frontend
npm install
npm run deploy
cd ..

# 5. gh-pages 브랜치 생성 및 배포
echo "🚀 GitHub Pages 배포 중..."
git checkout --orphan gh-pages
git rm -rf . 2>/dev/null || true
cp -r frontend/dist/* .
touch .nojekyll
git add -A
git commit -m "deploy: GitHub Pages"
git push origin gh-pages --force

# 6. 메인 브랜치로 복귀
git checkout main

echo ""
echo "✅ 배포 완료!"
echo "🔗 https://$USERNAME.github.io/$REPO/"
echo ""
echo "⚙️  GitHub에서 Settings > Pages > Branch를 'gh-pages'로 설정해 주세요"
