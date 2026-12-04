from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from fastapi import APIRouter, Depends, HTTPException, status

from app.api.deps import get_current_user
from app.core.database import get_db
from app.models import CartItem, Order, OrderItem, Product, User
from app.schemas.order import OrderCreate, OrderOut

router = APIRouter(prefix="/orders", tags=["Заказы"])


@router.post("", response_model=OrderOut, status_code=status.HTTP_201_CREATED)
def create_order(
    payload: OrderCreate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Order:
    cart_items = list(
        db.execute(
            select(CartItem)
            .options(joinedload(CartItem.product))
            .where(CartItem.user_id == user.id)
        )
        .unique()
        .scalars()
        .all()
    )
    if not cart_items:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="Корзина пуста"
        )

    order = Order(
        user_id=user.id,
        status="new",
        full_name=payload.full_name,
        phone=payload.phone,
        email=payload.email,
        city=payload.city,
        address=payload.address,
        comment=payload.comment,
        total=0,
    )
    db.add(order)
    db.flush()

    total = 0
    for item in cart_items:
        product = item.product
        if product is None:
            continue
        price = float(product.price)
        total += price * item.quantity
        db.add(
            OrderItem(
                order_id=order.id,
                product_id=product.id,
                product_name=product.name,
                product_image=product.image_url,
                size=item.size,
                price=product.price,
                quantity=item.quantity,
            )
        )
        product.stock = max(0, product.stock - item.quantity)
        db.delete(item)

    order.total = round(total, 2)
    db.commit()
    db.refresh(order)
    return order


@router.get("", response_model=list[OrderOut])
def list_my_orders(
    user: User = Depends(get_current_user), db: Session = Depends(get_db)
) -> list[Order]:
    stmt = (
        select(Order)
        .options(joinedload(Order.items))
        .where(Order.user_id == user.id)
        .order_by(Order.created_at.desc())
    )
    return list(db.execute(stmt).unique().scalars().all())


@router.get("/{order_id}", response_model=OrderOut)
def get_order(
    order_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Order:
    order = db.execute(
        select(Order).options(joinedload(Order.items)).where(Order.id == order_id)
    ).unique().scalar_one_or_none()
    if order is None or (order.user_id != user.id and not user.is_admin):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Заказ не найден"
        )
    return order
