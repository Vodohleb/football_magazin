import math

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import String as SAString
from sqlalchemy import cast, func, or_, select
from sqlalchemy.orm import Session, joinedload

from app.core.database import get_db
from app.models import Category, Product
from app.schemas.product import ProductOut, ProductPage

router = APIRouter(prefix="/products", tags=["Товары"])

SORT_OPTIONS = {
    "new": Product.created_at.desc(),
    "price_asc": Product.price.asc(),
    "price_desc": Product.price.desc(),
    "rating": Product.rating.desc(),
    "name": Product.name.asc(),
}


@router.get("/filters")
def product_filters(db: Session = Depends(get_db)) -> dict:
    brand_rows = (
        db.execute(
            select(Product.brand)
            .where(Product.brand.isnot(None), Product.is_active.is_(True))
            .distinct()
        )
        .scalars()
        .all()
    )
    brands = sorted({b for b in brand_rows if b})

    size_rows = (
        db.execute(select(Product.sizes).where(Product.is_active.is_(True)))
        .scalars()
        .all()
    )
    sizes: set[str] = set()
    for row in size_rows:
        if isinstance(row, list):
            sizes.update(str(x) for x in row)

    def size_key(value: str) -> tuple[int, float, str]:
        try:
            return (0, float(str(value).replace(",", ".")), "")
        except ValueError:
            return (1, 0.0, str(value))

    price_min, price_max = db.execute(
        select(func.min(Product.price), func.max(Product.price)).where(
            Product.is_active.is_(True)
        )
    ).one()

    return {
        "brands": brands,
        "sizes": sorted(sizes, key=size_key),
        "price_min": float(price_min or 0),
        "price_max": float(price_max or 0),
    }


@router.get("", response_model=ProductPage)
def list_products(
    q: str | None = Query(None, description="Поиск по названию, бренду, описанию"),
    category: str | None = Query(None, description="Slug категории"),
    brand: list[str] | None = Query(None, description="Бренд (можно несколько)"),
    size: str | None = Query(None, description="Размер"),
    min_price: float | None = Query(None, ge=0),
    max_price: float | None = Query(None, ge=0),
    in_stock: bool | None = Query(None),
    featured: bool | None = Query(None),
    sort: str = Query("new", pattern="^(new|price_asc|price_desc|rating|name)$"),
    page: int = Query(1, ge=1),
    limit: int = Query(12, ge=1, le=100),
    include_inactive: bool = Query(False),
    db: Session = Depends(get_db),
) -> ProductPage:
    conditions = []
    if not include_inactive:
        conditions.append(Product.is_active.is_(True))
    if q:
        pattern = f"%{q.strip()}%"
        conditions.append(
            or_(
                Product.name.ilike(pattern),
                Product.brand.ilike(pattern),
                Product.description.ilike(pattern),
            )
        )
    if category:
        conditions.append(Product.category.has(Category.slug == category))
    if brand:
        conditions.append(Product.brand.in_(brand))
    if size:
        conditions.append(cast(Product.sizes, SAString).like(f'%"{size}"%'))
    if min_price is not None:
        conditions.append(Product.price >= min_price)
    if max_price is not None:
        conditions.append(Product.price <= max_price)
    if in_stock:
        conditions.append(Product.stock > 0)
    if featured is not None:
        conditions.append(Product.is_featured.is_(featured))

    total = db.scalar(select(func.count(Product.id)).where(*conditions)) or 0

    stmt = (
        select(Product)
        .options(joinedload(Product.category))
        .where(*conditions)
        .order_by(SORT_OPTIONS.get(sort, SORT_OPTIONS["new"]))
        .offset((page - 1) * limit)
        .limit(limit)
    )
    items = list(db.execute(stmt).unique().scalars().all())

    return ProductPage(
        items=[ProductOut.model_validate(item) for item in items],
        total=total,
        page=page,
        pages=max(1, math.ceil(total / limit)),
    )


@router.get("/id/{product_id}", response_model=ProductOut)
def get_product_by_id(product_id: int, db: Session = Depends(get_db)) -> Product:
    product = db.get(Product, product_id)
    if product is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Товар не найден"
        )
    return product


@router.get("/{slug}", response_model=ProductOut)
def get_product_by_slug(slug: str, db: Session = Depends(get_db)) -> Product:
    product = db.execute(
        select(Product)
        .options(joinedload(Product.category))
        .where(Product.slug == slug)
    ).scalar_one_or_none()
    if product is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Товар не найден"
        )
    return product


@router.get("/{slug}/related", response_model=list[ProductOut])
def related_products(slug: str, db: Session = Depends(get_db)) -> list[Product]:
    product = db.execute(
        select(Product).where(Product.slug == slug)
    ).scalar_one_or_none()
    if product is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Товар не найден"
        )
    stmt = (
        select(Product)
        .options(joinedload(Product.category))
        .where(
            Product.is_active.is_(True),
            Product.id != product.id,
            Product.category_id == product.category_id,
        )
        .limit(4)
    )
    return list(db.execute(stmt).unique().scalars().all())
