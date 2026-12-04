from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session, joinedload

from app.api.deps import get_current_admin
from app.core.database import get_db
from app.core.utils import unique_slug
from app.models import Category, Order, Product, User
from app.schemas.category import CategoryCreate, CategoryOut, CategoryUpdate
from app.schemas.order import OrderOut, OrderStatusUpdate
from app.schemas.product import ProductCreate, ProductOut, ProductUpdate

router = APIRouter(
    prefix="/admin",
    tags=["Админ"],
    dependencies=[Depends(get_current_admin)],
)


@router.get("/stats")
def get_stats(db: Session = Depends(get_db)) -> dict:
    products = db.scalar(select(func.count(Product.id))) or 0
    users = db.scalar(select(func.count(User.id))) or 0
    orders = db.scalar(select(func.count(Order.id))) or 0
    new_orders = (
        db.scalar(select(func.count(Order.id)).where(Order.status == "new")) or 0
    )
    revenue = (
        db.scalar(
            select(func.coalesce(func.sum(Order.total), 0)).where(
                Order.status.in_(["processing", "shipped", "completed"])
            )
        )
        or 0
    )
    low_stock = (
        db.scalar(select(func.count(Product.id)).where(Product.stock <= 3)) or 0
    )
    return {
        "products": products,
        "users": users,
        "orders": orders,
        "new_orders": new_orders,
        "revenue": float(revenue),
        "low_stock": low_stock,
    }


# ----------------------------- Категории -----------------------------


@router.get("/categories", response_model=list[CategoryOut])
def admin_categories(db: Session = Depends(get_db)) -> list[Category]:
    return list(db.execute(select(Category).order_by(Category.name)).scalars().all())


@router.post("/categories", response_model=CategoryOut, status_code=status.HTTP_201_CREATED)
def create_category(
    payload: CategoryCreate, db: Session = Depends(get_db)
) -> Category:
    slug = payload.slug.strip() or payload.name
    category = Category(
        name=payload.name,
        slug=unique_slug(db, Category, slug),
        description=payload.description,
        image_url=payload.image_url,
    )
    db.add(category)
    db.commit()
    db.refresh(category)
    return category


@router.patch("/categories/{category_id}", response_model=CategoryOut)
def update_category(
    category_id: int, payload: CategoryUpdate, db: Session = Depends(get_db)
) -> Category:
    category = db.get(Category, category_id)
    if category is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Категория не найдена"
        )
    data = payload.model_dump(exclude_unset=True)
    if "slug" in data and data["slug"]:
        data["slug"] = unique_slug(db, Category, data["slug"], exclude_id=category.id)
    for field, value in data.items():
        setattr(category, field, value)
    db.commit()
    db.refresh(category)
    return category


@router.delete("/categories/{category_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_category(category_id: int, db: Session = Depends(get_db)) -> None:
    category = db.get(Category, category_id)
    if category is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Категория не найдена"
        )
    db.delete(category)
    db.commit()


# ------------------------------ Товары -------------------------------


@router.get("/products", response_model=list[ProductOut])
def admin_products(
    q: str | None = Query(None),
    db: Session = Depends(get_db),
) -> list[Product]:
    stmt = select(Product).options(joinedload(Product.category)).order_by(
        Product.created_at.desc()
    )
    if q:
        stmt = stmt.where(Product.name.ilike(f"%{q.strip()}%"))
    return list(db.execute(stmt).unique().scalars().all())


@router.post("/products", response_model=ProductOut, status_code=status.HTTP_201_CREATED)
def create_product(
    payload: ProductCreate, db: Session = Depends(get_db)
) -> Product:
    data = payload.model_dump()
    slug_source = data.pop("slug", None) or payload.name
    product = Product(**data, slug=unique_slug(db, Product, slug_source))
    db.add(product)
    db.commit()
    db.refresh(product)
    return product


@router.patch("/products/{product_id}", response_model=ProductOut)
def update_product(
    product_id: int, payload: ProductUpdate, db: Session = Depends(get_db)
) -> Product:
    product = db.get(Product, product_id)
    if product is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Товар не найден"
        )
    data = payload.model_dump(exclude_unset=True)
    if "slug" in data and data["slug"]:
        data["slug"] = unique_slug(db, Product, data["slug"], exclude_id=product.id)
    for field, value in data.items():
        setattr(product, field, value)
    db.commit()
    db.refresh(product)
    return product


@router.delete("/products/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_product(product_id: int, db: Session = Depends(get_db)) -> None:
    product = db.get(Product, product_id)
    if product is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Товар не найден"
        )
    db.delete(product)
    db.commit()


# ------------------------------ Заказы -------------------------------


@router.get("/orders", response_model=list[OrderOut])
def admin_orders(
    status_filter: str | None = Query(None, alias="status"),
    db: Session = Depends(get_db),
) -> list[Order]:
    stmt = select(Order).options(joinedload(Order.items)).order_by(
        Order.created_at.desc()
    )
    if status_filter:
        stmt = stmt.where(Order.status == status_filter)
    return list(db.execute(stmt).unique().scalars().all())


@router.patch("/orders/{order_id}/status", response_model=OrderOut)
def update_order_status(
    order_id: int, payload: OrderStatusUpdate, db: Session = Depends(get_db)
) -> Order:
    order = db.execute(
        select(Order).options(joinedload(Order.items)).where(Order.id == order_id)
    ).unique().scalar_one_or_none()
    if order is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Заказ не найден"
        )
    order.status = payload.status
    db.commit()
    db.refresh(order)
    return order
