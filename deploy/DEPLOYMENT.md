# النشر — المرحلة 6 | لقطة (Lakta)

## هيكل النطاقات

| النطاق | التطبيق | المصدر | الناتج |
|--------|---------|--------|--------|
| `lakta.com` | متجر العملاء | `ecommerce-app/frontend` | `frontend/dist/` |
| `admin.lakta.com` | لوحة التحكم | `ecommerce-app/admin` | `admin/dist/` |
| `api.lakta.com` | FastAPI | `ecommerce-app/backend` | uvicorn `:8000` |

كل واجهة تتصل بالـ API عبر `VITE_API_URL=https://api.lakta.com` (لا تعتمد على proxy من نطاق المتجر).

---

## 1. بناء الواجهات

```bash
# لوحة التحكم
cd ecommerce-app/admin
cp .env.production.example .env.production   # عدّل القيم ثم:
npm ci
npm run build
# الناتج: admin/dist/

# المتجر
cd ../frontend
cp .env.production.example .env.production
npm ci
npm run build
# الناتج: frontend/dist/
```

**Windows (PowerShell):** من جذر `ecommerce-app`:

```powershell
.\deploy\build.ps1
```

**Linux/macOS:**

```bash
chmod +x deploy/build.sh
./deploy/build.sh
```

### Vercel / Netlify (لوحة التحكم فقط)

- **Root directory:** `ecommerce-app/admin`
- **Build command:** `npm run build`
- **Output:** `dist`
- **Environment:** `VITE_API_URL=https://api.lakta.com`
- ملفات جاهزة: `admin/vercel.json`, `admin/netlify.toml`

المتجر يمكن نشره بنفس الأسلوب من `frontend/` على `lakta.com`.

---

## 2. تشغيل الـ API (uvicorn)

```bash
cd ecommerce-app/backend
python -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.production.example .env
# عدّل DATABASE_URL, SECRET_KEY, ALLOWED_ORIGINS

uvicorn app.main:app --host 127.0.0.1 --port 8000 --workers 4
```

**systemd:** انسخ `deploy/systemd/lakta-api.service.example` إلى `/etc/systemd/system/lakta-api.service` وعدّل المسارات.

---

## 3. Nginx

انسخ ملفات `deploy/nginx/*.conf` إلى `/etc/nginx/sites-available/` ثم فعّلها:

```bash
sudo ln -s /etc/nginx/sites-available/lakta.com.conf /etc/nginx/sites-enabled/
sudo ln -s /etc/nginx/sites-available/admin.lakta.com.conf /etc/nginx/sites-enabled/
sudo ln -s /etc/nginx/sites-available/api.lakta.com.conf /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
```

### مسارات الملفات على الخادم (مثال)

```
/var/www/lakta/frontend/dist   ← lakta.com
/var/www/lakta/admin/dist      ← admin.lakta.com
127.0.0.1:8000                 ← api.lakta.com → uvicorn
```

### ملخص التوجيه

```
lakta.com:443        → root frontend/dist (SPA)
admin.lakta.com:443  → root admin/dist (SPA)
api.lakta.com:443    → proxy_pass http://127.0.0.1:8000
```

المنفذ 80 على كل نطاق يعيد التوجيه إلى HTTPS.

---

## 4. متغيرات الإنتاج

### backend `.env`

```env
ENVIRONMENT=production
DEBUG=false
ENFORCE_HTTPS=true
ALLOWED_ORIGINS=["https://lakta.com","https://www.lakta.com","https://admin.lakta.com"]
DATABASE_URL=postgresql://...
SECRET_KEY=<32+ chars random>
```

### admin `.env.production`

```env
VITE_API_URL=https://api.lakta.com
VITE_REQUIRE_HTTPS=true
VITE_USE_ADMIN_API=false
```

### frontend `.env.production`

```env
VITE_API_URL=https://api.lakta.com
```

---

## 5. SSL

استخدم Let's Encrypt (certbot) لكل نطاق:

```bash
sudo certbot --nginx -d lakta.com -d www.lakta.com
sudo certbot --nginx -d admin.lakta.com
sudo certbot --nginx -d api.lakta.com
```

---

## 6. تحقق بعد النشر

- [ ] `https://lakta.com` — المتجر يفتح
- [ ] `https://admin.lakta.com` — تسجيل دخول admin
- [ ] `https://api.lakta.com/health` — `{"status":"healthy"}`
- [ ] `https://api.lakta.com/docs` — معطّل في الإنتاج إن رغبت (اختياري)
- [ ] CORS: لا أخطاء من المتجر أو اللوحة عند استدعاء الـ API
