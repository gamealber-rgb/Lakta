# Nginx — لقطة

| الملف | النطاق | الجذر / الوجهة |
|-------|--------|----------------|
| `lakta.com.conf` | المتجر | `/var/www/lakta/frontend/dist` |
| `admin.lakta.com.conf` | لوحة التحكم | `/var/www/lakta/admin/dist` |
| `api.lakta.com.conf` | API | `proxy_pass` → `127.0.0.1:8000` |

عدّل مسارات SSL بعد `certbot`. راجع `../DEPLOYMENT.md`.
