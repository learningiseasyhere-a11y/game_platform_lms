#!/usr/bin/env bash
set -euo pipefail

# Provisioning script for Hostinger KVM-8 (Ubuntu 26.04 LTS, 8 vCPU, 32 GB RAM)
# Run as root: bash deploy/setup-kvm8.sh

echo "1. Updating system packages..."
apt update && apt upgrade -y

echo "2. Configuring UFW firewall (SSH, HTTP, HTTPS)..."
ufw allow OpenSSH
ufw allow 80/tcp
ufw allow 443/tcp
ufw --force enable

echo "3. Installing Node.js 22 LTS & PM2..."
curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
apt install -y nodejs build-essential
npm install -g pm2

echo "4. Installing MySQL 8, Redis, Nginx, and Certbot..."
apt install -y mysql-server redis-server nginx certbot python3-certbot-nginx

echo "5. Configuring Redis (1.5 GB LRU cache on localhost)..."
sed -i 's/^# maxmemory .*/maxmemory 1536mb/' /etc/redis/redis.conf || true
grep -q "^maxmemory " /etc/redis/redis.conf || echo "maxmemory 1536mb" >> /etc/redis/redis.conf
grep -q "^maxmemory-policy " /etc/redis/redis.conf || echo "maxmemory-policy allkeys-lru" >> /etc/redis/redis.conf
systemctl enable --now redis-server
systemctl restart redis-server

echo "6. Applying MySQL KVM-8 tuning..."
cp deploy/mysql/kvm8-tuning.cnf /etc/mysql/mysql.conf.d/99-kvm8-tuning.cnf
systemctl enable --now mysql
systemctl restart mysql

echo "7. Installing Nginx config & micro-cache..."
mkdir -p /var/cache/nginx/lms_web
cp deploy/nginx/lms-cache.conf /etc/nginx/conf.d/lms-cache.conf
cp deploy/nginx/lms.conf /etc/nginx/sites-available/lms.conf
ln -sf /etc/nginx/sites-available/lms.conf /etc/nginx/sites-enabled/lms.conf
rm -f /etc/nginx/sites-enabled/default
sed -i 's/worker_connections 768;/worker_connections 4096;/' /etc/nginx/nginx.conf
grep -q "worker_rlimit_nofile" /etc/nginx/nginx.conf || sed -i '1i worker_rlimit_nofile 8192;' /etc/nginx/nginx.conf
nginx -t && systemctl reload nginx

echo "Base KVM-8 stack installed! Next steps:"
echo "  1. Create DB & import dump into MySQL"
echo "  2. Set backend/.env and frontend/.env"
echo "  3. Build backend & frontend, then run: pm2 start ecosystem.config.cjs && pm2 save"
echo "  4. Point DNS to this IP, then run: certbot --nginx -d lms.xyzsoftware.in -d api.xyzsoftware.in"
