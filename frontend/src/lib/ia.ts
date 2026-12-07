import type { ShapeName } from "./particles/shapes";

/**
 * Cómo trabaja NEXUS con inteligencia artificial, por tarea: qué hace la IA y
 * qué decide el equipo. Es la tesis de la sección: la IA acompaña cuando la
 * tarea lo pide y una persona responde por el resultado.
 */
export const iaEnNuestroTrabajo = [
  {
    tarea: "Requisitos",
    ia: "Ordena entrevistas, notas y documentos en una primera lista de requisitos.",
    equipo: "La valida contigo y decide qué entra y qué no.",
  },
  {
    tarea: "Código",
    ia: "Propone código, lo revisa y señala errores frecuentes.",
    equipo: "Diseña la arquitectura y aprueba cada cambio.",
  },
  {
    tarea: "Pruebas",
    ia: "Genera casos de prueba y busca los casos límite.",
    equipo: "Define qué se prueba y cuándo algo está listo.",
  },
  {
    tarea: "Datos",
    ia: "Explora y limpia los datos antes de modelarlos.",
    equipo: "Interpreta los resultados con tu negocio en mente.",
  },
  {
    tarea: "Documentación",
    ia: "Mantiene manuales y documentación técnica al día.",
    equipo: "Revisa que diga lo que hace falta, en tu idioma.",
  },
];

/** Lo que se construye con IA para el cliente, cada cosa con su figura. */
export const iaParaTi: {
  id: string;
  titulo: string;
  texto: string;
  ejemplo: string;
  figura: ShapeName;
}[] = [
  {
    id: "asistentes",
    titulo: "Asistentes que atienden por ti",
    texto:
      "Responden a tus clientes con la información de tu negocio, en la web o en WhatsApp, y pasan el caso a una persona cuando hace falta.",
    ejemplo: "Un asistente que resuelve dudas, agenda y deja el contacto listo para tu equipo de ventas.",
    figura: "ondas",
  },
  {
    id: "documentos",
    titulo: "Documentos que se leen solos",
    texto:
      "Facturas, contratos, órdenes o formularios: la IA extrae los datos y los deja en tu sistema, sin digitarlos a mano.",
    ejemplo: "Facturas de proveedores que pasan solas a tu contabilidad, y lo dudoso llega a revisión.",
    figura: "capas",
  },
  {
    id: "respuestas",
    titulo: "Respuestas desde tu propia información",
    texto:
      "Preguntas en lenguaje normal sobre tus manuales, políticas o históricos, y la respuesta llega con la fuente de donde salió.",
    ejemplo: "Tu equipo consulta un procedimiento interno sin buscar entre carpetas.",
    figura: "prisma",
  },
  {
    id: "prediccion",
    titulo: "Predicción y alertas",
    texto:
      "Modelos que anticipan la demanda, detectan movimientos fuera de lo normal o avisan antes de que algo falle.",
    ejemplo: "Saber qué inventario pedir la próxima semana a partir de tus ventas.",
    figura: "tendencia",
  },
  {
    id: "automatizacion",
    titulo: "Automatización con criterio",
    texto:
      "Flujos que clasifican, resumen y reparten el trabajo: lo repetitivo corre solo y lo importante llega a quien decide.",
    ejemplo: "Correos y solicitudes que llegan ya clasificados, con un resumen y su responsable.",
    figura: "embudo",
  },
];

/** Cómo se implementa: es una secuencia real, así que va numerada. */
export const iaImplementacion = [
  {
    titulo: "Elegimos la tarea",
    texto: "Empezamos por el trabajo repetitivo que más horas le quita a tu equipo, no por el modelo de moda.",
  },
  {
    titulo: "Probamos con casos reales",
    texto: "Una prueba acotada con tus propios datos antes de invertir en grande.",
  },
  {
    titulo: "Una persona donde importa",
    texto: "Lo dudoso o sensible pasa por revisión humana antes de seguir.",
  },
  {
    titulo: "Medimos y ajustamos",
    texto: "Comparamos con cómo se hacía antes y afinamos con el uso.",
  },
];
