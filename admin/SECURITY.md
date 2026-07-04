# أمان لوحة التحكم — المرحلة 5

## منفّذ

| النقطة | التنفيذ |
|--------|---------|
| فصل التوكن | `admin_access_token` / `admin_refresh_token` عبر `src/utils/tokenStorage.ts` — منفصلة عن `access_token` / `refresh_token` للمتجر |
| HTTPS | `enforceHttpsInProduction()` في `main.tsx` + `ENFORCE_HTTPS` على الـ API |
| Rate limiting | `POST /api/auth/login` — 5 طلبات/دقيقة (slowapi) — كافٍ للبداية |
| CSP | `deploy/nginx/admin.lakta.com.conf` — انظر `deploy/DEPLOYMENT.md` |
| bundle منفصل | مشروع `lakta-admin` مستقل، `npm run build` → `admin/dist/` فقط — لا تدمج مع `frontend/dist/` |
| لا فهرسة | `public/robots.txt` + `noindex` في `index.html` |

## لاحقاً

- **Audit log** — من عدّل ماذا ومتى (جدول + middleware)
- **2FA للـ admin** — TOTP أو WebAuthn (اختياري)

## إنتاج

```env
# admin/.env.production
VITE_API_URL=https://api.lakta.com
VITE_REQUIRE_HTTPS=true

# backend/.env
ENVIRONMENT=production
DEBUG=false
ENFORCE_HTTPS=true
ALLOWED_ORIGINS=["https://lakta.com","https://www.lakta.com","https://admin.lakta.com"]
```

انشر على `admin.lakta.com` — دليل كامل: `../deploy/DEPLOYMENT.md`.
