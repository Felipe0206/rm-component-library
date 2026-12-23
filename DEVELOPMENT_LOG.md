# Development Log

Aquí voy anotando cómo fui armando la librería y la demo, qué decidí en cada parte y con qué me fui encontrando.

## Arranque

Creé el workspace vacío con `ng new rm-component-library --no-create-application` y después generé los dos proyectos:

```bash
ng generate library ui-lib --prefix=ui
ng generate application demo-app
```

Usé el prefijo `ui-` porque es corto y deja claro qué viene de la librería y qué es de la app.

Tailwind lo dejé en v3 como pide la prueba. La configuración está en la raíz y la librería entrega su propio preset (`tailwind-preset.cjs`) con los tokens de color, borde y sombra, para que cualquier app que la use tenga las mismas clases.

Desde el principio la demo importa la librería por el nombre del paquete (`ui-lib`), nunca por rutas internas. Al final apunté ese nombre a `dist/ui-lib` en lugar del código fuente, junto con el tema y el preset, para que la demo la use igual que una app que la instala desde npm. Por eso `npm start` compila primero la librería y después levanta la demo.

## Decisiones

### Lo que fijaba la prueba

Estas no las decidí yo; venían en el PDF y las cumplí tal cual:

- Workspace con `projects/ui-lib` y `projects/demo-app`.
- Componentes standalone con `OnPush`, `input()`/`output()`/`model()` en lugar de decoradores, prefijo `ui-` y TypeScript estricto sin `any`.
- Todo exportado desde `public-api.ts`; la demo no hace imports internos.
- Tailwind CSS v3 y ninguna librería de UI externa.
- La API de cada componente: variantes y tamaños del botón, `clicked` solo cuando no está disabled ni loading, elevaciones y `headerClicked` de la card, `model` de `value` y `selectionChange` en el select, y tabla genérica con skeleton, mensajes de vacío y error y `actionTriggered { action, row }`.
- Estado de la demo en un servicio con signals, sin llamadas HTTP en los componentes.
- Characters preseleccionado al cargar, el filtro de status que se resetea al cambiar de recurso y una petición nueva por cada cambio de filtro.
- Modal de detalle con `ui-card` y botón de cerrar, confirmación antes de borrar y estado vacío ilustrado.

### Lo que decidí yo

**Cancelar peticiones viejas con `switchMap`.** La prueba pide el estado en un servicio con signals, pero no dice qué pasa si el usuario cambia de filtro antes de que llegue la respuesta. Pasé la consulta a observable con `toObservable` y usé `switchMap`, así la petición anterior se cancela y una respuesta vieja nunca pisa a la nueva.

**404 como lista vacía y reintentos.** La API responde 404 cuando un filtro no tiene resultados. Lo traté como lista vacía y no como error. Solo la red caída, el 429 y los 5xx se reintentan, dos veces, antes de mostrar el estado de error.

**La URL como fuente de verdad.** Recurso, filtros, página y vista van en los query params y los leo con `withComponentInputBinding`. Así se puede recargar o compartir un link y la pantalla queda igual, y el botón atrás funciona como se espera.

**Tabla en celular como lista de tarjetas.** La tabla tenía que ser genérica; lo que decidí fue cómo se ve en pantallas chicas. Debajo de `md` cada fila pasa a ser una tarjeta con las mismas acciones, para no obligar al scroll horizontal. También agregué `cell` en las columnas para leer valores anidados como `origin.name`, y el slot `uiTableEmpty` para el estado vacío ilustrado.

**`<select>` nativo.** El `model()` lo pedía la prueba. Lo que elegí fue usar el `<select>` del navegador en lugar de un desplegable propio, para no tener que reimplementar el teclado, el foco y la compatibilidad con lectores de pantalla.

**Tema con variables CSS.** Los colores son variables `--ui-color-*` guardadas como canales RGB, y el preset de Tailwind las convierte en clases como `bg-ui-primary` o `bg-ui-primary/15`. Para cambiar el tema basta con redefinir las variables, sin tocar los componentes.

