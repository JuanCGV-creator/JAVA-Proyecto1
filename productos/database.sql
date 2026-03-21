CREATE DATABASE IF NOT EXISTS db_distribucionmercancia_java;
USE db_distribucionmercancia_java;

CREATE TABLE IF NOT EXISTS productos (
    id_producto INT AUTO_INCREMENT PRIMARY KEY,
    nombre_producto VARCHAR(120) NOT NULL,
    descripcion TEXT,
    codigo_producto VARCHAR(50) NOT NULL UNIQUE,
    categoria VARCHAR(100),
    precio DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    stock INT NOT NULL DEFAULT 0,
    stock_minimo INT NOT NULL DEFAULT 5,
    unidad_medida ENUM('UNIDAD', 'LITRO', 'GALON', 'CAJA', 'KG') DEFAULT 'UNIDAD',
    estado ENUM('ACTIVO', 'INACTIVO') DEFAULT 'ACTIVO',
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
