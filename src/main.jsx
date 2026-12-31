import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { Recovery } from './Recovery';
import './index.css';

const root = document.getElementById('root')
const fallback = <div dangerouslySetInnerHTML={{ __html: root.innerHTML }} />
ReactDOM.createRoot(root).render(
  <React.StrictMode>
    <Recovery fallback={fallback}><App /></Recovery>
  </React.StrictMode>
);