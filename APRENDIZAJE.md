# 📚 Aprender React con «Mis reyes»

Esta guía recorre los conceptos de React y del desarrollo web **usando el código real del proyecto**. Te recomiendo leerla con el editor abierto al lado y buscar cada ejemplo en su archivo.

---

## Fase 1 · Los cimientos

### ¿Qué es React y por qué se usa?

React es una **biblioteca de JavaScript para construir interfaces**. En lugar de modificar el HTML a mano («busca este botón y cámbiale el texto»), **describes cómo debe verse la pantalla según los datos** y React se encarga de actualizarla cuando los datos cambian.

```
datos (estado)  ──►  componentes  ──►  pantalla
      ▲                                    │
      └──────── eventos (clics, teclas) ◄──┘
```

En este proyecto, cuando alguien marca un regalo como comprado, no tocamos el HTML: cambiamos un dato (`purchased`) y React vuelve a pintar la tarjeta, las estadísticas y la barra de progreso.

### ¿Qué es Vite?

Vite es la herramienta que:
1. En desarrollo (`npm run dev`) sirve la web y la **recarga al instante** al guardar un archivo.
2. En producción (`npm run build`) **compila** el JSX a JavaScript normal, une y minimiza los archivos y los deja en `dist/`.

Su configuración está en `vite.config.js`. Allí, por ejemplo, `base: '/MisReyes/'` le indica que la web vivirá en esa subcarpeta de GitHub Pages.

### ¿Qué es JSX?

JSX es la sintaxis que parece HTML dentro de JavaScript. En `Footer.jsx`:

```jsx
const year = new Date().getFullYear()
return <p className="site-footer__small">© {year} · Desarrollado con React.js</p>
```

Diferencias con HTML:
- `className` en lugar de `class`, y `htmlFor` en lugar de `for`.
- Las llaves `{ }` insertan **expresiones de JavaScript**: `{year}`.
- Todas las etiquetas se cierran: `<img />`, `<input />`.
- Un componente devuelve **un único elemento raíz**. Si necesitas varios, se agrupan en un fragmento `<>…</>`, como en `App.jsx`.

### npm y package.json

- **npm** descarga paquetes (React, Supabase, Lucide…) en `node_modules/`.
- **`package.json`** es la ficha del proyecto: nombre, **scripts** (`npm run dev`, `npm run build`…) y dependencias.
  - `dependencies`: lo que necesita la web para funcionar (React, Supabase).
  - `devDependencies`: herramientas solo de desarrollo (Vite, ESLint).
- **`package-lock.json`** fija las versiones exactas para que todos (y GitHub Actions con `npm ci`) instalen lo mismo.

> 🧪 **Práctica:** ejecuta `npm ls --depth=0` y localiza cada dependencia en `package.json`.

---

## Fase 2 · Componentes y props

### Componentes

Un componente es **una función que devuelve JSX**. Su nombre empieza por mayúscula. `Header.jsx`, `GiftCard.jsx` y `Countdown.jsx` son componentes.

### Importar y exportar

```jsx
// BethlehemStar.jsx
export default function BethlehemStar({ className }) { … }

// Header.jsx
import BethlehemStar from './BethlehemStar.jsx'
```

- `export default` → una exportación principal por archivo; se importa sin llaves.
- `export const X` / `export function X` → exportaciones con nombre; se importan con llaves: `import { GIFTS } from '../data/gifts.js'`.

### Props: datos de padre a hijo

Las **props** son los parámetros de un componente. `App.jsx` pasa el estado de la conexión a la cabecera:

```jsx
<Header liveStatus={headerStatus} />
```

y `Header.jsx` lo recibe por desestructuración:

```jsx
export default function Header({ liveStatus }) { … }
```

Las props son **de solo lectura**: un hijo nunca las modifica. Si un hijo necesita cambiar algo, el padre le pasa una **función** como prop. Así hace `GiftCard`, que avisa con `onRequestChange(gift, 1)` y es `App` quien abre el modal.

> 🧪 **Práctica:** `BethlehemStar` se usa en tres sitios con distinto `className`. Añádele una prop `size` que cambie su anchura.

---

## Fase 3 · Listas, keys y renderizado condicional

### Renderizar listas con `map`

`GiftList.jsx` transforma un array de regalos en un array de tarjetas:

```jsx
<ul className="gift-grid">
  {gifts.map((gift) => (
    <li key={gift.id}>
      <GiftCard gift={gift} … />
    </li>
  ))}
</ul>
```

