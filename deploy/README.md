# Пример деплоя на VPS

В этой папке лежат примеры файлов для деплоя сайта на чистый VPS с Ubuntu/Debian, где:

- Nginx — публичный веб-сервер
- Node.js запускает необязательный API
- systemd следит, чтобы API не падал
- SQLite хранит счётчик просмотров

Перед тем как выполнять эти команды, замените все значения-заглушки:

- `example.com`
- `www.example.com`
- `deploy`
- `/var/www/link-profile`
- `/var/lib/link-profile`
- `RANDOM_SECRET`

## 1. Пользователь для деплоя

Выполните на VPS от `root`:

```bash
adduser --gecos "" --disabled-password deploy
usermod -aG sudo deploy

mkdir -p /home/deploy/.ssh
echo "YOUR_PUBLIC_SSH_KEY" >> /home/deploy/.ssh/authorized_keys
chmod 700 /home/deploy/.ssh
chmod 600 /home/deploy/.ssh/authorized_keys
chown -R deploy:deploy /home/deploy/.ssh
```

Разрешите перезапускать без пароля только этот сервис:

```bash
echo 'deploy ALL=(root) NOPASSWD: /bin/systemctl restart link-profile-api' > /etc/sudoers.d/link-profile
chmod 440 /etc/sudoers.d/link-profile
```

## 2. Установка пакетов

```bash
apt update
apt install -y curl ca-certificates git build-essential nginx
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt install -y nodejs
```

## 3. Папки

```bash
mkdir -p /var/www/link-profile/dist /var/www/link-profile/server
chown -R deploy:deploy /var/www/link-profile

mkdir -p /var/lib/link-profile
chown -R deploy:deploy /var/lib/link-profile
```

## 4. Переменные окружения бэкенда

Создайте `/var/www/link-profile/server/.env`:

```bash
sudo -u deploy tee /var/www/link-profile/server/.env >/dev/null <<EOF
PORT=3000
HOST=127.0.0.1
DB_PATH=/var/lib/link-profile/views.sqlite
IP_SALT=RANDOM_SECRET
CISTIERS_USER_AGENT="MySite/1.0 (+https://example.com; contact@example.com)"
EOF

chmod 600 /var/www/link-profile/server/.env
chown deploy:deploy /var/www/link-profile/server/.env
```

Сгенерируйте соль:

```bash
openssl rand -hex 32
```

## 5. systemd

Скопируйте `deploy/systemd/link-profile-api.service` на сервер и при необходимости поправьте пути и имя сервиса.

Например:

```bash
cp deploy/systemd/link-profile-api.service /etc/systemd/system/link-profile-api.service
systemctl daemon-reload
systemctl enable link-profile-api
```

## 6. Nginx

Скопируйте и отредактируйте `deploy/nginx/link-profile.conf`.

Как минимум поменяйте:

- `server_name`
- `root`
- пути к сертификатам, если управляете TLS вручную

Затем:

```bash
nginx -t
systemctl reload nginx
```

## 7. Деплой со своего компьютера

```bash
REMOTE_HOST=example.com \
REMOTE_USER=deploy \
REMOTE_ROOT=/var/www/link-profile \
SERVICE_NAME=link-profile-api \
./deploy.sh
```

Первый запуск API:

```bash
systemctl start link-profile-api
```

Быстрая проверка:

```bash
curl -i https://example.com/api/health
curl -i -X POST https://example.com/api/views
curl -i "https://example.com/api/cistiers?username=YourNick"
curl -i "https://example.com/api/mytiers/player?username=YourNick"
curl -i https://example.com/api/server
curl -i "https://example.com/api/discord/user?id=YourDiscordId"
curl -I https://example.com/og.png
```
