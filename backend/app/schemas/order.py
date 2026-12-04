from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class OrderItemOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    product_id: int | None = None
    product_name: str
    product_image: str | None = None
    size: str | None = None
    price: float
    quantity: int


class OrderCreate(BaseModel):
    full_name: str = Field(min_length=2, max_length=255)
    phone: str = Field(min_length=5, max_length=40)
    email: str = Field(min_length=3, max_length=255)
    city: str = Field(min_length=1, max_length=120)
    address: str = Field(min_length=3, max_length=500)
    comment: str = ""


class OrderStatusUpdate(BaseModel):
    status: str = Field(pattern="^(new|processing|shipped|completed|cancelled)$")


class OrderOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int | None = None
    status: str
    total: float
    full_name: str
    phone: str
    email: str
    city: str
    address: str
    comment: str
    created_at: datetime
    items: list[OrderItemOut] = Field(default_factory=list)
