import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
// Schriften lokal ausliefern (keine Verbindung zu Google Fonts → keine IP-Übermittlung an Dritte)
import '@fontsource-variable/figtree'
import '@fontsource-variable/fraunces/standard.css'
import '@fontsource-variable/fraunces/standard-italic.css'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
