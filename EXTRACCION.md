# Protocolo de extracción

Separé los mensajes de las etiquetas antes de pedirle a un agente de IA que los leyera. Las propuestas y los datos ficticios se conservan juntos en [data.js](docs/data.js) para repetir el cotejo. La clave se guarda fuera del sitio. En el lote adicional cambié los prefijos de R y L por X y Y y actualicé el número de casos.

## Instrucción usada en la primera lectura

```text
Hay 27 conversaciones artificiales identificadas R (componentes) y L (material). Cada entrada de mensajes va en orden cronológico. Devuelve solo JSON, array de objetos {"id":"R01","status":"normal","lines":[{"code":null,"quantity":null,"unit":null,"material":null,"gauge":null,"width":null,"length":null}]}. Usa status normal por defecto. Si se rectificó de forma inequívoca cantidad o dato usa "correction" y conserva los últimos valores aplicables, sin sumar. Si se canceló usa "cancel" y lines vacío. Si se piden alternativas excluyentes o hay varias posibilidades de un campo en conflicto usa "alternatives" y deja el campo en conflicto en null. Si se pide confirmar compatibilidad marca "fit". Si se solicita manufactura adicional especial, "special". Si dependemos exclusivamente de una foto para identificar la pieza usa "photo". Crea una línea por artículo pedido, incluso si faltan datos. Para cada campo responde solo el TEXTO EXACTO más breve de los mensajes o null si falta, sin convertir ni añadir palabras. No completes desde un catálogo ni inventes sufijos. code es el número de parte tal como se menciona, incluyendo ceros, guiones y barra. quantity solo el número del volumen de compra. unit la palabra de unidad, por ejemplo "piezas" o "kg" o "hojas". material solo el adjetivo de acabado, no el sustantivo lámina. gauge solo el número de calibre. width y length son las dos medidas en el orden explícito, cada una con su unidad cuando esté escrita, por ejemplo "1.22 m". No infieras unidades. En R no hay datos de material, calibre o medidas. En L no hay códigos de parte. Si una lista comparte acabado usa la palabra común. Responde a todas las conversaciones con las mismas claves.
```

## Cómo se interpretan las salidas

Una selección de IA es una hipótesis. Se coteja contra mensajes originales sin permitir que el modelo fije precios, acepte cambios ni decida por sí mismo una equivalencia. Los números se guardan inicialmente como texto. Las cantidades se convierten solo tras comprobar tipo y límites. Una cadena vacía no es un campo ausente válido.

La prueba compara posición por posición. Por cada partida esperada, comprueba siete atributos. Cuenta un renglón que falta como siete desacuerdos. Informa renglones extra por separado. Un estado distinto, una partida adicional o un solo campo en desacuerdo impide considerar completa la solicitud.

## Qué corregí

Al revisar el primer resultado vi que una solicitud en kilos podía aparecer como falta de hojas en existencia, aunque el importe ya estaba detenido. Eliminé esa comparación dimensional. También bloqueé cantidades firmadas, intervalos y filas adicionales. En la vista evité repetir un faltante agregado en cada renglón de la misma clave. Estos cambios conservaron las métricas de extracción y los importes de los dos lotes. Son ajustes después de evaluar y necesitan una muestra nueva para estimar su desempeño fuera de estos ejemplos.
