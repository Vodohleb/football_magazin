# FOOTBALL SHOP

Интернет-магазин футбольной экипировки: футболки, бутсы, мячи, вратарская экипировка и
аксессуары. Тёмный «спортивный» интерфейс с анимациями, полноценной корзиной,
избранным, личным кабинетом, оформлением заказов и админ-панелью.

## Стек

| Слой | Технологии |
| --- | --- |
| Frontend | React 18, TypeScript, Vite, Tailwind CSS, Framer Motion, TanStack Query, Zustand, React Router |
| Backend | Python 3.12, FastAPI, SQLAlchemy 2.0, Pydantic v2, PyJWT, bcrypt, Alembic |
| БД | PostgreSQL 18 |

## Возможности

- **Витрина**: главная с hero-секцией, анимированная бегущая строка брендов, категории,
  хиты продаж, блок преимуществ, подписка на рассылку.
- **Каталог**: поиск, фильтры по категории/бренду/размеру/цене/наличию, сортировка,
  пагинация. Состояние фильтров хранится в URL — ссылку можно скопировать.
- **Страница товара**: галерея, выбор размера, количество, вкладки (описание,
  характеристики, доставка), похожие товары.
- **Корзина**: выезжающая панель + отдельная страница, изменение количества, расчёт
  доставки, бесплатная доставка от 5000 ₽.
- **Избранное**: сохранение товаров в профиле.
- **Авторизация**: регистрация и вход по JWT, роли пользователь/администратор.
- **Личный кабинет**: редактирование профиля, история заказов со статусами.
- **Оформление заказа**: форма получателя с валидацией, списание остатков, страница
  подтверждения.
- **Админ-панель**: статистика магазина, CRUD товаров и категорий, загрузка изображений,
  управление статусами заказов.

## Структура проекта

```
football_shop/
├── backend/
│   ├── app/
│   │   ├── api/routes/   # auth, categories, products, cart, favorites, orders, admin, uploads
│   │   ├── core/         # config, database, security, utils
│   │   ├── models/       # SQLAlchemy: User, Category, Product, CartItem, Favorite, Order, OrderItem
│   │   ├── schemas/      # Pydantic-схемы
│   │   ├── main.py       # точка входа FastAPI
│   │   └── seed.py       # демо-данные
│   ├── alembic/          # миграции
│   ├── uploads/          # загруженные изображения товаров
│   ├── requirements.txt
│   └── .env
├── frontend/
│   ├── src/
│   │   ├── api/          # запросы к API
│   │   ├── components/   # ui, layout, product, home
│   │   ├── hooks/        # React Query хуки
│   │   ├── lib/          # api-клиент, типы, форматирование, фильтры
│   │   ├── pages/        # страницы (включая admin/)
│   │   └── store/        # Zustand: auth, ui
│   └── package.json
├── start-backend.cmd
└── start-frontend.cmd
```

## Требования

- Node.js 18+ (проверено на 24)
- Python 3.11+ (проверено на 3.12)
- PostgreSQL 14+ (проверено на 18)

## Быстрый старт

### 1. База данных

База `football_shop` уже создана в вашем PostgreSQL и наполнена данными
(`backend/.env` настроен на пользователя `postgres` с паролем `12345`).

Если нужно создать заново (например, на другой машине):

```powershell
& "C:\Program Files\PostgreSQL\18\bin\createdb.exe" -U postgres football_shop
```

и укажите свой пароль в `DATABASE_URL` внутри `backend/.env`.

### 2. Backend

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

Проверьте `backend/.env` (пароль PostgreSQL уже указан).

```powershell
# создаст таблицы, админа и каталог (39 товаров)
# флаг --reset перезаливает каталог заново
.\.venv\Scripts\python.exe -m app.seed

# запуск сервера
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

Или просто запустите `start-backend.cmd` из корня проекта.

- API: http://localhost:8000/api
- Swagger: http://localhost:8000/docs

### 3. Frontend

```powershell
cd frontend
npm install
npm run dev
```

Или запустите `start-frontend.cmd`.

- Сайт: http://localhost:5173

Vite проксирует `/api` и `/uploads` на `http://localhost:8000`, поэтому CORS в
разработке не мешает.

## Учётные записи

| Роль | Email | Пароль |
| --- | --- | --- |
| Администратор | `admin@football.shop` | `admin12345` |
| Пользователь | `user@football.shop` | `user12345` |

Админ-панель доступна по адресу `/admin`.

