import React from 'react';
import { WidgetContainer } from '../components/dashboard/WidgetContainer';
import { Typography, Badge } from '../components/core';

interface InfoWidgetProps {
  title?: string;
  message?: string;
  tag?: string;
}

const InfoWidget: React.FC<InfoWidgetProps> = ({ 
  title = 'Platform Announcement', 
  message = 'Welcome to the WolfApp modernization interface. We are gradually upgrading the OpenEMR dashboard for a better clinician experience.',
  tag = 'WolfApp Update'
}) => {
  return (
    <WidgetContainer title={title}>
      <div className="space-y-4">
        <Badge variant="info" className="mb-2">{tag}</Badge>
        <Typography variant="p" className="text-wolfapp-blue-600">
          {message}
        </Typography>
        <div className="pt-2 border-t border-wolfapp-blue-50">
          <Typography variant="caption" className="italic">
            System status: Operational
          </Typography>
        </div>
      </div>
    </WidgetContainer>
  );
};

export default InfoWidget;
