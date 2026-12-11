import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

// Tipografías alojadas en el propio proyecto (sin peticiones a Google Fonts)
import '@fontsource-variable/fraunces/wght-italic.css'
import '@fontsource-variable/fraunces/wght.css'
import '@fontsource-variable/manrope/wght.css'
import '@fontsource-variable/jetbrains-mono/wght.css'

// Estilos: primero variables, luego base y después componentes
import './styles/tokens.css'
import './styles/base.css'
import './styles/layout.css'
import './styles/gifts.css'
import './styles/forms.css'

import App from './App.jsx'

// React "monta" la aplicación dentro del <div id="root"> de index.html.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
