# SupplyDesk

Кабинет покупателя торговой компании. На странице [заявки № 853933](https://supply.tsaroev.ru/requests/853933)
покупатель видит ход обработки, предложение поставщика по каждой позиции
и предварительную сумму. Ссылка ведёт на production. Для публикации этой версии
изменения должны пройти CI в main и последующий deploy. Локально откройте
[страницу заявки](http://localhost:3000/requests/853933) после запуска клиента.
Корневой адрес тоже открывает заявку.

## Как проверить интерфейс

1. При первом открытии видны данные из `client/src/entities/request/config/order.json`.
   Для 9 из 10 позиций есть предложение. Предварительный итог считается
   в копейках по строкам с ценой и составляет **131 786 ₽**.
   Последняя строка ждёт подбора. Когда поступит предложение, сумма может измениться.
2. Нажмите на этап, чтобы увидеть его смысл. Пройденные этапы отмечены галочкой,
   текущий выделен двойным кольцом и полужирным текстом. Время над линиями — учебная оценка переходов.
   Это пример для демонстрации, сроки отгрузки каждой позиции указаны отдельно.
3. Откройте фильтр ожидающих позиций. В строке видны название и количество из
   заявки, а вместо предложения, цены, суммы и срока стоят пояснение и прочерки.
   Фильтры меняют список. Сводка и счёт относятся ко всей заявке.
4. Нажмите «Скачать счёт (PDF)». Исходный документ `invoice-demo.pdf` включает
   девять позиций. Он учебный и не предназначен для оплаты. Реквизиты
   плательщика расположены под списком товаров и также вымышлены.
5. Нажмите шестерёнку в шапке. Можно выбрать этап вручную, отметить счёт
   оплаченным и вернуть исходное состояние. До появления счёта переключатель
   оплаты заблокирован. Для запуска с начала выберите «Запустить демонстрацию».
6. В течение 25 секунд меняются этапы и суммы. Кнопки над заявкой позволяют
   остановить показ, запустить снова и восстановить исходные данные.
   Колокольчик открывает историю событий. Выбор сообщения отмечает его
   прочитанным и переводит к соответствующему блоку. Можно прочитать все сразу.
   Меню поддерживают Enter, стрелки и Escape.

## Что означают этапы

| Время в демо | Этап | Что видит покупатель |
| --- | --- | --- |
| 0–3 с | Заявка получена | Список принят. Покупатель ждёт начала обработки. |
| 3–15 с | Подбор товаров | Поставщики последовательно подтверждают девять предложений. Появляется учебный PDF. |
| 15–21 с | Предложение согласовано | Согласованы только позиции с известными ценами и сроками. |
| 21–25 с | Оформление закупки | Компания оформляет закупку девяти товаров. По десятому подбор продолжается. |

Ориентировочное время переходов в учебном примере — до 3 часов, 1–2 рабочих
дня и до 1 рабочего дня соответственно. 25 секунд относятся только к демонстрации.
Завершение показа оставляет заявку в обработке. Оплата независима от закупки,
поэтому статус счёта расположен рядом с PDF. Подтверждение оплаты меняет
только учебную отметку и уведомления. Оригинальный PDF сохраняется.

## Архитектура и ограничения

- Next.js App Router и React формируют страницу. Серверные компоненты задают
  структуру кабинета и реквизиты. Клиентские компоненты отвечают за интерактивные
  части. Строгий TypeScript проверяет типы событий и допустимые этапы.
### Где искать код в `client/src`

| Слой | Назначение |
| --- | --- |
| `app` | Маршруты Next.js, компоновка страницы и глобальные стили. |
| `widgets` | Самостоятельные блоки кабинета. В `request-overview` собраны этапы, показатели и счёт. В `product-table` находятся таблица и строки. Шапка и реквизиты живут в `header` и `payer-details`. |
| `features/demo` | Управление учебной заявкой, оплатой, сценарием и историей уведомлений. |
| `entities/request` | Данные заявки, типы товаров и этапов, события, фильтрация и расчёты в целых копейках. |
| `shared` | Кнопка, её варианты и функция `cn` для объединения CSS-классов. |

Алиасы слоёв определены в `client/tsconfig.json`. Next.js и TypeScript используют
одну карту путей. Prettier группирует импорты в порядке внешние пакеты →
`@widgets` → `@features` → `@entities` → `@shared` → родительские и локальные
модули → CSS и SCSS. Для применения из каталога `client` выполните `npm run format`.

Внешний код обращается к слайсу через `index.ts`, например `@features/demo`
или `@widgets/product-table`. Внутри слайса используются относительные импорты.
Правило ESLint проверяет направление импортов по алиасам слоёв и обращения
к внутренним файлам слайсов. Модульные тесты могут обращаться к реализации напрямую.

- В `ui/<имя-компонента>/` рядом лежат компонент, его `.module.scss` и при наличии
  параметров файл `.types.ts`. Пример — `widgets/product-table/ui/product-row/`.
- В `model` находятся типы, состояние и правила его изменения. Например,
  `features/demo/model/store.types.ts` задаёт типы состояния и действий,
  `initial-state.ts` — исходные значения, `store.ts` — действия Zustand,
  `update.ts` — применение изменений, `notifications.ts` — обновление истории,
  а `scenario.ts` связывает время с этапом и количеством предложений.
- В `lib` лежат вспомогательные функции и хуки. Например, `features/demo/lib/engine.ts`
  управляет единственным таймером, а `use-playback.ts` связывает кнопки управления
  с действиями стора. Список уведомлений сохраняется после исчезновения тостов.
- В `config` находятся учебные данные, подписи колонок, фильтры и настройки
  отображения. Добавлять сегмент стоит, когда для него появляется задача.
  При подключении сервера запросы и преобразование ответов можно разместить в `api`
  соответствующего слайса.

### Интерфейс и ограничения

- Таблица позволяет сопоставить исходные и предложенные товары в одной строке.
  На узком экране каждая позиция показана в отдельной карточке. Предварительная сумма
  и счёт доступны в начале страницы. Суммы в рублях форматирует `Intl.NumberFormat`.
- SCSS Modules изолируют стили. CSS-переменные задают общие цвета, интервалы,
  радиусы и типографику. В `shared/ui` используется адаптированный Button shadcn/ui
  с Tailwind. Radix Dropdown Menu отвечает за клавиатуру и фокус, Lucide React —
  за иконки, Framer Motion — за переходы с учётом настроек движения.
- Доступна одна учебная заявка. Состояние живёт в памяти вкладки до перезагрузки.
  Время исходных уведомлений, этапы, оплата и интервалы моделируются локально.
  Реальные платежи и авторизация отсутствуют. Для развития можно вынести заявки
  и счета в API с проверкой прав покупателя, хранить историю в PostgreSQL,
  получать события через SSE или WebSocket и отправлять уведомления в Telegram.
- При разработке использован OpenAI Codex для проектирования интерфейса,
  написания компонентов, настройки окружения, тестирования и документации.
  Данные заказа и учебный PDF предоставлены организатором.

## Локальная разработка

Node.js 22:

```sh
cd client
npm ci
npm run dev
```

Проверки из каталога `client` под Node.js 22:

```sh
npm run format:check
npm run lint
npm run typecheck
npm test
npm run build
```

Команда `npm test` использует Node.js Test Runner и tsx. Тесты охватывают
цены и итог, фильтры, привязку счёта к готовым предложениям, этапы, оплату,
остановку и повторный запуск, очистку таймера и чтение уведомлений.

Либо из корня через Docker с горячим обновлением, без Nginx и Certbot:

```sh
docker compose -f compose.dev.yaml up
# http://localhost:3000
docker compose -f compose.dev.yaml down
```

Локальная проверка production Dockerfile по-прежнему возможна:

```sh
docker buildx build --load -t supplydesk:local ./client
CLIENT_IMAGE=supplydesk:local docker compose up -d --no-build
# После проверки, без удаления TLS-томов:
CLIENT_IMAGE=supplydesk:local docker compose down
```

Production Compose требует явного `CLIENT_IMAGE`; не содержит `build`.
Не запускать локальные production-контейнеры на VM параллельно с существующим проектом.

## CI/CD

1. `ci.yaml`: только push в `main`, включая merge. Существующие проверки
   форматирования, ESLint, типов, production-сборки и Compose сохранены;
   дополнительно проверяются release-скрипты и сценарии выпуска/отката.
2. `deploy.yaml`: только завершение успешного CI для push в `main` этого репозитория.
   Нет `workflow_dispatch`, расписания или запуска по PR/другим веткам.
3. Job `image` проверяет актуальность SHA, затем Buildx собирает production Dockerfile
   на GitHub-hosted runner для `linux/amd64` и `linux/arm64` (QEMU).
   Слои кэшируются в GitHub Actions. Публикация:
   `ghcr.io/m-tsaroev/supplydesk:<полный-40-символьный-SHA>`.
   `latest` не используется; тег относится к проверенному коммиту.
4. Только job публикации получает `packages: write`; остальные jobs и CI —
   `contents: read`. Авторизация GHCR через временный `GITHUB_TOKEN`.
   PAT, registry token на VM, `id-token: write` не нужны.
5. Job `deploy` повторно проверяет HEAD `main` после сборки и перед SSH.
   Если коммит устарел, VM не обновляется. Выпуски в GitHub сериализованы
   `deploy-production`, активный выпуск не отменяется новым push.
6. На VM во временный `.incoming.*` передаются только `compose.yaml`,
   `infra/nginx/*`, `infra/certbot/*`, `infra/server-release.sh`.
   Исходники `client`, зависимости и `.env` не передаются. Старые исходники
   от прежнего rsync-деплоя не удаляются, но больше не используются.
7. Серверный `flock` сериализует применение конфигурации, pull и ручной откат.
   Сначала загружается клиентский образ. Образы Nginx/Certbot скачиваются только
   при отсутствии локально (`pull --policy missing`). Ошибка pull не меняет
   работающие контейнеры и конфигурацию.
8. Клиент запускается с `--no-build --pull never --wait`, проверка готовности — HTTP
   внутри контейнера, ожидание до 180 секунд. Затем запускаются существующие
   Nginx/Certbot без каскадного пересоздания зависимостей. Если настройки Compose
   не менялись, их контейнеры сохраняются. Изменение startup-скрипта требует
   только целевого restart. Nginx получает graceful reload конфигурации и DNS
   upstream, чтобы не обращаться к прежнему IP клиента.
9. После успеха в `.deploy/current-image` записывается образ, предыдущий успешный —
   в `.deploy/previous-image`. При неудаче после переключения клиента скрипт
   выводит этап, `compose ps` и хвост логов и пытается вернуть последний успешный
   образ. На первом выпуске записанной предыдущей версии ещё нет.

`compose.yaml` сохраняет имя проекта `supplydesk` и прежние тома
`supplydesk_certificates`, `supplydesk_acme_webroot`. Серверный `.env` не изменяется.
Не менять `COMPOSE_PROJECT_NAME`, имя проекта или имена volumes при миграции.
Не использовать `down -v`, `volume prune` и не удалять `.deploy`.
Compose up не обеспечивает zero-downtime: при замене клиента возможен короткий перерыв.
Health check подтверждает готовность клиента; публичные DNS, firewall и HTTPS
нужно дополнительно проверить командой `curl` ниже.

## Что вручную настроить на GitHub

- Default branch — `main`; оба workflow должны находиться в ней.
- Actions должны быть разрешены политикой репозитория/организации, включая Docker actions
  и запись packages через `GITHUB_TOKEN`.
- Сохранить environment `production` и прежние secrets (repository или environment):

| Secret | Значение |
| --- | --- |
| `DEPLOY_HOST` | Только IPv4 или DNS-имя VM, без URL/порта/пробелов |
| `DEPLOY_USER` | SSH-пользователь |
| `DEPLOY_SSH_KEY` | Приватный ключ без парольной фразы; публичный ключ в authorized_keys VM |
| `DEPLOY_KNOWN_HOSTS` | Проверенная через доверенный доступ запись host key; для другого порта `[host]:port` |

Variables необязательны: `DEPLOY_PORT` (по умолчанию `22`), `DEPLOY_PATH`
(по умолчанию `/opt/supplydesk`, выделенный абсолютный каталог, без пробелов).

**Первый GHCR package создаётся private даже в публичном репозитории.**
После первой публикации открыть профиль GitHub → Packages → `supplydesk` →
Package settings → Change visibility → Public. При необходимости в Manage Actions
access дать этому репозиторию Write. Если первый deploy уже упал с denied,
после смены видимости сделать Re-run failed jobs. Это повтор проверенного выпуска,
нового независимого триггера deploy нет. Если `main` уже изменился, старый выпуск
будет пропущен — использовать новый успешный CI.

Проверить анонимную загрузку без добавления токена на VM:

```sh
# SHA скопировать из успешного job image (не произвольный HEAD main).
IMAGE_SHA=REPLACE_WITH_PUBLISHED_40_CHARACTER_SHA
anonymous_config=$(mktemp -d)
docker --config "$anonymous_config" pull "ghcr.io/m-tsaroev/supplydesk:$IMAGE_SHA"
rm -rf "$anonymous_config"
```

Публичность образа допустима для этого учебного проекта: в него не включаются
серверный `.env` и SSH secrets. Не добавлять секреты в Dockerfile/build args или
`NEXT_PUBLIC_*`. Не удалять SHA-теги текущего и предыдущего выпусков из GHCR.
Режим доступа и публикации описаны в [документации GHCR](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-container-registry).

## Подготовка VM: Ubuntu 24.04 LTS

На существующей VM с Docker переустанавливать его не нужно. Проверить под
`DEPLOY_USER`: `docker info`, `docker compose version`, `rsync --version`, `flock --version`.
Нужен современный Docker Compose v2 с `--wait`, `--no-build`, `pull --policy missing`.

Для новой VM установка из [официального apt-репозитория Docker](https://docs.docker.com/engine/install/ubuntu/):

```sh
sudo apt-get update
sudo apt-get install -y ca-certificates curl rsync util-linux nano
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc
. /etc/os-release
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu $VERSION_CODENAME stable" | sudo tee /etc/apt/sources.list.d/docker.list >/dev/null
sudo apt-get update
sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin
sudo systemctl enable --now docker
sudo usermod -aG docker "$(id -un)"
```

Переподключиться по SSH для применения группы. Проверить `docker info` без sudo.
Далее под `DEPLOY_USER` (путь заменить, если задан другой `DEPLOY_PATH`):

```sh
sudo install -d -o "$(id -un)" -g "$(id -gn)" /opt/supplydesk
cd /opt/supplydesk
# Только если .env ещё отсутствует. Существующий файл не заменять!
if [ ! -e .env ]; then
  (umask 077; printf 'HTTP_PORT=80\nHTTPS_PORT=443\nCERTBOT_EMAIL=\n' > .env)
fi
nano .env
# Заполнить CERTBOT_EMAIL настоящим адресом, сохранить другие текущие настройки.
chmod 600 .env
```

Клонировать исходный код на VM теперь не требуется. Публичный ключ для deploy
добавить в `~/.ssh/authorized_keys`, host key сверить и сохранить в GitHub secret.
В Yandex Cloud Security Group и firewall ОС открыть входящие TCP 80/443 и SSH-порт.
DNS A `supply.tsaroev.ru` должен вести на публичный IP VM; AAAA оставлять только
при настроенном IPv6 на этой VM. Затем push в `main` запускает CI → image → deploy.
На первом запуске выполнить ручную смену видимости GHCR package, описанную выше.

Для существующей установки сохраняются прежний `.env`, каталог и volumes.
Первая миграция может обновить конфигурацию Nginx, но сертификаты не выпускаются заново.

## Первичный TLS: только если сертификата ещё нет

Deploy поднимает Nginx даже без сертификата: HTTP challenge доступен,
остальные HTTP-запросы возвращают 503 до первичного выпуска. Фоновый Certbot
продлевает существующие сертификаты, но не делает первый выпуск.
После первого успешного deploy на VM:

```sh
cd /opt/supplydesk
export CLIENT_IMAGE=$(cat .deploy/current-image)
docker compose stop certbot
docker compose run --rm --no-deps --entrypoint /bin/sh certbot -c \
  'certbot certonly --webroot -w /var/www/certbot --cert-name supply.tsaroev.ru -d supply.tsaroev.ru --email "${CERTBOT_EMAIL:?Set CERTBOT_EMAIL in .env}" --agree-tos --non-interactive'
docker compose exec -T nginx sh /config/reload.sh
docker compose up -d --no-deps --no-build certbot
curl --fail --show-error --retry 5 --retry-delay 3 https://supply.tsaroev.ru/
```

`--agree-tos` означает принятие условий Let's Encrypt. Если выпуск неудачен,
проверить DNS, порт 80 и логи Certbot. Продление выполняется каждые 12 часов;
Nginx обнаруживает изменившиеся сертификаты в течение минуты.
TLS volumes подключены к Nginx только для чтения. Docker socket не пробрасывается.

## Откат и диагностика

Откат на предыдущий успешный SHA под тем же SSH-пользователем:

```sh
cd /opt/supplydesk
bash infra/server-release.sh rollback "$PWD"
```

Либо на конкретный ранее опубликованный образ:

```sh
cd /opt/supplydesk
IMAGE_SHA=REPLACE_WITH_PUBLISHED_40_CHARACTER_SHA
bash infra/server-release.sh rollback "$PWD" "ghcr.io/m-tsaroev/supplydesk:$IMAGE_SHA"
```

Откат также выполняет pull, health check, reload Nginx и обновляет историю.
Возвращается клиентский образ; инфраструктура и `.env` остаются текущими.
Первый выпуск после миграции не имеет GHCR-предшественника для автоматического
отката. Не запускать повтор старого workflow ради rollback: защита актуальности его пропустит.
Пока выполняется rollback, автоматический deploy ждёт серверный lock до пяти минут.

```sh
cd /opt/supplydesk
export CLIENT_IMAGE=$(cat .deploy/current-image)
docker compose ps
docker compose logs --tail=100 client nginx certbot
curl --fail --show-error https://supply.tsaroev.ru/
```

`denied` при pull обычно означает private package или неправильный путь/SHA.
`unhealthy` — смотреть логи клиента. `503 HTTPS is being configured` — нужен
первый сертификат. `502` — проверить клиент и выполнить `reload.sh` для Nginx.
Скрипт печатает этап отказа без вывода SSH secrets. Неудачные `.incoming.*`
сохраняются для диагностики; после окончания всех выпусков их можно удалить вручную.
Обновление самих Nginx/Certbot выполняется отдельно, в согласованное окно:

```sh
export CLIENT_IMAGE=$(cat .deploy/current-image)
docker compose pull nginx certbot
docker compose up -d --no-deps --no-build nginx certbot
```

## Проверка инфраструктурных изменений

```sh
python3 -m unittest discover -s tests -v
bash -n infra/deploy.sh
bash -n infra/server-release.sh
sh -n infra/nginx/reload.sh
CLIENT_IMAGE=ghcr.io/m-tsaroev/supplydesk:0000000000000000000000000000000000000000 docker compose config --quiet
docker compose -f compose.dev.yaml config --quiet
```

Тесты с подменёнными Docker/rsync проверяют сохранность `.env`, историю SHA,
отказ pull до обновления конфигурации, возврат после unhealthy, ручной откат и lock.
Они не заменяют реальный запуск GitHub Actions и проверку доступа к GHCR/VM.
