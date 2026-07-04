"""Admin file upload endpoint."""
import os
import uuid
from typing import Annotated
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from app.config import settings
from app.core.dependencies import get_admin_user
from app.models.user import User

router = APIRouter(prefix="/upload", tags=["Admin Upload"])

ALLOWED_TYPES = {"image/jpeg", "image/png", "image/webp", "image/gif"}


@router.post("")
async def upload_image(
    current_user: Annotated[User, Depends(get_admin_user)],
    file: UploadFile = File(...),
):
    """Upload an image for products/stores. Returns a public URL path."""
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(status_code=400, detail="نوع الملف غير مدعوم. استخدم JPG أو PNG أو WebP")

    content = await file.read()
    if len(content) > settings.MAX_UPLOAD_SIZE:
        raise HTTPException(status_code=400, detail="حجم الملف يتجاوز الحد المسموح (5MB)")

    ext = "jpg"
    if file.filename and "." in file.filename:
        ext = file.filename.rsplit(".", 1)[-1].lower()[:5]

    filename = f"{uuid.uuid4().hex}.{ext}"
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    filepath = os.path.join(settings.UPLOAD_DIR, filename)

    with open(filepath, "wb") as f:
        f.write(content)

    url = f"/uploads/{filename}"
    return {"url": url, "filename": filename}
