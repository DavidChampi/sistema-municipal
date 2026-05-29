import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import './index.css'
import App from './App.tsx'

// Global HTML5 Validation Translations
document.addEventListener('invalid', (e) => {
  const target = e.target as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
  if (!target || !target.validity) return;

  if (target.validity.valueMissing) {
    target.setCustomValidity('Por favor, complete este campo.');
  } else if (target.validity.typeMismatch) {
    target.setCustomValidity('Por favor, ingrese un valor válido.');
  } else if (target.validity.patternMismatch) {
    target.setCustomValidity('El formato no coincide con el solicitado.');
  }
}, true);

document.addEventListener('input', (e) => {
  const target = e.target as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
  if (!target || typeof target.setCustomValidity !== 'function') return;
  target.setCustomValidity('');
}, true);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
