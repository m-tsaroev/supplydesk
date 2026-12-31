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
infra/nginx/            HTTP/HTTPS и перезагрузка сертификатов
infra/certbot/          цикл продления сертификатов
.github/workflows/      CI для main и deploy после успешного CI
compose.yaml            production: client, nginx, certbot
compose.dev.yaml        разработка: Next.js с горячим обновлением
.env.example            параметры Compose
```

## Разработка в Docker

Нужны Docker Engine и Docker Compose v2. Конфигурации независимые: dev запускается
явно с `-f`, объединять её с production-файлом не нужно.

```sh
docker compose -f compose.dev.yaml up
```

Открыть http://localhost:3000. Исходники подключены через bind mount,
`node_modules` и `.next` хранятся в отдельных dev-томах.
При изменении зависимостей перезапустить сервис — `npm ci` выполняется при запуске.
Nginx и Certbot в dev отсутствуют.

```sh
docker compose -f compose.dev.yaml down
```

## Production на виртуальной машине

1. Установить Docker Engine и Compose v2, склонировать репозиторий.
2. Направить DNS `supply.tsaroev.ru` на публичный IP VM. Если есть AAAA-запись,
   она также должна вести на эту VM, иначе удалить её.
3. Открыть входящие TCP-порты 80 и 443.
4. Подготовить окружение и запустить клиент с Nginx:

```sh
cp .env.example .env
# Заполнить CERTBOT_EMAIL в .env настоящим адресом.
docker compose up -d --build client nginx
```

До первого выпуска сертификата Nginx обслуживает ACME challenge по HTTP,
а остальные запросы получают 503. Отсутствие сертификата не мешает старту Nginx.

Выпустить сертификат (указание `--agree-tos` означает принятие условий Let's Encrypt):

```sh
# При повторном ручном выпуске остановить фоновое продление, чтобы избежать блокировки.
docker compose stop certbot
docker compose run --rm --no-deps --entrypoint /bin/sh certbot -c \
  'certbot certonly --webroot -w /var/www/certbot --cert-name supply.tsaroev.ru -d supply.tsaroev.ru --email "${CERTBOT_EMAIL:?Set CERTBOT_EMAIL in .env}" --agree-tos --non-interactive'
