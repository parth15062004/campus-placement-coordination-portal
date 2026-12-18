import React, { useState } from 'react';
import { usePlacement } from '../../context/PlacementContext';
import { DataTable } from '../../components/common/DataTable';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Plus } from 'lucide-react';
import { DriveWizardModal } from '../../features/placement/drives/DriveWizardModal';
export const DriveManagementPage = () => {
    const { drives, companies, createDrive, updateDriveStatus, applications, settings, showToast } = usePlacement();
    const [wizardOpen, setWizardOpen] = useState(false);
    const columns = [
        {
            key: 'jobTitle',
            header: 'Job Title & Role',
            sortable: true,
            render: item => (<div>
          <span className="font-bold text-[#182B32]">{item.jobTitle}</span>
          <p className="text-[11px] text-[#697780]">{item.companyName} · {item.workLocation}</p>
        </div>)
        },
        {
            key: 'ctcLpa',
            header: 'CTC Package',
            sortable: true,
            className: 'font-tabular',
            render: item => <span className="font-bold text-[#387A70]">₹{item.ctcLpa} LPA</span>
        },
        {
            key: 'positionsCount',
            header: 'Openings',
            sortable: true,
            className: 'font-tabular text-center',
            render: item => <span className="font-semibold">{item.positionsCount}</span>
        },
        {
            key: 'applicants',
            header: 'Applicants',
            className: 'font-tabular text-center',
            render: item => (<span className="font-bold text-[#182B32]">
          {applications.filter(a => a.driveId === item.id).length}
        </span>)
        },
        {
            key: 'status',
            header: 'Drive Status',
            sortable: true,
            render: item => <StatusBadge status={item.status}/>
        },
        {
            key: 'actions',
            header: 'Drive Controls',
            render: item => (<div className="flex items-center gap-1.5">
          {item.status === 'PUBLISHED' && (<button onClick={() => updateDriveStatus(item.id, 'PAUSED')} className="text-xs text-[#697780] hover:text-[#B94C45] font-semibold">
              Pause
            </button>)}
          {item.status === 'PAUSED' && (<button onClick={() => updateDriveStatus(item.id, 'PUBLISHED')} className="text-xs text-[#2E7D32] hover:underline font-semibold cursor-pointer">
              Publish
            </button>)}
          {(item.status === 'DRAFT' || item.status === 'PENDING_APPROVAL') && (<button onClick={() => updateDriveStatus(item.id, 'PUBLISHED')} className="text-xs text-[#387A70] hover:underline font-semibold cursor-pointer">
              Publish Drive
            </button>)}
        </div>)
        }
    ];
    return (<div className="space-y-6">
      {/* Title & Primary Action */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#182B32]">
            Campus Placement Drives Management
          </h1>
          <p className="text-xs text-[#697780] mt-1">
            Create multi-step placement drives, configure eligibility criteria, and monitor student pipelines.
          </p>
        </div>

        <button onClick={() => setWizardOpen(true)} className="px-3.5 py-2 bg-[#387A70] hover:bg-[#2D635B] text-white text-xs font-semibold rounded-md shadow-xs transition-colors flex items-center gap-1.5 self-start md:self-auto cursor-pointer">
          <Plus className="w-4 h-4"/>
          <span>Launch Drive Wizard</span>
        </button>
      </div>

      {/* Drives DataTable */}
      <DataTable data={drives} columns={columns} searchPlaceholder="Search drives by job title, company, or location..." exportFilename="Campus_Placement_Drives_Master" pageSize={10}/>

      {/* Multi-Step Drive Creation Wizard Modal */}
      <DriveWizardModal isOpen={wizardOpen} onClose={() => setWizardOpen(false)} companies={companies} settings={settings} onSubmit={createDrive} showToast={showToast}/>
    </div>);
};