**Modal con `<dialog>` nativo.** El detalle y la confirmación de borrado usan `<dialog>`, que ya trae el foco atrapado y el cierre con Esc. Le agregué el cierre con clic fuera y el botón de cerrar.

**Deshacer después de borrar.** La confirmación la pedía la prueba. Como la API es de solo lectura, el borrado se hace en el store, y agregué "Undo" para recuperar el registro si fue un error.

**La demo consume la librería compilada.** La prueba pide que la demo no haga imports internos. Fui un paso más allá: el nombre `ui-lib` apunta a `dist/ui-lib`, igual que el tema y el preset de Tailwind. Así la demo usa la librería como una app que la instala desde npm, y por eso `npm start` la compila primero.

## Retos y soluciones

**La API devuelve 404 cuando no hay resultados.**
- **Reto:** al combinar filtros sin coincidencias (por ejemplo, un nombre que no existe con status Dead) la API responde 404, y la demo mostraba el estado de error como si algo hubiera fallado.
- **Solución:** en el store el 404 se convierte en una lista vacía, así se ve el estado vacío ilustrado. Solo la red caída, el 429 y los 5xx se tratan como error, con dos reintentos antes de mostrarlo.

**Respuestas que llegaban desordenadas.**
- **Reto:** al cambiar de filtro rápido, una respuesta vieja podía llegar después de la nueva y dejar en pantalla datos que no correspondían al filtro.
- **Solución:** la consulta pasa por `switchMap`, que cancela la petición anterior cada vez que cambia.

**La tabla no cabía en celular.**
- **Reto:** a 375 px la tabla se salía de la pantalla y obligaba a hacer scroll horizontal.
- **Solución:** debajo de `md` la misma `ui-table` muestra cada fila como una tarjeta, con los mismos datos y acciones, sin cambiar su API.

**Una sección estiraba toda la página en celular.**
- **Reto:** en la página de componentes, a 375 px aparecía scroll horizontal sin que se viera qué lo causaba.
- **Solución:** medí qué elementos eran más anchos que la pantalla y encontré un bloque de código dentro de un item de grid. Los items de grid no se encogen por debajo de su contenido; con `min-w-0` el bloque hace scroll por dentro y la página queda del ancho correcto.

**Textos que se cortaban o se encimaban en celular.**
- **Reto:** el logo se cortaba ("Mul…"), los nombres largos de personajes se truncaban en las tarjetas y las etiquetas de temporadas del modal se montaban una sobre otra.
- **Solución:** en pantallas chicas el logo muestra solo el ícono y el texto queda accesible para lectores de pantalla, los nombres usan hasta dos líneas y las temporadas se apilan con una etiqueta corta ("S1" en lugar de "Season 1").

**Faltaban clases de Tailwind al usar la librería compilada.**
- **Reto:** cuando la demo pasó a leer la librería desde `dist`, Tailwind ya no veía las plantillas fuente de los componentes y podía dejar fuera sus clases.
- **Solución:** agregué `./dist/ui-lib/**/*.mjs` al `content` de Tailwind y verifiqué que se generaran todas las clases de los componentes leyendo solo `dist`.

**El servidor quedaba desactualizado al recompilar la librería.**
- **Reto:** después de `ng build ui-lib`, a veces `ng serve demo-app` seguía con referencias viejas y mostraba errores de compilación que no eran reales.
- **Solución:** reiniciar el servidor después de recompilar. Para trabajar en la librería dejé documentado en el README el modo con dos terminales (`ng build ui-lib --watch` y `ng serve demo-app`).

**Arrancar el proyecto sin pasos olvidados.**
- **Reto:** como la demo depende de `dist/ui-lib`, ejecutar `ng serve demo-app` sin haber compilado antes la librería fallaba.
- **Solución:** `npm start` compila la librería y luego levanta la demo. Lo comprobé borrando `dist` y arrancando desde cero.

**Versión de Node.**
- **Reto:** Angular 22 no funciona con cualquier Node; pide 22.22 o 24.15 en adelante.
- **Solución:** lo dejé indicado en los requisitos del README.

