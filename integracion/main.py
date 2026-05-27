"""
============================================================
PROYECTO INTEGRADOR - BASES DE DATOS 2
Sistema de Impermeabilizaciones
Archivo: integracion/main.py
Descripción: Script de integración PostgreSQL + MongoDB
             Demuestra persistencia políglota en acción
============================================================

REQUISITOS:
    pip install psycopg2-binary pymongo

USO:
    python main.py
"""

import psycopg2
import psycopg2.extras
from pymongo import MongoClient
from datetime import datetime

# ============================================================
# CONFIGURACIÓN DE CONEXIONES
# ============================================================

PG_CONFIG = {
    "host":     "localhost",
    "database": "impermeabilizaciones",
    "user":     "jonathan",   # cambia si tu usuario es distinto
    "port":     5432
}

MONGO_URI = "mongodb://localhost:27017/"
MONGO_DB  = "impermeabilizaciones"


def conectar():
    """Establece conexiones a ambos motores."""
    pg    = psycopg2.connect(**PG_CONFIG)
    mongo = MongoClient(MONGO_URI)
    db    = mongo[MONGO_DB]
    print("✅ Conexión a PostgreSQL establecida")
    print("✅ Conexión a MongoDB establecida")
    return pg, db


# ============================================================
# FUNCIÓN 1: Consulta combinada
# Trabajos finalizados (PostgreSQL) + su reporte técnico (MongoDB)
# Este es el punto de integración R3 del proyecto
# ============================================================

def trabajos_con_reporte(pg, db):
    """
    Combina datos transaccionales de PostgreSQL con
    reportes técnicos de MongoDB.
    Demuestra el patrón de integración políglota.
    """
    print("\n" + "="*60)
    print("CONSULTA COMBINADA: Trabajos finalizados + reportes técnicos")
    print("="*60)

    cursor = pg.cursor(cursor_factory=psycopg2.extras.DictCursor)
    cursor.execute("""
        SELECT
            t.id_trabajo,
            cl.nombre        AS cliente,
            cl.telefono,
            e.nombre         AS empleado,
            s.tipo_servicio,
            t.fecha_inicio,
            t.fecha_fin,
            c.valor_total,
            COALESCE(SUM(p.monto), 0) AS total_pagado
        FROM Trabajo t
        JOIN Cotizacion c           ON t.id_cotizacion = c.id_cotizacion
        JOIN Cliente cl             ON c.id_cliente = cl.id_cliente
        JOIN Empleado e             ON t.id_empleado = e.id_empleado
        JOIN Cotizacion_Servicio cs ON c.id_cotizacion = cs.id_cotizacion
        JOIN Servicio s             ON cs.id_servicio = s.id_servicio
        LEFT JOIN Pagos p           ON t.id_trabajo = p.id_trabajo
        WHERE t.estado = 'finalizado'
        GROUP BY t.id_trabajo, cl.nombre, cl.telefono,
                 e.nombre, s.tipo_servicio,
                 t.fecha_inicio, t.fecha_fin, c.valor_total
        ORDER BY t.id_trabajo
        LIMIT 10
    """)
    trabajos = cursor.fetchall()

    resultados = []
    for t in trabajos:
        # Buscar reporte técnico en MongoDB
        reporte = db.reportes_trabajo.find_one(
            {"id_trabajo_pg": t["id_trabajo"]},
            {"_id": 0, "fotos": 0, "materiales": 0}
        )

        fila = {
            "id_trabajo":   t["id_trabajo"],
            "cliente":      t["cliente"],
            "tipo_servicio":t["tipo_servicio"],
            "empleado":     t["empleado"],
            "fecha_inicio": str(t["fecha_inicio"]),
            "fecha_fin":    str(t["fecha_fin"]),
            "valor_total":  float(t["valor_total"]),
            "total_pagado": float(t["total_pagado"]),
            "reporte_mongo": {
                "superficie_m2":      reporte.get("superficie_m2")      if reporte else None,
                "calificacion":       reporte.get("calificacion_cliente")if reporte else None,
                "garantia_meses":     reporte.get("garantia_meses")      if reporte else None,
                "condiciones_clima":  reporte.get("condiciones_clima")   if reporte else None,
                "observaciones":      reporte.get("observaciones")       if reporte else None,
            } if reporte else "Sin reporte técnico registrado"
        }
        resultados.append(fila)
        print(f"\n  Trabajo #{t['id_trabajo']} | {t['tipo_servicio'].upper()}")
        print(f"  Cliente:  {t['cliente']}")
        print(f"  Empleado: {t['empleado']}")
        print(f"  Período:  {t['fecha_inicio']} → {t['fecha_fin']}")
        print(f"  Valor:    ${t['valor_total']:,.0f}  |  Pagado: ${t['total_pagado']:,.0f}")
        if reporte:
            print(f"  📋 Reporte: calificación {reporte.get('calificacion_cliente')}/5 "
                  f"| garantía {reporte.get('garantia_meses')} meses")
            clima = reporte.get("condiciones_clima", {})
            if clima:
                print(f"  🌤  Clima: {clima.get('estado')} | "
                      f"{clima.get('temperatura_c')}°C | "
                      f"{clima.get('humedad_pct')}% humedad")
        else:
            print("  ⚠️  Sin reporte técnico en MongoDB")

    return resultados


# ============================================================
# FUNCIÓN 2: Sincronización ETL
# Crea un documento resumen en MongoDB con stats de PostgreSQL
# Demuestra flujo de datos entre motores
# ============================================================

