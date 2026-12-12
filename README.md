# ✨ Mis reyes

**Mis reyes** es una lista de deseos para los Reyes Magos, interactiva y compartida. Familiares y amigos pueden consultar los regalos, abrir el producto en su tienda y marcarlo como comprado. El cambio se guarda en una base de datos y **todas las personas que visitan la página lo ven al instante**, desde cualquier dispositivo.

Además, incluye una cuenta atrás hasta el 6 de enero, estadísticas del progreso, búsqueda y filtros, y un buzón de sugerencias que llega directamente al correo del propietario.

> Proyecto creado también para **aprender React.js**. Consulta [`APRENDIZAJE.md`](./APRENDIZAJE.md) para ver los conceptos explicados con el código real.

---

## Índice

1. [Objetivos](#objetivos)
2. [Tecnologías](#tecnologías)
3. [Arquitectura](#arquitectura)
4. [Estructura de carpetas](#estructura-de-carpetas)
5. [Requisitos previos](#requisitos-previos)
6. [Instalación y ejecución en local](#instalación-y-ejecución-en-local)
7. [Variables de entorno](#variables-de-entorno)
8. [Configuración de Supabase (base de datos)](#configuración-de-supabase)
9. [Configuración de Formspree (sugerencias)](#configuración-de-formspree)
10. [Gestión de regalos](#gestión-de-regalos)
11. [Estilos y colores](#estilos-y-colores)
12. [Publicar cambios](#publicar-cambios)
13. [Seguridad y limitaciones](#seguridad-y-limitaciones)
14. [Límites de los servicios gratuitos](#límites-de-los-servicios-gratuitos)
15. [Solución de problemas](#solución-de-problemas)
16. [Mejoras futuras](#mejoras-futuras)

---

## Objetivos

- Evitar regalos repetidos: el estado de compra es **público y compartido**.
- No pedir registro a los visitantes.
- Que los visitantes **solo** puedan marcar o desmarcar unidades, nunca editar la lista.
- Coste cero: GitHub Pages, Supabase y Formspree en sus planes gratuitos.
- Código claro y comentado para aprender React.

## Tecnologías

| Tecnología | Para qué | Por qué |
|---|---|---|
| **React 19** | Interfaz por componentes | Requisito del proyecto y estándar del sector |
| **Vite 8** | Servidor de desarrollo y compilación | Arranque instantáneo y configuración mínima |
| **CSS moderno** (variables, `clamp`, grid) | Estilos | Ver justificación abajo |
| **Lucide React** | Iconos | Ligeros; solo se incluyen los que se usan |
| **Supabase** | Base de datos PostgreSQL + tiempo real | Plan gratuito, RLS, funciones RPC y Realtime |
| **Formspree** | Envío de sugerencias por correo | Sin servidor propio; el correo no aparece en el código |
| **GitHub Pages + Actions** | Alojamiento y despliegue automático | Gratis para repositorios públicos |
| **ESLint** | Análisis estático | Detecta errores y malos usos de los hooks |
| **Fontsource** | Tipografías Fraunces, Manrope y JetBrains Mono | Alojadas en la propia web: sin peticiones a Google (privacidad) |

**¿Por qué CSS y no Tailwind?** Para aprender React es mejor que el JSX sea legible y que los estilos sean CSS estándar, que podrás reutilizar en cualquier proyecto. Las variables CSS de `src/styles/tokens.css` funcionan como un sistema de diseño: cambias un color en un sitio y se aplica en toda la web.

**¿Por qué no Motion (Framer Motion)?** Las animaciones que necesitamos (aparición del modal, celebración, barra de progreso) se resuelven con CSS. Así ahorramos unos 30 KB y respetamos `prefers-reduced-motion` con una sola regla.

**¿Por qué Supabase y Formspree?** Alternativas valoradas: Firebase (más complejo de asegurar sin autenticación y sin SQL), Web3Forms o EmailJS para el correo (similares; Formspree tiene filtro de spam y el destinatario se configura en su panel). Supabase permite poner **toda la seguridad en la base de datos** con SQL estándar.

## Arquitectura

```
                ┌──────────────── Navegador del visitante ────────────────┐
                │  React (GitHub Pages, estático)                         │
                │                                                         │
 src/data/      │  gifts.js ──┐                                           │
 (contenido)    │             ├─► useGifts() ─► App ─► componentes        │
                │  Supabase ──┘     ▲   │                                 │
                └───────────────────┼───┼─────────────────────────────────┘
                     lectura + WS   │   │ RPC update_gift_purchased()
                                    │   ▼
                ┌───────────── Supabase (PostgreSQL) ─────────────┐
                │ gift_status  (lectura pública, RLS)             │
                │ gift_events  (historial privado)                │
                │ update_gift_purchased() ← único punto de escritura
                └─────────────────────────────────────────────────┘

  Formulario de sugerencias ── fetch POST ──► Formspree ──► correo del propietario
```

- **Contenido** (nombres, precios, fotos, enlaces) → en el repositorio (`src/data/gifts.js`). Los visitantes no pueden cambiarlo porque no está en la base de datos.
- **Estado** (cuántas unidades se han comprado) → en Supabase, relacionado por el `id` del regalo.
- **Escritura** → solo mediante la función `update_gift_purchased`, que valida cada cambio en el servidor.

## Estructura de carpetas

```text
MisReyes/
├── .github/workflows/
│   ├── deploy.yml          # Compila y publica en GitHub Pages al subir a main
│   └── keep-alive.yml      # Evita que Supabase pause el proyecto gratuito
├── public/
│   ├── favicon.svg
│   └── images/             # Fotos de producto optimizadas (WebP, 800×600)
├── scripts/
│   ├── check-gifts.mjs     # Valida gifts.js y su correspondencia con el SQL
│   └── test-security.mjs   # Pruebas de permisos de la base de datos
├── src/
│   ├── components/         # Componentes visuales de React
│   │   ├── Header.jsx, Hero.jsx, Countdown.jsx, SnowEffect.jsx
│   │   ├── GiftStats.jsx, ProgressBar.jsx
│   │   ├── GiftSection.jsx # Estado de búsqueda/filtros + lista
│   │   ├── GiftSearch.jsx, GiftFilters.jsx, GiftList.jsx, GiftCard.jsx
│   │   ├── ConfirmationModal.jsx, Toast.jsx
│   │   ├── SuggestionForm.jsx, Footer.jsx
│   │   └── BethlehemStar.jsx, CategoryIcon.jsx
│   ├── data/
│   │   ├── gifts.js        # ← AQUÍ SE EDITAN LOS REGALOS
│   │   └── categories.js   # Categorías y prioridades
│   ├── hooks/              # Lógica reutilizable con estado
│   │   ├── useGifts.js     # Carga, tiempo real y cambios de estado
│   │   ├── useCountdown.js
│   │   └── useToasts.js
│   ├── services/           # Comunicación con servicios externos
│   │   ├── supabase.js, giftService.js, suggestionService.js
│   ├── utils/              # Funciones puras (sin React)
│   │   ├── giftLogic.js    # Estados, filtros, orden, estadísticas
│   │   ├── reyesDate.js    # Cálculo del próximo 6 de enero en Madrid
│   │   └── format.js
│   ├── styles/             # tokens.css, base.css, layout.css, gifts.css, forms.css
│   ├── App.jsx             # Ensambla las secciones y el modal
│   └── main.jsx            # Punto de entrada
├── supabase/migrations/    # SQL versionado de la base de datos
├── .env.example            # Plantilla de variables (sin valores reales)
├── APRENDIZAJE.md          # Guía de React con ejemplos del proyecto
└── vite.config.js
```

**Cambios respecto a la estructura propuesta inicialmente y por qué:**
- `GiftSection.jsx` (nuevo): guarda el estado de los filtros para no cargar `App.jsx` de lógica.
- `BethlehemStar.jsx` y `CategoryIcon.jsx` (nuevos): la estrella se reutiliza en tres sitios y los iconos de categoría en dos.
- `useToasts.js` (nuevo): la cola de notificaciones es lógica con estado y se separa de la vista.
- `utils/giftLogic.js`: los filtros y estadísticas son funciones puras, fáciles de leer y de probar.
- `src/assets/` se ha eliminado porque no se usa: las fotos van en `public/images` para poder referenciarlas desde `gifts.js` sin importarlas.

## Requisitos previos

- **Node.js 20.19 o superior** (comprobado con Node 26) → `node -v`
- **npm** → `npm -v`
- **Git** → `git --version`
- **GitHub CLI** (opcional) → `gh --version`

## Instalación y ejecución en local

En **PowerShell**:

```powershell
cd C:\Users\josem\Desktop\MisReyes
npm install                          # instala las dependencias
Copy-Item .env.example .env.local    # crea tu archivo de variables
notepad .env.local                   # rellena los valores
npm run dev                          # abre http://localhost:5173/MisReyes/
```

Otros comandos:

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo con recarga instantánea |
| `npm run lint` | Revisa el código con ESLint |
| `npm run check:gifts` | Valida la lista de regalos frente al SQL |
| `npm run build` | Compila la versión de producción en `dist/` |
| `npm run preview` | Sirve `dist/` en local para probarla |
| `npm run check` | Lint + validación + compilación (lo mismo que GitHub Actions) |
| `node --env-file=.env.local scripts/test-security.mjs` | Pruebas de permisos de la base de datos |

> Sin `.env.local` la web funciona en **modo vista previa**: muestra los regalos, pero no permite marcarlos ni enviar sugerencias.

## Variables de entorno

| Variable | Dónde se obtiene | ¿Es secreta? |
|---|---|---|
| `VITE_SUPABASE_URL` | Supabase → Project Settings → Data API | No |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Supabase → Project Settings → API Keys → *Publishable key* (`sb_publishable_…`) o la antigua *anon key* | No (pública por diseño) |
| `VITE_FORMSPREE_FORM_ID` | Formspree → tu formulario → identificador de 8 caracteres | No |

⚠️ **Todo lo que empieza por `VITE_` termina en el JavaScript que descarga el navegador.** No son secretos, y no hay que tratar las variables de entorno del frontend como un lugar para ocultar nada. **Nunca** pongas la clave `service_role` / `secret` de Supabase en este proyecto.

- **En local:** van en `.env.local`, que está en `.gitignore`.
- **En producción:** GitHub → repositorio → *Settings → Secrets and variables → Actions → pestaña **Variables*** → *New repository variable*. Se usan *Variables* y no *Secrets* porque los valores son públicos de todas formas.

Por terminal (PowerShell, con GitHub CLI):

```powershell
gh variable set VITE_SUPABASE_URL --body "https://xxxx.supabase.co"
gh variable set VITE_SUPABASE_PUBLISHABLE_KEY --body "sb_publishable_xxxx"
gh variable set VITE_FORMSPREE_FORM_ID --body "xxxxxxxx"
```

## Configuración de Supabase

1. Crea una cuenta gratuita en <https://supabase.com> (puedes entrar con GitHub).
2. **New project** → nombre `mis-reyes`, región **West EU (Ireland)** o la más cercana, contraseña de base de datos fuerte (guárdala en tu gestor de contraseñas, no en el proyecto).
3. Abre **SQL Editor** → *New query*, pega el contenido de `supabase/migrations/20261212000000_gift_status.sql` y pulsa **Run**.
4. Repite con `supabase/migrations/20261212000100_seed_gifts.sql`.
5. Ejecuta también, en orden, el resto de archivos de `supabase/migrations/` (añaden o ajustan regalos).
6. En **Table Editor** deberías ver `gift_status` con una fila por regalo (14 a día de hoy).
7. Copia la URL y la *publishable key* en `.env.local` y en las variables de GitHub.

### Qué hace cada tabla

| Objeto | Qué guarda | Quién puede |
|---|---|---|
| `gift_status` | `gift_id`, `quantity` (pedidas), `purchased` (compradas), `updated_at` | Visitantes: **solo leer** |
| `gift_events` | Historial: regalo, valor anterior, valor nuevo y fecha. **Sin IP ni datos personales.** | Nadie desde la web; solo tú desde el panel |
| `update_gift_purchased(id, esperado, nuevo)` | Único modo de cambiar `purchased` | Visitantes: ejecutar |

**Relación con React:** `useGifts()` lee `gift_status` al cargar, se suscribe a sus cambios en tiempo real y llama a la RPC cuando alguien confirma una compra. `mergeGiftsWithStatus()` une cada fila con su regalo de `gifts.js` usando el `id`.

### Políticas de seguridad aplicadas

- RLS activado en ambas tablas.
- Permisos por defecto retirados (`revoke all`) y concedido solo `select` sobre `gift_status`.
- La RPC es `security definer` con `search_path` vacío y valida:
  - que el cambio sea de **una sola unidad** (no se puede poner todo a 0 de golpe);
  - que el valor quede entre **0 y la cantidad solicitada** (además hay una restricción `CHECK` en la tabla);
  - que el estado actual coincida con el que ve el visitante (**control de concurrencia optimista**): si dos personas pulsan a la vez, la segunda recibe `conflict` y su pantalla se actualiza con el estado real;
  - un **límite global de 30 cambios cada 5 minutos** contra scripts abusivos.

### Revertir cambios malintencionados

En **SQL Editor**:

```sql
-- Ver los últimos cambios
select * from gift_events order by created_at desc limit 50;

-- Poner un regalo a un valor concreto (como administrador)
update gift_status set purchased = 0, updated_at = now() where gift_id = 'portamazos';
```

## Configuración de Formspree

1. Crea una cuenta gratuita en <https://formspree.io> con **el correo en el que quieres recibir las sugerencias**.
2. Verifica tu correo (Formspree envía un enlace de confirmación; revisa también la carpeta de spam).
3. **+ New Form** → nombre `Mis reyes – Sugerencias` → destinatario: tu correo.
4. Copia el identificador del formulario: en `https://formspree.io/f/abcdwxyz` es `abcdwxyz`.
5. En *Settings* del formulario:
   - Activa el filtro de spam (activado por defecto).
   - En **Restrict to domain** pon `josemaleon.github.io` para que solo se acepten envíos desde tu web.
6. Guarda el identificador en `VITE_FORMSPREE_FORM_ID`.

El correo llega con el asunto **«Nueva sugerencia — Mis reyes»** y los campos *Nombre*, *Sugerencia* y *Fecha y hora* (hora de Madrid). Las sugerencias **no se guardan en el repositorio ni se muestran en la web**.

Protecciones del formulario: campo trampa (*honeypot*) `_gotcha`, tiempo mínimo de escritura de 3 s, bloqueo de envíos idénticos, pausa de 30 s entre envíos, límites de caracteres (60 y 1000), botón deshabilitado durante el envío y el filtro de spam de Formspree.

## Gestión de regalos

Todo se hace en **`src/data/gifts.js`**. Los componentes no necesitan cambios.

### Editar un regalo (ejemplo práctico)

Configurar la talla del abrigo, su precio y una prioridad:

```js
{
  id: 'abrigo-lana-espiga',          // ← NO cambiar nunca
  name: 'Abrigo 3/4 cruzado 100 % lana con espiga',
  // ...
  price: 89.95,                      // número en euros, o null → «Consultar precio»
  priceCheckedAt: '2026-12-20',      // fecha en que miraste el precio
  size: 'L',                         // talla; null → «Pendiente»
  priority: 3,                       // 3 ★★★ · 2 ★★ · 1 ★ · null (no se muestra)
}
```

Guarda, comprueba con `npm run dev` y [publica](#publicar-cambios).

### Cambiar una fotografía

1. Guarda la imagen en `public/images/`, preferiblemente en **WebP, 800×600 px (4:3)** y menos de 100 KB. Puedes convertirla en <https://squoosh.app>.
2. En el regalo: `image: 'images/nombre-de-la-foto.webp'`.
3. Usa solo fotos oficiales del producto, para uso personal y no comercial, y conserva el enlace a la tienda.
4. Si no consigues la foto exacta, puedes usar una foto libre de un producto parecido (por ejemplo, de Pexels o Unsplash) y añadir `imageNote: 'Imagen orientativa'`. Se mostrará un aviso sobre la imagen. Así está configurado el abrigo, porque Zara bloquea el acceso a sus fotos.

### Añadir un regalo

1. Añade un objeto al array `GIFTS` con un `id` **nuevo, único y en minúsculas-con-guiones** (`'linterna-frontal'`).
2. Crea una nueva migración, por ejemplo `supabase/migrations/20261220000000_add_linterna.sql`:
   ```sql
   insert into public.gift_status (gift_id, quantity) values ('linterna-frontal', 1)
   on conflict (gift_id) do update set quantity = excluded.quantity,
     purchased = least(public.gift_status.purchased, excluded.quantity);
   ```
3. Ejecútala en el **SQL Editor** de Supabase.
4. Comprueba que todo cuadra: `npm run check:gifts`.
5. Publica.

> Si te olvidas del paso 3, la tarjeta aparece pero al marcarla se mostrará «Regalo no registrado».

### Eliminar un regalo

1. Borra el objeto de `gifts.js`.
2. (Opcional) En Supabase: `delete from gift_status where gift_id = 'portamazos';`
3. Si quieres que `check:gifts` no lo exija, no hace falta nada más: solo comprueba los regalos presentes en `gifts.js`.

### Cambiar la cantidad solicitada

Cambia `quantity` en `gifts.js` **y** ejecuta en Supabase (y guarda como nueva migración):

```sql
update gift_status set quantity = 3, purchased = least(purchased, 3) where gift_id = 'bastones-mt500';
```

### Modificar precios

Edita `price` y `priceCheckedAt`. Los precios se muestran como **orientativos** con la fecha de revisión. Los regalos sin precio aparecen como «Consultar precio» y van siempre al final al ordenar por precio.

### Añadir una categoría

En `src/data/categories.js`:

```js
{ id: 'tecnologia', label: 'Tecnología', icon: 'cpu' },
```

y registra el icono en `src/components/CategoryIcon.jsx`:

```js
import { Cpu, Mountain, Package, Shirt, Tent } from 'lucide-react'
const ICONS = { tent: Tent, mountain: Mountain, shirt: Shirt, package: Package, cpu: Cpu }
```

### Tallas

- `size: 'M'` muestra la talla.
- `sizeRequired: true` con `size: null` muestra «Talla: Pendiente».
- Sin ninguno de los dos, no se muestra nada.

### Prioridades

`priority: 3 | 2 | 1 | null`. En cuanto un regalo tenga prioridad, aparecen automáticamente el filtro «Prioridad» y la opción de ordenar por prioridad.

### Regalos alternativos (p. ej. unir los dos tarps)

Un regalo con `alternatives` muestra varias opciones de compra y **se marca una sola vez**. Para convertir los dos tarps en un único regalo:

```js
{
  id: 'tarp',                       // nuevo id
  name: 'Un tarp (cualquiera de los dos)',
  category: 'camping',
  store: 'Pyrenaik / Decathlon',
  price: null,
  image: 'images/tarp-pyrenaik.webp',
  url: null,
  alternatives: [
    { id: 'pyrenaik', label: 'Pyrenaik Apex Tarp', url: 'https://pyrenaik.com/#px-details', price: 119, store: 'Pyrenaik' },
    { id: 'solognac', label: 'Solognac 4 × 4 m', url: 'https://www.decathlon.es/…', price: null, store: 'Decathlon' },
  ],
  quantity: 1, size: null, priority: null,
}
```

Y en Supabase (nueva migración), conservando el estado si alguno ya estaba comprado:

```sql
insert into gift_status (gift_id, quantity, purchased)
select 'tarp', 1, least(1, coalesce(sum(purchased), 0)) from gift_status
where gift_id in ('tarp-pyrenaik', 'tarp-solognac');
delete from gift_status where gift_id in ('tarp-pyrenaik', 'tarp-solognac');
```

## Estilos y colores

- **Colores, tipografías, radios y sombras:** `src/styles/tokens.css`. Por ejemplo, para un dorado más cálido, cambia `--gold-300`.
- **Fondo, botones y utilidades:** `src/styles/base.css`.
- **Cabecera, hero, cuenta atrás, estadísticas, modal y pie:** `src/styles/layout.css`.
- **Tarjetas y filtros:** `src/styles/gifts.css`.
- **Formulario:** `src/styles/forms.css`.
- **Nieve:** número de copos en `SnowEffect.jsx` (`count`). Para quitarla, borra `<SnowEffect />` de `App.jsx`.

## Publicar cambios

Cada `push` a `main` compila y publica automáticamente (en unos 1–2 minutos):

```powershell
npm run check                      # comprueba que todo está bien antes de subir
git add .
git status                         # revisa que no hay archivos .env
git commit -m "Actualiza el precio del abrigo"
git push
```

Sigue el progreso en GitHub → pestaña **Actions**. La web está en **<https://josemaleon.github.io/MisReyes/>**.

**Los estados de compra no se pierden al publicar**: están en Supabase, no en el código.

### Actualizar dependencias

```powershell
npm outdated          # qué paquetes tienen versión nueva
npm update            # actualiza dentro de los rangos permitidos
npm audit             # vulnerabilidades conocidas
npm run check
```

## Seguridad y limitaciones

**Lo que está protegido:**
- Los visitantes no pueden añadir, borrar ni editar regalos, precios, enlaces o fotos: ese contenido no está en la base de datos.
- En la base de datos solo pueden leer estados y cambiar **una unidad cada vez** mediante la RPC. No hay modificaciones masivas, valores negativos ni valores por encima de lo solicitado.
- El historial no es accesible públicamente y no guarda datos personales.
- No hay claves privadas en el repositorio. La clave pública de Supabase es segura **porque** RLS y la RPC limitan lo que permite hacer.
- Política de seguridad de contenido (CSP) que solo permite scripts propios y conexiones a Supabase y Formspree.
- Enlaces externos con `rel="noopener noreferrer"`. React escapa todo el texto (protección frente a XSS) y no se usa `dangerouslySetInnerHTML`.
- `noindex` para que los buscadores no indexen la lista.

**Limitaciones inevitables de una web pública sin registro:**
- **Cualquiera que conozca la URL puede marcar o desmarcar regalos**, aunque sea uno a uno. No hay forma de distinguir a un familiar de un desconocido sin autenticación.
- Una URL difícil de adivinar o una contraseña escrita en React **no son seguridad real**: el código de la web es público y cualquiera puede leerlo.
- El límite de 30 cambios cada 5 minutos es global: un abuso intenso podría bloquear temporalmente los cambios legítimos. Es un compromiso aceptable: los datos no se pierden y el historial permite revertir.
- Un visitante puede desmarcar algo que otro marcó. El historial (`gift_events`) permite detectarlo y corregirlo.
- GitHub Pages no permite cabeceras HTTP personalizadas; la CSP va en una etiqueta `<meta>`.

Para una protección real haría falta autenticación (por ejemplo, Supabase Auth con enlace mágico a los familiares). Está prevista como mejora futura.

## Límites de los servicios gratuitos

| Servicio | Límite gratuito relevante | Impacto |
|---|---|---|
| **GitHub Pages** | Repositorio público, 1 GB de sitio, ~100 GB/mes de tráfico | Muy por encima de lo necesario |
| **GitHub Actions** | Ilimitado en repositorios públicos | — |
| **Supabase Free** | 500 MB de base de datos, 2 proyectos, Realtime incluido; **pausa tras 7 días sin actividad** | El flujo `keep-alive.yml` hace una lectura dos veces por semana. Si se pausa, se reactiva desde el panel |
| **Formspree Free** | **50 envíos al mes**, 1 destinatario | Suficiente para sugerencias familiares |

GitHub desactiva los flujos programados (`keep-alive`) tras 60 días sin actividad en el repositorio; se reactivan en la pestaña *Actions*.

## Solución de problemas

| Síntoma | Causa probable | Solución |
|---|---|---|
| «Modo de vista previa» en la web publicada | Faltan las variables en GitHub | Configúralas en *Settings → Variables* y relanza *Actions → Desplegar → Run workflow* |
| «No hemos podido conectar con la lista compartida» | Proyecto de Supabase pausado o URL/clave incorrectas | Panel de Supabase → *Restore project*; revisa las variables |
| «Regalo no registrado» al marcar | El `id` no existe en `gift_status` | Ejecuta el `insert` de [Añadir un regalo](#añadir-un-regalo) |
| `npm run check:gifts` falla | `gifts.js` y las migraciones no coinciden | Lee el mensaje: indica el regalo y el problema |
| Página en blanco tras publicar | `base` de Vite distinta del nombre del repositorio | `base: '/MisReyes/'` en `vite.config.js` |
| Las sugerencias no llegan | Formulario sin verificar, spam o dominio restringido | Revisa el panel de Formspree y la carpeta de spam |
| Los cambios no aparecen en tiempo real | Realtime no activado en la tabla | Vuelve a ejecutar la sección 5 de la primera migración |
| `npm` no se reconoce en PowerShell | Node no está en el PATH | Reinstala Node.js LTS y abre una nueva terminal |
| Error al ejecutar scripts en PowerShell | Política de ejecución | `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` |

## Mejoras futuras

La arquitectura ya está preparada para:
- **Panel de administración** con Supabase Auth: añadir una política `update` para el rol `authenticated` con tu usuario.
- **Listas por año o por persona:** añadir una columna `list_id` a `gift_status` y un archivo de datos por lista.
- **Compartir por WhatsApp y QR:** un botón con `https://wa.me/?text=` y un QR generado en el cliente.
- **PWA:** `vite-plugin-pwa` para instalarla en el móvil.
- **Presupuesto total:** `computeStats` ya conoce los precios de referencia.
- **Modo claro:** duplicar los tokens en `@media (prefers-color-scheme: light)`.

---

Hecho con ilusión, código y un poquito de magia. ✨
