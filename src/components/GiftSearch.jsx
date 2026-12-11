import { Search, X } from 'lucide-react'

/**
 * Buscador CONTROLADO: el valor del <input> vive en el estado del componente
 * padre (`value`) y cada pulsación llama a `onChange` para actualizarlo.
 */
export default function GiftSearch({ value, onChange }) {
  return (
    <div className="search">
      <label htmlFor="gift-search" className="visually-hidden">
        Buscar por nombre, marca o categoría
      </label>
      <Search size={18} className="search__icon" aria-hidden="true" />
      <input
        id="gift-search"
        type="search"
        className="search__input"
        placeholder="Buscar por nombre, marca o categoría…"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        autoComplete="off"
        maxLength={60}
      />
      {value && (
        <button type="button" className="search__clear" onClick={() => onChange('')} aria-label="Borrar búsqueda">
          <X size={16} aria-hidden="true" />
        </button>
      )}
    </div>
  )
}
