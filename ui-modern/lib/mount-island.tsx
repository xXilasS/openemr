import React from 'react';
import { createRoot } from 'react-dom/client';

export function mountIsland(Component: React.FC<any>, elementId: string) {
  const container = document.getElementById(elementId);
  if (container) {
    const root = createRoot(container);
    root.render(
      <React.StrictMode>
        <div id="wolfapp-modern-root">
          <Component {...(container.dataset || {})} />
        </div>
      </React.StrictMode>
    );
  }
}
