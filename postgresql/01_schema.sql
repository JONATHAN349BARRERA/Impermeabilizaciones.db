-- ============================================================
-- PROYECTO INTEGRADOR - BASES DE DATOS 2
-- Sistema de Impermeabilizaciones
-- Archivo: 01_schema.sql
-- Descripción: Creación del esquema relacional en PostgreSQL
-- ============================================================

-- Crear base de datos (ejecutar como superusuario si no existe)
-- CREATE DATABASE impermeabilizaciones;
-- \c impermeabilizaciones

-- ============================================================
-- TABLAS PRINCIPALES
-- ============================================================

CREATE TABLE Cliente (
    id_cliente   SERIAL PRIMARY KEY,
    nombre       VARCHAR(100) NOT NULL,
    telefono     VARCHAR(20),
    direccion    VARCHAR(200),
    email        VARCHAR(100) UNIQUE
);

CREATE TABLE Servicio (
    id_servicio   SERIAL PRIMARY KEY,
    tipo_servicio VARCHAR(50) NOT NULL
        CHECK (tipo_servicio IN ('fachada','cubierta','tanque','matera','piscina')),
    descripcion   TEXT,
    precio_base   NUMERIC(12,2) NOT NULL CHECK (precio_base > 0)
);

CREATE TABLE Empleado (
    id_empleado SERIAL PRIMARY KEY,
    nombre      VARCHAR(100) NOT NULL,
    cargo       VARCHAR(50),
    telefono    VARCHAR(20)
);

CREATE TABLE Cotizacion (
    id_cotizacion SERIAL PRIMARY KEY,
    id_cliente    INT NOT NULL REFERENCES Cliente(id_cliente),
    fecha         DATE NOT NULL DEFAULT CURRENT_DATE,
    estado        VARCHAR(20) NOT NULL DEFAULT 'pendiente'
        CHECK (estado IN ('pendiente','aprobada','rechazada')),
    valor_total   NUMERIC(12,2) DEFAULT 0
);

-- Tabla intermedia: relación muchos a muchos entre Cotizacion y Servicio
CREATE TABLE Cotizacion_Servicio (
    id_cotizacion INT REFERENCES Cotizacion(id_cotizacion) ON DELETE CASCADE,
    id_servicio   INT REFERENCES Servicio(id_servicio),
    cantidad      INT NOT NULL DEFAULT 1 CHECK (cantidad > 0),
    PRIMARY KEY (id_cotizacion, id_servicio)
);

CREATE TABLE Trabajo (
    id_trabajo    SERIAL PRIMARY KEY,
    id_cotizacion INT NOT NULL REFERENCES Cotizacion(id_cotizacion),
    id_empleado   INT NOT NULL REFERENCES Empleado(id_empleado),
    fecha_inicio  DATE,
    fecha_fin     DATE,
    estado        VARCHAR(20) NOT NULL DEFAULT 'en proceso'
        CHECK (estado IN ('en proceso','finalizado','cancelado'))
);

CREATE TABLE Pagos (
    id_pago      SERIAL PRIMARY KEY,
    id_trabajo   INT NOT NULL REFERENCES Trabajo(id_trabajo),
    fecha        DATE NOT NULL DEFAULT CURRENT_DATE,
    monto        NUMERIC(12,2) NOT NULL CHECK (monto > 0),
    metodo_pago  VARCHAR(30) NOT NULL
        CHECK (metodo_pago IN ('efectivo','transferencia','tarjeta'))
);

-- ============================================================
-- ÍNDICES
-- ============================================================

CREATE INDEX idx_cotizacion_cliente  ON Cotizacion(id_cliente);
CREATE INDEX idx_cotizacion_estado   ON Cotizacion(estado);
CREATE INDEX idx_trabajo_empleado    ON Trabajo(id_empleado);
CREATE INDEX idx_trabajo_cotizacion  ON Trabajo(id_cotizacion);
CREATE INDEX idx_pagos_trabajo       ON Pagos(id_trabajo);
CREATE INDEX idx_servicio_tipo       ON Servicio(tipo_servicio);