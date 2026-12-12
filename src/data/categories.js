/**
 * Catálogos auxiliares: categorías y niveles de prioridad.
 * Para añadir una categoría nueva basta con añadir una entrada aquí y usar su
 * `id` en src/data/gifts.js. El icono es el nombre de un icono de Lucide que
 * debe estar registrado en src/components/CategoryIcon.jsx.
 */

export const CATEGORIES = [
  { id: 'camping', label: 'Supervivencia y camping', icon: 'tent' },
  { id: 'senderismo', label: 'Senderismo', icon: 'mountain' },
  { id: 'ropa', label: 'Ropa y calzado', icon: 'shirt' },
  { id: 'accesorios', label: 'Accesorios', icon: 'package' },
  { id: 'juegos', label: 'Juegos y cartas', icon: 'dices' },
]

/** Acceso rápido por id: CATEGORY_BY_ID.camping.label */
export const CATEGORY_BY_ID = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]))

/**
 * Prioridades. En gifts.js se usa el número (3, 2 o 1) o `null` si no
 * se ha configurado. Si es `null`, la tarjeta no muestra ningún indicador.
 */
export const PRIORITIES = [
  { value: 3, stars: 3, label: 'Me encantaría' },
  { value: 2, stars: 2, label: 'Me gustaría mucho' },
  { value: 1, stars: 1, label: 'Es una buena opción' },
]

export const PRIORITY_BY_VALUE = Object.fromEntries(PRIORITIES.map((p) => [p.value, p]))
