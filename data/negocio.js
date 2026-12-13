/* Datos del negocio: para cambiar un teléfono, un horario o un mensaje se edita solo este archivo.
   Proyecto de muestra: la marca y los datos son ficticios. */
window.NEGOCIO = {
  nombre: "Veterinaria Lomo Manso",
  whatsapp: "5492494490707",
  zonaHoraria: "America/Argentina/Buenos_Aires",
  // 0 = domingo. Cada tramo: [abre, cierra] en horas.
  horarios: {
    0: [], 1: [[9, 13], [16, 20]], 2: [[9, 13], [16, 20]], 3: [[9, 13], [16, 20]],
    4: [[9, 13], [16, 20]], 5: [[9, 13], [16, 20]], 6: [[9, 13]],
  },
  mensajes: {
    general: "Hola Lomo Manso, les escribo desde la web. Quería hacer una consulta.",
    urgencia: "URGENCIA. Hola Lomo Manso, necesito atención para mi mascota ahora.",
    cirugia: "Hola Lomo Manso, quería consultar por una cirugía o castración.",
  },
};
