CREATE DATABASE IF NOT EXISTS STOREFINAL
CHARACTER SET utf8mb4;

USE STOREFINAL;

CREATE TABLE IF NOT EXISTS productos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    categoria VARCHAR(80) NOT NULL,
    marca VARCHAR(80) NOT NULL,
    modelo VARCHAR(120) NOT NULL,
    descripcion VARCHAR(500) NOT NULL,
    garantia INT NOT NULL,
    stock INT NOT NULL,
    fotografia VARCHAR(500),
    metodopago ENUM('efectivo', 'visa') NOT NULL,
    precio DECIMAL(10, 2) NOT NULL,
    disponible BOOLEAN NOT NULL
);

CREATE TABLE IF NOT EXISTS especificaciones (
    id INT AUTO_INCREMENT PRIMARY KEY,
    idproducto INT NOT NULL,
    especificacion VARCHAR(120) NOT NULL,
    valor VARCHAR(500) NOT NULL,
    FOREIGN KEY (idproducto) REFERENCES productos(id)
);

CREATE TABLE IF NOT EXISTS consultados (
    id INT AUTO_INCREMENT PRIMARY KEY,
    idproducto INT NOT NULL,
    fechahora DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (idproducto) REFERENCES productos(id)
);

INSERT INTO productos
    (categoria, marca, modelo, descripcion, garantia, stock, fotografia, metodopago, precio, disponible)
VALUES
    ('Informática', 'DELL', 'Inspiron 24', 'Computadora todo en uno para el hogar y la oficina.', 24, 5, NULL, 'visa', 4500.00, TRUE),
    ('Informática', 'LOGITECH', 'M90', 'Mouse básico con conexión USB.', 12, 10, NULL, 'visa', 65.00, TRUE),
    ('Informática', 'KINGSTON', 'NV2 1TB', 'Unidad de almacenamiento SSD M.2 NVMe.', 36, 8, NULL, 'efectivo', 259.90, TRUE);

INSERT INTO especificaciones (idproducto, especificacion, valor)
VALUES
    (1, 'Memoria RAM', '32 GB'),
    (1, 'Procesador', 'Intel Core i7 de 14.ª generación'),
    (1, 'Almacenamiento', 'SSD de 1 TB'),
    (1, 'Tarjeta gráfica', 'NVIDIA GeForce RTX 3060 Ti'),
    (1, 'Pantalla', '24 pulgadas'),
    (2, 'Conexión', 'USB'),
    (2, 'Tipo de sensor', 'Óptico'),
    (3, 'Capacidad', '1 TB'),
    (3, 'Interfaz', 'PCIe 4.0 NVMe');
