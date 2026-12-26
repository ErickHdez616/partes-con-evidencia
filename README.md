# Partes con evidencia

**[Abrir la mesa de ventas](https://erickhdez616.github.io/partes-con-evidencia/)** · [Una referencia repetida](https://erickhdez616.github.io/partes-con-evidencia/?case=X03) · [Dos calibres](https://erickhdez616.github.io/partes-con-evidencia/?case=L10) · [Criterios de revisión](COTIZACION.md)

En **X03**, fija cinco piezas disponibles de `HX-014R`. Al abrir la solicitud hay tres. El taller pide cuatro y el almacén tres de la misma clave. Con cinco en existencia, cada renglón parece viable por separado. Juntos requieren siete y faltan dos. Además hay una pieza `HX-014L` para el mostrador.

Construí esta mesa para revisar ese tipo de solicitud antes de comunicar un importe. Cada dato extraído conserva un vínculo con el mensaje. Las cantidades, las medidas, el precio vigente y la existencia se verifican en código. El operador decide qué hacer con una duda. Preparé los mensajes, los productos y las tarifas para cotejar las extracciones con una clave de referencia.

![Dos renglones y sus importes junto al mensaje de origen](preview.jpg)

## Cinco formas de romper un presupuesto

Empieza con **IA guardada** y el corte del 15 de diciembre de 2026. Al cambiar de solicitud o pulsar **Restablecer caso**, se recuperan las existencias originales. Los precios de las partidas permanecen ocultos mientras haya una causa de pausa. El catálogo desplegable permite consultar las tarifas por separado.

| Caso | Dato que cambia | Qué debería pasar |
|---|---|---|
| R12 | Compara la IA guardada con la primera coincidencia. | El mensaje completo suma $1,712.00 MXN. La lectura parcial omite la segunda partida de dos piezas `CO-09` y detiene el importe. |
| X01 | Compara la letra O de `CO-09` con el cero de `C0-09`. Sube la existencia de `C0-09` de 3 a 4. | Aparecen 3 piezas a $158.75 y 4 a $790.90. El importe es $3,639.85 MXN. |
| X03 | Cambia `HX-014R` de 3 a 5 y luego a 7. | El faltante pasa de cuatro a dos y luego a cero. El cálculo incluye 7 piezas derechas a $310.00 y 1 izquierda a $304.25. Total de $2,474.25 MXN. |
| L04 | Abre la solicitud de 25 kg de un material que solo figura por hoja. | El sistema pide confirmar la presentación y evita comparar unidades incompatibles. |
| R07 | Cambia del 15 de diciembre al 30 de noviembre de 2026. | Una tarifa vencida impide publicar un total parcial. La fecha anterior permite revisar el precio histórico. |

Los importes son cálculos internos antes de impuestos y flete. La página no envía mensajes, crea pedidos ni reserva inventario. La fecha de corte y las existencias se ajustan localmente para una sola solicitud.

## Dónde ayudó la IA

Preparé solicitudes de refacciones y de lámina. En una segunda muestra, una sesión independiente creó 12 conversaciones y sus respuestas de referencia. Otra sesión de IA vio los mensajes y las [instrucciones de extracción](EXTRACCION.md), sin las respuestas. Conservé sus propuestas literalmente para que el cálculo se pueda reproducir sin una API. Usé asistencia de IA también durante la programación.

**Al 15 de diciembre, leer las dos partidas de cada solicitud, R12 y L10, habilitó dos importes adicionales para revisión.** Con el catálogo y las existencias originales, pasé de seis a ocho solicitudes con importe interno. Las otras 31 quedaron en pausa.

| Lote | Solicitudes | Partidas | Lectura completa · regla | Lectura completa · IA | Con importe · regla | Con importe · IA |
|---|---:|---:|---:|---:|---:|---:|
| Inicial | 27 | 29 | 17 | 26 | 6 | 8 |
| Adicional | 12 | 16 | 1 | 12 | 0 | 0 |
| Total | 39 | 45 | 18 | 38 | 6 | 8 |

Una solicitud completa requiere el estado correcto, las mismas partidas en el mismo orden y siete valores exactos por partida, incluidos los campos ausentes. La IA recuperó 191 de 192 valores presentes y respetó 123 ausencias. En R10 la referencia conserva `HX-014` sin el sufijo. La IA se abstuvo de copiarla y eligió «alternativas». La clave la conservó como fragmento. **Las dos lecturas bloquean el precio.**

El comparador de primera coincidencia considera solo la primera partida del primer mensaje. Es un punto de partida deliberadamente simple. La muestra adicional reúne casos difíciles y todos se detienen con este catálogo. No demuestra cuántas ventas reales se cerrarían ni qué porcentaje de pedidos podría procesarse sin intervención. No se entrenó un modelo ni se midió tiempo de operación en clientes.

### Cómo cambian las decisiones con el catálogo

Mantuve las 39 solicitudes y las mismas lecturas. En cada fecha comparé cuántas solicitudes permitían calcular un importe para revisión. La columna de referencia usa las partidas esperadas y las mismas reglas de precio.

| Corte de tarifas | Primera coincidencia | IA guardada | Referencia | Casos adicionales frente a la regla |
|---|---:|---:|---:|---|
| 30 nov 2026 | 6 | 9 | 9 | R07, R12 y L10 |
| 15 dic 2026 | 6 | 8 | 8 | R12 y L10 |
| 1 ene 2027 | 0 | 0 | 0 | Ninguno |

La tarifa de R07 venció el 1 de diciembre. Al 1 de enero ya no había tarifas vigentes. La lectura de los mensajes se mantuvo igual.

También pregunté qué cambiaría al cubrir solo los faltantes de inventario. En el corte de diciembre se habilitarían R04, X01 y X03, para un total de 11 de 39. El proceso reinicia el catálogo para cada solicitud. No demuestra que se puedan surtir las tres al mismo tiempo. En enero ese cambio habilitó cero importes.

## ¿Cuándo conviene cambiar de método?

[Compara costos y tiempos](https://erickhdez616.github.io/partes-con-evidencia/valor/) · [Repite los 39 casos](https://erickhdez616.github.io/partes-con-evidencia/valor/?mode=quotes) · [English version](https://erickhdez616.github.io/partes-con-evidencia/valor/?lang=en) · [Fórmulas y diseño de la medición](VALOR.md)

Calculé un escenario favorable. Si 4 de 20 pedidos ahorraran cinco minutos, con 40 pedidos al mes, una hora de $150 MXN y 50 % de tiempo aprovechable, el valor de tres meses sería $150 MXN. Una revisión extra de un minuto en cada pedido lo anularía. El registro de 20 parejas permite reemplazar el supuesto por tiempos completos. Un error en cualquiera de los métodos detiene el cálculo.

La comparación de 39 solicitudes reproduce cuántos borradores cambiaron y deja variar el tiempo supuesto. No toma los dos importes adicionales de diciembre como una medición de productividad.

## Cómo verificar las cifras

Utilicé JavaScript con Node.js 22 y un segundo cálculo independiente en Python 3.11 con decimales. No requiere paquetes de terceros. Desde la carpeta del proyecto se puede ejecutar lo siguiente.

```sh
node --test test/*.test.js
node audit.js
node audit.js --cuts
python verify_value.py
node inspect.js R12 model 2026-12-15
node inspect.js R12 first 2026-12-15
node inspect.js X01 model 2026-12-15 --stock C0-09 4
node inspect.js X03 model 2026-12-15 --stock HX-014R 5
node inspect.js X03 model 2026-12-15 --stock HX-014R 7
python compare.py | node crosscheck.js
```

`audit.js` reproduce los resultados históricos. `--cuts` compara los tres cortes y resume tres causas de pausa, existencia, tarifa y catálogo. `affected` cuenta las solicitudes donde aparece la causa. `only` enumera las que no tienen otro motivo de pausa. En `inspect.js`, la opción `--stock` acepta una sola clave exacta de la solicitud y una existencia entera de 0 a 999. El campo `adjustedStock` identifica la cantidad original y la ajustada. Al omitir la opción se usa el catálogo inicial.

Para abrir la vista deja activo `python -m http.server 8081 --bind 127.0.0.1 --directory docs`, visita `http://127.0.0.1:8081/` y usa Ctrl+C al terminar.

Para revisar otra partida de texto y una extracción propuesta, modifica una copia de [partida.json](partida.json). En PowerShell usa `Get-Content -Raw -Encoding utf8 partida.json | node inspect.js - model`. En una terminal con redirección estándar usa `node inspect.js - model < partida.json`. El resultado expone importes en centavos y posiciones de caracteres en cada mensaje.

- A los 44 controles originales añadí [ocho de revisión](test/review.test.js) para un total de 52. Verifiqué los controles de existencias, las fechas, los importes y los fragmentos citados. En 17 de los 191 valores transcritos había varias ubicaciones posibles en el texto.
- Comparé 12,474 combinaciones de dos cantidades, disponibilidad y vigencia. De ellas, 3,960 habilitaron el cálculo y 8,514 lo detuvieron.
- Contrasté 10,800 medidas en mm, cm y m con coma o punto decimal. No redondeo a un milímetro si el dato representa una fracción. Las medidas mantienen su orientación.

## Decisiones de diseño

El [motor](docs/quote.js) recibe una conversación, una propuesta y el catálogo. No acepta importes de la propuesta. Filtra la tarifa en un intervalo que incluye el inicio y excluye la fecha final. Una referencia debe coincidir exactamente con una sola entrada. Las fotos se marcan para revisión, no se procesan. Una palabra presente en el texto puede describir otra pieza. Por eso compruebo también el orden y las parejas de cantidad y unidad.

El motor está limitado a la gramática y catálogo de la muestra. No resuelve todas las variantes de lenguaje natural. Cuando hay varias ocurrencias, el resaltado puede elegir una mención válida sin establecer que sea la definitiva. La entrada libre utiliza reglas simples, sin repetir la lectura de IA. Los archivos de [datos](docs/data.js), [clave de evaluación](test/reference.js) y [medición](audit.js) permiten investigar los desacuerdos.

## English

I built a local review desk for spare parts and sheet material. It links proposed fields to the original Spanish message, rejects substitutions, combines repeated stock demands and checks price dates. Try [X03](https://erickhdez616.github.io/partes-con-evidencia/?case=X03) with five and then seven available units. I compared the saved AI extraction with a simple baseline in 39 requests I wrote. On December 15, the saved extraction allowed eight internal totals for review, up from six with the first-match rule. Once all tariffs expired on January 1, neither method produced a total. The review desk never sends a quote or places an order.
