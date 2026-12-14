import React from 'react';
import { WidgetContainer } from '../components/dashboard/WidgetContainer';
import { Typography } from '../components/core';
import { EmptyState } from '../components/feedback/EmptyState';

interface RecentPatient {
  patientId: string;
  displayName: string;
  displayId: string;
  dob: string;
  sex: string;
  action: {
    type: string;
    target: string;
  };
}

interface RecentPatientsWidgetProps {
  title?: string;
  data?: string; // JSON string from PHP
}

const RecentPatientsWidget: React.FC<RecentPatientsWidgetProps> = ({ 
  title = 'Recent Patients', 
  data 
}) => {
  let patients: RecentPatient[] = [];

  if (data) {
    try {
      const parsed = JSON.parse(data);
      patients = parsed.results || [];
    } catch (e) {
      console.error("WolfApp: Failed to parse recent patients", e);
    }
  }

  const handlePatientClick = (patient: RecentPatient) => {
    // Standard OpenEMR navigation bridge
    if (patient.action.type === 'legacyNavigateTab') {
       const url = `/interface/patient_file/summary/demographics.php?pid=${patient.patientId}`;
       // In OpenEMR main shell, we usually have access to navigateTab
       if (typeof (window as any).navigateTab === 'function') {
         (window as any).navigateTab(url, 'pat');
       } else {
         window.location.href = url;
       }
    }
  };

  return (
    <WidgetContainer title={title}>
      <div className="flex flex-col h-full -m-4">
        <div className="flex-1 overflow-y-auto min-h-0">
          {patients.length === 0 ? (
            <div className="py-8 px-4">
              <EmptyState 
                title="No recent patients" 
                message="Your recently viewed patients will appear here for quick access."
              />
            </div>
          ) : (
            <div className="divide-y divide-wolfapp-blue-100">
              {patients.map((patient) => (
                <div 
                  key={patient.patientId}
                  onClick={() => handlePatientClick(patient)}
                  className="group flex items-center gap-3 p-3 hover:bg-wolfapp-blue-50/50 cursor-pointer transition-colors"
                >
                  <div className="w-8 h-8 rounded-full bg-wolfapp-blue-100 flex items-center justify-center shrink-0 group-hover:bg-wolfapp-blue-200 transition-colors">
                    <i className="fas fa-user text-wolfapp-blue-600 text-xs" />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <Typography variant="h4" weight="bold" className="truncate text-wolfapp-blue-900 !text-xs group-hover:text-wolfapp-blue-700">
                      {patient.displayName}
                    </Typography>
                    <Typography variant="caption" className="truncate !text-[10px]">
                      ID: {patient.displayId} • DOB: {patient.dob}
                    </Typography>
                  </div>

                  <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                    <i className="fas fa-external-link-alt text-wolfapp-blue-400 text-[10px]" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </WidgetContainer>
  );
};

export default RecentPatientsWidget;
