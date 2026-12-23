/*
  React entry point that mounts the EcoBasket app into the browser DOM.

  | Package / Module | Purpose |
  | StrictMode       | Runs extra development checks to catch potential issues. |
  | createRoot       | Attaches the React app to the `#root` element in `index.html`. |
  | index.css        | Loads EcoBasket's global theme, layout, and component styles. |
  | App              | Root component holding routes, providers, and page layout. |
*/
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';

// Render the React application inside the <div id="root"> container.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