### ¿Por qué `key`?

Cuando filtras u ordenas, React necesita saber **qué tarjeta es cuál** para reutilizarla en lugar de destruirla y crearla de nuevo. La `key` debe ser **estable y única**: usamos `gift.id`.

❌ **Error habitual:** `key={index}`. Si la lista se reordena, el índice 0 pasa a ser otro regalo y React mezcla los estados internos de las tarjetas, por ejemplo la animación de celebración.

### Renderizado condicional

Tres formas que verás en el proyecto:

```jsx
// 1. && → mostrar o nada (GiftCard.jsx)
{gift.brand && <p className="gift-card__brand">{gift.brand}</p>}

// 2. Ternario → una cosa u otra (GiftCard.jsx)
{isPurchased ? <button>Marcar como disponible</button> : <button>Marcar como comprado</button>}

// 3. return temprano (Countdown.jsx)
if (isToday) return <div>¡Hoy es el Día de Reyes!</div>
```

❌ **Error habitual:** `{count && <p>…</p>}` cuando `count` es `0` pinta un «0» en pantalla. Usa `{count > 0 && …}`.

---

## Fase 4 · Estado y eventos

### `useState`

El **estado** es la memoria de un componente. Cuando cambia, React vuelve a ejecutar el componente y actualiza la pantalla. En `GiftSection.jsx`:

```jsx
const [filters, setFilters] = useState(INITIAL_FILTERS)
```

- `filters` → valor actual.
- `setFilters` → función para cambiarlo. **Nunca** modifiques `filters` directamente.

Actualización a partir del valor anterior (forma funcional):

```jsx
const updateFilter = (field, value) => setFilters((prev) => ({ ...prev, [field]: value }))
```

`...prev` copia el objeto anterior y sobrescribe solo un campo. React detecta el cambio porque es un **objeto nuevo**.

❌ **Error habitual:** `filters.status = 'purchased'` no provoca un nuevo pintado, porque React no se entera.

### Cómo se actualiza la interfaz con los filtros

1. Pulsas la pastilla «Comprados» → `onChange={() => onChange('status', 'purchased')}`.
2. `updateFilter` llama a `setFilters`.
3. React vuelve a ejecutar `GiftSection`.
4. `visibleGifts` se recalcula con el nuevo filtro.
5. `GiftList` recibe menos regalos y React solo toca las tarjetas que cambian.

### Eventos

Los eventos se pasan como funciones: `onClick`, `onChange`, `onSubmit`.

```jsx
<button onClick={() => onRequestChange(gift, 1)}>Marcar como comprado</button>
```

❌ **Error habitual:** `onClick={onRequestChange(gift, 1)}` (sin `() =>`) ejecuta la función **al pintar**, no al hacer clic.

> 🧪 **Práctica:** añade en `GiftFilters.jsx` una opción de orden «Por tienda» y su `case` en `sortGifts` de `utils/giftLogic.js`.

---

## Fase 5 · Efectos y temporizadores

### `useEffect`

Sirve para **sincronizar** el componente con algo externo: temporizadores, eventos del navegador o conexiones. En `useCountdown.js`:

```js
useEffect(() => {
  const intervalId = setInterval(() => setTime(compute()), 1000) // al montar
  return () => clearInterval(intervalId)                         // al desmontar
}, []) // [] → solo una vez
```

- La función principal se ejecuta **después** de pintar.
- La función que devuelves es la **limpieza**. Sin ella, el `setInterval` seguiría ejecutándose aunque el componente desapareciera (fuga de memoria).
- El array de dependencias indica **cuándo** repetir el efecto: `[]` una vez; `[reloadToken]` cada vez que cambie `reloadToken` (en `useGifts.js`).

> 💡 En desarrollo, `<StrictMode>` monta, desmonta y vuelve a montar cada componente a propósito, para que detectes efectos sin limpieza. Por eso verás algunas peticiones duplicadas **solo en desarrollo**.

### Cuándo NO usar `useEffect`

Si algo se puede **calcular** a partir de props o del estado, calcúlalo directamente al pintar. Por ejemplo, `hasPriorities` en `GiftSection.jsx` no es estado:

```js
const hasPriorities = gifts.some((g) => g.priority)
```

`GiftCard.jsx` detecta el paso a «comprado» comparando con el estado anterior durante el pintado (patrón «guardar el valor anterior en el estado»), sin un efecto.

