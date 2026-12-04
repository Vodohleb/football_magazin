"""Наполнение базы данными магазина.

Каталог читается из app/data/products.json (данные карточек Footballmania,
изображения — в backend/uploads/). Мистери-боксы добавляются отдельно.

Запуск:
    python -m app.seed            # добавит данные, если база пуста
    python -m app.seed --reset    # удалит товары/заказы и зальёт заново
"""

import argparse
import hashlib
import json
from decimal import Decimal
from pathlib import Path

from sqlalchemy import delete, select

from app.core.config import settings
from app.core.database import Base, SessionLocal, engine
from app.core.security import hash_password
from app.core.utils import slugify
from app.models import (
    CartItem,
    Category,
    Favorite,
    Order,
    OrderItem,
    Product,
    User,
)

DATA_FILE = Path(__file__).parent / "data" / "products.json"

CATEGORY_META = {
    "futbolki": {
        "name": "Футболки",
        "description": "Игровые футболки клубов и сборных сезона 2026/27.",
    },
    "detskaya-forma": {
        "name": "Детская форма",
        "description": "Игровые футболки для юных футболистов.",
    },
    "butsy": {
        "name": "Бутсы",
        "description": "Бутсы для натурального и искусственного газона.",
    },
    "myachi": {
        "name": "Мячи",
        "description": "Матчевые и тренировочные мячи FIFA Quality Pro.",
    },
    "vratskaya-ekipirovka": {
        "name": "Вратарская экипировка",
        "description": "Вратарские перчатки и экипировка.",
    },
    "aksessuary": {
        "name": "Аксессуары",
        "description": "Сумки, мешки и спортивные аксессуары.",
    },
    "misteri-boksy": {
        "name": "Мистери боксы",
        "description": "Наборы-сюрпризы с экипировкой топ-клубов со скидкой до 45%.",
    },
}

CATEGORY_ORDER = [
    "futbolki",
    "detskaya-forma",
    "butsy",
    "myachi",
    "vratskaya-ekipirovka",
    "aksessuary",
    "misteri-boksy",
]

MYSTERY_BOXES = [
    {
        "name": "Мистери бокс «Клубная классика»",
        "brand": "FOOTBALL SHOP",
        "price": 5990,
        "old_price": 10990,
        "color": "Неизвестно",
        "sizes": ["S", "M", "L", "XL", "XXL"],
        "stock": 40,
        "rating": 4.9,
        "featured": True,
        "image": "/uploads/mystery-01.svg",
        "description": (
            "Внутри — одна оригинальная игровая футболка топ-клуба. Клуб выбираем "
            "случайно: Real Madrid, Barcelona, Liverpool, Arsenal и другие. "
            "Размер указываете вы, конкретный клуб — сюрприз."
        ),
    },
    {
        "name": "Мистери бокс «Бутсы PRO»",
        "brand": "FOOTBALL SHOP",
        "price": 9990,
        "old_price": 18990,
        "color": "Неизвестно",
        "sizes": ["39", "40", "41", "42", "43", "44", "45"],
        "stock": 32,
        "rating": 4.8,
        "featured": True,
        "image": "/uploads/mystery-02.svg",
        "description": (
            "Одна пара топовых бутсов Nike, Adidas или Puma. Модель выбирается "
            "случайно — от Mercurial до Predator. Размер на ваш выбор."
        ),
    },
    {
        "name": "Мега-бокс «Полный комплект»",
        "brand": "FOOTBALL SHOP",
        "price": 14990,
        "old_price": 26990,
        "color": "Неизвестно",
        "sizes": ["S", "M", "L", "XL", "XXL"],
        "stock": 18,
        "rating": 5.0,
        "featured": True,
        "image": "/uploads/mystery-03.svg",
        "description": (
            "Максимальная выгода: игровая футболка клуба + бутсы + матчевый мяч "
            "в одном наборе. Все оригинальное, клубы и модели — случайный микс."
        ),
    },
]


def _stable_hash(name: str) -> int:
    return int(hashlib.md5(name.encode("utf-8")).hexdigest()[:8], 16)


def _rating(name: str) -> float:
    return round(4.3 + (_stable_hash(name) % 8) / 10, 1)


def _stock(name: str) -> int:
    return 3 + (_stable_hash(name) % 38)


