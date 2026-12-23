# Rick and Morty UI Component Library

Librería de componentes Angular (`ui-lib`) y una app demo (`demo-app`) que la usa para explorar la [Rick and Morty API](https://rickandmortyapi.com/documentation): personajes, episodios y locaciones.

La librería tiene cuatro componentes: `ui-button`, `ui-card`, `ui-select` y `ui-table`. Todos son standalone, usan `ChangeDetectionStrategy.OnPush`, la Signals API (`input()`, `output()`, `model()`) y Tailwind CSS v3. No depende de ninguna librería de componentes externa.

**Demo en vivo:** https://rm-component-library.vercel.app

**Stack:** Angular 22 · TypeScript 6 (strict) · Tailwind CSS 3.4 · RxJS · Vitest

---

## Contenido

- [Instalación y ejecución](#instalación-y-ejecución)
- [Arquitectura](#arquitectura)
- [Uso de la librería](#uso-de-la-librería)
- [API de los componentes](#api-de-los-componentes)
  - [ui-button](#ui-button)
  - [ui-card](#ui-card)
  - [ui-select](#ui-select)
  - [ui-table](#ui-table)
- [Theming](#theming)
- [La demo](#la-demo)
- [Decisiones de diseño](#decisiones-de-diseño)
- [Limitaciones conocidas](#limitaciones-conocidas)

---

## Instalación y ejecución

Requisitos: **Node.js 22.22 o 24.15 en adelante** (lo que pide Angular 22; desarrollado con Node 24) y npm.

```bash
git clone https://github.com/Felipe0206/rm-component-library.git
cd rm-component-library
npm install
npm start
```

La demo queda en `http://localhost:4200/`.

`npm start` hace dos cosas: compila la librería (`ng build ui-lib`) y levanta la demo (`ng serve demo-app`). La librería se compila primero porque la demo la usa igual que lo haría una app que la instala desde npm: los imports, el tema y el preset de Tailwind salen de `dist/ui-lib`, no del código fuente. Así se comprueba que la demo solo usa lo que exporta la API pública.

Los mismos pasos por separado, con el Angular CLI (`npx ng` si no está instalado de forma global):

```bash
ng build ui-lib
ng serve demo-app
```

### Otros comandos

| Comando | Qué hace |
|---|---|
| `npm run build` | Build de producción de la librería y de la demo (`dist/ui-lib` y `dist/demo-app`). |
| `npm test` | Pruebas unitarias de la librería y de la demo (Vitest). |
| `ng test ui-lib` | Solo las pruebas de los cuatro componentes, en modo watch. |

### Si vas a modificar la librería

`npm start` compila la librería una sola vez. Para que los cambios en `projects/ui-lib` se vean al momento, usa dos terminales:

```bash
ng build ui-lib --watch   # terminal 1: recompila la librería en cada cambio
ng serve demo-app         # terminal 2: la demo se recarga sola
```

---

## Arquitectura

```
rm-component-library/
├── projects/
│   ├── ui-lib/                      ← la librería
│   │   ├── src/lib/
│   │   │   ├── button/              ui-button
│   │   │   ├── card/                ui-card
│   │   │   ├── select/              ui-select (+ SelectOption)
│   │   │   └── table/               ui-table (+ TableColumn, TableAction…)
│   │   ├── src/public-api.ts        ← lo único que se exporta
│   │   ├── styles/theme.css         tokens del tema por defecto
│   │   └── tailwind-preset.cjs      mapea los tokens a utilidades de Tailwind
│   │
│   └── demo-app/                    ← la app que consume la librería
│       └── src/app/
│           ├── core/
│           │   ├── models/          Character, Episode, Location, respuestas de la API
│           │   └── services/
│           │       ├── rick-and-morty-api.service.ts   llamadas HTTP
│           │       └── resource.store.ts               estado con signals
│           ├── features/
│           │   ├── explorer/        explorador de recursos (página principal)
│           │   └── showcase/        documentación interactiva de la librería
│           └── shared/              modal, toast, estado vacío, collage…
├── angular.json
├── tailwind.config.js
└── package.json
```

### Separación de responsabilidades

- **`ui-lib` no conoce la API de Rick and Morty.** Los componentes reciben datos por inputs y avisan con outputs. `ui-table` es genérica (`TableComponent<T>`): no sabe si muestra personajes o facturas.
- **`rick-and-morty-api.service.ts`** es el único lugar que hace peticiones HTTP.
- **`resource.store.ts`** guarda el estado del flujo con signals: recurso activo, filtros, página, registros, `loading` y `error`. Los componentes de la página leen esas signals y llaman a sus métodos (`load`, `retry`, `remove`…); nunca hacen peticiones directas.
- **La demo importa solo desde `'ui-lib'`**, nunca desde rutas internas de la librería.

### Flujo de una petición

```
ui-select (recurso / status)
        │  selectionChange
        ▼
ExplorerPage ──► actualiza la URL (?resource=episode&status=alive)
        │
        ▼
ResourceStore.load(query)  ──►  query (signal)
        │
        ▼  toObservable + switchMap (cancela la petición anterior)
RickAndMortyApiService.get…()
        │
        ▼
pageState / loading / error (signals)  ──►  ui-table se actualiza sola
```

---

## Uso de la librería

1. Importa los componentes que necesites en tu componente standalone:

```ts
import { ButtonComponent, CardComponent, SelectComponent, TableComponent } from 'ui-lib';

@Component({
  imports: [ButtonComponent, CardComponent, SelectComponent, TableComponent],
  // ...
})
export class MyPage {}
```

2. Agrega el preset de Tailwind y la librería compilada en `content`, para que Tailwind genere las clases que usan sus plantillas. En este workspace la librería está en `dist/ui-lib`; en otro proyecto sería `node_modules/ui-lib`.

```js
// tailwind.config.js
module.exports = {
  presets: [require('./dist/ui-lib/tailwind-preset.cjs')],
  content: [
    './projects/demo-app/src/**/*.{html,ts}',
    './dist/ui-lib/**/*.mjs', // compiled templates of the library
  ],
};
```

3. Carga el tema por defecto en `angular.json` (o define tus propios tokens, ver [Theming](#theming)):

```json
"styles": [
  "dist/ui-lib/styles/theme.css",
  "src/styles.css"
]
```

Todos los inputs booleanos aceptan el atributo solo: `<ui-button disabled />` equivale a `[disabled]="true"`.

---

## API de los componentes

La misma información, con ejemplos en vivo y el código de cada uno, está en la página **Components** de la demo (`http://localhost:4200/components`).

### ui-button

Botón con variantes, tamaños, ícono opcional y estado de carga.

| Tipo | Nombre | Tipo TS | Default | Descripción |
|---|---|---|---|---|
| `input()` | `label` | `string` | *requerido* | Texto visible. Con `iconOnly` pasa a ser el nombre accesible y el tooltip. |
| `input()` | `variant` | `'primary' \| 'secondary' \| 'danger' \| 'ghost' \| 'ghost-danger'` | `'primary'` | Estilo visual. |
| `input()` | `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | Tamaño. Mismas alturas que `ui-select`. |
| `input()` | `type` | `'button' \| 'submit' \| 'reset'` | `'button'` | Tipo nativo. `submit` dentro de un `<form>` lo envía con clic o Enter. |
| `input()` | `disabled` | `boolean` | `false` | Bloquea la interacción. |
| `input()` | `loading` | `boolean` | `false` | Muestra un spinner y bloquea el clic. |
| `input()` | `iconOnly` | `boolean` | `false` | Muestra solo el ícono proyectado, en un botón cuadrado. |
| `output()` | `clicked` | `void` | | Se emite al hacer clic, **solo** si no está `disabled` ni `loading`. |
| slot | `[uiButtonIcon]` | elemento | | Ícono antes del texto (o solo, con `iconOnly`). |

```html
<ui-button label="Save" (clicked)="save()" />
<ui-button label="Delete" variant="danger" size="sm" [loading]="deleting()" (clicked)="remove()" />
<ui-button label="Search" type="submit" />

<ui-button label="Delete Morty Smith" variant="ghost-danger" iconOnly>
  <svg uiButtonIcon ...></svg>
</ui-button>
```

### ui-card

Contenedor con header clicable, cuerpo proyectado con `ng-content` y slots opcionales.

| Tipo | Nombre | Tipo TS | Default | Descripción |
|---|---|---|---|---|
| `input()` | `title` | `string` | *requerido* | Título del header. |
| `input()` | `subtitle` | `string \| null` | `null` | Subtítulo bajo el título. No se pinta si es `null`. |
| `input()` | `elevation` | `'flat' \| 'raised' \| 'outlined'` | `'raised'` | Estilo del contenedor. |
| `input()` | `divided` | `boolean` | `true` | Líneas entre header, cuerpo y footer. |
| `output()` | `headerClicked` | `void` | | Se emite al hacer clic en el header o activarlo con el teclado. |
| slot | *(default)* | contenido | | Cuerpo de la card. |
| slot | `[uiCardMedia]` | elemento | | Imagen o banner sobre el header. |
| slot | `[uiCardHeaderAside]` | elemento | | Badge o acción a la derecha del título. |
| slot | `[uiCardFooter]` | elemento | | Acciones al final. Los slots vacíos no se pintan. |

```html
<ui-card title="Rick Sanchez" subtitle="Human · Male" (headerClicked)="toggle()">
  <img uiCardMedia src="https://rickandmortyapi.com/api/character/avatar/1.jpeg" alt="Rick Sanchez" />
  <span uiCardHeaderAside>Alive</span>

  <p>Origin: Earth (C-137)</p>

  <div uiCardFooter>
    <ui-button label="Close" variant="secondary" (clicked)="close()" />
  </div>
</ui-card>
```

### ui-select

Select de una o varias opciones. Por defecto pinta un `<select>` nativo (el más accesible, y en celular abre el selector del sistema). Con `searchable` o `multiple` pasa a un dropdown propio con búsqueda, grupos y chips.

| Tipo | Nombre | Tipo TS | Default | Descripción |
|---|---|---|---|---|
| `input()` | `label` | `string` | *requerido* | Etiqueta visible sobre el select. |
| `input()` | `options` | `SelectOption[]` | `[]` | Opciones, en orden. |
| `input()` | `placeholder` | `string` | `'—'` | Texto cuando no hay selección. |
| `input()` | `loading` | `boolean` | `false` | Spinner. Cerrado bloquea el control; abierto muestra `loadingText` en la lista. |
| `input()` | `disabled` | `boolean` | `false` | Bloquea la interacción. |
| `input()` | `error` | `string \| null` | `null` | Mensaje de error bajo el select (`aria-invalid`). |
| `input()` | `hint` | `string \| null` | `null` | Texto de ayuda bajo el select. |
| `input()` | `required` | `boolean` | `false` | Asterisco y `aria-required`. |
| `input()` | `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | Altura, igual a la de `ui-button`. |
| `input()` | `appearance` | `'outline' \| 'filled'` | `'outline'` | Estilo de la caja. |
| `input()` | `searchable` | `boolean` | `false` | Caja de búsqueda (ignora mayúsculas y tildes). |
| `input()` | `remoteSearch` | `boolean` | `false` | Desactiva el filtro local: el padre responde a `searchChange` con nuevas opciones. |
| `input()` | `multiple` | `boolean` | `false` | Selección múltiple con `[(values)]`. |
| `input()` | `maxSelections` | `number \| null` | `null` | Límite de opciones en modo múltiple. |
| `input()` | `maxVisibleChips` | `number` | `2` | Chips visibles antes de agrupar el resto en "+N". |
| `input()` | `clearable` | `boolean` | `false` | Botón para limpiar la selección. |
| `input()` | `searchPlaceholder`, `noResultsText`, `loadingText`, `selectAllLabel`, `clearLabel` | `string` | en inglés | Textos configurables. |
| `model()` | `value` | `string \| null` | `null` | Valor seleccionado (modo simple). Two-way binding: `[(value)]`. |
| `model()` | `values` | `string[]` | `[]` | Valores seleccionados (modo múltiple): `[(values)]`. |
| `output()` | `selectionChange` | `SelectOption` | | Modo simple: emite la opción completa al cambiar. |
| `output()` | `selectionsChange` | `SelectOption[]` | | Modo múltiple: emite todas las opciones seleccionadas. |
| `output()` | `searchChange` | `string` | | Texto escrito en la búsqueda (para `remoteSearch`). |

```ts
export interface SelectOption {
  label: string;         // texto visible
  value: string;         // valor guardado en el model
  disabled?: boolean;    // se ve pero no se puede elegir
  description?: string;  // texto secundario (dropdown propio)
  group?: string;        // las opciones con el mismo group se listan juntas
}
```

```html
<ui-select
  label="Resource"
  [options]="resources"
  [(value)]="resource"
  (selectionChange)="onResourceChange($event)"
/>

<ui-select
  label="Build your team"
  [options]="characters"
  [(values)]="team"
  [maxSelections]="5"
  multiple
  searchable
  clearable
/>
```

**Teclado (dropdown propio):** `↑` `↓` recorren las opciones (saltando las deshabilitadas), `Home`/`End` van a la primera o la última, `Enter` selecciona, `Esc` cierra y devuelve el foco, `Tab` cierra y avanza, `Backspace` con la búsqueda vacía quita el último chip.

### ui-table

Tabla genérica: renderiza las columnas que recibe, maneja los estados de carga, vacío y error, y emite la acción de una fila. El componente padre decide qué significa cada acción. En pantallas chicas cada fila se muestra como una tarjeta.

| Tipo | Nombre | Tipo TS | Default | Descripción |
|---|---|---|---|---|
| `input()` | `columns` | `TableColumn<T>[]` | `[]` | Definición de columnas, en orden. |
| `input()` | `rows` | `T[]` | `[]` | Datos a renderizar. |
| `input()` | `loading` | `boolean` | `false` | Muestra filas skeleton en lugar de los datos. |
| `input()` | `emptyMessage` | `string` | `'No results'` | Mensaje cuando `rows` está vacío. |
| `input()` | `errorMessage` | `string \| null` | `null` | Error de red. Si tiene valor, la tabla muestra el estado de error. |
| `input()` | `showRetry` | `boolean` | `true` | Botón "Retry" en el estado de error. |
| `input()` | `retryLabel` | `string` | `'Retry'` | Texto de ese botón. |
| `input()` | `actions` | `TableActionType[]` | `['view', 'delete']` | Acciones de cada fila. Con `[]` se oculta la columna. |
| `input()` | `actionLabels` | `Partial<Record<TableActionType, string>>` | `{}` | Textos propios para los botones de acción. |
| `input()` | `actionsHeader` | `string` | `'Actions'` | Encabezado de la columna de acciones. |
| `input()` | `skeletonRows` | `number` | `5` | Filas skeleton mientras carga. |
| `input()` | `density` | `'comfortable' \| 'compact'` | `'comfortable'` | Espaciado vertical. |
| `input()` | `maxHeight` | `string \| null` | `null` | Cuerpo con scroll y encabezado fijo, p. ej. `'20rem'`. |
| `input()` | `caption` | `string \| null` | `null` | Descripción accesible (oculta visualmente). |
| `input()` | `trackBy` | `(row: T, index: number) => unknown` | `row.id ?? index` | Identidad de cada fila para reutilizar el DOM. |
| `output()` | `actionTriggered` | `TableAction<T>` | | Emite `{ action: 'view' \| 'delete', row }`. |
| `output()` | `retry` | `void` | | Botón "Retry" del estado de error. |
| `output()` | `sortChange` | `TableSort \| null` | | Nuevo orden al hacer clic en un encabezado ordenable. |
| slot | `[uiTableEmpty]` | elemento | | Estado vacío propio (reemplaza `emptyMessage`). |
| slot | `[uiTableFooter]` | elemento | | Contenido bajo la tabla, p. ej. paginación. |

```ts
export interface TableColumn<T> {
  key: string;                            // propiedad de la fila; también identifica la columna
  header: string;                         // texto del encabezado
  cell?: (row: T) => string;              // para valores anidados o con formato
  type?: 'text' | 'badge' | 'image';
  badgeTone?: (row: T) => 'success' | 'danger' | 'warning' | 'info' | 'neutral';
  imageAlt?: (row: T) => string;
  align?: 'start' | 'center' | 'end';
  width?: string;
  sortable?: boolean;
}

export type TableActionType = 'view' | 'delete';

export interface TableAction<T> {
  action: TableActionType;
  row: T;
}
```

```ts
protected readonly columns: TableColumn<Character>[] = [
  { key: 'image', header: 'Avatar', type: 'image', imageAlt: (row) => row.name },
  { key: 'name', header: 'Name', sortable: true },
  {
    key: 'status',
    header: 'Status',
    type: 'badge',
    badgeTone: (row) => (row.status === 'Alive' ? 'success' : row.status === 'Dead' ? 'danger' : 'neutral'),
  },
  { key: 'origin', header: 'Origin', cell: (row) => row.origin.name },
];

protected onAction({ action, row }: TableAction<Character>): void {
  if (action === 'view') this.selected.set(row);
  if (action === 'delete') this.confirmDelete(row);
}
```

```html
<ui-table
  [columns]="columns"
  [rows]="store.characters()"
  [loading]="store.loading()"
  [errorMessage]="store.error()"
  emptyMessage="No characters in this dimension."
  (actionTriggered)="onAction($event)"
  (retry)="store.retry()"
/>
```

---

## Theming

Los componentes no tienen colores fijos: leen variables CSS. Un tema es otro juego de valores, sin tocar los componentes. El modo oscuro de la demo y el header verde son los mismos componentes con otros tokens.

```css
:root {
  /* Colores como canales RGB, para que Tailwind pueda aplicar opacidad (bg-ui-primary/10) */
  --ui-color-primary: 37 122 35;
  --ui-color-on-primary: 255 255 255;
  --ui-color-danger: 205 32 32;
  --ui-color-background: 251 231 161;
  --ui-color-surface: 255 255 255;
  --ui-color-foreground: 17 17 17;
  --ui-color-muted: 84 78 62;
  --ui-color-border: 17 17 17;

  /* Forma y movimiento: cada tema decide si el botón se levanta, se hunde o se queda quieto */
  --ui-radius: 0.875rem;
  --ui-border-width: 2px;
  --ui-shadow: 3px 3px 0 rgb(17 17 17);
  --ui-shadow-hover: 5px 5px 0 rgb(17 17 17);
  --ui-shadow-active: 0 0 0 rgb(17 17 17);
  --ui-hover-shift: 2px;
  --ui-press-shift: 3px;
}
```

El preset (`tailwind-preset.cjs`) convierte esos tokens en utilidades: `bg-ui-primary`, `text-ui-muted`, `rounded-ui`, `border-ui`, `shadow-ui`, `font-ui-heading`, etc. Los valores por defecto están en `projects/ui-lib/styles/theme.css`.

---

## La demo

La página principal es un explorador de la Rick and Morty API.

- **Select de recurso:** Characters (preseleccionado), Episodes o Locations. Al cambiarlo se pide el endpoint correspondiente y el filtro de status vuelve a su estado inicial.
- **Filtro de status:** Alive, Dead o Unknown. Al cambiarlo se hace una nueva petición con el parámetro `status`. También hay búsqueda por nombre, filtro de género (personajes) y de temporada (episodios).
- **ui-table:** muestra skeleton mientras carga, un estado vacío ilustrado cuando no hay resultados y un mensaje de error con botón para reintentar si la petición falla. Es la vista inicial; también se puede cambiar a una vista de tarjetas.
- **Ver detalle:** abre un modal con `ui-card` y todos los campos del registro. El contenido cambia según el tipo de recurso y se proyecta con `ng-content`. Se cierra con la X, con "Close", con `Esc` o haciendo clic fuera.
- **Eliminar:** pide confirmación en un modal. La eliminación es local (dura la sesión) y se puede deshacer desde el aviso que aparece.
- **Portada:** un carrusel de personajes destacados que cambia solo, con pausa y selección manual.
- **Components:** documentación interactiva de la librería, con playground por componente, código que se actualiza, registro de outputs y tabla de API.

Es responsive (probada a 375 px), tiene modo claro y oscuro, y respeta `prefers-reduced-motion`.

---

## Decisiones de diseño

**La demo consume la librería compilada.** El path `ui-lib` apunta a `dist/ui-lib`, y de ahí salen también el tema (`styles/theme.css`) y el preset de Tailwind. Es un paso más al arrancar, pero garantiza que la demo use la librería como lo haría cualquier otro proyecto: solo a través de `public-api.ts` y de los archivos que trae el paquete.

**Estado en un servicio con signals.** `ResourceStore` guarda la consulta actual (recurso, página, filtros) en una signal. Esa signal se convierte en observable con `toObservable` y pasa por `switchMap`: si el usuario cambia de filtro antes de que llegue la respuesta anterior, esa petición se cancela y no pisa los datos nuevos. El resto (`items`, `characters`, `hasFilters`…) son `computed`.

**La URL es la fuente de verdad de los filtros.** Recurso, filtros, página y vista viven en los query params (`?resource=episode&season=2`) y llegan a la página como inputs gracias a `withComponentInputBinding`. Así un enlace o recargar la página mantiene lo que se estaba viendo, y el botón "atrás" del navegador funciona.

**Un 404 no es un error.** La API responde 404 cuando un filtro no tiene resultados. El servicio lo trata como lista vacía (estado vacío), no como estado de error. Los errores de red, 429 y 5xx se reintentan dos veces con una espera creciente antes de mostrar el error.

**`ui-table` genérica.** `TableComponent<T extends object>` no importa ningún modelo de la demo. Las columnas son objetos tipados con la fila, y `cell` resuelve valores anidados como `origin.name`. La tabla solo emite `{ action, row }`; abrir el modal o borrar lo decide el padre.

**`ui-select` con `model()`.** El valor usa `model()` para tener two-way binding (`[(value)]`) sin escribir un `@Input` y un `@Output` por separado. El modo simple usa el `<select>` nativo porque en celular y con lectores de pantalla funciona mejor que cualquier dropdown hecho a mano; el dropdown propio solo aparece cuando hace falta búsqueda o selección múltiple.

**`clicked` no se emite si el botón está bloqueado.** Además del atributo `disabled`, el componente revisa `disabled || loading` antes de emitir, para que un doble clic durante una petición no dispare la acción dos veces.

**Tema con tokens.** Los colores se guardan como canales RGB (`37 122 35`) y no como `#257a23`, para que Tailwind pueda generar variantes con opacidad (`bg-ui-primary/10`). Las sombras y el desplazamiento del botón también son tokens, así el estilo "sticker" de la demo es un tema y no está fijo en los componentes.

**Diseño visual.** El estilo de la demo se inspira en la serie: verde portal, amarillo de fondo, bordes gruesos de tinta y sombras duras, como stickers de dibujo animado. La tipografía es Bricolage Grotesque.

**Accesibilidad.** Se usan elementos nativos siempre que se puede (`button`, `select`, `table`, `dialog`), con foco visible, textos alternativos, `aria-sort`, `aria-busy` y `role="alert"` en los errores.

---

## Limitaciones conocidas

- `ui-select` todavía no implementa `ControlValueAccessor`, así que no funciona con `formControlName` ni `ngModel`; se usa con `[(value)]`.
- `ui-select` trabaja con valores `string`.
- `ui-table` no acepta plantillas por celda: cada celda es texto, badge o imagen.
- Las acciones de la tabla son `view` y `delete`, como pide el enunciado.
- La eliminación en la demo es local: la API es de solo lectura.
