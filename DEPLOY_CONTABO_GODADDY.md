## GWC Deployment (Contabo VPS + GoDaddy Domain)

This guide makes the project production-ready with:
- **Docker Compose** (repeatable deploys)
- **Frontend served by Nginx** (inside container)
- **Backend Node/Express** (inside container)
- **Single domain** setup: `https://example.com` with `/api` and `/uploads` proxied to backend
- **Host Nginx + Let's Encrypt** for HTTPS

---

### Prerequisites
- Contabo VPS (Ubuntu 22.04+ recommended)
- A GoDaddy domain (example: `example.com`)
- SSH access to VPS

On VPS install:

```bash
sudo apt update -y
sudo apt install -y ca-certificates curl gnupg nginx
```

Install Docker + Compose plugin (official):

```bash
sudo install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg
sudo chmod a+r /etc/apt/keyrings/docker.gpg
echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu \
  $(. /etc/os-release && echo \"$VERSION_CODENAME\") stable" | \
  sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
sudo apt update -y
sudo apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
sudo usermod -aG docker $USER
```

Log out/in (so docker group applies).

---

### 1) Point GoDaddy DNS to Contabo
In GoDaddy DNS:
- **A record**: `@` → your VPS public IP
- **CNAME**: `www` → `@` (or `example.com`)

Wait for DNS propagation (5–30 minutes, sometimes longer).

---

### 2) Upload project to VPS
Place the repo at:

```bash
mkdir -p ~/apps
cd ~/apps
# upload via git clone, scp, or SFTP so that docker-compose.yml is here:
# ~/apps/GWC-Complete-Project/docker-compose.yml
```

---

### 3) Create backend environment file
The repo contains templates that are safe to commit:
- `backend/env.example`
- `frontend/gwc-frontend/env.example`
- `env.compose.example`

On the VPS, create the real backend `.env`:

```bash
cd ~/apps/GWC-Complete-Project
cp backend/env.example backend/.env
nano backend/.env
```

Minimum required:
- `MONGO_URI` (MongoDB Atlas recommended)
- `JWT_SECRET`
- `CLIENT_URLS=https://example.com,https://www.example.com`
- Email credentials if you need OTP emails

---

### 4) (Optional) Root .env for docker-compose build args
Only needed if your API/uploads are on a separate domain/subdomain.

```bash
cp env.compose.example .env
nano .env
```

If you are using the single-domain setup (recommended), keep them empty.

---

### 5) Start containers

```bash
cd ~/apps/GWC-Complete-Project
docker compose build
docker compose up -d
docker compose ps
```

Your app will now be reachable locally on the VPS at `http://127.0.0.1:8080`.

---

### 6) Host Nginx reverse proxy (public internet + SSL)
Copy the provided config and edit your domain:

```bash
sudo mkdir -p /var/www/certbot
sudo cp ~/apps/GWC-Complete-Project/deploy/host-nginx/gwc.conf /etc/nginx/sites-available/gwc.conf
sudo nano /etc/nginx/sites-available/gwc.conf
```

Replace `example.com www.example.com` with your real domain(s).

Enable site + reload:

```bash
sudo ln -sf /etc/nginx/sites-available/gwc.conf /etc/nginx/sites-enabled/gwc.conf
sudo nginx -t
sudo systemctl reload nginx
```

---

### 7) HTTPS with Let’s Encrypt (Certbot)

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d example.com -d www.example.com
```

Certbot will:
- Create the `443` SSL server block
- Auto-renew certificates

Verify auto-renew:

```bash
sudo certbot renew --dry-run
```

---

### 8) Quick health checks
- Backend health: `https://example.com/api/health`
- Frontend: `https://example.com`

---

### Notes / Production tips
- **Firewall**: allow only `22`, `80`, `443` (and optionally your DB ports if self-hosting Mongo).
- **MongoDB**: use **Atlas**; if self-hosting Mongo, run it in Docker and restrict network access.
- **Secrets**: never commit `.env` files; keep them only on the server.