### Cómo calcula la cuenta atrás el 6 de enero

`utils/reyesDate.js` obtiene la fecha actual **en Madrid** con `Intl.DateTimeFormat` (aunque el visitante esté en otro país) y decide el año: si aún no ha pasado el 6 de enero, ese año; si no, el siguiente. No hay ninguna fecha fija en el código, así que funciona cualquier año.

---

## Fase 6 · `useMemo`, `useRef` y hooks personalizados

### `useMemo`

Guarda el resultado de un cálculo y solo lo repite si cambian sus dependencias:

```js
const visibleGifts = useMemo(
  () => sortGifts(filterGifts(gifts, filters), filters.sortBy),
  [gifts, filters],
)
```

**¿Es necesario?** Con una lista de unos 15 regalos el cálculo es instantáneo. Lo usamos porque la cuenta atrás no provoca nuevos pintados de esta sección, y como ejemplo didáctico. Regla práctica: **no lo uses por defecto**, solo cuando un cálculo sea costoso o necesites que un objeto conserve su identidad.

### `useRef`

Guarda un valor que **no provoca un nuevo pintado** al cambiar, o una referencia a un elemento del DOM:
- `SnowEffect.jsx` → `canvasRef` para dibujar en el `<canvas>`.
- `ConfirmationModal.jsx` → `dialogRef` para llamar a `showModal()`.
- `SuggestionForm.jsx` → `lastSent`, que recuerda el último envío sin repintar.

### Hooks personalizados

Una función que empieza por `use` y usa otros hooks. Sirve para **sacar la lógica de los componentes**:

| Hook | Qué encapsula |
|---|---|
| `useCountdown()` | temporizador + cálculo de fechas |
| `useToasts()` | cola de avisos con caducidad |
| `useGifts()` | carga, tiempo real y cambios en Supabase |

`App.jsx` solo hace `const { gifts, changePurchased } = useGifts()` y no sabe nada de Supabase.

❌ **Error habitual:** llamar a hooks dentro de `if`, bucles o funciones anidadas. Deben llamarse siempre en el mismo orden, en el nivel superior del componente. ESLint (`react-hooks`) te avisará.

---

## Fase 7 · Formularios y componentes controlados

En `SuggestionForm.jsx` React es la **fuente de verdad** de cada campo:

```jsx
const [values, setValues] = useState({ name: '', message: '', website: '' })

<input name="name" value={values.name} onChange={handleChange} />
```

1. Escribes una letra → `onChange`.
2. `handleChange` actualiza el estado.
3. React pinta el `<input>` con el nuevo `value`.

Ventajas: puedes validar, contar caracteres (`values.message.length`) y limpiar los campos tras enviar con `setValues({ name: '', … })`.

`event.preventDefault()` en `handleSubmit` evita que el navegador recargue la página, que es el comportamiento por defecto de un `<form>`.

> 🧪 **Práctica:** añade un campo opcional «¿Para qué ocasión?» y envíalo también en `suggestionService.js`.

---

## Fase 8 · Asincronía: promesas, async/await y APIs

### Promesas

Una **promesa** representa un resultado que llegará más tarde: una respuesta del servidor que puede tardar. Puede **resolverse** (éxito) o **rechazarse** (error).

### `async` / `await`

Permiten escribir código asíncrono como si fuera secuencial. En `suggestionService.js`:

```js
export async function sendSuggestion({ name, message, honeypot }) {
  const response = await fetch(ENDPOINT, { method: 'POST', body: JSON.stringify({ … }) })
  if (!response.ok) throw new Error('No se ha podido enviar…')
}
```

Y en el componente se gestionan los tres estados de una petición:

```js
setStatus('sending')        // cargando → spinner y botón deshabilitado
try {
  await sendSuggestion(…)
  setStatus('success')      // éxito → mensaje y limpieza
} catch (error) {
  setStatus('error')        // error → mensaje
}
```

### APIs

Una **API** es la «ventanilla» por la que un programa pide algo a otro. Aquí usamos dos:
- **Formspree:** `POST https://formspree.io/f/ID` con JSON → envía un correo.
- **Supabase:** su librería convierte `supabase.from('gift_status').select()` en peticiones HTTP a una API REST, y `supabase.rpc('update_gift_purchased', …)` llama a nuestra función SQL.

### Estados de carga y errores

