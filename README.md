# SupplyDesk

Основа прототипа кабинета покупателя. Сейчас реализована только стартовая
страница: заявки, статусы, учебные данные и скачивание счёта добавим следующим этапом.

## Стек

- Next.js (App Router) и React — интерфейс приложения.
- TypeScript — типизация данных заявок и компонентов.
- Обычный CSS и CSS Modules — глобальные стили и изолированные стили компонентов, без Tailwind.
- Prettier — единое форматирование (`npm run format` для применения).
- Framer Motion — установлен для будущих анимаций, пока не используется.
- Docker Compose и Nginx — контейнеризация приложения и единая точка входа.

## Локальный запуск

Нужен Node.js 22 и npm.

```sh
cd client
npm ci
npm run dev
```

Открыть http://localhost:3000.

```sh
npm run lint
npm run format:check
npx tsc --noEmit
npm run build
npm start
```

## Структура

```text
client/                 Next.js и Dockerfile
infra/nginx/            конфигурация reverse proxy
.github/workflows/      место для будущих GitHub Actions
compose.yaml            client и nginx
.env.example            параметры Compose
```

## Запуск контейнеров

Нужны Docker Engine и Docker Compose v2. Из корня проекта:

```sh
cp .env.example .env
# При необходимости изменить HTTP_PORT в .env.
docker compose up -d --build
docker compose ps
docker compose logs -f client nginx
```

По умолчанию Nginx слушает HTTP-порт 80 и проксирует запросы в `client:3000`.
Next.js собирается в standalone-образ и запускается от непривилегированного пользователя.
На хост напрямую опубликован только Nginx.

Остановка:

```sh
docker compose down
```

## Публикация на виртуальной машине

Текущая конфигурация подготавливает HTTP-запуск; HTTPS и автоматический деплой
ещё не настроены, публичное демо на этом этапе не опубликовано.

1. Установить Docker Engine и Compose v2 на VM.
2. После подключения GitHub склонировать репозиторий на VM.
3. Создать `.env` из `.env.example`.
4. Направить DNS-запись `supply.tsaroev.ru` на публичный IP VM.
5. Разрешить входящий TCP-порт 80 и выполнить `docker compose up -d --build`.
6. Проверить `http://supply.tsaroev.ru`.
7. До сдачи задания настроить TLS-сертификат и HTTPS в Nginx, открыть 443
   и добавить перенаправление HTTP на HTTPS. Конфигурацию Certbot и сертификатов добавим отдельно.

После изменения кода обновить checkout на VM и повторить
`docker compose up -d --build`. CI/CD добавим в `.github/workflows/`
после подключения GitHub и настройки доступа к серверу.

## Ограничения

Это начальная структура, не готовое выполнение тестового задания.
Пользовательские сценарии и HTTPS пока не реализованы.
Учебные материалы пока не импортированы. Git не инициализировался инструментами
создания проекта, remote и публикация не настраивались.

При подготовке структуры, конфигурации и стартовой страницы использован AI (Codex).
