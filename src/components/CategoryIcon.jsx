import { Dices, Mountain, Package, Shirt, Tent } from 'lucide-react'

/**
 * Traduce el nombre de icono de categories.js a un componente de Lucide.
 * Importamos solo los iconos usados para que el paquete final sea pequeño.
 */
const ICONS = { tent: Tent, mountain: Mountain, shirt: Shirt, package: Package, dices: Dices }

export default function CategoryIcon({ name, ...props }) {
  const Icon = ICONS[name] ?? Package
  return <Icon aria-hidden="true" {...props} />
}
