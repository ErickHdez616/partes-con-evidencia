# Partes con evidencia

**[Abrir la mesa de ventas](https://erickhdez616.github.io/partes-con-evidencia/)** · [Una referencia repetida](https://erickhdez616.github.io/partes-con-evidencia/?case=X03) · [Dos calibres](https://erickhdez616.github.io/partes-con-evidencia/?case=L10) · [Guía de prueba](PILOTO.md)

Una persona pide cuatro piezas para el taller y tres para el almacén. Hay cinco en existencia. Si leo cada renglón por separado parece que alcanza. Al reunir las dos líneas de la misma clave, faltan dos.

Construí esta mesa para revisar ese tipo de solicitud antes de comunicar un importe. Cada dato extraído conserva un vínculo con el mensaje. Las cantidades, las medidas, el precio vigente y la existencia se verifican en código. El operador decide qué hacer con una duda. Todos los mensajes, productos y precios son ficticios.

![Dos renglones y sus importes junto al mensaje de origen](preview.jpg)

## Cinco formas de romper un presupuesto

| Caso | Cómo probarlo | Qué debería pasar |
|---|---|---|
| R12 | Compara la IA guardada con la primera coincidencia. | El mensaje completo suma $1,712.00 MXN. La lectura parcial omite la segunda partida de dos piezas `CO-09` y detiene el importe. |
| X01 | Compara `CO-09` y `C0-09`. | Cada código tiene su propio precio y existencia. Ninguno sustituye al otro. |
| X03 | Cambia la existencia de la derecha a 5 y luego a 7. | El faltante de dos se muestra una sola vez. Con siete se habilita un cálculo interno de $2,474.25 MXN. |
| L04 | Pide kilos de un material que solo figura por hoja. | El sistema pide confirmar la presentación y evita comparar unidades incompatibles. |
| R07 | Cambia del 15 de diciembre al 30 de noviembre de 2026. | Una tarifa vencida impide publicar un total parcial. La fecha anterior permite revisar el precio histórico. |

Los importes son cálculos internos antes de impuestos y flete. La página no envía mensajes, crea pedidos ni reserva inventario. La fecha de corte y las existencias se simulan localmente para una sola solicitud.

## Dónde ayudó la IA

Preparé solicitudes de refacciones y de lámina. En una segunda muestra, una sesión independiente creó 12 conversaciones y sus respuestas de referencia. Otra sesión de IA vio los mensajes y las [instrucciones de extracción](EXTRACCION.md), sin las respuestas. Conservé sus propuestas literalmente para que el ejercicio se pueda reproducir sin una API. Usé asistencia de IA también durante la programación.

| Lote | Solicitudes | Partidas | Primera coincidencia completa | IA completa | Importe para revisión |
|---|---:|---:|---:|---:|---:|
| Inicial | 27 | 29 | 17 | 26 | 8 |
| Adicional | 12 | 16 | 1 | 12 | 0 |
| Total | 39 | 45 | 18 | 38 | 8 |

Una solicitud completa requiere el estado correcto, las mismas partidas en el mismo orden y siete valores exactos por partida, incluidos los campos ausentes. La IA recuperó 191 de 192 valores presentes y respetó 123 ausencias. En R10 la referencia conserva `HX-014` sin el sufijo. La IA se abstuvo de copiarla y eligió «alternativas». La clave la conservó como fragmento. **Las dos lecturas bloquean el precio.**

El comparador de primera coincidencia considera solo la primera partida del primer mensaje. Es un punto de partida deliberadamente simple. La muestra adicional reúne casos difíciles y todos se detienen con este catálogo. No demuestra cuántas ventas reales se cerrarían ni qué porcentaje de pedidos podría procesarse sin intervención. No se entrenó un modelo ni se midió tiempo de operación en clientes.

## Cómo revisar las pruebas

Utilicé JavaScript con Node.js 22 y un segundo cálculo independiente en Python 3.11 con decimales. No requiere paquetes de terceros. Desde la carpeta del proyecto se puede ejecutar lo siguiente.

```sh
node --test test/quotes.test.js
node audit.js
node inspect.js R12 model 2026-12-15
node inspect.js R12 first 2026-12-15
python compare.py | node crosscheck.js
python -m http.server 8080 --bind 127.0.0.1 --directory docs
```

Para revisar otro ejemplo de texto y una extracción propuesta, modifica una copia ficticia de [example.json](example.json). En PowerShell usa `Get-Content -Raw -Encoding utf8 example.json | node inspect.js - model`. En una terminal con redirección estándar usa `node inspect.js - model < example.json`. El resultado expone importes en centavos y posiciones de caracteres en cada mensaje.

- Ejecuté 44 pruebas de comportamiento. Cubren cancelación, cambios, referencia similar, cantidades repetidas, orden de las líneas, precios superpuestos y falta de evidencia.
- Comparé 12,474 combinaciones de dos cantidades, disponibilidad y vigencia. De ellas, 3,960 habilitaron el cálculo y 8,514 lo detuvieron.
- Contrasté 10,800 medidas en mm, cm y m con coma o punto decimal. No redondeo a un milímetro si el dato representa una fracción. Las medidas mantienen su orientación.

## Decisiones de diseño

El [motor](docs/quote.js) recibe una conversación, una propuesta y el catálogo. No acepta importes de la propuesta. Filtra la tarifa en un intervalo que incluye el inicio y excluye la fecha final. Una referencia debe coincidir exactamente con una sola entrada. Las fotos se marcan para revisión, no se procesan. Una palabra presente en el texto puede describir otra pieza. Por eso compruebo también el orden y las parejas de cantidad y unidad.

El motor está limitado a la gramática y catálogo de la muestra. No resuelve todas las variantes de lenguaje natural. Cuando hay varias ocurrencias, el resaltado puede elegir una mención válida sin establecer que sea la definitiva. La entrada libre utiliza reglas simples, sin repetir el experimento de IA. Los archivos de [datos](docs/data.js), [clave de evaluación](test/reference.js) y [medición](audit.js) permiten investigar los desacuerdos.

## English

I built a local review desk for spare parts and sheet material. It links proposed fields to the original Spanish message, rejects substitutions, combines repeated stock demands and checks price dates. Try [X03](https://erickhdez616.github.io/partes-con-evidencia/?case=X03) with five and then seven available units. I compared the saved AI extraction with a simple baseline in 39 simulated requests. The review desk never sends a quote or places an order.
