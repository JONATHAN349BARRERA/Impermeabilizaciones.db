// ============================================================
// PROYECTO INTEGRADOR - BASES DE DATOS 2
// Sistema de Impermeabilizaciones
// Archivo: mongodb/data.js
// Descripción: Colecciones y datos de prueba en MongoDB
// Ejecutar en: mongosh impermeabilizaciones < data.js
// ============================================================

// Usar la base de datos del proyecto
use('impermeabilizaciones');

// ============================================================
// COLECCIÓN 1: reportes_trabajo
// Justificación MongoDB: Cada tipo de servicio (piscina, fachada,
// tanque, etc.) genera un reporte con campos completamente distintos.
// Esquema fijo en PostgreSQL no sería viable aquí.
// ============================================================

db.reportes_trabajo.drop();

db.reportes_trabajo.insertMany([
  {
    id_trabajo_pg: 1,
    id_cliente_pg: 1,
    tipo_servicio: "fachada",
    fecha_reporte: new Date("2024-01-12"),
    empleado: "Juan Pablo Vargas",
    materiales: [
      { nombre: "Pintura elastomérica blanca", cantidad: 25, unidad: "litros" },
      { nombre: "Sellador de grietas", cantidad: 5, unidad: "kg" }
    ],
    condiciones_clima: { estado: "soleado", temperatura_c: 22, humedad_pct: 60 },
    superficie_m2: 120,
    capas_aplicadas: 2,
    observaciones: "Fachada con grietas menores en esquinas. Se aplicó sellador previo.",
    fotos: ["fachada_antes_1.jpg", "fachada_despues_1.jpg"],
    calificacion_cliente: 5,
    garantia_meses: 12
  },
  {
    id_trabajo_pg: 2,
    id_cliente_pg: 2,
    tipo_servicio: "cubierta",
    fecha_reporte: new Date("2024-01-17"),
    empleado: "Martín Herrera",
    materiales: [
      { nombre: "Lámina asfáltica 4mm", cantidad: 80, unidad: "m2" },
      { nombre: "Impermeabilizante de base", cantidad: 15, unidad: "litros" },
      { nombre: "Tela geotextil", cantidad: 80, unidad: "m2" }
    ],
    condiciones_clima: { estado: "nublado", temperatura_c: 18, humedad_pct: 75 },
    superficie_m2: 80,
    tipo_cubierta: "plana",
    pendiente_pct: 2,
    sistema_drenaje: true,
    observaciones: "Cubierta con poncheras antiguas. Se reemplazaron todas las láminas.",
    fotos: ["cubierta_antes_2.jpg", "cubierta_proceso_2.jpg", "cubierta_despues_2.jpg"],
    calificacion_cliente: 4,
    garantia_meses: 24
  },
  {
    id_trabajo_pg: 3,
    id_cliente_pg: 4,
    tipo_servicio: "piscina",
    fecha_reporte: new Date("2024-01-22"),
    empleado: "Oscar Lozano",
    materiales: [
      { nombre: "Pintura poliuretánica azul", cantidad: 40, unidad: "litros" },
      { nombre: "Resina epóxica", cantidad: 10, unidad: "kg" },
      { nombre: "Fibra de vidrio", cantidad: 20, unidad: "m2" }
    ],
    condiciones_clima: { estado: "soleado", temperatura_c: 26, humedad_pct: 50 },
    dimensiones_piscina: { largo_m: 8, ancho_m: 4, profundidad_m: 1.5 },
    volumen_m3: 48,
    tipo_acabado: "liso",
    tratamiento_previo: "limpieza quimica + resane",
    prueba_agua: true,
    fecha_prueba_agua: new Date("2024-01-24"),
    observaciones: "Piscina con eflorescencias. Tratamiento ácido aplicado antes de impermeabilizar.",
    fotos: ["piscina_vacia_3.jpg", "piscina_proceso_3.jpg", "piscina_llena_3.jpg"],
    calificacion_cliente: 5,
    garantia_meses: 36
  },
  {
    id_trabajo_pg: 4,
    id_cliente_pg: 4,
    tipo_servicio: "cubierta",
    fecha_reporte: new Date("2024-01-22"),
    empleado: "Oscar Lozano",
    materiales: [
      { nombre: "Lámina asfáltica 3mm", cantidad: 60, unidad: "m2" },
      { nombre: "Impermeabilizante líquido", cantidad: 20, unidad: "litros" }
    ],
    condiciones_clima: { estado: "parcialmente_nublado", temperatura_c: 20, humedad_pct: 68 },
    superficie_m2: 60,
    tipo_cubierta: "inclinada",
    material_existente: "teja_fibrocemento",
    observaciones: "Cubierta inclinada en buen estado general. Sellado de juntas.",
    fotos: ["cubierta_inclinada_4.jpg"],
    calificacion_cliente: 4,
    garantia_meses: 18
  },
  {
    id_trabajo_pg: 5,
    id_cliente_pg: 7,
    tipo_servicio: "piscina",
    fecha_reporte: new Date("2024-02-02"),
    empleado: "Andrés Peña",
    materiales: [
      { nombre: "Fibra de vidrio", cantidad: 35, unidad: "m2" },
      { nombre: "Resina poliéster", cantidad: 25, unidad: "kg" },
      { nombre: "Pintura epóxica blanca", cantidad: 30, unidad: "litros" }
    ],
    condiciones_clima: { estado: "soleado", temperatura_c: 28, humedad_pct: 45 },
    dimensiones_piscina: { largo_m: 10, ancho_m: 5, profundidad_m: 2.0 },
    volumen_m3: 100,
    tipo_acabado: "fibra_vidrio",
    nicho_iluminacion: true,
    escaleras_internas: 2,
    prueba_agua: true,
    fecha_prueba_agua: new Date("2024-02-04"),
    observaciones: "Piscina olímpica residencial. Excelente estado previo.",
    fotos: ["piscina_grande_5_1.jpg", "piscina_grande_5_2.jpg"],
    calificacion_cliente: 5,
    garantia_meses: 48
  },
  {
    id_trabajo_pg: 6,
    id_cliente_pg: 9,
    tipo_servicio: "tanque",
    fecha_reporte: new Date("2024-02-03"),
    empleado: "Jairo Castillo",
    materiales: [
      { nombre: "Impermeabilizante para agua potable", cantidad: 15, unidad: "litros" },
      { nombre: "Sellador cementicio", cantidad: 8, unidad: "kg" }
    ],
    condiciones_clima: { estado: "nublado", temperatura_c: 16, humedad_pct: 80 },
    capacidad_litros: 5000,
    tipo_tanque: "enterrado",
    material_tanque: "concreto",
    uso: "agua_potable",
    certificado_sanitario: true,
    prueba_estanqueidad: true,
    observaciones: "Tanque subterráneo con filtraciones en junta de fondo. Reparación exitosa.",
    fotos: ["tanque_interior_6.jpg", "tanque_sello_6.jpg"],
    calificacion_cliente: 5,
    garantia_meses: 24
  },
  {
    id_trabajo_pg: 7,
    id_cliente_pg: 11,
    tipo_servicio: "cubierta",
    fecha_reporte: new Date("2024-02-12"),
    empleado: "César Ríos",
    materiales: [
      { nombre: "Lámina asfáltica 4mm granulada", cantidad: 100, unidad: "m2" },
      { nombre: "Primer asfáltico", cantidad: 20, unidad: "litros" }
    ],
    condiciones_clima: { estado: "soleado", temperatura_c: 24, humedad_pct: 55 },
    superficie_m2: 100,
    tipo_cubierta: "plana_transitable",
    uso_cubierta: "terraza",
    carga_maxima_kg_m2: 200,
    observaciones: "Terraza de uso intensivo. Se instaló capa de protección adicional.",
    fotos: ["terraza_antes_7.jpg", "terraza_despues_7.jpg"],
    calificacion_cliente: 5,
    garantia_meses: 24
  },
  {
    id_trabajo_pg: 8,
    id_cliente_pg: 12,
    tipo_servicio: "cubierta",
    fecha_reporte: new Date("2024-02-10"),
    empleado: "Wilson Páez",
    materiales: [
      { nombre: "Lámina asfáltica 3mm", cantidad: 55, unidad: "m2" },
      { nombre: "Sellador bituminoso", cantidad: 5, unidad: "kg" }
    ],
    condiciones_clima: { estado: "parcialmente_nublado", temperatura_c: 19, humedad_pct: 72 },
    superficie_m2: 55,
    tipo_cubierta: "plana",
    observaciones: "Cubierta estándar. Trabajo de mantenimiento preventivo.",
    fotos: ["cubierta_8.jpg"],
    calificacion_cliente: 4,
    garantia_meses: 18
  },
  {
    id_trabajo_pg: 9,
    id_cliente_pg: 14,
    tipo_servicio: "piscina",
    fecha_reporte: new Date("2024-02-20"),
    empleado: "Rubén Torres",
    materiales: [
      { nombre: "Pintura poliuretánica celeste", cantidad: 50, unidad: "litros" },
      { nombre: "Resina epóxica", cantidad: 15, unidad: "kg" }
    ],
    condiciones_clima: { estado: "soleado", temperatura_c: 27, humedad_pct: 48 },
    dimensiones_piscina: { largo_m: 12, ancho_m: 6, profundidad_m: 1.8 },
    volumen_m3: 129.6,
    tipo_acabado: "liso",
    jacuzzi_integrado: false,
    cascada: true,
    prueba_agua: true,
    fecha_prueba_agua: new Date("2024-02-22"),
    observaciones: "Piscina con cascada lateral. Sellado especial en zona de cascada.",
    fotos: ["piscina_cascada_9_1.jpg", "piscina_cascada_9_2.jpg", "piscina_cascada_9_3.jpg"],
    calificacion_cliente: 5,
    garantia_meses: 36
  },
  {
    id_trabajo_pg: 10,
    id_cliente_pg: 15,
    tipo_servicio: "tanque",
    fecha_reporte: new Date("2024-02-16"),
    empleado: "Hernán Vega",
    materiales: [
      { nombre: "Impermeabilizante acrílico", cantidad: 8, unidad: "litros" }
    ],
    condiciones_clima: { estado: "soleado", temperatura_c: 21, humedad_pct: 62 },
    capacidad_litros: 1000,
    tipo_tanque: "elevado",
    material_tanque: "fibra_vidrio",
    uso: "agua_potable",
    certificado_sanitario: true,
    observaciones: "Tanque plástico pequeño. Trabajo de mantenimiento rutinario.",
    fotos: ["tanque_elevado_10.jpg"],
    calificacion_cliente: 4,
    garantia_meses: 12
  },
  {
    id_trabajo_pg: 11,
    id_cliente_pg: 11,
    tipo_servicio: "piscina",
    fecha_reporte: new Date("2024-02-12"),
    empleado: "César Ríos",
    materiales: [
      { nombre: "Fibra de vidrio premium", cantidad: 45, unidad: "m2" },
      { nombre: "Gel coat blanco", cantidad: 20, unidad: "litros" }
    ],
    condiciones_clima: { estado: "soleado", temperatura_c: 25, humedad_pct: 52 },
    dimensiones_piscina: { largo_m: 9, ancho_m: 4, profundidad_m: 1.6 },
    volumen_m3: 57.6,
    tipo_acabado: "gel_coat",
    jacuzzi_integrado: true,
    prueba_agua: true,
    fecha_prueba_agua: new Date("2024-02-15"),
    calificacion_cliente: 5,
    garantia_meses: 48
  },
  {
    id_trabajo_pg: 12,
    id_cliente_pg: 12,
    tipo_servicio: "cubierta",
    fecha_reporte: new Date("2024-02-10"),
    empleado: "Wilson Páez",
    materiales: [
      { nombre: "Lámina asfáltica", cantidad: 40, unidad: "m2" }
    ],
    condiciones_clima: { estado: "nublado", temperatura_c: 17, humedad_pct: 78 },
    superficie_m2: 40,
    tipo_cubierta: "plana",
    calificacion_cliente: 3,
    garantia_meses: 12
  },
  {
    id_trabajo_pg: 13,
    id_cliente_pg: 17,
    tipo_servicio: "fachada",
    fecha_reporte: new Date("2024-02-23"),
    empleado: "Diego Salazar",
    materiales: [
      { nombre: "Pintura elastomérica gris", cantidad: 30, unidad: "litros" },
      { nombre: "Fijador de superficies", cantidad: 10, unidad: "litros" }
    ],
    condiciones_clima: { estado: "soleado", temperatura_c: 23, humedad_pct: 58 },
    superficie_m2: 150,
    pisos: 4,
    tipo_acabado: "liso",
    lavado_previo: true,
    observaciones: "Edificio de 4 pisos. Se usó andamiaje. Excelentes resultados.",
    fotos: ["fachada_edificio_13_1.jpg", "fachada_edificio_13_2.jpg"],
    calificacion_cliente: 5,
    garantia_meses: 18
  },
  {
    id_trabajo_pg: 14,
    id_cliente_pg: 14,
    tipo_servicio: "piscina",
    fecha_reporte: new Date("2024-02-20"),
    empleado: "Rubén Torres",
    materiales: [
      { nombre: "Pintura epóxica bicomponente", cantidad: 60, unidad: "litros" },
      { nombre: "Sellador de juntas", cantidad: 5, unidad: "litros" }
    ],
    condiciones_clima: { estado: "soleado", temperatura_c: 26, humedad_pct: 50 },
    dimensiones_piscina: { largo_m: 15, ancho_m: 7, profundidad_m: 2.0 },
    volumen_m3: 210,
    tipo_acabado: "epoxido",
    uso_comercial: true,
    aforo: 20,
    certificado_sanidad: true,
    calificacion_cliente: 5,
    garantia_meses: 36
  },
  {
    id_trabajo_pg: 15,
    id_cliente_pg: 15,
    tipo_servicio: "tanque",
    fecha_reporte: new Date("2024-02-16"),
    empleado: "Hernán Vega",
    materiales: [
      { nombre: "Resina epóxica sanitaria", cantidad: 12, unidad: "litros" }
    ],
    condiciones_clima: { estado: "nublado", temperatura_c: 18, humedad_pct: 70 },
    capacidad_litros: 2000,
    tipo_tanque: "superficial",
    material_tanque: "concreto",
    uso: "agua_potable",
    certificado_sanitario: true,
    calificacion_cliente: 4,
    garantia_meses: 24
  },
  {
    id_trabajo_pg: 16,
    id_cliente_pg: 21,
    tipo_servicio: "fachada",
    fecha_reporte: new Date("2024-03-10"),
    empleado: "Juan Pablo Vargas",
    materiales: [
      { nombre: "Membrana liquida reforzada", cantidad: 20, unidad: "litros" },
      { nombre: "Malla de fibra de vidrio", cantidad: 30, unidad: "m2" }
    ],
    condiciones_clima: { estado: "soleado", temperatura_c: 21, humedad_pct: 64 },
    superficie_m2: 90,
    pisos: 2,
    observaciones: "Casa bifamiliar. Fachada posterior muy húmeda.",
    calificacion_cliente: 5,
    garantia_meses: 24
  },
  {
    id_trabajo_pg: 17,
    id_cliente_pg: 21,
    tipo_servicio: "matera",
    fecha_reporte: new Date("2024-03-10"),
    empleado: "Juan Pablo Vargas",
    materiales: [
      { nombre: "Geomembrana HDPE", cantidad: 15, unidad: "m2" },
      { nombre: "Sellador elastomérico", cantidad: 3, unidad: "litros" }
    ],
    condiciones_clima: { estado: "soleado", temperatura_c: 21, humedad_pct: 64 },
    cantidad_materas: 8,
    tipo_matera: "jardinera_elevada",
    planta_tipo: "mixta",
    sistema_drenaje: true,
    calificacion_cliente: 5,
    garantia_meses: 12
  },
  {
    id_trabajo_pg: 18,
    id_cliente_pg: 18,
    tipo_servicio: "piscina",
    fecha_reporte: new Date("2024-03-02"),
    empleado: "Mario Cárdenas",
    materiales: [
      { nombre: "Fibra de vidrio", cantidad: 30, unidad: "m2" },
      { nombre: "Resina poliéster", cantidad: 20, unidad: "kg" }
    ],
    condiciones_clima: { estado: "soleado", temperatura_c: 25, humedad_pct: 55 },
    dimensiones_piscina: { largo_m: 6, ancho_m: 3, profundidad_m: 1.4 },
    volumen_m3: 25.2,
    calificacion_cliente: 4,
    garantia_meses: 36
  },
  {
    id_trabajo_pg: 19,
    id_cliente_pg: 20,
    tipo_servicio: "cubierta",
    fecha_reporte: new Date("2024-03-05"),
    empleado: "Eliseo Fuentes",
    materiales: [
      { nombre: "Lámina asfáltica", cantidad: 70, unidad: "m2" }
    ],
    condiciones_clima: { estado: "lluvioso", temperatura_c: 15, humedad_pct: 90 },
    superficie_m2: 70,
    tipo_cubierta: "plana",
    observaciones: "Trabajo realizado en condiciones difíciles. Se esperó ventana seca.",
    calificacion_cliente: 3,
    garantia_meses: 18
  },
  {
    id_trabajo_pg: 20,
    id_cliente_pg: 24,
    tipo_servicio: "fachada",
    fecha_reporte: new Date("2024-03-10"),
    empleado: "Juan Pablo Vargas",
    materiales: [
      { nombre: "Pintura elastomérica", cantidad: 40, unidad: "litros" }
    ],
    condiciones_clima: { estado: "soleado", temperatura_c: 24, humedad_pct: 57 },
    superficie_m2: 200,
    pisos: 5,
    tipo_edificio: "comercial",
    calificacion_cliente: 5,
    garantia_meses: 12
  },
  {
    id_trabajo_pg: 21,
    id_cliente_pg: 27,
    tipo_servicio: "cubierta",
    fecha_reporte: new Date("2024-03-10"),
    empleado: "Rodrigo Blanco",
    materiales: [
      { nombre: "Lámina asfáltica", cantidad: 45, unidad: "m2" }
    ],
    condiciones_clima: { estado: "parcialmente_nublado", temperatura_c: 20, humedad_pct: 65 },
    superficie_m2: 45,
    tipo_cubierta: "plana",
    calificacion_cliente: 4,
    garantia_meses: 18
  },
  {
    id_trabajo_pg: 22,
    id_cliente_pg: 33,
    tipo_servicio: "piscina",
    fecha_reporte: new Date("2024-04-18"),
    empleado: "César Ríos",
    materiales: [
      { nombre: "Pintura poliuretánica", cantidad: 45, unidad: "litros" }
    ],
    condiciones_clima: { estado: "soleado", temperatura_c: 27, humedad_pct: 50 },
    dimensiones_piscina: { largo_m: 7, ancho_m: 3.5, profundidad_m: 1.5 },
    calificacion_cliente: 5,
    garantia_meses: 36
  },
  {
    id_trabajo_pg: 23,
    id_cliente_pg: 34,
    tipo_servicio: "tanque",
    fecha_reporte: new Date("2024-04-14"),
    empleado: "Wilson Páez",
    materiales: [
      { nombre: "Impermeabilizante sanitario", cantidad: 10, unidad: "litros" }
    ],
    condiciones_clima: { estado: "soleado", temperatura_c: 22, humedad_pct: 60 },
    capacidad_litros: 3000,
    tipo_tanque: "subterraneo",
    uso: "agua_potable",
    certificado_sanitario: true,
    calificacion_cliente: 4,
    garantia_meses: 24
  },
  {
    id_trabajo_pg: 24,
    id_cliente_pg: 36,
    tipo_servicio: "cubierta",
    fecha_reporte: new Date("2024-04-24"),
    empleado: "Rubén Torres",
    materiales: [
      { nombre: "Lámina asfáltica 4mm", cantidad: 65, unidad: "m2" }
    ],
    condiciones_clima: { estado: "soleado", temperatura_c: 23, humedad_pct: 62 },
    superficie_m2: 65,
    tipo_cubierta: "plana_transitable",
    calificacion_cliente: 5,
    garantia_meses: 24
  }
]);

