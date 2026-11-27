import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import Framework7 from 'framework7/lite-bundle';
import Framework7React from 'framework7-react';

import 'framework7/css/bundle';
import 'framework7-icons/css/framework7-icons.css';

import './theme/variables.css';
import './index.css';
import App from './App';

Framework7.use(Framework7React);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
