CREATE TABLE menus (
    menu_id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    descripcion VARCHAR(250),
    precio NUMERIC(10,2) NOT NULL CHECK (precio >= 0),
    disponible BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE clientes (
    cliente_id SERIAL PRIMARY KEY,
    nombre VARCHAR(80) NOT NULL,
    apellido VARCHAR(80) NOT NULL,
    email VARCHAR(120) NOT NULL UNIQUE,
    telefono VARCHAR(20)
);

CREATE TABLE ordenes (
    orden_id SERIAL PRIMARY KEY,
    cliente_id INT NOT NULL REFERENCES clientes (cliente_id),
    fecha DATE NOT NULL DEFAULT CURRENT_DATE,
    estado VARCHAR(20) NOT NULL DEFAULT 'PENDIENTE',
    total NUMERIC(12,2) NOT NULL DEFAULT 0
);

CREATE TABLE orden_detalle (
    orden_detalle_id SERIAL PRIMARY KEY,
    orden_id INT NOT NULL REFERENCES ordenes (orden_id) ON DELETE CASCADE,
    menu_id INT NOT NULL REFERENCES menus (menu_id),
    cantidad INT NOT NULL CHECK (cantidad > 0),
    precio_unitario NUMERIC(10,2) NOT NULL CHECK (precio_unitario >= 0),
    subtotal NUMERIC(12,2) NOT NULL DEFAULT 0
);
