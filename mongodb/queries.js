// ============================================================
// PROYECTO INTEGRADOR - BASES DE DATOS 2
// Sistema de Impermeabilizaciones
// Archivo: mongodb/queries.js
// Descripción: Consultas significativas en MongoDB
// Ejecutar en: mongosh impermeabilizaciones
// ============================================================

use('impermeabilizaciones');

// ============================================================
// CONSULTA 1: Promedio de calificación por tipo de servicio
// (aggregation pipeline con $group y $avg)
// ============================================================
print("\n=== CONSULTA 1: Calificación promedio por tipo de servicio ===");
db.reportes_trabajo.aggregate([
  {
    $group: {
      _id: "$tipo_servicio",
      promedio_calificacion: { $avg: "$calificacion_cliente" },
      total_trabajos:        { $sum: 1 },
      garantia_promedio_meses: { $avg: "$garantia_meses" }
    }
  },
  { $sort: { promedio_calificacion: -1 } },
  {
    $project: {
      tipo_servicio: "$_id",
      promedio_calificacion: { $round: ["$promedio_calificacion", 2] },
      total_trabajos: 1,
      garantia_promedio_meses: { $round: ["$garantia_promedio_meses", 0] },
      _id: 0
    }
  }
]).forEach(printjson);


// ============================================================
// CONSULTA 2: Trabajos de piscina con volumen mayor a 50 m3
// (filtro + proyección)
// ============================================================
print("\n=== CONSULTA 2: Piscinas grandes (volumen > 50 m3) ===");
db.reportes_trabajo.find(
  {
    tipo_servicio: "piscina",
    volumen_m3: { $gt: 50 }
  },
  {
    id_trabajo_pg: 1,
    empleado: 1,
    "dimensiones_piscina": 1,
    volumen_m3: 1,
    calificacion_cliente: 1,
    garantia_meses: 1,
    _id: 0
  }
).sort({ volumen_m3: -1 }).forEach(printjson);


// ============================================================
// CONSULTA 3: Materiales más usados en todos los trabajos
// ($unwind + $group para desanidar arrays)
// ============================================================
print("\n=== CONSULTA 3: Materiales más utilizados ===");
db.reportes_trabajo.aggregate([
  { $unwind: "$materiales" },
  {
    $group: {
      _id: "$materiales.nombre",
      veces_usado: { $sum: 1 },
      total_cantidad: { $sum: "$materiales.cantidad" },
      unidad: { $first: "$materiales.unidad" }
    }
  },
  { $sort: { veces_usado: -1 } },
  { $limit: 10 },
  {
    $project: {
      material: "$_id",
      veces_usado: 1,
      total_cantidad: 1,
      unidad: 1,
      _id: 0
    }
  }
]).forEach(printjson);


// ============================================================
// CONSULTA 4: Resumen de actividad por tipo de evento (logs)
// ============================================================
print("\n=== CONSULTA 4: Actividad por tipo de evento ===");
db.logs_actividad.aggregate([
  {
    $group: {
      _id: "$tipo",
      cantidad: { $sum: 1 },
      ultimo_evento: { $max: "$fecha" }
    }
  },
  { $sort: { cantidad: -1 } },
  {
    $project: {
      tipo_evento: "$_id",
      cantidad: 1,
      ultimo_evento: 1,
      _id: 0
    }
  }
]).forEach(printjson);


// ============================================================
// CONSULTA 5: Reportes con condiciones climáticas adversas
// (temperatura < 18 o humedad > 80)
// ============================================================
print("\n=== CONSULTA 5: Trabajos en condiciones climáticas difíciles ===");
db.reportes_trabajo.find(
  {
    $or: [
      { "condiciones_clima.temperatura_c": { $lt: 18 } },
      { "condiciones_clima.humedad_pct":   { $gt: 80 } }
    ]
  },
  {
    id_trabajo_pg: 1,
    tipo_servicio: 1,
    empleado: 1,
    condiciones_clima: 1,
    calificacion_cliente: 1,
    _id: 0
  }
).forEach(printjson);