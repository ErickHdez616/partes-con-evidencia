# ¿Qué tendría que cambiar para que convenga?

**[Calculadora en español](https://erickhdez616.github.io/partes-con-evidencia/valor/)** · [English](https://erickhdez616.github.io/partes-con-evidencia/valor/?lang=en) · [Registro de pares](https://erickhdez616.github.io/partes-con-evidencia/valor/?mode=study)

Una cotización puede salir bien y aun así costar más que el método actual. Preparé una comparación con una hoja de captura sencilla. Incluí un control de calidad, el tiempo de revisar cada pedido y el costo de mantener la herramienta. Utilicé asistencia de IA para programar y preparar las consultas. Ningún importe o tiempo de esta guía corresponde a un cliente.

## Un recorrido de tres minutos

1. Abre **4 de 20**. En 20 pedidos se ganarían 20 minutos. A 40 pedidos mensuales, 50 % aprovechable y $150 MXN por hora, tres meses producirían $150 de valor. Una inversión de $5,000 sin soporte mensual dejaría un faltante de $4,850. Para cubrirlo se necesitarían 1,334 pedidos cada mes durante los tres meses.
2. Elige **20 de 20**. Incluso al mejorar todos los pedidos, se necesitarían 267 al mes. La gráfica conserva los demás supuestos y muestra los 21 resultados posibles. La tabla debajo muestra su detalle.
3. Selecciona **Un minuto extra**. Cuatro mejoras de cinco minutos se anulan si hay que dedicar un minuto adicional a revisar cada uno de los 20 pedidos. Con 61 segundos, el volumen agrava la pérdida.
4. Cambia el costo inicial a cero, el soporte mensual a $50 y vuelve a **4 de 20**. El saldo es cero. Los botones de frecuencia conservan costos y volumen. **Restablecer costos y volumen** recupera la base ilustrativa.

## Qué sí medí con los documentos

La vista [39 solicitudes](https://erickhdez616.github.io/partes-con-evidencia/valor/?mode=quotes) ejecuta el verificador de la mesa de ventas sobre cada mensaje del lote. Compara la primera coincidencia con propuestas de IA guardadas. Las existencias vuelven a su valor inicial al abrir cada pedido. Solo varía la fecha del catálogo. Si desaparece un borrador o cambia el importe de uno ya disponible, se pausa esta extrapolación.

| Tarifas | Regla | Propuesta | Nuevos borradores | Valor supuesto en tres meses | Mínimo al mes |
|---|---:|---:|---|---:|---:|
| 30 nov 2026 | 6 | 9 | R07, R12, L10 | $57.69 | 3,467 |
| 15 dic 2026 | 6 | 8 | R12, L10 | $38.46 | 5,200 |
| 1 ene 2027 | 0 | 0 | Ninguno | $0 | Sin mejora |

Las dos últimas columnas corresponden a supuestos. Supuse cinco minutos de ventaja solo en los casos adicionales, los demás valores iniciales y cero revisión extra. **Los borradores se contaron. Los minutos se supusieron.** La regla es muy simple. Una hoja bien diseñada podría superar esa referencia. No extrapolar la frecuencia de una muestra preparada para contener casos difíciles.

## Cómo tomar tiempos con permiso

- Fija las 20 solicitudes y su solución antes de medir. Incluye pedidos sencillos y ambiguos como una venta por hoja frente a una solicitud por peso. Mezcla los casos antes de numerarlos. Aparta un lote nuevo para la repetición.
- Usa el [registro con tiempos supuestos](https://erickhdez616.github.io/partes-con-evidencia/valor/?mode=example) para revisar las fórmulas y el registro vacío para medir. Acuerda dónde empiezan y terminan las dos tareas. Mide el tiempo completo en segundos hasta la respuesta verificada, incluidas aclaraciones internas, pausas y correcciones. No vuelvas a añadir una revisión ya cronometrada.
- Alterna el método que se ejecuta primero. Evita que quien revisa conozca los tiempos al calificar. Revisa clave, cantidad, presentación, estado, importe y motivo de pausa. Un error en cualquier método bloquea el resultado. Ante una duración mayor a dos horas o un caso inconcluso, conserva la incidencia aparte y revisa el protocolo. No lo sustituyas por un caso conveniente.
- Compara los dos grupos de diez. Conocer los pedidos puede favorecer al segundo método. Repite con casos distintos si los grupos difieren y antes de decidir. Una muestra pequeña no establece un efecto causal ni mide la variación de todo el negocio.
- En este registro hay cinco mejoras, catorce empates y una demora. Cada orden de ejecución suma 600 segundos a favor de la propuesta. Al marcar un solo error en este registro podrás exportar la incidencia, pero el panel ocultará el saldo.
- Los cambios solo viven en la pestaña. Cambiar el idioma conserva los tiempos. Al recargar se restablece la muestra. En la URL solo aparecen idioma, sección, fecha de tarifas y sección. El CSV local admite filas incompletas y con error para registrar fallos. Solo exporta folios consecutivos, orden, tiempos y estado. No incluye texto libre ni costos. Los datos inválidos impiden exportar.

## Cálculo y límites

Para una hipótesis con `n` solicitudes, `k` mejoras, `m` minutos por mejora y `r` segundos nuevos por pedido, los segundos netos por pedido son `(k × m × 60 − n × r) / n`. En un registro completo uso `(suma de tiempos de la hoja − suma de tiempos de la propuesta) / 20`. Los casos lentos también entran.

Multiplico la media positiva por la fracción aprovechable y la negativa por uno. El valor unitario es el tiempo resultante por el costo de una hora dividido entre 3,600. Multiplico por tres meses y el volumen mensual. Resto el costo inicial y tres mensualidades de soporte. Incluye en esos costos el tiempo de formar al personal y mantener tarifas, licencias, consumo y revisión extraordinaria, sin duplicar conceptos. Usa las diferencias contra el método actual.

El mínimo es el menor volumen entero positivo que cubre el costo con ganancia de tiempo aprovechable. Si el beneficio unitario es positivo y el costo es cero, el mínimo mostrado es uno. Si el tiempo aprovechable es nulo o negativo, no hay mínimo viable. La decisión se toma antes de redondear. Cuando el beneficio y el saldo tienen signos opuestos y caen justo en medio de dos centavos, redondear ambos de forma independiente produce un centavo de diferencia. La pantalla lo señala. Un saldo que se vea como cero centavos puede estar por arriba o por debajo del equilibrio exacto.

El cálculo supone costo fijo y demanda uniforme por tres meses. Un mínimo puede rebasar tanto la capacidad operativa como el límite de entrada de la calculadora. Revisa escalones de consumo, capacidad y costos variables antes de decidir. La herramienta no valora reducción de errores, ventas adicionales, financiamiento ni impuestos.

## Reproducir en local

Desde la raíz del proyecto, con Node.js 22 y Python 3.11, sin instalar dependencias.

```sh
node --test test/value.test.js
node --test test/*.test.js
node audit.js --cuts
python verify_value.py
python -m http.server 8046 --bind 127.0.0.1 --directory docs
```

Abre [la vista local](http://127.0.0.1:8046/valor/) mientras el servidor siga activo. Para cerrarlo usa Ctrl+C. La interfaz no consulta servicios de modelos ni solicita credenciales.

El archivo [model.js](docs/valor/model.js) calcula con enteros y divisiones racionales. [verify_value.py](verify_value.py) reconstruye los valores por un camino distinto con fracciones de peso y los contrasta con [values.js](values.js). Las 41,472 combinaciones cubren frecuencias, tiempos, soporte, volúmenes y tasas de aprovechamiento, incluidos empates y costos nulos. El [contraste de la mesa](docs/valor/trace.js) reutiliza las reglas de precios y el catálogo inicial. Revisar fórmulas no acredita demanda ni sustituye una medición del trabajo.
