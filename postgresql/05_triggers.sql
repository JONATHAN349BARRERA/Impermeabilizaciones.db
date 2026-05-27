-- ============================================================
-- PROYECTO INTEGRADOR - BASES DE DATOS 2
-- Sistema de Impermeabilizaciones
-- Archivo: 05_triggers.sql
-- Descripción: Triggers relevantes al dominio
-- ============================================================

-- ============================================================
-- TRIGGER 1: Recalcular valor_total de cotización
-- cuando se agrega o modifica un servicio en Cotizacion_Servicio
-- Justificación ACID: mantiene consistencia automática
-- ============================================================
CREATE OR REPLACE FUNCTION fn_recalcular_valor_cotizacion()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
    UPDATE Cotizacion
    SET valor_total = (
        SELECT COALESCE(SUM(s.precio_base * cs.cantidad), 0)
        FROM Cotizacion_Servicio cs
        JOIN Servicio s ON s.id_servicio = cs.id_servicio
        WHERE cs.id_cotizacion = NEW.id_cotizacion
    )
    WHERE id_cotizacion = NEW.id_cotizacion;

    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_recalcular_valor
AFTER INSERT OR UPDATE OR DELETE ON Cotizacion_Servicio
FOR EACH ROW EXECUTE FUNCTION fn_recalcular_valor_cotizacion();


-- ============================================================
-- TRIGGER 2: Evitar modificar una cotización ya aprobada o rechazada
-- Justificación: Integridad del negocio — una cotización cerrada
-- no debe poder modificarse (consistencia fuerte)
-- ============================================================
CREATE OR REPLACE FUNCTION fn_proteger_cotizacion_cerrada()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
    IF OLD.estado IN ('aprobada', 'rechazada') AND NEW.estado != OLD.estado THEN
        RAISE EXCEPTION
            'No se puede cambiar el estado de una cotización ya % (id: %)',
            OLD.estado, OLD.id_cotizacion;
    END IF;
    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_proteger_cotizacion
BEFORE UPDATE ON Cotizacion
FOR EACH ROW EXECUTE FUNCTION fn_proteger_cotizacion_cerrada();


-- ============================================================
-- TRIGGER 3: Registrar en log cuando un trabajo cambia de estado
-- Primero crear la tabla de log
-- ============================================================
CREATE TABLE IF NOT EXISTS Log_Trabajo (
    id_log       SERIAL PRIMARY KEY,
    id_trabajo   INT NOT NULL,
    estado_antes VARCHAR(20),
    estado_nuevo VARCHAR(20),
    fecha_cambio TIMESTAMP DEFAULT NOW(),
    usuario      VARCHAR(50) DEFAULT CURRENT_USER
);

CREATE OR REPLACE FUNCTION fn_log_cambio_trabajo()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
    IF OLD.estado IS DISTINCT FROM NEW.estado THEN
        INSERT INTO Log_Trabajo (id_trabajo, estado_antes, estado_nuevo)
        VALUES (NEW.id_trabajo, OLD.estado, NEW.estado);
    END IF;
    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_log_trabajo
AFTER UPDATE ON Trabajo
FOR EACH ROW EXECUTE FUNCTION fn_log_cambio_trabajo();


-- ============================================================
-- VISTA: Resumen ejecutivo del negocio
-- ============================================================
CREATE OR REPLACE VIEW vista_resumen_negocio AS
SELECT
    s.tipo_servicio,
    COUNT(DISTINCT c.id_cotizacion)                             AS cotizaciones_totales,
    COUNT(DISTINCT CASE WHEN c.estado='aprobada'   THEN c.id_cotizacion END) AS aprobadas,
    COUNT(DISTINCT CASE WHEN c.estado='rechazada'  THEN c.id_cotizacion END) AS rechazadas,
    COUNT(DISTINCT CASE WHEN c.estado='pendiente'  THEN c.id_cotizacion END) AS pendientes,
    COALESCE(SUM(CASE WHEN t.estado='finalizado' THEN p.monto END), 0)       AS ingresos_cobrados,
    COUNT(DISTINCT CASE WHEN t.estado='en proceso' THEN t.id_trabajo END)    AS trabajos_activos
FROM Servicio s
LEFT JOIN Cotizacion_Servicio cs ON s.id_servicio = cs.id_servicio
LEFT JOIN Cotizacion c           ON cs.id_cotizacion = c.id_cotizacion
LEFT JOIN Trabajo t              ON c.id_cotizacion = t.id_cotizacion
LEFT JOIN Pagos p                ON t.id_trabajo = p.id_trabajo
GROUP BY s.tipo_servicio
ORDER BY ingresos_cobrados DESC;

-- Consultar la vista:
-- SELECT * FROM vista_resumen_negocio;