// ============================================================
// COLECCIÓN 2: logs_actividad
// Justificación MongoDB: Volumen alto, estructura variable,
// no requiere consistencia transaccional — ideal BASE
// ============================================================

db.logs_actividad.drop();

db.logs_actividad.insertMany([
  { tipo: "cotizacion_creada",  id_ref: 1,  usuario: "admin", fecha: new Date("2024-01-05T09:00:00"), detalle: { cliente: "Ana María Torres", valor: 1700000 } },
  { tipo: "cotizacion_aprobada", id_ref: 1, usuario: "admin", fecha: new Date("2024-01-07T10:30:00"), detalle: { aprobado_por: "Gerente" } },
  { tipo: "trabajo_iniciado",   id_ref: 1,  usuario: "juan.vargas", fecha: new Date("2024-01-10T08:00:00"), detalle: { empleado: "Juan Pablo Vargas" } },
  { tipo: "pago_recibido",      id_ref: 1,  usuario: "admin", fecha: new Date("2024-01-12T15:00:00"), detalle: { monto: 1700000, metodo: "transferencia" } },
  { tipo: "cotizacion_creada",  id_ref: 2,  usuario: "admin", fecha: new Date("2024-01-08T11:00:00"), detalle: { cliente: "Carlos Rodríguez", valor: 3000000 } },
  { tipo: "cotizacion_aprobada", id_ref: 2, usuario: "admin", fecha: new Date("2024-01-09T14:00:00"), detalle: {} },
  { tipo: "trabajo_iniciado",   id_ref: 2,  usuario: "martin.herrera", fecha: new Date("2024-01-13T08:00:00"), detalle: {} },
  { tipo: "pago_recibido",      id_ref: 2,  usuario: "admin", fecha: new Date("2024-01-17T16:00:00"), detalle: { monto: 3000000, metodo: "transferencia" } },
  { tipo: "cotizacion_rechazada", id_ref: 3, usuario: "admin", fecha: new Date("2024-01-11T10:00:00"), detalle: { razon: "precio muy alto" } },
  { tipo: "cotizacion_creada",  id_ref: 5,  usuario: "admin", fecha: new Date("2024-01-15T09:30:00"), detalle: { cliente: "Sandra Pérez", valor: 2500000 } },
  { tipo: "login",              id_ref: null, usuario: "admin", fecha: new Date("2024-01-15T08:00:00"), detalle: { ip: "192.168.1.10" } },
  { tipo: "login",              id_ref: null, usuario: "juan.vargas", fecha: new Date("2024-01-10T07:55:00"), detalle: { ip: "192.168.1.25" } },
  { tipo: "reporte_subido",     id_ref: 1,  usuario: "juan.vargas", fecha: new Date("2024-01-12T17:00:00"), detalle: { fotos: 2 } },
  { tipo: "reporte_subido",     id_ref: 2,  usuario: "martin.herrera", fecha: new Date("2024-01-17T17:30:00"), detalle: { fotos: 3 } },
  { tipo: "trabajo_finalizado", id_ref: 1,  usuario: "juan.vargas", fecha: new Date("2024-01-12T16:00:00"), detalle: {} },
  { tipo: "trabajo_finalizado", id_ref: 2,  usuario: "martin.herrera", fecha: new Date("2024-01-17T16:30:00"), detalle: {} },
  { tipo: "cotizacion_creada",  id_ref: 55, usuario: "admin", fecha: new Date("2024-06-10T10:00:00"), detalle: { cliente: "Javier Ballesteros", valor: 2800000 } },
  { tipo: "pago_recibido",      id_ref: 5,  usuario: "admin", fecha: new Date("2024-02-02T14:00:00"), detalle: { monto: 6300000, metodo: "transferencia" } },
  { tipo: "pago_recibido",      id_ref: 9,  usuario: "admin", fecha: new Date("2024-02-03T15:30:00"), detalle: { monto: 2700000, metodo: "efectivo" } },
  { tipo: "trabajo_cancelado",  id_ref: 49, usuario: "admin", fecha: new Date("2024-07-18T09:00:00"), detalle: { razon: "cliente desistió" } }
]);

print("✅ Colecciones creadas exitosamente:");
print("   - reportes_trabajo: " + db.reportes_trabajo.countDocuments() + " documentos");
print("   - logs_actividad: "   + db.logs_actividad.countDocuments()   + " documentos");