## Uso de herramientas de IA

Usé Claude (Claude Code) como asistente durante el proyecto. Las reglas venían del PDF (standalone, OnPush, signals, sin `any`, Tailwind v3, sin librerías de UI) y se las pasaba como restricciones en cada pedido. Las decisiones de qué entraba y qué no las tomé yo. La IA me servía para avanzar más rápido en partes concretas y para tener una segunda revisión. Mi regla fue no meter nada que no pudiera explicar: todo lo compilé, corrí las pruebas y lo revisé en el navegador, en escritorio y en celular.

Abajo dejo los casos donde más se notó.

### 1. Store con signals y cancelación de peticiones

**Prompt utilizado:**

> “Necesito un store en Angular con signals que consuma una API. Debe cancelar peticiones anteriores al cambiar filtros usando toObservable + switchMap, reintentar en 429 y 5xx, y tratar el 404 como lista vacía.”

**Qué se aceptó y por qué:** La estructura general del patrón `toObservable` + `switchMap` y el uso de signals para el estado. Encaja bien con OnPush y con las convenciones del proyecto.

**Qué se rechazó o modificó:** Ajusté los códigos de reintento (incluí el 0) y simplifiqué el manejo del 404. También reescribí la lógica de “Undo” del borrado local porque la propuesta original era más compleja de lo necesario.

### 2. Tabla genérica

**Prompt utilizado:**

> “Crea un componente de tabla genérico en Angular con signals, OnPush, columnas configurables y que en móvil se muestre como lista de tarjetas.”

**Qué se aceptó y por qué:** La idea de columnas configurables y el cambio de layout responsive. Es la forma más limpia de reutilizar el componente entre distintos recursos.

**Qué se rechazó o modificó:** La primera versión tenía tipado débil y varios `any`. La reescribí completamente como `ui-table<T>`, eliminé los `any` y reduje las acciones a solo `view` y `delete` para mantener el alcance acotado.

### 3. Theming y preset de Tailwind

**Prompt utilizado:**

> “Cómo estructurar un tema de librería Angular con CSS variables y un preset de Tailwind v3 que exponga clases como bg-ui-primary.”

**Qué se aceptó y por qué:** El enfoque de CSS variables + preset. Permite que la librería tenga su propio sistema de diseño sin contaminar el Tailwind de la aplicación consumidora.

**Qué se rechazó o modificó:** Cambié los nombres de los tokens y ajusté el estilo visual final (bordes de 2px, sombras duras y paleta portal/amarillo) para que coincidiera con la identidad del proyecto.

### 4. Diseño visual de la demo

**Prompt utilizado:**

> “Ayúdame a definir una identidad visual inspirada en Rick and Morty para una demo Angular: paleta de colores, tipografía, estilo de bordes y sombras, y cómo aplicarlos con Tailwind manteniendo coherencia entre componentes.”

**Qué se aceptó y por qué:** La dirección general de paleta (verde portal + amarillo), el estilo “sticker” con bordes definidos y la idea de usar CSS variables para los tokens. Encaja con el universo de la serie y se ve consistente en toda la app.

**Qué se rechazó o modificó:** Ajusté los valores exactos de color, el contraste para accesibilidad y la tipografía final (Bricolage Grotesque). También simplifiqué algunos efectos de hover/focus que resultaban demasiado recargados.

### 5. Documentación (README)

**Prompt utilizado:**

> “Genera la estructura de un README para una librería de componentes Angular: descripción, instalación, cómo ejecutar la demo, tabla de API de cada componente (inputs, outputs, ejemplos) y decisiones de diseño relevantes.”

**Qué se aceptó y por qué:** La estructura general (descripción, instalación, tablas de API por componente y sección de decisiones). Es clara y cubre lo que pide la prueba.

**Qué se rechazó o modificó:** Reescribí las descripciones de cada componente, ajusté los ejemplos de uso para que coincidieran exactamente con la API real implementada y completé las secciones de arquitectura y scripts. Eliminé texto genérico que no aplicaba a este proyecto.
