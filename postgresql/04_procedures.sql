-- ============================================================
-- PROYECTO INTEGRADOR - BASES DE DATOS 2
-- Sistema de Impermeabilizaciones
-- Archivo: 04_procedures.sql
-- Descripción: Procedimientos almacenados relevantes al dominio
-- ============================================================

-- ============================================================
-- PROCEDIMIENTO 1: Aprobar cotización y generar trabajo automáticamente
-- Justificación: Operación transaccional crítica — si falla algo
-- a mitad, nada debe quedar en estado inconsistente (ACID)
-- ============================================================
CREATE OR REPLACE PROCEDURE aprobar_cotizacion(
    p_id_cotizacion INT,
    p_id_empleado   INT
)
LANGUAGE plpgsql AS $$
DECLARE
    v_estado VARCHAR(20);
BEGIN
    -- Verificar que la cotización existe y está pendiente
    SELECT estado INTO v_estado
    FROM Cotizacion
    WHERE id_cotizacion = p_id_cotizacion;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Cotización % no existe', p_id_cotizacion;
    END IF;

    IF v_estado != 'pendiente' THEN
        RAISE EXCEPTION 'Cotización % ya fue procesada (estado: %)',
            p_id_cotizacion, v_estado;
    END IF;

    -- Verificar que el empleado existe
    IF NOT EXISTS (SELECT 1 FROM Empleado WHERE id_empleado = p_id_empleado) THEN
        RAISE EXCEPTION 'Empleado % no existe', p_id_empleado;
    END IF;

    -- Actualizar estado de cotización
    UPDATE Cotizacion
    SET estado = 'aprobada'
    WHERE id_cotizacion = p_id_cotizacion;

    -- Crear trabajo asociado
    INSERT INTO Trabajo (id_cotizacion, id_empleado, fecha_inicio, estado)
    VALUES (p_id_cotizacion, p_id_empleado, CURRENT_DATE, 'en proceso');

    RAISE NOTICE 'Cotización % aprobada y trabajo asignado al empleado %',
        p_id_cotizacion, p_id_empleado;
END;
$$;

-- Ejemplo de uso:
-- CALL aprobar_cotizacion(5, 3);


-- ============================================================
-- PROCEDIMIENTO 2: Registrar pago y cerrar trabajo si está pagado completo
-- ============================================================
CREATE OR REPLACE PROCEDURE registrar_pago(
    p_id_trabajo  INT,
    p_monto       NUMERIC,
    p_metodo_pago VARCHAR
)
LANGUAGE plpgsql AS $$
DECLARE
    v_valor_total   NUMERIC;
    v_total_pagado  NUMERIC;
    v_estado_trabajo VARCHAR(20);
BEGIN
    -- Verificar que el trabajo existe y está en proceso
    SELECT t.estado, c.valor_total
    INTO v_estado_trabajo, v_valor_total
    FROM Trabajo t
    JOIN Cotizacion c ON t.id_cotizacion = c.id_cotizacion
    WHERE t.id_trabajo = p_id_trabajo;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Trabajo % no existe', p_id_trabajo;
    END IF;

    IF v_estado_trabajo = 'cancelado' THEN
        RAISE EXCEPTION 'No se puede pagar un trabajo cancelado';
    END IF;

    -- Registrar el pago
    INSERT INTO Pagos (id_trabajo, fecha, monto, metodo_pago)
    VALUES (p_id_trabajo, CURRENT_DATE, p_monto, p_metodo_pago);

    -- Calcular total pagado hasta ahora
    SELECT COALESCE(SUM(monto), 0)
    INTO v_total_pagado
    FROM Pagos
    WHERE id_trabajo = p_id_trabajo;

    -- Si se pagó el total, cerrar el trabajo
    IF v_total_pagado >= v_valor_total THEN
        UPDATE Trabajo
        SET estado = 'finalizado', fecha_fin = CURRENT_DATE
        WHERE id_trabajo = p_id_trabajo;

        RAISE NOTICE 'Pago registrado. Trabajo % marcado como FINALIZADO (total pagado: %)',
            p_id_trabajo, v_total_pagado;
    ELSE
        RAISE NOTICE 'Pago registrado. Saldo pendiente: %',
            v_valor_total - v_total_pagado;
    END IF;
END;
$$;

-- Ejemplo de uso:
-- CALL registrar_pago(38, 2150000, 'transferencia');


-- ============================================================
-- PROCEDIMIENTO 3: Generar resumen de cotizaciones por cliente
-- ============================================================
CREATE OR REPLACE PROCEDURE resumen_cliente(p_id_cliente INT)
LANGUAGE plpgsql AS $$
DECLARE
    v_nombre        VARCHAR(100);
    r               RECORD;
BEGIN
    SELECT nombre INTO v_nombre FROM Cliente WHERE id_cliente = p_id_cliente;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Cliente % no existe', p_id_cliente;
    END IF;

    RAISE NOTICE '=== RESUMEN CLIENTE: % ===', v_nombre;

    FOR r IN
        SELECT c.id_cotizacion, c.fecha, c.estado, c.valor_total,
               s.tipo_servicio
        FROM Cotizacion c
        JOIN Cotizacion_Servicio cs ON c.id_cotizacion = cs.id_cotizacion
        JOIN Servicio s             ON cs.id_servicio = s.id_servicio
        WHERE c.id_cliente = p_id_cliente
        ORDER BY c.fecha DESC
    LOOP
        RAISE NOTICE 'Cotización %: % | % | $%',
            r.id_cotizacion, r.fecha, r.estado, r.valor_total;
    END LOOP;
END;
$$;

-- Ejemplo de uso:
-- CALL resumen_cliente(1);
