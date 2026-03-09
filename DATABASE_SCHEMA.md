# Esquema de base de datos

## Tabla: users

```sql
CREATE TABLE users (
    id          BIGSERIAL PRIMARY KEY,
    name        VARCHAR(100)  NOT NULL,
    email       VARCHAR(255)  NOT NULL UNIQUE,
    password    VARCHAR(255)  NOT NULL,
    role        VARCHAR(20)   NOT NULL DEFAULT 'user'
                              CHECK (role IN ('admin', 'user')),
    remember_token VARCHAR(100) NULL,
    created_at  TIMESTAMP NULL,
    updated_at  TIMESTAMP NULL
);

CREATE INDEX idx_users_email ON users (email);
CREATE INDEX idx_users_role  ON users (role);
```

## Tabla: products

```sql
CREATE TABLE products (
    id          BIGSERIAL PRIMARY KEY,
    name        VARCHAR(255)       NOT NULL,
    description TEXT               NOT NULL,
    price       DECIMAL(10, 2)     NOT NULL CHECK (price > 0),
    stock       INTEGER UNSIGNED   NOT NULL DEFAULT 0 CHECK (stock >= 0),
    created_at  TIMESTAMP NULL,
    updated_at  TIMESTAMP NULL
);

CREATE INDEX idx_products_name ON products (name);
```

## Tabla: sessions (gestionada por Laravel)

```sql
CREATE TABLE sessions (
    id           VARCHAR(255) PRIMARY KEY,
    user_id      BIGINT NULL REFERENCES users(id) ON DELETE CASCADE,
    ip_address   VARCHAR(45) NULL,
    user_agent   TEXT NULL,
    payload      LONGTEXT NOT NULL,
    last_activity INTEGER NOT NULL
);

CREATE INDEX idx_sessions_user_id       ON sessions (user_id);
CREATE INDEX idx_sessions_last_activity ON sessions (last_activity);
```

## Diagrama de relaciones

```
users
  id (PK)
  name
  email (UNIQUE)
  password (hashed)
  role CHECK('admin', 'user')
  created_at
  updated_at

products
  id (PK)
  name
  description
  price DECIMAL(10,2)
  stock UNSIGNED INT
  created_at
  updated_at
```

> Nota: en esta version del sistema no existe una tabla de compras/transacciones.
> El PurchaseService reduce el stock directamente. En una iteracion futura se
> puede agregar una tabla `purchases` con user_id, product_id, quantity y total.
