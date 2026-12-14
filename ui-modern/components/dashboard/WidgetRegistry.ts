import React, { lazy } from 'react';

// Registry of available widgets. Using lazy loading to keep bundles small.
export const WidgetRegistry: Record<string, React.LazyExoticComponent<any>> = {
    'info-widget': lazy(() => import('../../widgets/InfoWidget.tsx')),
    'stats-summary': lazy(() => import('../../widgets/StatsSummaryWidget.tsx')),
    'clinical-reminders': lazy(() => import('../../widgets/ClinicalRemindersWidget.tsx')),
    'recent-patients': lazy(() => import('../../widgets/RecentPatientsWidget.tsx')),
    'patient-search': lazy(() => import('../../widgets/PatientSearchWidget.tsx')),
    'notification-feed': lazy(() => import('../../widgets/NotificationFeedWidget.tsx')),
};

export type WidgetType = keyof typeof WidgetRegistry;
