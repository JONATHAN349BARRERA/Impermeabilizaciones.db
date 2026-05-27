from flask import Flask, jsonify
from flask_cors import CORS
import psycopg2
import psycopg2.extras
from pymongo import MongoClient

app = Flask(__name__, static_folder='static')
CORS(app)

PG_CONFIG = {
    "host": "localhost",
    "database": "impermeabilizaciones",
    "user": "jonathan",
    "port": 5432
}

MONGO_URI = "mongodb://localhost:27017/"
MONGO_DB  = "impermeabilizaciones"

def get_pg():
    return psycopg2.connect(**PG_CONFIG)

def get_mongo():
    client = MongoClient(MONGO_URI)
    return client[MONGO_DB]

@app.route("/")
def index():
    return app.send_static_file("index.html")

@app.route("/api/metricas")
def metricas():
    pg = get_pg()
    cur = pg.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
    cur.execute("SELECT COUNT(*) AS total FROM cliente;")
    clientes = cur.fetchone()["total"]
    cur.execute("SELECT COUNT(*) AS total FROM trabajo;")
    trabajos = cur.fetchone()["total"]
    cur.execute("SELECT COUNT(*) AS total FROM cotizacion;")
    cotizaciones = cur.fetchone()["total"]
    cur.execute("SELECT COALESCE(SUM(monto),0) AS total FROM pagos;")
    ingresos = float(cur.fetchone()["total"])
    cur.close()
    pg.close()
    db = get_mongo()
    reportes = db.reportes_trabajo.count_documents({})
    logs = db.logs_actividad.count_documents({})
    return jsonify({
        "clientes": clientes,
        "trabajos": trabajos,
        "cotizaciones": cotizaciones,
        "ingresos": ingresos,
        "reportes_mongo": reportes,
        "logs_mongo": logs
    })

@app.route("/api/ingresos_por_servicio")
def ingresos_por_servicio():
    pg = get_pg()
    cur = pg.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
    cur.execute("""
        SELECT s.tipo_servicio, COUNT(t.id_trabajo) AS trabajos,
               COALESCE(SUM(p.monto),0) AS ingresos
        FROM servicio s
        LEFT JOIN cotizacion_servicio cs ON s.id_servicio = cs.id_servicio
        LEFT JOIN cotizacion c ON cs.id_cotizacion = c.id_cotizacion
        LEFT JOIN trabajo t ON c.id_cotizacion = t.id_cotizacion
        LEFT JOIN pagos p ON t.id_trabajo = p.id_trabajo
        GROUP BY s.tipo_servicio
        ORDER BY ingresos DESC;
    """)
    rows = cur.fetchall()
    cur.close()
    pg.close()
    return jsonify([dict(r) for r in rows])

@app.route("/api/trabajos_combinados")
def trabajos_combinados():
    pg = get_pg()
    cur = pg.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
    cur.execute("""
        SELECT t.id_trabajo, cl.nombre AS cliente,
               s.tipo_servicio, e.nombre AS empleado,
               t.fecha_inicio, t.fecha_fin,
               COALESCE(SUM(p.monto),0) AS valor_pagado
        FROM trabajo t
        JOIN cotizacion c ON t.id_cotizacion = c.id_cotizacion
        JOIN cliente cl ON c.id_cliente = cl.id_cliente
        JOIN cotizacion_servicio cs ON c.id_cotizacion = cs.id_cotizacion
        JOIN servicio s ON cs.id_servicio = s.id_servicio
        JOIN empleado e ON t.id_empleado = e.id_empleado
        LEFT JOIN pagos p ON t.id_trabajo = p.id_trabajo
        WHERE t.estado = 'finalizado'
        GROUP BY t.id_trabajo, cl.nombre, s.tipo_servicio, e.nombre,
                 t.fecha_inicio, t.fecha_fin
        ORDER BY t.id_trabajo
        LIMIT 15;
    """)
    trabajos = cur.fetchall()
    cur.close()
    pg.close()
    db = get_mongo()
    resultado = []
    for tr in trabajos:
        reporte = db.reportes_trabajo.find_one(
            {"id_trabajo_pg": tr["id_trabajo"]},
            {"_id": 0, "calificacion_cliente": 1, "garantia_meses": 1,
             "condiciones_clima": 1, "observaciones": 1}
        )
        item = dict(tr)
        item["fecha_inicio"] = str(item["fecha_inicio"]) if item["fecha_inicio"] else None
        item["fecha_fin"] = str(item["fecha_fin"]) if item["fecha_fin"] else None
        item["valor_pagado"] = float(item["valor_pagado"])
        item["reporte_mongo"] = reporte if reporte else {}
        resultado.append(item)
    return jsonify(resultado)

@app.route("/api/calificaciones_mongo")
def calificaciones_mongo():
    db = get_mongo()
    pipeline = [
        {"$group": {
            "_id": "$tipo_servicio",
            "promedio": {"$avg": "$calificacion_cliente"},
            "total_reportes": {"$sum": 1},
            "garantia_promedio": {"$avg": "$garantia_meses"}
        }},
        {"$sort": {"promedio": -1}}
    ]
    result = list(db.reportes_trabajo.aggregate(pipeline))
    for r in result:
        r["tipo_servicio"] = r.pop("_id")
        r["promedio"] = round(r["promedio"], 2)
        r["garantia_promedio"] = round(r["garantia_promedio"], 1)
    return jsonify(result)

@app.route("/api/logs_recientes")
def logs_recientes():
    db = get_mongo()
    logs = list(db.logs_actividad.find(
        {}, {"_id": 0}
    ).sort("fecha", -1).limit(10))
    for log in logs:
        log["fecha"] = str(log["fecha"])
    return jsonify(logs)

if __name__ == "__main__":
    print("Abre en Safari: http://localhost:9999")
    app.run(debug=True, port=9999)