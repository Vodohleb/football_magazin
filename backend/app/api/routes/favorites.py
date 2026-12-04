from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.api.deps import get_current_user
from app.core.database import get_db
from app.models import Favorite, Product, User
from app.schemas.favorite import FavoriteOut

router = APIRouter(prefix="/favorites", tags=["Избранное"])


@router.get("", response_model=list[FavoriteOut])
def list_favorites(
    user: User = Depends(get_current_user), db: Session = Depends(get_db)
) -> list[Favorite]:
    stmt = (
        select(Favorite)
        .options(joinedload(Favorite.product).joinedload(Product.category))
        .where(Favorite.user_id == user.id)
        .order_by(Favorite.created_at.desc())
    )
    return list(db.execute(stmt).unique().scalars().all())


@router.post("/{product_id}", response_model=FavoriteOut, status_code=status.HTTP_201_CREATED)
def add_favorite(
    product_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Favorite:
    product = db.get(Product, product_id)
    if product is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Товар не найден"
        )
    existing = db.execute(
        select(Favorite).where(
            Favorite.user_id == user.id, Favorite.product_id == product_id
        )
    ).scalar_one_or_none()
    if existing is not None:
        return existing

    favorite = Favorite(user_id=user.id, product_id=product_id)
    db.add(favorite)
    db.commit()
    db.refresh(favorite)
    return favorite


@router.delete("/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_favorite(
    product_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> None:
    favorite = db.execute(
        select(Favorite).where(
            Favorite.user_id == user.id, Favorite.product_id == product_id
        )
    ).scalar_one_or_none()
    if favorite is not None:
        db.delete(favorite)
        db.commit()
