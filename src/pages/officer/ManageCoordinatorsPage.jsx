import React, { useState } from 'react';
import { usePlacement } from '../../context/PlacementContext';
import { DataTable } from '../../components/common/DataTable';
import { Modal } from '../../components/common/Modal';
import { Plus, UserCheck, Shield, Building2, Check, X, AlertCircle } from 'lucide-react';

export const ManageCoordinatorsPage = () => {
    const { coordinators, createCoordinator, toggleCoordinatorStatus, settings, showToast } = usePlacement();
    const [modalOpen, setModalOpen] = useState(false);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [department, setDepartment] = useState(settings?.departments?.[0]?.name || 'Computer Science and Engineering');
    const [phone, setPhone] = useState('+91 98');
    const [error, setError] = useState('');

    const departmentsList = settings?.departments || [
        { code: 'CSE', name: 'Computer Science and Engineering' },
        { code: 'IT', name: 'Information Technology' },
        { code: 'ENTC', name: 'Electronics and Telecommunication Engineering' },
        { code: 'MECH', name: 'Mechanical Engineering' },
        { code: 'CHEM', name: 'Chemical Engineering' }
    ];

    const handleCreate = (e) => {
        e.preventDefault();
        setError('');

        if (!name.trim()) {
            setError('Please enter the coordinator name.');
            return;
        }

        if (!email.trim() || !email.includes('@')) {
            setError('Please enter a valid institutional email address.');
            return;
        }

        // Check duplicate email
        if (coordinators.some(c => c.email.toLowerCase() === email.trim().toLowerCase())) {
            setError('A coordinator with this institutional email already exists.');
            return;
        }

        createCoordinator({
            name: name.trim(),
            email: email.trim().toLowerCase(),
            department,
            phone: phone.trim() || '+91 98000 00000',
            status: 'ACTIVE',
            assignedBatch: 2026
        });

        setName('');
        setEmail('');
        setPhone('+91 98');
        setModalOpen(false);
    };

    const columns = [
        {
            key: 'name',
            header: 'Coordinator Name',
            sortable: true,
            render: item => (
                <div>
                    <span className="font-bold text-[#182B32]">{item.name}</span>
                    <p className="text-[11px] text-[#697780] font-mono">{item.email}</p>
                </div>
            )
        },
        {
            key: 'department',
            header: 'Assigned Department',
            sortable: true,
            render: item => (
                <div className="flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-[#387A70]" />
                    <span className="font-medium text-xs text-[#182B32]">{item.department}</span>
                </div>
            )
        },
        {
            key: 'assignedBatch',
            header: 'Batch',
            sortable: true,
            className: 'font-tabular text-center',
            render: item => <span className="font-semibold text-xs text-[#697780]">{item.assignedBatch || 2026}</span>
        },
        {
            key: 'status',
            header: 'Account Status',
            sortable: true,
            render: item => (
                <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                    item.status === 'ACTIVE' 
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                        : 'bg-slate-100 text-slate-600 border-slate-200'
                }`}>
                    {item.status === 'ACTIVE' ? <Check className="w-3 h-3 text-emerald-600" /> : <X className="w-3 h-3 text-slate-500" />}
                    <span>{item.status === 'ACTIVE' ? 'Active' : 'Inactive'}</span>
                </span>
            )
        },
        {
            key: 'actions',
            header: 'Access Controls',
            render: item => (
                <button
                    onClick={() => toggleCoordinatorStatus(item.id)}
                    className={`px-3 py-1 rounded text-xs font-semibold border transition-colors cursor-pointer ${
                        item.status === 'ACTIVE'
                            ? 'bg-white hover:bg-amber-50 text-amber-700 border-amber-200'
                            : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200'
                    }`}
                >
                    {item.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                </button>
            )
        }
    ];

    const activeCount = coordinators.filter(c => c.status === 'ACTIVE').length;
    const deptsCovered = new Set(coordinators.map(c => c.department)).size;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="bg-white border border-[#E1E5E2] rounded-xl p-5 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-xl font-bold tracking-tight text-[#182B32] flex items-center gap-2">
                        <UserCheck className="w-6 h-6 text-[#387A70]" />
                        Department Placement Coordinators Management
                    </h1>
                    <p className="text-xs text-[#697780] mt-1">
                        Provision, assign, and manage faculty department coordinator accounts for academic monitoring and clearances.
                    </p>
                </div>

                <button
                    onClick={() => {
                        setError('');
                        setModalOpen(true);
                    }}
                    className="px-3.5 py-2 bg-[#387A70] hover:bg-[#2D635B] text-white text-xs font-semibold rounded-md shadow-xs transition-colors flex items-center gap-1.5 self-start md:self-auto cursor-pointer"
                >
                    <Plus className="w-4 h-4" />
                    <span>Assign New Coordinator</span>
                </button>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl bg-white border border-[#E1E5E2] shadow-2xs">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#697780]">Total Coordinator Accounts</span>
                    <p className="text-2xl font-black text-[#182B32] font-tabular mt-1">{coordinators.length}</p>
                    <p className="text-[11px] text-[#697780] mt-0.5">Faculty placement representatives</p>
                </div>
                <div className="p-4 rounded-xl bg-white border border-[#E1E5E2] shadow-2xs">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#697780]">Active Coordinators</span>
                    <p className="text-2xl font-black text-[#2E7D32] font-tabular mt-1">{activeCount}</p>
                    <p className="text-[11px] text-[#697780] mt-0.5">Authorized to access read-only portal</p>
                </div>
                <div className="p-4 rounded-xl bg-white border border-[#E1E5E2] shadow-2xs">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#697780]">Departments Represented</span>
                    <p className="text-2xl font-black text-[#387A70] font-tabular mt-1">{deptsCovered} of {departmentsList.length}</p>
                    <p className="text-[11px] text-[#697780] mt-0.5">Covering graduating batch 2026</p>
                </div>
            </div>

            {/* Data Table */}
            <DataTable
                data={coordinators}
                columns={columns}
                searchPlaceholder="Search coordinators by name, department, or email..."
                exportFilename="Department_Placement_Coordinators"
                pageSize={10}
            />

            {/* Modal: Create Department Coordinator Account */}
            <Modal
                isOpen={modalOpen}
                onClose={() => setModalOpen(false)}
                title="Create Department Coordinator Account"
                description="Assign an authorized faculty member to monitor department student placement records."
                maxWidth="md"
            >
                <form onSubmit={handleCreate} className="space-y-4 text-xs">
                    {error && (
                        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 flex items-center gap-2">
                            <AlertCircle className="w-4 h-4 shrink-0" />
                            <span>{error}</span>
                        </div>
                    )}

                    <div>
                        <label className="block font-semibold text-[#182B32] mb-1">
                            Faculty Coordinator Name *
                        </label>
                        <input
                            type="text"
                            required
                            value={name}
                            onChange={e => setName(e.target.value)}
                            placeholder="e.g. Prof. Rajesh Kulkarni"
                            className="w-full px-3 py-2 bg-[#F7F6F2] border border-[#E1E5E2] rounded-md text-[#182B32] focus:bg-white focus:outline-hidden"
                        />
                    </div>

                    <div>
                        <label className="block font-semibold text-[#182B32] mb-1">
                            Institutional Email Address *
                        </label>
                        <input
                            type="email"
                            required
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            placeholder="e.g. coordinator.cse@mitaoe.ac.in"
                            className="w-full px-3 py-2 bg-[#F7F6F2] border border-[#E1E5E2] rounded-md text-[#182B32] focus:bg-white focus:outline-hidden"
                        />
                        <p className="text-[11px] text-[#697780] mt-1">
                            Used for authentication via the central CRPC Administration portal gateway.
                        </p>
                    </div>

                    <div>
                        <label className="block font-semibold text-[#182B32] mb-1">
                            Assigned Academic Department *
                        </label>
                        <select
                            value={department}
                            onChange={e => setDepartment(e.target.value)}
                            className="w-full px-3 py-2 bg-[#F7F6F2] border border-[#E1E5E2] rounded-md text-[#182B32] focus:bg-white focus:outline-hidden"
                        >
                            {departmentsList.map(dept => (
                                <option key={dept.code} value={dept.name}>
                                    {dept.name} ({dept.code})
                                </option>
                            ))}
                        </select>
                        <p className="text-[11px] text-[#697780] mt-1">
                            Coordinator views and reports are strictly scoped to students within this department.
                        </p>
                    </div>

                    <div>
                        <label className="block font-semibold text-[#182B32] mb-1">
                            Official Contact Phone
                        </label>
                        <input
                            type="text"
                            value={phone}
                            onChange={e => setPhone(e.target.value)}
                            className="w-full px-3 py-2 bg-[#F7F6F2] border border-[#E1E5E2] rounded-md text-[#182B32] focus:bg-white focus:outline-hidden"
                        />
                    </div>

                    <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-[11px] text-amber-800 leading-relaxed">
                        Department Coordinators operate in <strong>Strict Read-Only</strong> mode. They monitor student progress and department metrics without permission to edit student marks, modify drives, or change hiring decisions.
                    </div>

                    <div className="flex justify-end gap-2 pt-2">
                        <button
                            type="button"
                            onClick={() => setModalOpen(false)}
                            className="px-3.5 py-1.5 border border-[#E1E5E2] rounded-md text-[#697780] hover:bg-slate-50 cursor-pointer"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="px-4 py-1.5 bg-[#387A70] hover:bg-[#2D635B] text-white font-semibold rounded-md shadow-xs cursor-pointer"
                        >
                            Create Coordinator Account
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};
