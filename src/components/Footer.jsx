import BethlehemStar from './BethlehemStar.jsx'

export default function Footer() {
  // El año se calcula al pintar: no hay que actualizarlo a mano cada enero.
  const year = new Date().getFullYear()

  return (
    <footer className="site-footer">
      <div className="container site-footer__inner">
        <div className="site-footer__brand">
          <BethlehemStar className="site-footer__star" />
          <span>
            Mis <em>reyes</em>
          </span>
        </div>
        <p className="site-footer__tagline">Hecho con ilusión, código y un poquito de magia.</p>
        <p className="site-footer__small">
          © {year} · Desarrollado con React.js · Los precios son orientativos.
        </p>
      </div>
    </footer>
  )
}
