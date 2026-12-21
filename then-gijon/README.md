# THEN · Gijón en el tiempo

[Probar el móvil en GitHub Pages](https://sergioberdiales.github.io/then-gijon/)

THEN permite recorrer un día del pasado desde un móvil imaginario. La idea es descubrir si una tarde cualquiera despierta tantos recuerdos como una fecha histórica. La prensa, los vídeos y las conversaciones del barrio comparten un reloj. Al retroceder, los acontecimientos posteriores a la hora seleccionada desaparecen de la pantalla.

## Tres días para probar

| Fecha | Inicio en Gijón | Qué observar |
| --- | --- | --- |
| 13 de mayo de 1987 | 17:30 | Una cinta de casete y una canción grabada de la radio. |
| 22 de octubre de 1998 | 18:00 | Una casa con Internet y una sola línea de teléfono. |
| 11 de julio de 2010 | 20:15 | La espera de la final del Mundial y las reacciones en el barrio. |

El día empieza en pausa. Usa el control de reproducción, arrastra la barra o salta entre avisos. A 900× se recorren 24 horas en 96 segundos. El reloj se detiene mientras hay un panel abierto.

## Abrir como proyecto independiente en Codex

Abre la carpeta `then-gijon` del repositorio. Contiene la aplicación completa y se puede copiar a otro repositorio sin cambiar las rutas. Desde esa carpeta, ejecuta `python3 -m http.server 8000 --bind 127.0.0.1` y visita [la vista local](http://127.0.0.1:8000/). No requiere instalación, claves ni compilación.

- `index.html` contiene la pantalla y los estilos adaptables.
- `app.js` controla el reloj, las notificaciones, los paneles y los datos del navegador.
- `dias.js` contiene los personajes ficticios, las publicaciones, los resúmenes de noticias con sus fuentes y la selección audiovisual.
- `gijon.png` es una ilustración de San Lorenzo generada con IA. La luz cambia de forma aproximada según la hora.

## Criterios para ampliar la experiencia

Gorjeo es un anacronismo intencionado. Los vecinos y mensajes se crearon con IA y están escritos de antemano. Las respuestas del visitante son privadas y los personajes todavía no contestan en tiempo real. Mantener la identificación de la ficción y separar las conversaciones de los hechos documentados.

Las noticias proceden de hemerotecas. Las horas de entrega son recreaciones. La videoteca enlaza a RTVE y YouTube. Al salir a esos sitios pueden aparecer recomendaciones actuales. El buscador filtra la selección local. No hay acceso a un índice completo de Internet de la fecha.

Para añadir un día, seguir el esquema de `dias.js` con fecha ISO y horas locales HH:MM. Mantener los días existentes en su posición, porque los datos locales usan el índice del día. Ordenar las entradas de cada sección y evitar dos publicaciones de Gorjeo en el mismo minuto. Comprobar que ningún titular o resultado se adelante al reloj y que los vídeos existieran en la fecha elegida.

## Privacidad y publicación

Las notas, reacciones y respuestas usan el almacenamiento local del navegador. La foto elegida se muestra en memoria hasta recargar. Los datos no se sincronizan entre dominios ni se incluyen en el repositorio. En GitHub Pages, las rutas del mismo dominio comparten origen. Evita guardar material sensible en esta demostración.

La versión de GitHub Pages vive en la rama `main`, dentro de `then-gijon/`. La versión privada original es independiente. Publicar aquí no actualiza la otra copia.

## Pruebas y próximos pasos posibles

- Ejecutar `node --check app.js` y `node --check dias.js`. Probar los tres días en móvil, el cambio de velocidad y el salto al aviso anterior.
- En 1998, la respuesta de las 18:12 debe estar oculta a las 18:06. En 2010, el resultado debe permanecer oculto durante la previa.
- Antes de automatizar la importación de recuerdos, probar qué momentos atraen más y cuánto tiempo pasa el visitante en un día corriente.
- Valorar más fuentes locales, un catálogo audiovisual más amplio y conversaciones dinámicas limitadas a lo que se conocía en cada momento. Son ideas para explorar.