`useGifts` expone `loadState`: `'loading' | 'ready' | 'error' | 'unconfigured'`. Los componentes reaccionan así:
- `loading` → *skeletons* en estadísticas y etiquetas.
- `error` → aviso con botón **Reintentar**.
- `unconfigured` → modo de vista previa.

---

## Fase 9 · Conectar React con la base de datos y sincronizar usuarios

```
Visitante A                     Supabase                     Visitante B
    │  1. select gift_status ───►  │                              │
    │  2. clic + confirmar         │                              │
    │  3. rpc(update…, 0 → 1) ───► │ valida y guarda              │
    │  ◄─── {ok:true, purchased:1} │                              │
    │                              │ 4. evento Realtime ────────► │ setStatusById
    │                              │                              │ → la tarjeta pasa a «Comprado»
```

- **Lectura inicial:** `fetchGiftStatuses()` en `giftService.js`.
- **Tiempo real:** `subscribeToGiftStatuses()` abre un WebSocket. Cada cambio en `gift_status` llega a todos los navegadores abiertos y `useGifts` actualiza el estado.
- **Concurrencia:** enviamos el valor que vemos (`expected`). Si otra persona lo cambió antes, la base de datos responde `conflict` con el valor real, la pantalla se corrige y mostramos un aviso.

La seguridad **no está en React** (el código del navegador se puede modificar), sino en la base de datos: RLS y la función RPC. Ver la sección «Seguridad» del README.

---

## Fase 10 · Variables de entorno, Git, GitHub Actions y publicación

### Variables de entorno

`import.meta.env.VITE_SUPABASE_URL` se **sustituye por su valor al compilar**. Por eso:
- En local se leen de `.env.local`, que no se sube a Git.
- En GitHub Actions se leen de las *Variables* del repositorio.
- ⚠️ El valor acaba dentro del JavaScript público: **no sirven para ocultar secretos**.

### Git

- `git status` → qué ha cambiado.
- `git add .` → prepara los cambios.
- `git commit -m "mensaje"` → guarda una «foto» del proyecto con una descripción.
- `git push` → sube los commits a GitHub.
- `git log --oneline` → historial.

`.gitignore` evita subir `node_modules/`, `dist/` y `.env.local`.

### GitHub Actions

`.github/workflows/deploy.yml` es una receta que GitHub ejecuta en un servidor suyo cada vez que haces `push` a `main`:

1. Descarga el código.
2. Instala Node y las dependencias (`npm ci`).
3. Ejecuta ESLint y `check:gifts`: si fallan, **no se publica nada roto**.
4. Compila con `npm run build`.
5. Sube `dist/` a GitHub Pages.

### Compilar y publicar

`npm run build` convierte JSX y módulos en unos pocos archivos optimizados (`dist/index.html`, `dist/assets/*.js|css`). GitHub Pages solo sirve archivos estáticos. Por eso la base de datos y el correo son servicios externos.

---

## Ejercicios propuestos (de menor a mayor dificultad)

1. Cambia el texto del pie de página en `Footer.jsx`.
2. Cambia el color dorado en `tokens.css` (`--gold-300`) y observa todo lo que cambia.
3. Asigna prioridades a tres regalos en `gifts.js` y comprueba que aparece el filtro.
4. Configura tu talla en las zapatillas y el abrigo.
5. Añade un indicador «Presupuesto total estimado» en `GiftStats.jsx` sumando `referencePrice` en `computeStats`.
6. Añade un botón «Compartir por WhatsApp» en el Hero (`https://wa.me/?text=` + `encodeURIComponent(location.href)`).
7. Crea un componente `PriceTag` a partir de la función `Price` de `GiftCard.jsx` y reutilízalo.

## Errores habituales (resumen)

| Error | Consecuencia | Solución |
|---|---|---|
| Modificar el estado directamente | La pantalla no se actualiza | Usar `setX(nuevoValor)` |
| `key={index}` en listas dinámicas | Estados mezclados al filtrar u ordenar | `key={item.id}` |
| `useEffect` sin limpieza | Temporizadores y suscripciones duplicados | Devolver una función de limpieza |
| `onClick={fn()}` | Se ejecuta al pintar | `onClick={() => fn()}` |
| Hooks dentro de `if` | Errores difíciles de entender | Hooks siempre arriba del componente |
| Secretos en variables `VITE_` | Quedan públicos | Solo valores públicos; la seguridad, en el servidor |
| Cambiar el `id` de un regalo | Se pierde su estado de compra | Los `id` no se cambian nunca |
