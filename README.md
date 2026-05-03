# Nexus Demo App — Monitored Vulnerable Web Application

A professional, enterprise-style web application instrumented for cybersecurity demonstration.
Acts as an attack target that generates structured security events and forwards them to
an external SOC Analysis Platform.

---

## Quick Start (Docker)

```bash
# 1. Clone and enter project
cd nexus-demo-app

# 2. Copy and configure environment
cp backend/.env backend/.env.local
# Edit backend/.env — set SOC_API_ENDPOINT, SOC_API_TOKEN

# 3. Start all services
docker-compose up --build

# 4. Run migrations and seed demo data
docker-compose exec backend python manage.py migrate
docker-compose exec backend python manage.py seed_demo

# 5. Open in browser
#    Frontend: http://localhost:3000
#    Backend API: http://localhost:8000/api/
```

---

## Demo Credentials

| Role  | Email               | Password        |
|-------|---------------------|-----------------|
| Admin | admin@nexus.demo    | DemoAdmin2025!  |
| User  | demo@nexus.demo     | DemoUser2025!   |

---

## Attack Scenarios

### 1. SQL Injection
```
GET /api/store/products/?q=1'+OR+'1'='1
```
→ SecurityEvent (critical) created → forwarded to SOC

### 2. XSS
Submit a review with body: `<script>alert('xss')</script>`
→ SecurityEvent (high) created → forwarded to SOC

### 3. Brute Force Login
```bash
for i in {1..10}; do
  curl -X POST http://localhost:8000/api/auth/login/ \
    -H "Content-Type: application/json" \
    -d '{"email":"target@test.com","password":"wrong'$i'"}'
done
```
→ SecurityEvent (high) after 5th failure

### 4. Honeypot Probe
```
GET http://localhost:8000/.env
GET http://localhost:8000/wp-login.php
GET http://localhost:8000/phpmyadmin/
```
→ Instant HoneypotHit + SecurityEvent (confidence=1.0)

### 5. Path Traversal
```
GET /api/store/products/?q=../../etc/passwd
```
→ SecurityEvent (critical)

### 6. Scanner User-Agent
```bash
curl -A "sqlmap/1.7.8" http://localhost:8000/api/store/products/
```
→ SecurityEvent (critical, block_recommended=true)

---

## SOC Integration

The app sends events to:
```
POST {SOC_API_ENDPOINT}/api/events/ingest/
Authorization: Bearer {SOC_API_TOKEN}
```

The SOC platform can push IP blocks to:
```
POST http://localhost:8000/api/security/webhook/block/
X-SOC-Signature: sha256=<hmac>
Body: {"ip_address": "1.2.3.4", "reason": "...", "severity": "high"}
```

---

## Architecture

```
Attacker → Security Middleware → Django Views
                    ↓
           Detection Engine (SQLi, XSS, brute force, traversal, UA, honeypot)
                    ↓
           SecurityEvent (PostgreSQL)
                    ↓
           SOC Sender (Celery async)
                    ↓
           SOC Platform API
                    ↓
           Analyst → Block IP → Webhook back → BlockedIP table
                                                      ↓
                              Next request → 403 Blocked page
```

---

## Project Structure

```
nexus-demo-app/
├── backend/               # Django 5 + DRF
│   ├── apps/
│   │   ├── core/          # User, Profile, auth endpoints
│   │   ├── store/         # Products, Categories, Orders
│   │   ├── reviews/       # Reviews (XSS surface)
│   │   ├── uploads/       # File upload with filename detection
│   │   ├── security/      # SecurityEvent, BlockedIP, detectors, SOC sender
│   │   └── honeypot/      # Trap URL handlers
│   ├── middleware/        # SecurityInspectorMiddleware
│   ├── tasks/             # Celery tasks
│   └── config/            # Django settings
└── frontend/              # React 18 + Vite + Tailwind
    └── src/
        ├── pages/         # Home, Auth, Store, Profile, Uploads, Security
        ├── components/    # UI kit, Layout, SeverityBadge
        ├── services/      # API service layer
        └── store/         # Zustand state (auth, cart)
```

---

## Security Notes

- Django ORM prevents actual SQLi execution — payloads are detected but never run unsafely
- All template output is escaped — XSS payloads are stored safely and never rendered raw
- No eval/exec in any view code
- Set `DEBUG=False` for any non-localhost deployment
- Rotate `SECRET_KEY` per demo environment
- This project is for **controlled lab/demo environments only**
