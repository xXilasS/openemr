import React from 'react';
import { WidgetContainer } from '../components/dashboard/WidgetContainer';
import { Typography, Badge } from '../components/core';

interface Stat {
  label: string;
  value: string | number;
  trend?: {
    value: string;
    isUp: boolean;
  };
}

interface StatsSummaryWidgetProps {
  title?: string;
  data?: string; // JSON string from PHP
}

const StatsSummaryWidget: React.FC<StatsSummaryWidgetProps> = ({ 
  title = 'Practice at a Glance', 
  data 
}) => {
  let stats: Stat[] = [];
  
  if (data) {
    try {
      const rawData = JSON.parse(data);
      // Transform incoming object into the Stat array format
      stats = [
        { 
          label: "Today's Patients", 
          value: rawData.todaysPatients ?? 0, 
          trend: rawData.trends?.todaysPatients ? { value: rawData.trends.todaysPatients, isUp: rawData.trends.todaysPatients.includes('+') } : undefined 
        },
        { 
          label: "Unsigned Encounters", 
          value: rawData.unsignedEncounters ?? 0, 
          trend: rawData.trends?.unsignedEncounters ? { value: rawData.trends.unsignedEncounters, isUp: rawData.trends.unsignedEncounters.includes('+') } : undefined 
        },
        { 
          label: "New Messages", 
          value: rawData.newMessages ?? 0,
          trend: rawData.trends?.newMessages ? { value: rawData.trends.newMessages, isUp: rawData.trends.newMessages.includes('+') } : undefined
        },
      ];
    } catch (e) {
      console.error("WolfApp: Failed to parse clinical data", e);
    }
  }

  // Fallback if no data or parsing fails
  if (stats.length === 0) {
    stats = [
      { label: 'Today\'s Patients', value: '--', trend: { value: '...', isUp: true } },
      { label: 'Unsigned Encounters', value: '--', trend: { value: '...', isUp: false } },
      { label: 'New Messages', value: '--' },
    ];
  }

  return (
    <WidgetContainer title={title}>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {stats.map((stat, idx) => (
          <div key={idx} className="p-3 bg-wolfapp-blue-50/50 rounded-wolf-md border border-wolfapp-blue-100 flex flex-col justify-between h-24">
            <Typography variant="caption" weight="medium" className="text-wolfapp-blue-700 uppercase tracking-wider">
              {stat.label}
            </Typography>
            <div className="flex items-baseline justify-between mt-auto">
              <Typography variant="h2" weight="bold" className="text-wolfapp-blue-900">
                {stat.value}
              </Typography>
              {stat.trend && (
                <Badge variant={stat.trend.isUp ? 'success' : 'neutral'} className="text-[10px] px-1.5">
                  {stat.trend.value}
                </Badge>
              )}
            </div>
          </div>
        ))}
      </div>
    </WidgetContainer>
  );
};

export default StatsSummaryWidget;