docker compose up -d certbot
```

Certbot получает `CERTBOT_EMAIL` из `.env` через окружение Compose-сервиса.
В течение минуты Nginx обнаружит сертификат, включит 443 и перенаправление HTTP
на https://supply.tsaroev.ru. Проверить логи:

```sh
docker compose ps
docker compose logs --tail=100 nginx certbot
```

Certbot проверяет необходимость продления каждые 12 часов.
Nginx раз в минуту проверяет изменение сертификата и ключа и применяет их
через `nginx -t` и graceful reload. Docker socket контейнерам не передаётся.
Сертификаты и ACME webroot хранятся в именованных томах;
Nginx подключает их только для чтения. Не удалять том `certificates` при обновлении.

Проверка продления через тестовую среду Let's Encrypt:

```sh
docker compose stop certbot
docker compose run --rm --no-deps --entrypoint certbot certbot renew --dry-run
docker compose up -d certbot
```

Next.js собирается в standalone-образ и работает от непривилегированного пользователя.
На хост опубликованы только порты Nginx. После обновления исходников:

```sh
docker compose up -d --build
docker compose logs --tail=100 client nginx certbot
```

Обновление образов Nginx и Certbot выполняется явно:

```sh
docker compose pull nginx certbot
docker compose up -d
```

Остановка без удаления сертификатов:

```sh
docker compose down
```

Публичное демо ещё не развёрнуто. Выпуск и продление сертификатов требуют
доступного домена и портов на VM; локально они не выполнялись.
CI/CD настроен в `.github/workflows/`; перед первым запуском заполнить настройки ниже.
Режим webroot выбран согласно [документации Certbot](https://eff-certbot.readthedocs.io/en/stable/using.html#webroot).

## GitHub Actions

`ci.yaml` запускается только на `push` в `main`: прямой коммит или результат merge.
Проверяет форматирование, ESLint, TypeScript, production-сборку, Compose и синтаксис
shell-скриптов. PR и изменения в остальных ветках не запускают CI.

`deploy.yaml` слушает завершение workflow `CI` и допускает deploy только после
успешного CI, запущенного push-событием в `main` этого репозитория.
При failed/cancelled CI job деплоя пропускается. Ручных и плановых триггеров нет.
Используется именно SHA, который проверил CI. Устаревший SHA пропускается, если
в `main` уже появился новый коммит; деплои выполняются последовательно.
Связка `workflow_run` описана в [документации GitHub](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#workflow_run).

В GitHub создать environment `production` и добавить в него secrets
(можно также использовать repository secrets):

| Secret | Значение |
| --- | --- |
| `DEPLOY_HOST` | Публичный IPv4 или DNS-имя VM |
| `DEPLOY_USER` | SSH-пользователь с доступом к Docker и каталогу приложения |
| `DEPLOY_SSH_KEY` | Приватный SSH-ключ без парольной фразы для автоматического деплоя |
| `DEPLOY_KNOWN_HOSTS` | Проверенная запись SSH host key сервера в формате known_hosts |

Публичную часть SSH-ключа добавить в `authorized_keys` пользователя на VM.
Host key сверить через доверенный доступ к VM; workflow не отключает проверку
подлинности SSH-сервера. Для нестандартного порта запись known_hosts должна
использовать формат `[host]:port`.

Environment/repository variables:

| Variable | По умолчанию |
| --- | --- |
| `DEPLOY_PORT` | `22` |
| `DEPLOY_PATH` | `/opt/supplydesk` |

На VM нужны Bash, rsync, Docker и Compose v2. Заранее создать выделенный каталог
`DEPLOY_PATH`, передать его пользователю деплоя и положить в него `.env`
по образцу `.env.example`. Путь должен быть абсолютным, минимум с двумя сегментами,
без пробелов, например `/opt/supplydesk` или `/home/deploy/supplydesk`.

Deploy синхронизирует исходники через rsync, удаляя устаревшие файлы в этом каталоге;
`.env`, `.env.*` (кроме шаблона), `.git`, зависимости и служебные каталоги исключены.
Хранить в нём только файлы проекта. Сертификаты остаются в Docker volumes.
Затем выполняется сборка на VM и `docker compose up` с ожиданием готовности клиента,
пересозданием контейнеров для применения конфигов и проверкой `nginx -t`.
Первичный выпуск сертификата выполняется отдельно по инструкции выше.
Автоматического отката при неудачном деплое пока нет.

Workflow-файлы должны попасть в default branch; для этой схемы установить `main`
как default branch. До настройки secrets успешный CI завершится попыткой deploy,
которая явно сообщит об отсутствующих настройках. Workflows здесь подготовлены,
на GitHub и VM из локальной среды ещё не запускались.

## Если deploy завершился с exit code 1

Скрипт `infra/deploy.sh` печатает текущий этап и отдельное сообщение о том,
какая предварительная проверка не прошла. Значения SSH secrets не выводятся.

Для первого запуска на VM должны существовать каталог `DEPLOY_PATH` и файл
`.env` в нём. Например, войдя по SSH именно под пользователем `DEPLOY_USER`:

```sh
sudo install -d -o "$(id -un)" -g "$(id -gn)" /opt/supplydesk
# Создать .env по .env.example, указав свой CERTBOT_EMAIL.
nano /opt/supplydesk/.env
chmod 600 /opt/supplydesk/.env
```

Если проект на VM находится в другом каталоге, вместо создания нового каталога
установить GitHub variable `DEPLOY_PATH` равным существующему выделенному каталогу
проекта. На сервере также нужны `rsync`, Compose v2 и доступ SSH-пользователя
к работающему Docker daemon. Проверить под тем же пользователем:

```sh
command -v rsync
docker compose version
docker info
```

В `DEPLOY_HOST` указывать только IP или DNS-имя, без `https://`, порта, пути
и пробелов. В `DEPLOY_USER` — только имя SSH-пользователя.

## Ограничения

Это начальная структура, не готовое выполнение тестового задания.
Пользовательские сценарии пока не реализованы. Конфигурация HTTPS подготовлена;
реальные сертификаты ещё не выпущены.
Учебные материалы пока не импортированы. Git не инициализировался инструментами
создания проекта, remote и публикация не настраивались.

При подготовке структуры, конфигурации и стартовой страницы использован AI (Codex).
