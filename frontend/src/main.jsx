// Import React's StrictMode wrapper, which runs extra development checks to catch common bugs early.
import { StrictMode } from 'react';
// Import createRoot from react-dom/client to attach our React component tree to the browser DOM.
import { createRoot } from 'react-dom/client';
// Import the global stylesheet defining EcoBasket's Forest Green, Sage, and Warm Cream design system.
import './index.css';
// Import the root App component containing the router, context providers, and pages.
import App from './App.jsx';

// Find the <div id="root"> element in frontend/index.html and render our React application inside it.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
