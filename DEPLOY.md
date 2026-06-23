# Деплой на GitHub Pages

## Шаг 1. Создайте репозиторий на GitHub

1. Зайдите на [github.com](https://github.com)
2. Нажмите «New repository» (зелёная кнопка +)
3. Введите имя: `nps-dashboard` (или другое)
4. Видимость: **Public** (обязательно для GitHub Pages)
5. НЕ ставьте галочку «Add README»
6. Нажмите «Create repository»

## Шаг 2. Загрузите код

**Вариант A — через Git (в терминале):**

```bash
# Перейдите в папку проекта
cd /mnt/agents/output/app

# Инициализация (уже сделана)
# git init
# git add .
# git commit -m "Initial commit"

# Подключите свой репозиторий (ЗАМЕНИТЕ НА СВОЙ ЮЗЕР)
git remote add origin https://github.com/ВАШ_ЮЗЕР/nps-dashboard.git

# Загрузка
git push -u origin main
```

**Вариант B — через архив:**

```bash
# Создайте архив
cd /mnt/agents/output/app
git archive -o nps-dashboard.zip HEAD
```

Затем на GitHub — «Uploading an existing file» — загрузите `nps-dashboard.zip`.

## Шаг 3. Включите GitHub Actions (автодеплой)

Создайте файл `.github/workflows/deploy.yml`:

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Node
        uses: actions/setup-node@v4
        with:
          node-version: 20
          
      - name: Install dependencies
        run: npm ci
        
      - name: Build
        run: npm run build
        
      - name: Copy data to dist
        run: cp -r public/data dist/
        
      - name: Deploy to GitHub Pages
        uses: peaceiris/actions-gh-pages@v3
        with:
          github_token: ${{ secrets.GITHUB_TOKEN }}
          publish_dir: ./dist
```

Закоммить и запушить — деплой сделается автоматически.

## Шаг 4. Настройте GitHub Pages

1. Откройте репозиторий на GitHub
2. Перейдите в **Settings → Pages**
3. **Source**: выберите «Deploy from a branch»
4. **Branch**: выберите `gh-pages` → `/ (root)`
5. Нажмите **Save**

Через 2–5 минут сайт будет доступен по адресу:
`https://ВАШ_ЮЗЕР.github.io/nps-dashboard/`

## Альтернатива: ручной деплой

Если GitHub Actions не нужен:

```bash
cd /mnt/agents/output/app
npm run build
cp -r public/data dist/

# Установите gh-pages CLI:
npm install -g gh-pages

# Деплой dist папки:
gh-pages -d dist
```

Или через Git (без CLI):

```bash
cd /mnt/agents/output/app
npm run build
cp -r public/data dist/

cd dist
git init
git add .
git commit -m "Deploy to GitHub Pages"
git push -f https://github.com/ВАШ_ЮЗЕР/nps-dashboard.git master:gh-pages
```
