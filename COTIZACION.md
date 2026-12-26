# Revisión con la persona que cotiza

## En la primera conversación

No pediría acceso al buzón. Usaría tres casos artificiales y preguntaría al responsable dónde recibe la solicitud, quién identifica las piezas, quién confirma existencias y quién puede ofrecer un precio.

Usa **IA guardada** y el 15 de diciembre de 2026. Al elegir otra solicitud, la vista recupera el catálogo inicial. Los cambios de existencia solo afectan al caso abierto.

1. **X01, dos claves casi iguales.** Se piden tres piezas de `CO-09` y cuatro de `C0-09`. Distingue la letra O del cero. Hay tres de la segunda clave. Súbela a cuatro para ver los precios unitarios de $158.75 y $790.90. Las líneas suman $476.25 y $3,163.60, para un total de $3,639.85 MXN.
2. **X03, dos destinos para una clave.** La existencia inicial de `HX-014R` es tres. Cambia a cinco y pide calcular el faltante en voz alta. El taller pide cuatro y el almacén tres. Faltan dos en total. Con siete disponibles, incluye también una `HX-014L` del mostrador para comprobar el importe de $2,474.25 MXN.
3. **L04, medidas incompatibles.** Preguntar si se dispone de una equivalencia aprobada. Evitar inferir masa a partir de las medidas de la lámina.

### Qué revisar primero

Para el 15 de diciembre, compara las pausas con `node audit.js --cuts`. El motivo `catalog` aparece en 16 de las 31 pausas de la propuesta guardada. Solo en L11 y Y01 es el único motivo. Los casos pueden tener varias causas simultáneas. Sumar sus frecuencias contaría algunos mensajes más de una vez. La falta de existencias es la única causa en R04, X01 y X03. Cambia al 1 de enero para comprobar que aun con existencias suficientes las tarifas vencidas impiden calcular.

## Preguntas de aclaración

- Referencia parcial. «¿Puedes confirmar todos los caracteres, incluida la última letra? Si no se alcanza a leer, necesitamos revisión de la pieza antes de cotizar».
- Rectificación. «Para no sumar ambas cantidades, ¿confirmas que la lista anterior queda sustituida y que el total nuevo es de seis piezas?».
- Mayorista. «¿Necesitas el material en hojas completas o vendido por peso? El dato cambia la forma de calcularlo».

Son borradores. Ninguno se envía.

## Cómo decidir si vale la pena

[Revisa el costo con tiempos supuestos](https://erickhdez616.github.io/partes-con-evidencia/valor/?mode=example), revisa el [protocolo](VALOR.md) y, con permiso, abre un [registro en blanco](https://erickhdez616.github.io/partes-con-evidencia/valor/?mode=study). La página acepta solo segundos enteros y estados de calidad. Exporta el CSV antes de cerrar. El orden alterna para repartir el efecto de conocer el caso.

Con autorización para medir el proceso, elegiría solicitudes ya cerradas y sin datos personales. La persona responsable fijaría primero la clave, unidad, tarifa, estado y motivo correctos. Separaría los casos en simples, ambiguos y de varias líneas, con una parte reservada para evaluación.

Mediría minutos hasta un borrador revisado, aclaraciones necesarias, pedidos con información incompleta que obtuvieron importe por error y costo de mantener el catálogo. Un tiempo menor acompañado por más errores de precio exige detener esa vía. Si un formulario con campos obligatorios obtiene resultados equivalentes y cuesta menos, elegiría el formulario.

No hay integración con un almacén real. El inventario debe volver a verificarse en el sistema de registro al aprobar. No se debe inferir compatibilidad física, idoneidad técnica ni precio comercial a partir de estas mediciones.