def sincronizar_resumen_diario(pg, db):
    """
    ETL básico: extrae estadísticas de PostgreSQL,
    transforma y carga en MongoDB como documento de resumen.
    Ejemplo de flujo ETL/ELT entre motores.
    """
    print("\n" + "="*60)
    print("ETL: Sincronizando resumen diario PostgreSQL → MongoDB")
    print("="*60)

    cursor = pg.cursor(cursor_factory=psycopg2.extras.DictCursor)

    # Extraer de PostgreSQL
    cursor.execute("""
        SELECT
            s.tipo_servicio,
            COUNT(DISTINCT c.id_cotizacion)  AS total_cotizaciones,
            COUNT(DISTINCT t.id_trabajo)     AS total_trabajos,
            COALESCE(SUM(p.monto), 0)        AS ingresos_totales,
            COUNT(CASE WHEN t.estado = 'en proceso' THEN 1 END) AS trabajos_activos
        FROM Servicio s
        LEFT JOIN Cotizacion_Servicio cs ON s.id_servicio = cs.id_servicio
        LEFT JOIN Cotizacion c           ON cs.id_cotizacion = c.id_cotizacion
        LEFT JOIN Trabajo t              ON c.id_cotizacion = t.id_cotizacion
        LEFT JOIN Pagos p                ON t.id_trabajo = p.id_trabajo
        GROUP BY s.tipo_servicio
        ORDER BY ingresos_totales DESC
    """)
    stats_pg = cursor.fetchall()

    # Transformar y cargar en MongoDB
    resumen = {
        "fecha_generacion": datetime.now(),
        "fuente":           "PostgreSQL → MongoDB (ETL)",
        "stats_por_servicio": [
            {
                "tipo_servicio":      row["tipo_servicio"],
                "total_cotizaciones": row["total_cotizaciones"],
                "total_trabajos":     row["total_trabajos"],
                "ingresos_totales":   float(row["ingresos_totales"]),
                "trabajos_activos":   row["trabajos_activos"]
            }
            for row in stats_pg
        ]
    }

    # Insertar en MongoDB (upsert por fecha)
    resultado = db.resumenes_diarios.replace_one(
        {"fecha_generacion": {"$gte": datetime.now().replace(hour=0, minute=0, second=0)}},
        resumen,
        upsert=True
    )

    print(f"  ✅ Resumen sincronizado en MongoDB")
    print(f"  Servicios procesados: {len(stats_pg)}")
    for row in stats_pg:
        print(f"  {row['tipo_servicio']:12s} | "
              f"{row['total_trabajos']:3d} trabajos | "
              f"${float(row['ingresos_totales']):>15,.0f}")

    return resumen


# ============================================================
# FUNCIÓN 3: Dashboard combinado
# Calificaciones MongoDB + ingresos PostgreSQL por servicio
# ============================================================

def dashboard_servicios(pg, db):
    """
    Combina calificaciones promedio de MongoDB
    con ingresos reales de PostgreSQL.
    """
    print("\n" + "="*60)
    print("DASHBOARD: Calificaciones (MongoDB) + Ingresos (PostgreSQL)")
    print("="*60)

    # Calificaciones de MongoDB
    pipeline = [
        {"$group": {
            "_id": "$tipo_servicio",
            "calificacion_promedio": {"$avg": "$calificacion_cliente"},
            "total_reportes": {"$sum": 1}
        }}
    ]
    calificaciones = {
        doc["_id"]: {
            "calificacion": round(doc["calificacion_promedio"], 2),
            "reportes": doc["total_reportes"]
        }
        for doc in db.reportes_trabajo.aggregate(pipeline)
    }

    # Ingresos de PostgreSQL
    cursor = pg.cursor(cursor_factory=psycopg2.extras.DictCursor)
    cursor.execute("""
        SELECT s.tipo_servicio, COALESCE(SUM(p.monto), 0) AS ingresos
        FROM Servicio s
        LEFT JOIN Cotizacion_Servicio cs ON s.id_servicio = cs.id_servicio
        LEFT JOIN Cotizacion c           ON cs.id_cotizacion = c.id_cotizacion
        LEFT JOIN Trabajo t              ON c.id_cotizacion = t.id_cotizacion
        LEFT JOIN Pagos p                ON t.id_trabajo = p.id_trabajo
        GROUP BY s.tipo_servicio
    """)

    print(f"\n  {'SERVICIO':<12} {'INGRESOS':>15} {'CALIF.':>8} {'REPORTES':>10}")
    print("  " + "-"*50)
    for row in cursor.fetchall():
        tipo = row["tipo_servicio"]
        ing  = float(row["ingresos"])
        cal  = calificaciones.get(tipo, {})
        print(f"  {tipo:<12} ${ing:>14,.0f} "
              f"{cal.get('calificacion', 'N/A'):>8} "
              f"{cal.get('reportes', 0):>10}")


# ============================================================
# MAIN
# ============================================================

if __name__ == "__main__":
    print("\n" + "="*60)
    print("  SISTEMA DE IMPERMEABILIZACIONES")
    print("  Integración PostgreSQL + MongoDB")
    print("  Proyecto Integrador - Bases de Datos 2")
    print("="*60)

    try:
        pg, db = conectar()

        trabajos_con_reporte(pg, db)
        sincronizar_resumen_diario(pg, db)
        dashboard_servicios(pg, db)

        print("\n✅ Integración completada exitosamente")

    except Exception as e:
        print(f"\n❌ Error: {e}")
        raise
    finally:
        if 'pg' in locals():
            pg.close()
        if 'mongo' in locals():
            mongo.close()