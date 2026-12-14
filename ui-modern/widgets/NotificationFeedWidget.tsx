import React from 'react';
import { WidgetContainer } from '../components/dashboard/WidgetContainer';
import { Typography, Badge } from '../components/core';
import { EmptyState } from '../components/feedback/EmptyState';

interface NotificationAction {
  type: 'legacyNavigateTab' | 'legacyNavigate';
  target: string;
  url: string;
}

interface NotificationItem {
  id: string;
  type: 'message' | 'task' | 'reminder' | 'encounter';
  title: string;
  subtitle: string;
  timestamp: string;
  priority: 'critical' | 'warning' | 'info';
  action: NotificationAction;
}

interface NotificationFeedWidgetProps {
  title?: string;
  data?: string; // JSON string from PHP
}

const NotificationFeedWidget: React.FC<NotificationFeedWidgetProps> = ({ 
  title = 'Tasks & Notifications', 
  data 
}) => {
  let notifications: NotificationItem[] = [];
  let meta = { total: 0 };

  if (data) {
    try {
      const parsed = JSON.parse(data);
      notifications = parsed.notifications || [];
      meta = parsed.meta || { total: 0 };
    } catch (e) {
      console.error("WolfApp: Failed to parse notification feed", e);
    }
  }

  const handleAction = (item: NotificationItem) => {
    const { action } = item;
    if (action.type === 'legacyNavigateTab' && (window as any).navigateTab) {
      // Correct OpenEMR signature: navigateTab(url, name, callback, loading_label)
      (window as any).navigateTab(action.url, action.target, null, item.title || 'View');
    } else {
      window.location.href = action.url;
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'message': return 'fa-envelope-open-text';
      case 'task': return 'fa-tasks';
      case 'reminder': return 'fa-bell';
      case 'encounter': return 'fa-notes-medical';
      default: return 'fa-info-circle';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'text-red-500';
      case 'warning': return 'text-amber-500';
      case 'info': return 'text-blue-500';
      default: return 'text-gray-400';
    }
  };

  return (
    <WidgetContainer title={title}>
      <div className="flex flex-col h-full -m-4">
        <div className="flex-1 overflow-y-auto min-h-0">
          {notifications.length === 0 ? (
            <div className="py-8 px-4">
              <EmptyState 
                title="All caught up" 
                message="No pending tasks or unread messages at this time."
              />
            </div>
          ) : (
            <div className="divide-y divide-wolfapp-blue-100">
              {notifications.map((item) => (
                <div 
                  key={item.id}
                  onClick={() => handleAction(item)}
                  className="group flex items-start gap-3 p-3 hover:bg-wolfapp-blue-50/50 cursor-pointer transition-colors"
                >
                  <div className={`mt-1 shrink-0 ${getPriorityColor(item.priority)}`}>
                    <i className={`fas ${getIcon(item.type)} text-base`} />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-0.5">
                      <Typography variant="h4" weight="bold" className="truncate text-wolfapp-blue-900 !text-xs">
                        {item.title}
                      </Typography>
                      {item.priority === 'critical' && (
                        <Badge variant="danger" className="text-[9px] uppercase px-1 py-0 h-4">High</Badge>
                      )}
                    </div>
                    <Typography variant="caption" className="block truncate text-wolfapp-blue-600 mb-1">
                      {item.subtitle}
                    </Typography>
                    <div className="flex items-center gap-2">
                       <Typography variant="caption" className="text-[10px] text-wolfapp-blue-400">
                          {new Date(item.timestamp).toLocaleDateString()} at {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                       </Typography>
                    </div>
                  </div>

                  <div className="self-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <i className="fas fa-chevron-right text-[10px] text-wolfapp-blue-300" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="px-4 py-2 bg-wolfapp-blue-50/30 border-t border-wolfapp-blue-100 shrink-0 flex justify-between items-center">
            <Typography variant="caption" className="text-wolfapp-blue-500 text-[10px]">
                {meta.total} total items
            </Typography>
            <Typography variant="caption" className="text-wolfapp-blue-400 italic text-[10px]">
                Prioritized by urgency
            </Typography>
        </div>
      </div>
    </WidgetContainer>
  );
};

export default NotificationFeedWidget;
