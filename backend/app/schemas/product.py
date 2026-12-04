from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field

from app.schemas.category import CategoryOut


class ProductBase(BaseModel):
    name: str = Field(min_length=1, max_length=200)
    slug: str | None = Field(default=None, max_length=240)
    description: str = ""
    brand: str | None = Field(default=None, max_length=120)
    price: float = Field(ge=0)
    old_price: float | None = Field(default=None, ge=0)
    category_id: int | None = None
    image_url: str | None = None
    gallery: list[str] = Field(default_factory=list)
    sizes: list[str] = Field(default_factory=list)
    color: str | None = Field(default=None, max_length=80)
    stock: int = Field(default=0, ge=0)
    rating: float = Field(default=0, ge=0, le=5)
    is_featured: bool = False
    is_active: bool = True


class ProductCreate(ProductBase):
    pass


class ProductUpdate(BaseModel):
    name: str | None = Field(default=None, max_length=200)
    slug: str | None = Field(default=None, max_length=240)
    description: str | None = None
    brand: str | None = Field(default=None, max_length=120)
    price: float | None = Field(default=None, ge=0)
    old_price: float | None = Field(default=None, ge=0)
    category_id: int | None = None
    image_url: str | None = None
    gallery: list[str] | None = None
    sizes: list[str] | None = None
    color: str | None = Field(default=None, max_length=80)
    stock: int | None = Field(default=None, ge=0)
    rating: float | None = Field(default=None, ge=0, le=5)
    is_featured: bool | None = None
    is_active: bool | None = None


class ProductOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    slug: str
    description: str
    brand: str | None = None
    price: float
    old_price: float | None = None
    category_id: int | None = None
    category: CategoryOut | None = None
    image_url: str | None = None
    gallery: list[str] = Field(default_factory=list)
    sizes: list[str] = Field(default_factory=list)
    color: str | None = None
    stock: int
    rating: float
    is_featured: bool
    is_active: bool
    created_at: datetime


class ProductPage(BaseModel):
    items: list[ProductOut]
    total: int
    page: int
    pages: int
