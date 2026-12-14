import React from 'react';
import { WidgetContainer } from '../components/dashboard/WidgetContainer';
import { Typography, Badge } from '../components/core';
import { EmptyState } from '../components/feedback/EmptyState';

interface Reminder {
  id: string;
  ruleId: string;
  patientId: string;
  category: string;
  title: string;
  patientName: string;
  status: 'due' | 'past_due';
  dueLabel: string;
  actionUrl: string;
}

interface ClinicalRemindersWidgetProps {
  title?: string;
  data?: string; // JSON string from PHP
}

const ClinicalRemindersWidget: React.FC<ClinicalRemindersWidgetProps> = ({ 
  title = 'Clinical Reminders', 
  data 
}) => {
  let reminders: Reminder[] = [];
  let meta = { total: 0, shown: 0 };

  if (data) {
    try {
      const parsed = JSON.parse(data);
      reminders = parsed.reminders || [];
      meta = parsed.meta || { total: 0, shown: 0 };
    } catch (e) {
      console.error("WolfApp: Failed to parse clinical reminders", e);
    }
  }

  const handleRowClick = (item: Reminder) => {
    // Standard OpenEMR navigation bridge
    if ((window as any).navigateTab) {
      // navigateTab(url, name, callback, title)
      (window as any).navigateTab(item.actionUrl, 'pat', null, item.title);
    } else {
      window.location.href = item.actionUrl;
    }
  };

  const handleViewAll = (e: React.MouseEvent) => {
    e.preventDefault();
    const url = "/interface/reports/clinical_reports.php";
    if ((window as any).navigateTab) {
      (window as any).navigateTab(url, 'rep', null, 'Clinical Reports');
    } else {
      window.location.href = url;
    }
  };

  return (
    <WidgetContainer title={title}>
      <div className="flex flex-col h-full -m-4">
        <div className="flex-1 overflow-y-auto min-h-0">
          {reminders.length === 0 ? (
            <div className="py-8 px-4">
              <EmptyState 
                title="No reminders due" 
                message="All clinical rules are satisfied for your current patient scope."
              />
            </div>
          ) : (
            <div className="divide-y divide-wolfapp-blue-100">
              {reminders.map((reminder) => (
                <div 
                  key={reminder.id}
                  onClick={() => handleRowClick(reminder)}
                  className="group flex items-center gap-4 p-3 hover:bg-wolfapp-blue-50/50 cursor-pointer transition-colors"
                >
                  {/* Status Indicator Dot */}
                  <div className={`w-2 h-2 rounded-full shrink-0 ${
                    reminder.status === 'past_due' ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]' : 'bg-amber-500'
                  }`} />
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <Typography variant="h4" weight="bold" className="truncate text-wolfapp-blue-900 !text-xs">
                        {reminder.title}
                      </Typography>
                      <Badge 
                        variant={reminder.status === 'past_due' ? 'danger' : 'warning'} 
                        className="text-[10px] uppercase px-1.5 py-0"
                      >
                        {reminder.dueLabel}
                      </Badge>
                    </div>
                    <Typography variant="caption" className="truncate">
                      {reminder.category} • <span className="font-semibold text-wolfapp-blue-700">{reminder.patientName}</span>
                    </Typography>
                  </div>

                  <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                    <Typography variant="caption" className="text-wolfapp-blue-400">
                      <i className="fas fa-chevron-right text-[10px]" />
                    </Typography>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {meta.total > meta.shown && (
          <div className="flex justify-between items-center px-4 py-2 bg-wolfapp-blue-50/30 border-t border-wolfapp-blue-100 shrink-0">
            <Typography variant="caption" className="text-wolfapp-blue-600">
              Showing {meta.shown} of {meta.total} reminders
            </Typography>
            <button 
              onClick={handleViewAll}
              className="text-xs font-semibold text-wolfapp-blue-700 hover:text-wolfapp-blue-900 transition-colors"
            >
              View All →
            </button>
          </div>
        )}
      </div>
    </WidgetContainer>
  );
};

export default ClinicalRemindersWidget;
