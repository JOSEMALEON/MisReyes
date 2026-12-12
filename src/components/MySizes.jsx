import { Footprints, Ruler, Shirt } from 'lucide-react'
import { MY_SIZES } from '../data/sizes.js'

// Lucide no tiene icono de pantalón: usamos una regla como alternativa.
const ICONS = { shirt: Shirt, pants: Ruler, footprints: Footprints }

/** Franja compacta con mis tallas de ropa y calzado. */
export default function MySizes() {
  return (
    <section className="my-sizes glass" aria-labelledby="my-sizes-title">
      <h3 id="my-sizes-title" className="my-sizes__title">
        <Ruler size={16} aria-hidden="true" /> Mis tallas
      </h3>
      <dl className="my-sizes__list">
        {MY_SIZES.map(({ id, label, value, icon }) => {
          const Icon = ICONS[icon] ?? Ruler
          return (
            <div key={id} className="my-sizes__item">
              <dt>
                <Icon size={15} aria-hidden="true" /> {label}
              </dt>
              <dd>{value}</dd>
            </div>
          )
        })}
      </dl>
    </section>
  )
}
