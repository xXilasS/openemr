import React, { Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { WidgetRegistry } from '../components/dashboard/WidgetRegistry';
import { WidgetContainer } from '../components/dashboard/WidgetContainer';
import '../styles/main.css';

/**
 * WolfApp Dashboard Bootloader
 * Scans the page for widget mount points and mounts them independently.
 */
function bootloader() {
  const mountPoints = document.querySelectorAll('[data-wolfapp-island="widget"]');

  mountPoints.forEach((container) => {
    const htmlContainer = container as HTMLElement;
    const type = htmlContainer.dataset.widgetType;
    const title = htmlContainer.dataset.widgetTitle || 'Widget';
    
    if (type && WidgetRegistry[type]) {
      const Component = WidgetRegistry[type];
      const props = { ...htmlContainer.dataset };

      const root = createRoot(container);
      root.render(
        <React.StrictMode>
          <div id="wolfapp-modern-root" className="h-full">
            <Suspense fallback={<WidgetContainer title={title} isLoading={true}><div /></WidgetContainer>}>
              <Component {...props} />
            </Suspense>
          </div>
        </React.StrictMode>
      );
    } else {
        console.warn(`WolfApp: Unknown widget type "${type}" for container:`, container);
    }
  });
}

// Ensure the bootloader runs once DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootloader);
} else {
    bootloader();
}
