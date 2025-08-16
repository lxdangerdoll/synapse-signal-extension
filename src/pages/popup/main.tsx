import React from 'react';
import { createRoot } from 'react-dom/client';
import { Popup } from './popup';
import './styles';

const container = document.getElementById('root');
if (container) {
  const root = createRoot(container);
  root.render(<Popup />);
}