def load_products() -> list[dict]:
    with open(DATA_FILE, encoding="utf-8") as handle:
        raw = json.load(handle)
    products: list[dict] = []
    for item in raw:
        products.append(
            {
                "name": item["name"],
                "category": item["category"],
                "brand": item.get("brand"),
                "price": item["price"],
                "old_price": item.get("old_price"),
                "sizes": item.get("sizes", []),
                "color": None,
                "stock": _stock(item["name"]),
                "rating": _rating(item["name"]),
                "featured": False,
                "image": item["image"],
                "description": item.get("description", ""),
            }
        )

    # Хиты — товары с максимальной скидкой
    def discount(row: dict) -> float:
        old = row.get("old_price")
        if not old or old <= row["price"]:
            return 0.0
        return 1 - row["price"] / old

    ranked = sorted(products, key=discount, reverse=True)
    for row in ranked[:11]:
        if discount(row) > 0:
            row["featured"] = True
    return products


def seed(reset: bool = False) -> None:
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        if reset:
            for model in (OrderItem, Order, CartItem, Favorite, Product, Category):
                db.execute(delete(model))
            db.commit()
            print("[~] Старые каталог и заказы удалены")

        admin = db.execute(
            select(User).where(User.email == settings.ADMIN_EMAIL)
        ).scalar_one_or_none()
        if admin is None:
            db.add(
                User(
                    email=settings.ADMIN_EMAIL,
                    full_name="Администратор",
                    hashed_password=hash_password(settings.ADMIN_PASSWORD),
                    is_admin=True,
                )
            )
            print(f"[+] Админ: {settings.ADMIN_EMAIL} / {settings.ADMIN_PASSWORD}")

        demo = db.execute(
            select(User).where(User.email == "user@football.shop")
        ).scalar_one_or_none()
        if demo is None:
            db.add(
                User(
                    email="user@football.shop",
                    full_name="Иван Футболистов",
                    hashed_password=hash_password("user12345"),
                )
            )
            print("[+] Пользователь: user@football.shop / user12345")

        products = load_products()
        products += [
            {"category": "misteri-boksy", **box} for box in MYSTERY_BOXES
        ]

        # Обложка категории — первое изображение товара этой категории
        cover: dict[str, str] = {}
        for item in products:
            cover.setdefault(item["category"], item["image"])

        by_slug: dict[str, Category] = {}
        for slug in CATEGORY_ORDER:
            meta = CATEGORY_META[slug]
            existing = db.execute(
                select(Category).where(Category.slug == slug)
            ).scalar_one_or_none()
            if existing is None:
                existing = Category(
                    name=meta["name"],
                    slug=slug,
                    description=meta["description"],
                    image_url=cover.get(slug),
                )
                db.add(existing)
                db.flush()
            else:
                existing.name = meta["name"]
                existing.description = meta["description"]
                existing.image_url = cover.get(slug) or existing.image_url
            by_slug[slug] = existing

        existing_product = db.scalar(select(Product.id).limit(1))
        if existing_product is None:
            used_slugs: set[str] = set()
            for item in products:
                category = by_slug.get(item["category"])
                base = slugify(item["name"])
                slug = base
                suffix = 2
                while slug in used_slugs:
                    slug = f"{base}-{suffix}"
                    suffix += 1
                used_slugs.add(slug)
                db.add(
                    Product(
                        name=item["name"],
                        slug=slug,
                        description=item["description"],
                        brand=item["brand"],
                        price=Decimal(str(item["price"])),
                        old_price=(
                            Decimal(str(item["old_price"]))
                            if item.get("old_price")
                            else None
                        ),
                        category_id=category.id if category else None,
                        image_url=item["image"],
                        gallery=[],
                        sizes=item["sizes"],
                        color=item.get("color"),
                        stock=item["stock"],
                        rating=Decimal(str(item["rating"])),
                        is_featured=item["featured"],
                    )
                )
            print(f"[+] Добавлено товаров: {len(products)}")
        else:
            print("[=] Товары уже есть (используйте --reset для перезаливки)")

        db.commit()
        print("[+] Готово.")
    finally:
        db.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Наполнение базы магазина")
    parser.add_argument(
        "--reset",
        action="store_true",
        help="удалить товары, категории и заказы перед заливкой",
    )
    args = parser.parse_args()
    seed(reset=args.reset)