## Каталог

База уже создана и наполнена: **56 товаров** в 7 категориях. Карточки (название,
цена, старая цена, фото, доступные размеры) взяты из каталога Footballmania.

| Категория | Кол-во | Что внутри |
| --- | --- | --- |
| Футболки | 8 | Игровые футболки клубов: Real Madrid, Liverpool, Arsenal, Manchester United, Barcelona (26/27) |
| Детская форма | 6 | Игровые футболки детских размеров (140–176) |
| Бутсы | 12 | Nike Phantom 6, Mercurial Vapor 16, Tiempo Maestro/Ligera, adidas F50 Hyperfast (Elite/League) |
| Мячи | 8 | adidas UCL 26/27, Puma Stellar Nitro Serie A/LaLiga/EPL, Kelme РПЛ, Nike Academy |
| Вратарская экипировка | 6 | Перчатки Nike Vapor/Phantom/Grip3, Puma Future |
| Аксессуары | 13 | Сумки, баулы, мешки для обуви, кроссбоди, троллей-сумки |
| Мистери боксы | 3 | Наборы-сюрпризы (см. ниже) |

**Мистери боксы** — наборы-сюрпризы с оригинальной экипировкой:
«Клубная классика» (случайная игровая футболка клуба), «Бутсы PRO» (случайная
пара бутсов), «Полный комплект» (футболка + бутсы + мяч). Размер выбирает
покупатель, конкретный клуб/модель — сюрприз.

Данные каталога лежат в `backend/app/data/products.json` (редактируется вручную
или через админ-панель). Размеры нормализованы в российские.

### Изображения товаров

Фотографии карточек скачаны с **football-mania.ru** и лежат локально в
`backend/uploads/` (`fm-*.jpg`), поэтому сайт работает без внешних сервисов.
Для мистери-боксов используются сгенерированные SVG-обложки
(`mystery-01..03.svg`).

> ⚠️ Проект учебный. Товарные фото и карточки принадлежат их правообладателю —
> перед публикацией на реальном домене замените их на собственные снимки
> (через админ-панель: **Товары → Изменить → Загрузить файл**).


## Как добавить реальные товары

1. Войдите как администратор и откройте `/admin`.
2. **Категории** → создайте нужные разделы.
3. **Товары** → «Добавить товар»: загрузите фото кнопкой «Загрузить файл»
   (файлы сохраняются в `backend/uploads/`) или укажите URL изображения.
4. Для галереи добавьте несколько изображений (по одному URL в строке).
5. Остатки, размеры (через запятую), цену, старую цену и флаг «Хит продаж» задайте в форме.

Изображения также можно положить в `backend/uploads/` вручную и указать путь
вида `/uploads/имя-файла.jpg` в поле «Главное изображение».

## Полезные команды

**Backend**

```powershell
# пересоздать демо-данные (идемпотентно)
.\.venv\Scripts\python.exe -m app.seed

# миграции (если нужно вместо автосоздания таблиц)
.\.venv\Scripts\alembic.exe revision --autogenerate -m "init"
.\.venv\Scripts\alembic.exe upgrade head
```

**Frontend**

```powershell
npm run dev        # разработка
npm run build      # продакшен-сборка (с проверкой типов)
npm run typecheck  # только проверка типов
npm run preview    # предпросмотр сборки
```

## Основные эндпоинты API

| Метод | Путь | Описание |
| --- | --- | --- |
| POST | `/api/auth/register` | Регистрация |
| POST | `/api/auth/login` | Вход (JWT) |
| GET | `/api/auth/me` | Текущий пользователь |
| GET | `/api/products` | Каталог с фильтрами и пагинацией |
| GET | `/api/products/filters` | Доступные бренды, размеры, диапазон цен |
| GET | `/api/products/{slug}` | Товар по slug |
| GET | `/api/categories` | Список категорий |
| GET/POST/PATCH/DELETE | `/api/cart` | Корзина |
| GET/POST/DELETE | `/api/favorites` | Избранное |
| POST/GET | `/api/orders` | Оформление и список заказов |
| GET | `/api/admin/stats` | Статистика (админ) |
| CRUD | `/api/admin/products`, `/api/admin/categories` | Управление каталогом (админ) |
| PATCH | `/api/admin/orders/{id}/status` | Смена статуса заказа (админ) |
| POST | `/api/admin/uploads` | Загрузка изображения (админ) |

Полная интерактивная документация — http://localhost:8000/docs
