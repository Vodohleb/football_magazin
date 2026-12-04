from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.api.deps import get_current_user
from app.core.database import get_db
from app.models import CartItem, Product, User
from app.schemas.cart import CartItemCreate, CartItemOut, CartItemUpdate, CartOut

router = APIRouter(prefix="/cart", tags=["Корзина"])


def build_cart(db: Session, user: User) -> CartOut:
    stmt = (
        select(CartItem)
        .options(joinedload(CartItem.product).joinedload(Product.category))
        .where(CartItem.user_id == user.id)
        .order_by(CartItem.created_at)
    )
    rows = list(db.execute(stmt).unique().scalars().all())
    items = [CartItemOut.model_validate(row) for row in rows]
    total = round(sum(item.product.price * item.quantity for item in items), 2)
    count = sum(item.quantity for item in items)
    return CartOut(items=items, total=total, count=count)


@router.get("", response_model=CartOut)
def get_cart(
    user: User = Depends(get_current_user), db: Session = Depends(get_db)
) -> CartOut:
    return build_cart(db, user)


@router.post("/items", response_model=CartOut, status_code=status.HTTP_201_CREATED)
def add_to_cart(
    payload: CartItemCreate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> CartOut:
    product = db.get(Product, payload.product_id)
    if product is None or not product.is_active:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Товар не найден"
        )
    if product.stock <= 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="Товар отсутствует на складе"
        )

    existing = db.execute(
        select(CartItem).where(
            CartItem.user_id == user.id,
            CartItem.product_id == payload.product_id,
            CartItem.size == payload.size,
        )
    ).scalar_one_or_none()

    if existing is not None:
        existing.quantity = min(99, existing.quantity + payload.quantity)
    else:
        db.add(
            CartItem(
                user_id=user.id,
                product_id=payload.product_id,
                quantity=payload.quantity,
                size=payload.size,
            )
        )
    db.commit()
    return build_cart(db, user)


@router.patch("/items/{item_id}", response_model=CartOut)
def update_cart_item(
    item_id: int,
    payload: CartItemUpdate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> CartOut:
    item = db.get(CartItem, item_id)
    if item is None or item.user_id != user.id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Позиция не найдена"
        )
    item.quantity = payload.quantity
    db.commit()
    return build_cart(db, user)


@router.delete("/items/{item_id}", response_model=CartOut)
def remove_cart_item(
    item_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> CartOut:
    item = db.get(CartItem, item_id)
    if item is None or item.user_id != user.id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Позиция не найдена"
        )
    db.delete(item)
    db.commit()
    return build_cart(db, user)


@router.delete("", response_model=CartOut)
def clear_cart(
    user: User = Depends(get_current_user), db: Session = Depends(get_db)
) -> CartOut:
    for item in db.execute(
        select(CartItem).where(CartItem.user_id == user.id)
    ).scalars().all():
        db.delete(item)
    db.commit()
    return build_cart(db, user)
