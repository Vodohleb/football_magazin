from pydantic import BaseModel, ConfigDict

from app.schemas.product import ProductOut


class FavoriteOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    product_id: int
    product: ProductOut
