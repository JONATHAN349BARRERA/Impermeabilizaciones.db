-- ============================================================
-- PROYECTO INTEGRADOR - BASES DE DATOS 2
-- Sistema de Impermeabilizaciones
-- Archivo: 03_queries.sql
-- Descripción: Consultas SQL significativas (JOIN, agregaciones, subconsultas)
-- ============================================================

-- ============================================================
-- CONSULTA 1: Ingresos totales por tipo de servicio
-- (JOIN + GROUP BY + agregación)
-- ============================================================
SELECT
    s.tipo_servicio,
    COUNT(DISTINCT c.id_cotizacion)                         AS total_cotizaciones,
    COUNT(DISTINCT t.id_trabajo)                            AS total_trabajos,
    SUM(p.monto)                                            AS ingresos_totales,
    ROUND(AVG(p.monto), 2)                                  AS promedio_pago
FROM Servicio s
JOIN Cotizacion_Servicio cs ON s.id_servicio = cs.id_servicio
JOIN Cotizacion c           ON cs.id_cotizacion = c.id_cotizacion
JOIN Trabajo t              ON c.id_cotizacion = t.id_cotizacion
JOIN Pagos p                ON t.id_trabajo = p.id_trabajo
WHERE c.estado = 'aprobada'
GROUP BY s.tipo_servicio
ORDER BY ingresos_totales DESC;


-- ============================================================
-- CONSULTA 2: Empleados con más trabajos y sus ingresos generados
-- (JOIN múltiple + GROUP BY + HAVING)
-- ============================================================
SELECT
    e.id_empleado,
    e.nombre                                                AS empleado,
    e.cargo,
    COUNT(t.id_trabajo)                                     AS total_trabajos,
    COUNT(CASE WHEN t.estado = 'finalizado' THEN 1 END)     AS trabajos_finalizados,
    COALESCE(SUM(p.monto), 0)                               AS total_ingresos_generados
FROM Empleado e
LEFT JOIN Trabajo t ON e.id_empleado = t.id_empleado
LEFT JOIN Pagos p   ON t.id_trabajo = p.id_trabajo
GROUP BY e.id_empleado, e.nombre, e.cargo
HAVING COUNT(t.id_trabajo) > 0
ORDER BY total_ingresos_generados DESC;


-- ============================================================
-- CONSULTA 3: Clientes con cotizaciones aprobadas y su valor total
-- (JOIN + subconsulta + ORDER BY)
-- ============================================================
SELECT
    cl.id_cliente,
    cl.nombre                                               AS cliente,
    cl.email,
    COUNT(c.id_cotizacion)                                  AS total_cotizaciones,
    SUM(c.valor_total)                                      AS valor_total_cotizado,
    (SELECT COUNT(*) FROM Cotizacion c2
     WHERE c2.id_cliente = cl.id_cliente
     AND c2.estado = 'rechazada')                           AS cotizaciones_rechazadas
FROM Cliente cl
JOIN Cotizacion c ON cl.id_cliente = c.id_cliente
WHERE c.estado = 'aprobada'
GROUP BY cl.id_cliente, cl.nombre, cl.email
ORDER BY valor_total_cotizado DESC
LIMIT 20;


-- ============================================================
-- CONSULTA 4: Resumen mensual de pagos
-- (DATE_TRUNC + GROUP BY + agregación)
-- ============================================================
SELECT
    TO_CHAR(DATE_TRUNC('month', p.fecha), 'YYYY-MM')        AS mes,
    COUNT(p.id_pago)                                        AS cantidad_pagos,
    SUM(p.monto)                                            AS total_recaudado,
    COUNT(CASE WHEN p.metodo_pago = 'transferencia' THEN 1 END) AS pagos_transferencia,
    COUNT(CASE WHEN p.metodo_pago = 'efectivo'      THEN 1 END) AS pagos_efectivo,
    COUNT(CASE WHEN p.metodo_pago = 'tarjeta'       THEN 1 END) AS pagos_tarjeta
FROM Pagos p
GROUP BY DATE_TRUNC('month', p.fecha)
ORDER BY mes;


-- ============================================================
-- CONSULTA 5: Trabajos activos con detalle completo
-- (JOIN múltiple)
-- ============================================================
SELECT
    t.id_trabajo,
    cl.nombre                                               AS cliente,
    cl.telefono                                             AS tel_cliente,
    e.nombre                                                AS empleado,
    e.cargo,
    s.tipo_servicio,
    t.fecha_inicio,
    t.estado,
    c.valor_total
FROM Trabajo t
JOIN Cotizacion c           ON t.id_cotizacion = c.id_cotizacion
JOIN Cliente cl             ON c.id_cliente = cl.id_cliente
JOIN Empleado e             ON t.id_empleado = e.id_empleado
JOIN Cotizacion_Servicio cs ON c.id_cotizacion = cs.id_cotizacion
JOIN Servicio s             ON cs.id_servicio = s.id_servicio
WHERE t.estado = 'en proceso'
ORDER BY t.fecha_inicio;


-- ============================================================
-- CONSULTA 6: Servicios más solicitados con tasa de aprobación
-- (Subconsulta + porcentaje)
-- ============================================================
SELECT
    s.tipo_servicio,
    s.descripcion,
    s.precio_base,
    COUNT(cs.id_cotizacion)                                 AS veces_cotizado,
    COUNT(CASE WHEN c.estado = 'aprobada' THEN 1 END)       AS veces_aprobado,
    ROUND(
        COUNT(CASE WHEN c.estado = 'aprobada' THEN 1 END) * 100.0
        / NULLIF(COUNT(cs.id_cotizacion), 0), 1
    )                                                       AS tasa_aprobacion_pct
FROM Servicio s
LEFT JOIN Cotizacion_Servicio cs ON s.id_servicio = cs.id_servicio
LEFT JOIN Cotizacion c           ON cs.id_cotizacion = c.id_cotizacion
GROUP BY s.id_servicio, s.tipo_servicio, s.descripcion, s.precio_base
ORDER BY veces_cotizado DESC;