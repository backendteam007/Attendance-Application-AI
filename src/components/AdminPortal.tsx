/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Employee, 
  AttendanceRecord, 
  LeaveRequest, 
  RegularizationRequest, 
  DeviceBindingRequest, 
  SystemSettings 
} from '../types';
import { 
  Users, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Calendar, 
  MapPin, 
  Settings, 
  Cpu, 
  UserPlus, 
  UserMinus, 
  Smartphone, 
  Check, 
  X,
  FileText,
  AlertCircle
} from 'lucide-react';

interface AdminPortalProps {
  employees: Employee[];
  attendanceRecords: AttendanceRecord[];
  leaveRequests: LeaveRequest[];
  regularizationRequests: RegularizationRequest[];
  deviceBindingRequests: DeviceBindingRequest[];
  systemSettings: SystemSettings;
  currentUserId: string;
  onUpdateSettings: (settings: Partial<SystemSettings>) => Promise<void>;
  onCreateEmployee: (empData: any) => Promise<void>;
  onUpdateEmployee: (id: string, empData: any) => Promise<void>;
  onApproveRejectLeave: (id: string, action: 'approve' | 'reject') => Promise<void>;
  onApproveRejectRegularization: (id: string, action: 'approve' | 'reject') => Promise<void>;
  onApproveRejectDevice: (id: string, action: 'approve' | 'reject') => Promise<void>;
}

export default function AdminPortal({
  employees,
  attendanceRecords,
  leaveRequests,
  regularizationRequests,
  deviceBindingRequests,
  systemSettings,
  currentUserId,
  onUpdateSettings,
  onCreateEmployee,
  onUpdateEmployee,
  onApproveRejectLeave,
  onApproveRejectRegularization,
  onApproveRejectDevice,
}: AdminPortalProps) {
  const [activeSubTab, setActiveSubTab] = useState<'dashboard' | 'employees' | 'bindings' | 'leaves' | 'regularizations' | 'settings' | 'audit'>('dashboard');
  
  // States for Employee forms
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  
  // Add Employee State Form
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newEmergency, setNewEmergency] = useState('');
  const [newDept, setNewDept] = useState('Engineering');
  const [newDesg, setNewDesg] = useState('Software Engineer');
  const [newManager, setNewManager] = useState('');
  const [newRole, setNewRole] = useState<'employee' | 'manager' | 'super_admin'>('employee');
  const [newPic, setNewPic] = useState('');

  // Settings State Form
  const [settLat, setSettLat] = useState(systemSettings.officeLat);
  const [settLng, setSettLng] = useState(systemSettings.officeLng);
  const [settRadius, setSettRadius] = useState(systemSettings.allowedRadiusMeters);
  const [settLate, setSettLate] = useState(systemSettings.lateTimeThreshold);
  const [settSelfie, setSettSelfie] = useState(systemSettings.selfieRequired);

  const currentUser = employees.find(e => e.id === currentUserId);

  // Stats computation
  const todayDateStr = new Date().toISOString().split('T')[0];
  const activeEmployees = employees.filter(e => e.status === 'active');
  const totalEmp = activeEmployees.length;
  
  const todayRecords = attendanceRecords.filter(r => r.date === todayDateStr);
  const presentToday = todayRecords.filter(r => r.status === 'present' || r.status === 'late').length;
  const lateToday = todayRecords.filter(r => r.status === 'late').length;
  
  const onLeaveToday = todayRecords.filter(r => r.status === 'leave').length;
  const absentToday = Math.max(0, totalEmp - presentToday - onLeaveToday);
  const attendanceRate = totalEmp > 0 ? Math.round((presentToday / totalEmp) * 100) : 100;

  // Handle Edit employee fill
  const startEditEmployee = (emp: Employee) => {
    setEditingEmployee(emp);
    setNewName(emp.name);
    setNewEmail(emp.email);
    setNewPhone(emp.phone);
    setNewEmergency(emp.emergencyContact);
    setNewDept(emp.department);
    setNewDesg(emp.designation);
    setNewManager(emp.managerId);
    setNewRole(emp.role);
    setNewPic(emp.profilePicture);
    setShowAddModal(true);
  };

  const handleSaveEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    const empPayload = {
      name: newName,
      email: newEmail,
      phone: newPhone,
      emergencyContact: newEmergency,
      department: newDept,
      designation: newDesg,
      managerId: newManager,
      role: newRole,
      profilePicture: newPic || undefined,
    };

    if (editingEmployee) {
      await onUpdateEmployee(editingEmployee.id, empPayload);
    } else {
      await onCreateEmployee(empPayload);
    }

    // Reset Form
    setShowAddModal(false);
    setEditingEmployee(null);
    setNewName('');
    setNewEmail('');
    setNewPhone('');
    setNewEmergency('');
    setNewPic('');
  };

  const handleUpdateSettingsLocal = async (e: React.FormEvent) => {
    e.preventDefault();
    await onUpdateSettings({
      officeLat: Number(settLat),
      officeLng: Number(settLng),
      allowedRadiusMeters: Number(settRadius),
      lateTimeThreshold: settLate,
      selfieRequired: settSelfie
    });
  };

  return (
    <div id="admin-portal-root" className="bg-white border border-slate-200 rounded-3xl shadow-sm flex flex-col h-[calc(100vh-140px)] overflow-hidden font-sans">
      {/* Top Banner */}
      <div className="bg-[#0F172A] text-white px-6 py-4 flex items-center justify-between shadow-md shrink-0">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-600 p-2.5 rounded-xl text-white border border-indigo-500/20">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold tracking-tight font-display">HR Control Center</h2>
            <p className="text-xs text-slate-400">Organization Settings & Security Monitor</p>
          </div>
        </div>

        {/* Current Active User Info */}
        <div className="flex items-center gap-3 bg-slate-850 px-4 py-1.5 rounded-xl border border-slate-800">
          <img 
            src={currentUser?.profilePicture || "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=80&h=80&fit=crop"} 
            alt={currentUser?.name}
            className="w-7 h-7 rounded-full object-cover border border-indigo-500" 
          />
          <div className="text-left">
            <div className="text-xs font-semibold text-white leading-tight">{currentUser?.name}</div>
            <div className="text-[10px] text-slate-400 font-mono flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full inline-block animate-pulse"></span>
              {currentUser?.role === 'super_admin' ? 'Super Admin' : 'Manager'}
            </div>
          </div>
        </div>
      </div>

      {/* Main Layout Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sub-Sidebar */}
        <div className="w-56 bg-[#F8FAFC] border-r border-slate-200/80 p-4 flex flex-col gap-1.5 shrink-0">
          <div className="text-[10px] font-bold text-slate-450 tracking-wider mb-2 uppercase px-3">Main Panels</div>
          
          <button
            onClick={() => setActiveSubTab('dashboard')}
            className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2.5 transition-all cursor-pointer ${
              activeSubTab === 'dashboard' ? 'bg-indigo-600 text-white shadow-md shadow-indigo-100' : 'text-slate-600 hover:bg-slate-200/60'
            }`}
          >
            <Users className="w-4 h-4" /> Operations Dashboard
          </button>
          
          <button
            onClick={() => setActiveSubTab('employees')}
            className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2.5 transition-all cursor-pointer ${
              activeSubTab === 'employees' ? 'bg-indigo-600 text-white shadow-md shadow-indigo-100' : 'text-slate-600 hover:bg-slate-200/60'
            }`}
          >
            <UserPlus className="w-4 h-4" /> Employee Directory
          </button>

          <div className="text-[10px] font-bold text-slate-450 tracking-wider my-2 uppercase px-3">Security & Approvals</div>
          
          <button
            onClick={() => setActiveSubTab('bindings')}
            className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-all cursor-pointer ${
              activeSubTab === 'bindings' ? 'bg-indigo-600 text-white shadow-md shadow-indigo-100' : 'text-slate-600 hover:bg-slate-200/60'
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Smartphone className="w-4 h-4" /> Device Bindings
            </span>
            {deviceBindingRequests.filter(r => r.status === 'pending').length > 0 && (
              <span className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                {deviceBindingRequests.filter(r => r.status === 'pending').length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveSubTab('leaves')}
            className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-all cursor-pointer ${
              activeSubTab === 'leaves' ? 'bg-indigo-600 text-white shadow-md shadow-indigo-100' : 'text-slate-600 hover:bg-slate-200/60'
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Calendar className="w-4 h-4" /> Leave Approvals
            </span>
            {leaveRequests.filter(l => l.status === 'pending').length > 0 && (
              <span className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                {leaveRequests.filter(l => l.status === 'pending').length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveSubTab('regularizations')}
            className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-all cursor-pointer ${
              activeSubTab === 'regularizations' ? 'bg-indigo-600 text-white shadow-md shadow-indigo-100' : 'text-slate-600 hover:bg-slate-200/60'
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Clock className="w-4 h-4" /> Regularizations
            </span>
            {regularizationRequests.filter(r => r.status === 'pending').length > 0 && (
              <span className="bg-amber-500 text-slate-900 text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                {regularizationRequests.filter(r => r.status === 'pending').length}
              </span>
            )}
          </button>

          <div className="text-[10px] font-bold text-slate-450 tracking-wider my-2 uppercase px-3">Settings</div>

          <button
            onClick={() => {
              setActiveSubTab('settings');
              // Hydrate setting fields
              setSettLat(systemSettings.officeLat);
              setSettLng(systemSettings.officeLng);
              setSettRadius(systemSettings.allowedRadiusMeters);
              setSettLate(systemSettings.lateTimeThreshold);
              setSettSelfie(systemSettings.selfieRequired);
            }}
            className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2.5 transition-all cursor-pointer ${
              activeSubTab === 'settings' ? 'bg-indigo-600 text-white shadow-md shadow-indigo-100' : 'text-slate-600 hover:bg-slate-200/60'
            }`}
          >
            <Settings className="w-4 h-4" /> Geofence & Rules
          </button>

          <button
            onClick={() => setActiveSubTab('audit')}
            className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2.5 transition-all cursor-pointer ${
              activeSubTab === 'audit' ? 'bg-indigo-600 text-white shadow-md shadow-indigo-100' : 'text-slate-600 hover:bg-slate-200/60'
            }`}
          >
            <FileText className="w-4 h-4" /> Secure Audit Logs
          </button>
        </div>

        {/* Content Panel */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-50">
          
          {/* Sub Tab: OPERATIONS DASHBOARD */}
          {activeSubTab === 'dashboard' && (
            <div className="space-y-6">
              {/* Metric Cards Grid */}
              <div className="grid grid-cols-5 gap-4">
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
                  <div className="bg-indigo-50 p-2.5 rounded-lg text-indigo-600 border border-indigo-100">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Active Staff</p>
                    <p className="text-xl font-bold text-slate-800">{totalEmp}</p>
                  </div>
                </div>

                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
                  <div className="bg-emerald-50 p-2.5 rounded-lg text-emerald-600 border border-emerald-100">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Present Today</p>
                    <p className="text-xl font-bold text-slate-800">{presentToday}</p>
                  </div>
                </div>

                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
                  <div className="bg-rose-50 p-2.5 rounded-lg text-rose-600 border border-rose-100">
                    <XCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Absent Today</p>
                    <p className="text-xl font-bold text-slate-800">{absentToday}</p>
                  </div>
                </div>

                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
                  <div className="bg-amber-50 p-2.5 rounded-lg text-amber-600 border border-amber-100">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Late Arrivals</p>
                    <p className="text-xl font-bold text-slate-800">{lateToday}</p>
                  </div>
                </div>

                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
                  <div className="bg-purple-50 p-2.5 rounded-lg text-purple-600 border border-purple-100">
                    <Calendar className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Staff on Leave</p>
                    <p className="text-xl font-bold text-slate-800">{onLeaveToday}</p>
                  </div>
                </div>
              </div>

              {/* Attendance Rate Progress and Info bar */}
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm grid grid-cols-3 gap-6">
                <div className="col-span-2 space-y-4">
                  <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Today's Attendance Metric Score
                  </h3>
                  <div className="relative pt-1">
                    <div className="flex mb-2 items-center justify-between text-xs">
                      <span className="font-semibold text-slate-500">Security Target: 100% On-Premise Geofence Validation</span>
                      <span className="font-bold text-indigo-600">{attendanceRate}% Attendance Rate</span>
                    </div>
                    <div className="overflow-hidden h-3 text-xs flex rounded bg-slate-100 border border-slate-200">
                      <div style={{ width: `${attendanceRate}%` }} className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-indigo-600 transition-all duration-500"></div>
                    </div>
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Geofenced office coordinates active at <span className="font-mono bg-slate-150 px-1 py-0.5 rounded text-slate-700">{systemSettings.officeLat.toFixed(5)}, {systemSettings.officeLng.toFixed(5)}</span> with a secure restriction diameter of <span className="font-semibold text-slate-700">{systemSettings.allowedRadiusMeters} meters</span>.
                  </div>
                </div>

                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex flex-col justify-between">
                  <div className="flex items-start justify-between">
                    <span className="text-[11px] font-bold text-slate-500 uppercase">Geofencing Radar</span>
                    <MapPin className="w-4 h-4 text-red-500 animate-bounce" />
                  </div>
                  <div className="font-mono text-center my-2 text-slate-800">
                    <span className="text-lg font-bold text-slate-950">Active HQ Boundary</span>
                    <p className="text-[10px] text-slate-500 mt-0.5">Device GPS checks must verify coordinates locally before check-ins.</p>
                  </div>
                </div>
              </div>

              {/* Today's Active Clock Ins List */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
                  <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider">Today's Real-Time Attendance Log ({todayRecords.length} Active Records)</h3>
                  <span className="font-mono text-[10px] text-slate-500">{todayDateStr}</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-100/50 text-slate-500 border-b border-slate-200 uppercase font-bold text-[10px]">
                        <th className="px-5 py-3">Employee</th>
                        <th className="px-5 py-3">In Status</th>
                        <th className="px-5 py-3">Time In</th>
                        <th className="px-5 py-3">Time Out</th>
                        <th className="px-5 py-3">Hours Worked</th>
                        <th className="px-5 py-3">Secured Device / IP</th>
                        <th className="px-5 py-3 text-right">Selfie In</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {todayRecords.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="text-center py-8 text-slate-400">
                            No employees have marked attendance yet today. Go to the Employee Mobile Simulator to Time In!
                          </td>
                        </tr>
                      ) : (
                        todayRecords.map(rec => {
                          const emp = employees.find(e => e.id === rec.employeeId);
                          return (
                            <tr key={rec.id} className="hover:bg-slate-50 transition-colors">
                              <td className="px-5 py-3 flex items-center gap-3">
                                <img src={emp?.profilePicture} alt={emp?.name} className="w-8 h-8 rounded-full object-cover border border-slate-200" />
                                <div>
                                  <div className="font-semibold text-slate-900">{emp?.name}</div>
                                  <div className="text-[10px] text-slate-500 font-mono">{emp?.employeeId} • {emp?.designation}</div>
                                </div>
                              </td>
                              <td className="px-5 py-3">
                                <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                                  rec.status === 'present' ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' :
                                  rec.status === 'late' ? 'bg-amber-100 text-amber-800 border border-amber-200' :
                                  rec.status === 'leave' ? 'bg-purple-100 text-purple-800 border border-purple-200' :
                                  'bg-rose-100 text-rose-800'
                                }`}>
                                  {rec.status} {rec.isRegularized && " (Regularized)"}
                                </span>
                              </td>
                              <td className="px-5 py-3 font-mono text-slate-700">{rec.timeIn}</td>
                              <td className="px-5 py-3 font-mono text-slate-700">{rec.timeOut || 'Active • Signed In'}</td>
                              <td className="px-5 py-3 font-mono text-slate-700">{rec.timeOut ? `${rec.workingHours} hrs` : '--'}</td>
                              <td className="px-5 py-3">
                                <div className="text-slate-800 text-[11px] truncate max-w-[150px]">{rec.deviceIn}</div>
                                <div className="text-[10px] text-slate-400 font-mono">{rec.ipIn}</div>
                              </td>
                              <td className="px-5 py-3 text-right">
                                {rec.selfieIn ? (
                                  <img src={rec.selfieIn} alt="selfie" className="w-8 h-8 rounded-lg object-cover border border-slate-300 ml-auto" />
                                ) : (
                                  <span className="text-slate-400 italic text-[10px]">None required</span>
                                )}
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Sub Tab: EMPLOYEE DIRECTORY */}
          {activeSubTab === 'employees' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-slate-200">
                <div>
                  <h3 className="font-bold text-slate-800 text-sm">Employee Directory</h3>
                  <p className="text-xs text-slate-500">Add, edit, or toggle access of employee records.</p>
                </div>
                <button
                  onClick={() => {
                    setEditingEmployee(null);
                    setNewName('');
                    setNewEmail('');
                    setNewPhone('');
                    setNewEmergency('');
                    setNewDept('Engineering');
                    setNewDesg('Software Engineer');
                    setNewManager('emp_manager');
                    setNewRole('employee');
                    setNewPic('');
                    setShowAddModal(true);
                  }}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs px-4 py-2 rounded-xl transition-all shadow-md flex items-center gap-1.5"
                >
                  <UserPlus className="w-4 h-4" /> Add Employee
                </button>
              </div>

              {/* Modal form for Add/Edit */}
              {showAddModal && (
                <div className="bg-white p-5 rounded-xl border border-slate-300 shadow-md space-y-4">
                  <div className="flex justify-between items-center border-b pb-2">
                    <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider">
                      {editingEmployee ? `Edit Employee ${editingEmployee.employeeId}` : 'Register New Employee Record'}
                    </h4>
                    <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600"><X className="w-4 h-4" /></button>
                  </div>
                  <form onSubmit={handleSaveEmployee} className="grid grid-cols-3 gap-4 text-xs text-slate-700">
                    <div>
                      <label className="block mb-1 font-semibold">Full Name *</label>
                      <input 
                        required 
                        value={newName} 
                        onChange={e => setNewName(e.target.value)}
                        placeholder="John Doe" 
                        className="w-full border rounded-lg px-3 py-2 bg-white" 
                      />
                    </div>
                    <div>
                      <label className="block mb-1 font-semibold">Work Email Address *</label>
                      <input 
                        required 
                        type="email"
                        value={newEmail} 
                        onChange={e => setNewEmail(e.target.value)}
                        placeholder="john.doe@company.com" 
                        className="w-full border rounded-lg px-3 py-2 bg-white" 
                        disabled={!!editingEmployee}
                      />
                    </div>
                    <div>
                      <label className="block mb-1 font-semibold">Phone Number</label>
                      <input 
                        value={newPhone} 
                        onChange={e => setNewPhone(e.target.value)}
                        placeholder="+1 (555) 000-0000" 
                        className="w-full border rounded-lg px-3 py-2 bg-white" 
                      />
                    </div>
                    <div>
                      <label className="block mb-1 font-semibold">Emergency Contact</label>
                      <input 
                        value={newEmergency} 
                        onChange={e => setNewEmergency(e.target.value)}
                        placeholder="+1 (555) 000-0000" 
                        className="w-full border rounded-lg px-3 py-2 bg-white" 
                      />
                    </div>
                    <div>
                      <label className="block mb-1 font-semibold">Department *</label>
                      <select 
                        value={newDept} 
                        onChange={e => setNewDept(e.target.value)}
                        className="w-full border rounded-lg px-3 py-2 bg-white"
                      >
                        <option value="Engineering">Engineering</option>
                        <option value="Design">Design</option>
                        <option value="HR & Operations">HR & Operations</option>
                        <option value="Product Development">Product Development</option>
                      </select>
                    </div>
                    <div>
                      <label className="block mb-1 font-semibold">Designation *</label>
                      <input 
                        required 
                        value={newDesg} 
                        onChange={e => setNewDesg(e.target.value)}
                        placeholder="Software Engineer" 
                        className="w-full border rounded-lg px-3 py-2 bg-white" 
                      />
                    </div>
                    <div>
                      <label className="block mb-1 font-semibold">System Role *</label>
                      <select 
                        value={newRole} 
                        onChange={e => setNewRole(e.target.value as any)}
                        className="w-full border rounded-lg px-3 py-2 bg-white"
                      >
                        <option value="employee">Employee (Mobile App access)</option>
                        <option value="manager">Manager (Approve Leaves/Times)</option>
                        <option value="super_admin">Super Admin (Organization Config)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block mb-1 font-semibold">Manager Assignee</label>
                      <select 
                        value={newManager} 
                        onChange={e => setNewManager(e.target.value)}
                        className="w-full border rounded-lg px-3 py-2 bg-white"
                      >
                        <option value="">No Manager (Admin)</option>
                        {employees.filter(e => e.role === 'manager' || e.role === 'super_admin').map(mgr => (
                          <option key={mgr.id} value={mgr.id}>{mgr.name} ({mgr.department})</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block mb-1 font-semibold">Profile Picture URL</label>
                      <input 
                        value={newPic} 
                        onChange={e => setNewPic(e.target.value)}
                        placeholder="https://..." 
                        className="w-full border rounded-lg px-3 py-2 bg-white" 
                      />
                    </div>
                    <div className="col-span-3 flex justify-end gap-2 border-t pt-3 mt-1">
                      <button 
                        type="button" 
                        onClick={() => setShowAddModal(false)}
                        className="border rounded-lg px-4 py-2 hover:bg-slate-50 transition"
                      >
                        Cancel
                      </button>
                      <button 
                        type="submit" 
                        className="bg-indigo-600 text-white rounded-lg px-5 py-2 font-semibold hover:bg-indigo-700 transition"
                      >
                        {editingEmployee ? 'Save Changes' : 'Create Record'}
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Employee Directory Table */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-100/50 text-slate-500 border-b border-slate-200 uppercase font-bold text-[10px]">
                      <th className="px-5 py-3">Employee Details</th>
                      <th className="px-5 py-3">Department & Designation</th>
                      <th className="px-5 py-3">Contact</th>
                      <th className="px-5 py-3">Manager</th>
                      <th className="px-5 py-3">Status</th>
                      <th className="px-5 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {employees.map(emp => {
                      const mgr = employees.find(e => e.id === emp.managerId);
                      return (
                        <tr key={emp.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="px-5 py-3 flex items-center gap-3">
                            <img src={emp.profilePicture} alt={emp.name} className="w-9 h-9 rounded-full object-cover border border-slate-200" />
                            <div>
                              <span className="font-bold text-slate-900 block">{emp.name}</span>
                              <span className="font-mono text-[10px] text-slate-400">{emp.employeeId} • {emp.role.toUpperCase()}</span>
                            </div>
                          </td>
                          <td className="px-5 py-3">
                            <span className="font-semibold text-slate-700 block">{emp.designation}</span>
                            <span className="text-[10px] text-slate-500">{emp.department}</span>
                          </td>
                          <td className="px-5 py-3">
                            <div className="text-slate-800">{emp.email}</div>
                            <div className="text-[10px] text-slate-400 font-mono">{emp.phone}</div>
                          </td>
                          <td className="px-5 py-3 text-slate-600">
                            {mgr ? mgr.name : <span className="text-slate-400 italic">None Assigned</span>}
                          </td>
                          <td className="px-5 py-3">
                            <button
                              onClick={() => onUpdateEmployee(emp.id, { status: emp.status === 'active' ? 'disabled' : 'active' })}
                              title="Toggle Active/Disabled Status"
                              className={`px-2 py-0.5 rounded-full text-[9px] font-semibold transition ${
                                emp.status === 'active' 
                                  ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200 border border-emerald-200' 
                                  : 'bg-rose-100 text-rose-800 hover:bg-rose-200 border border-rose-200'
                              }`}
                            >
                              {emp.status.toUpperCase()}
                            </button>
                          </td>
                          <td className="px-5 py-3 text-right space-x-1.5 whitespace-nowrap">
                            <button
                              onClick={() => startEditEmployee(emp)}
                              className="text-indigo-600 hover:bg-indigo-50 px-2 py-1 rounded transition border border-transparent hover:border-indigo-200"
                            >
                              Edit Info
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Sub Tab: DEVICE BINDINGS */}
          {activeSubTab === 'bindings' && (
            <div className="space-y-4">
              <div className="bg-white p-4 rounded-xl border border-slate-200">
                <h3 className="font-bold text-slate-800 text-sm">Security Policy: Mobile Device Binding</h3>
                <p className="text-xs text-slate-500">Each employee is bound to a single verified device hardware hash. If they swap devices, administrative security approval is required to prevent attendance fraud and credential sharing.</p>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
                  <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider">Pending Device Authorization Requests ({deviceBindingRequests.filter(r => r.status === 'pending').length})</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-100/50 text-slate-500 border-b border-slate-200 uppercase font-bold text-[10px]">
                        <th className="px-5 py-3">Employee</th>
                        <th className="px-5 py-3">Current Registered Device</th>
                        <th className="px-5 py-3">Requested New Device</th>
                        <th className="px-5 py-3">Requested OS</th>
                        <th className="px-5 py-3">Request Date</th>
                        <th className="px-5 py-3">Status</th>
                        <th className="px-5 py-3 text-right">Authorize Decision</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {deviceBindingRequests.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="text-center py-8 text-slate-400">
                            No device binding requests in audit history.
                          </td>
                        </tr>
                      ) : (
                        deviceBindingRequests.map(req => {
                          const emp = employees.find(e => e.id === req.employeeId);
                          return (
                            <tr key={req.id} className="hover:bg-slate-50/50 transition-colors">
                              <td className="px-5 py-3 flex items-center gap-3">
                                <img src={emp?.profilePicture} alt={emp?.name} className="w-8 h-8 rounded-full object-cover border border-slate-200" />
                                <div>
                                  <span className="font-bold text-slate-900 block">{emp?.name}</span>
                                  <span className="font-mono text-[9px] text-slate-400">{emp?.employeeId}</span>
                                </div>
                              </td>
                              <td className="px-5 py-3 font-mono text-slate-600">
                                {req.currentDeviceName === "none" ? (
                                  <span className="text-slate-400 italic">No device bound yet</span>
                                ) : (
                                  `${req.currentDeviceName} (${req.currentDeviceId.substring(0, 8)}...)`
                                )}
                              </td>
                              <td className="px-5 py-3 font-mono text-slate-950 font-semibold flex items-center gap-1">
                                <Smartphone className="w-3.5 h-3.5 text-indigo-500" /> {req.requestedDeviceName}
                              </td>
                              <td className="px-5 py-3 font-mono text-slate-600">{req.requestedDeviceOS}</td>
                              <td className="px-5 py-3 text-slate-500">{new Date(req.createdAt).toLocaleDateString()}</td>
                              <td className="px-5 py-3">
                                <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                                  req.status === 'pending' ? 'bg-amber-100 text-amber-800 border border-amber-250' :
                                  req.status === 'approved' ? 'bg-emerald-100 text-emerald-800 border border-emerald-250' :
                                  'bg-rose-100 text-rose-800 border border-rose-250'
                                }`}>
                                  {req.status}
                                </span>
                              </td>
                              <td className="px-5 py-3 text-right space-x-1">
                                {req.status === 'pending' ? (
                                  <>
                                    <button
                                      onClick={() => onApproveRejectDevice(req.id, 'approve')}
                                      className="bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white px-2 py-1 rounded transition border border-emerald-300 font-semibold"
                                    >
                                      Approve Binding
                                    </button>
                                    <button
                                      onClick={() => onApproveRejectDevice(req.id, 'reject')}
                                      className="bg-rose-50 text-rose-700 hover:bg-rose-600 hover:text-white px-2 py-1 rounded transition border border-rose-300 font-semibold"
                                    >
                                      Deny
                                    </button>
                                  </>
                                ) : (
                                  <span className="text-slate-400 text-[10px]">Action completed</span>
                                )}
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Sub Tab: LEAVE APPROVALS */}
          {activeSubTab === 'leaves' && (
            <div className="space-y-4">
              <div className="bg-white p-4 rounded-xl border border-slate-200">
                <h3 className="font-bold text-slate-800 text-sm">Organization Leave Approval Board</h3>
                <p className="text-xs text-slate-500">View and resolve staff leave requests. Approvals automatically inject "Leave" days into their calendar records.</p>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
                  <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider">Leave Applications ({leaveRequests.length})</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-100/50 text-slate-500 border-b border-slate-200 uppercase font-bold text-[10px]">
                        <th className="px-5 py-3">Employee</th>
                        <th className="px-5 py-3">Leave Type</th>
                        <th className="px-5 py-3">Dates & Count</th>
                        <th className="px-5 py-3">Reason</th>
                        <th className="px-5 py-3">Attachment</th>
                        <th className="px-5 py-3">Status Badges</th>
                        <th className="px-5 py-3 text-right">Approve Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {leaveRequests.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="text-center py-8 text-slate-400">
                            No leave applications submitted.
                          </td>
                        </tr>
                      ) : (
                        leaveRequests.map(leave => {
                          const emp = employees.find(e => e.id === leave.employeeId);
                          return (
                            <tr key={leave.id} className="hover:bg-slate-50/50 transition-colors">
                              <td className="px-5 py-3 flex items-center gap-3">
                                <img src={emp?.profilePicture} alt={emp?.name} className="w-8 h-8 rounded-full object-cover border border-slate-200" />
                                <div>
                                  <span className="font-bold text-slate-900 block">{emp?.name}</span>
                                  <span className="font-mono text-[9px] text-slate-400">{emp?.employeeId} • {emp?.department}</span>
                                </div>
                              </td>
                              <td className="px-5 py-3">
                                <span className="font-semibold text-slate-800">{leave.leaveType} Leave</span>
                              </td>
                              <td className="px-5 py-3">
                                <div className="font-mono text-slate-700 font-semibold">{leave.startDate} to {leave.endDate}</div>
                                <div className="text-[10px] text-slate-500 font-sans">{leave.numberOfDays} Work Day(s)</div>
                              </td>
                              <td className="px-5 py-3">
                                <p className="max-w-[180px] text-slate-600 truncate" title={leave.reason}>{leave.reason}</p>
                              </td>
                              <td className="px-5 py-3 font-mono text-[10px] text-blue-600 hover:underline">
                                {leave.attachment ? (
                                  <span className="flex items-center gap-1 cursor-pointer"><FileText className="w-3.5 h-3.5" /> {leave.attachment}</span>
                                ) : (
                                  <span className="text-slate-400 italic">None attached</span>
                                )}
                              </td>
                              <td className="px-5 py-3 space-y-1">
                                <div className="flex gap-1">
                                  <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold ${
                                    leave.managerApproval === 'approved' ? 'bg-emerald-100 text-emerald-800 border' :
                                    leave.managerApproval === 'rejected' ? 'bg-rose-100 text-rose-800 border' : 'bg-slate-100 text-slate-500 border'
                                  }`}>
                                    Mgr: {leave.managerApproval.toUpperCase()}
                                  </span>
                                  <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold ${
                                    leave.adminApproval === 'approved' ? 'bg-emerald-100 text-emerald-800 border' :
                                    leave.adminApproval === 'rejected' ? 'bg-rose-100 text-rose-800 border' : 'bg-slate-100 text-slate-500 border'
                                  }`}>
                                    Admin: {leave.adminApproval.toUpperCase()}
                                  </span>
                                </div>
                                <div className="text-slate-800 font-bold text-[10px]">
                                  Final: <span className={
                                    leave.status === 'approved' ? 'text-emerald-600' :
                                    leave.status === 'rejected' ? 'text-rose-600' : 'text-amber-600 animate-pulse'
                                  }>{leave.status.toUpperCase()}</span>
                                </div>
                              </td>
                              <td className="px-5 py-3 text-right space-x-1.5 whitespace-nowrap">
                                {leave.status === 'pending' ? (
                                  <>
                                    <button
                                      onClick={() => onApproveRejectLeave(leave.id, 'approve')}
                                      className="bg-emerald-600 text-white hover:bg-emerald-700 px-2.5 py-1 rounded-lg transition text-[10px] font-bold"
                                    >
                                      Approve
                                    </button>
                                    <button
                                      onClick={() => onApproveRejectLeave(leave.id, 'reject')}
                                      className="bg-rose-600 text-white hover:bg-rose-700 px-2.5 py-1 rounded-lg transition text-[10px] font-bold"
                                    >
                                      Reject
                                    </button>
                                  </>
                                ) : (
                                  <span className="text-slate-400 text-[10px]">Decision completed</span>
                                )}
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Sub Tab: REGULARIZATIONS */}
          {activeSubTab === 'regularizations' && (
            <div className="space-y-4">
              <div className="bg-white p-4 rounded-xl border border-slate-200">
                <h3 className="font-bold text-slate-800 text-sm">Missed Attendance Regularization Center</h3>
                <p className="text-xs text-slate-500">Employees submit regularization requests if they forgot to Time In or Out. Approving updates their history automatically to "Present".</p>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
                  <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider">Attendance Correction Claims ({regularizationRequests.length})</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-100/50 text-slate-500 border-b border-slate-200 uppercase font-bold text-[10px]">
                        <th className="px-5 py-3">Employee</th>
                        <th className="px-5 py-3">Claim Date</th>
                        <th className="px-5 py-3">Correct Times</th>
                        <th className="px-5 py-3">Reason / Justification</th>
                        <th className="px-5 py-3">Status</th>
                        <th className="px-5 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {regularizationRequests.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="text-center py-8 text-slate-400">
                            No regularization requests pending.
                          </td>
                        </tr>
                      ) : (
                        regularizationRequests.map(reg => {
                          const emp = employees.find(e => e.id === reg.employeeId);
                          return (
                            <tr key={reg.id} className="hover:bg-slate-50/50 transition-colors">
                              <td className="px-5 py-3 flex items-center gap-3">
                                <img src={emp?.profilePicture} alt={emp?.name} className="w-8 h-8 rounded-full object-cover border border-slate-200" />
                                <div>
                                  <span className="font-bold text-slate-900 block">{emp?.name}</span>
                                  <span className="font-mono text-[9px] text-slate-400">{emp?.employeeId}</span>
                                </div>
                              </td>
                              <td className="px-5 py-3 font-mono text-slate-800 font-semibold">{reg.date}</td>
                              <td className="px-5 py-3 font-mono text-slate-600">
                                <div>In: <span className="font-bold text-slate-900">{reg.timeIn}</span></div>
                                <div>Out: <span className="font-bold text-slate-900">{reg.timeOut}</span></div>
                              </td>
                              <td className="px-5 py-3 max-w-xs text-slate-600 italic">"{reg.reason}"</td>
                              <td className="px-5 py-3">
                                <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                                  reg.status === 'pending' ? 'bg-amber-100 text-amber-800 border' :
                                  reg.status === 'approved' ? 'bg-emerald-100 text-emerald-800 border' :
                                  'bg-rose-100 text-rose-800 border'
                                }`}>
                                  {reg.status}
                                </span>
                              </td>
                              <td className="px-5 py-3 text-right space-x-1">
                                {reg.status === 'pending' ? (
                                  <>
                                    <button
                                      onClick={() => onApproveRejectRegularization(reg.id, 'approve')}
                                      className="bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white px-2 py-1 rounded transition border border-emerald-300 font-semibold"
                                    >
                                      Approve Correction
                                    </button>
                                    <button
                                      onClick={() => onApproveRejectRegularization(reg.id, 'reject')}
                                      className="bg-rose-50 text-rose-700 hover:bg-rose-600 hover:text-white px-2 py-1 rounded transition border border-rose-300 font-semibold"
                                    >
                                      Deny
                                    </button>
                                  </>
                                ) : (
                                  <span className="text-slate-400 text-[10px]">Resolved</span>
                                )}
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Sub Tab: GEOFENCE SETTINGS */}
          {activeSubTab === 'settings' && (
            <div className="space-y-6">
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-6">
                <div>
                  <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                    <Settings className="w-5 h-5 text-blue-600" /> Geofence, Clock Thresholds & Security Protocols
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">Configure global verification boundaries and rule parameters enforced securely during employee mobile Clock In/Out transactions.</p>
                </div>

                <form onSubmit={handleUpdateSettingsLocal} className="grid grid-cols-2 gap-6 text-xs text-slate-700">
                  <div className="space-y-4">
                    <h4 className="font-bold text-slate-800 text-xs border-b pb-1">1. GPS Location Coordinates (HQ Geofence)</h4>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block mb-1 font-semibold text-slate-600">HQ Office Latitude *</label>
                        <input
                          required
                          type="number"
                          step="any"
                          value={settLat}
                          onChange={e => setSettLat(Number(e.target.value))}
                          className="w-full border rounded-lg px-3 py-2 bg-white font-mono text-xs"
                        />
                      </div>
                      <div>
                        <label className="block mb-1 font-semibold text-slate-600">HQ Office Longitude *</label>
                        <input
                          required
                          type="number"
                          step="any"
                          value={settLng}
                          onChange={e => setSettLng(Number(e.target.value))}
                          className="w-full border rounded-lg px-3 py-2 bg-white font-mono text-xs"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block mb-1 font-semibold text-slate-600">Allowed Geofencing Radius (Meters) *</label>
                      <input
                        required
                        type="number"
                        value={settRadius}
                        onChange={e => setSettRadius(Number(e.target.value))}
                        className="w-full border rounded-lg px-3 py-2 bg-white font-semibold text-xs"
                      />
                      <span className="text-[10px] text-slate-400 block mt-1">Employees cannot clock in/out outside this circular meters radius. Standard recommended default is 100-200m.</span>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h4 className="font-bold text-slate-800 text-xs border-b pb-1">2. Attendance Policy & Security Factors</h4>
                    
                    <div>
                      <label className="block mb-1 font-semibold text-slate-600">Late Arrival Threshold (Daily HH:MM) *</label>
                      <input
                        required
                        type="text"
                        pattern="^([01]\d|2[0-3]):([0-5]\d)$"
                        placeholder="09:00"
                        value={settLate}
                        onChange={e => setSettLate(e.target.value)}
                        className="w-full border rounded-lg px-3 py-2 bg-white font-mono font-bold text-xs"
                      />
                      <span className="text-[10px] text-slate-400 block mt-1">Check-ins logged past this hour (e.g. 09:00) automatically tag as 'LATE' in reports.</span>
                    </div>

                    <div className="bg-slate-50 p-4 rounded-lg border space-y-3 mt-2">
                      <div className="flex items-center justify-between">
                        <div>
                          <label className="font-bold text-slate-800 block">Mandatory Live Selfie Verification</label>
                          <span className="text-[10px] text-slate-400">Captures a live selfie photo audit during both Time In & Out.</span>
                        </div>
                        <input
                          type="checkbox"
                          checked={settSelfie}
                          onChange={e => setSettSelfie(e.target.checked)}
                          className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500 cursor-pointer"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="col-span-2 border-t pt-4 flex justify-end gap-2">
                    <button
                      type="submit"
                      className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-6 py-2.5 rounded-xl transition shadow-md"
                    >
                      Save Secure Policy Settings
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Sub Tab: AUDIT TRAIL LOGS */}
          {activeSubTab === 'audit' && (
            <div className="space-y-4">
              <div className="bg-white p-4 rounded-xl border border-slate-200">
                <h3 className="font-bold text-slate-800 text-sm">System Compliance Security Audit Trail</h3>
                <p className="text-xs text-slate-500">Un-editable record history of employee actions, captured locations, hardware bindings, and network specifications for regulatory audit.</p>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden text-xs">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-100 text-slate-600 border-b border-slate-200 uppercase font-bold text-[9px] font-mono">
                      <th className="px-4 py-3">Event Date</th>
                      <th className="px-4 py-3">Employee</th>
                      <th className="px-4 py-3">Action Type</th>
                      <th className="px-4 py-3">Verified Coordinates</th>
                      <th className="px-4 py-3">Location Address</th>
                      <th className="px-4 py-3">Client Device Identifier</th>
                      <th className="px-4 py-3 font-mono">IP Address</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono text-[11px] text-slate-700">
                    {attendanceRecords.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="text-center py-6 text-slate-400 font-sans text-xs">
                          No audit trail entries currently present.
                        </td>
                      </tr>
                    ) : (
                      attendanceRecords.map(rec => {
                        const emp = employees.find(e => e.id === rec.employeeId);
                        return (
                          <React.Fragment key={rec.id}>
                            {/* Time In Row */}
                            <tr className="hover:bg-slate-50/50">
                              <td className="px-4 py-2.5 text-slate-500 whitespace-nowrap">{rec.date} {rec.timeIn}</td>
                              <td className="px-4 py-2.5 font-bold font-sans text-slate-900">{emp?.name || 'Unknown'}</td>
                              <td className="px-4 py-2.5"><span className="text-emerald-600 font-bold">CLOCK IN</span></td>
                              <td className="px-4 py-2.5 text-slate-600">{rec.latIn.toFixed(6)}, {rec.lngIn.toFixed(6)}</td>
                              <td className="px-4 py-2.5 max-w-[150px] truncate text-slate-500 font-sans" title={rec.addressIn}>{rec.addressIn}</td>
                              <td className="px-4 py-2.5 text-slate-500 truncate max-w-[150px]" title={rec.deviceIn}>{rec.deviceIn}</td>
                              <td className="px-4 py-2.5 text-slate-500">{rec.ipIn}</td>
                            </tr>
                            {/* Time Out Row if exits */}
                            {rec.timeOut && (
                              <tr className="hover:bg-slate-50/50 border-t border-slate-50">
                                <td className="px-4 py-2.5 text-slate-500 whitespace-nowrap">{rec.date} {rec.timeOut}</td>
                                <td className="px-4 py-2.5 font-bold font-sans text-slate-900">{emp?.name || 'Unknown'}</td>
                                <td className="px-4 py-2.5"><span className="text-blue-600 font-bold">CLOCK OUT</span></td>
                                <td className="px-4 py-2.5 text-slate-600">{rec.latOut ? `${rec.latOut.toFixed(6)}, ${rec.lngOut?.toFixed(6)}` : '--'}</td>
                                <td className="px-4 py-2.5 max-w-[150px] truncate text-slate-500 font-sans" title={rec.addressOut || ''}>{rec.addressOut || '--'}</td>
                                <td className="px-4 py-2.5 text-slate-500 truncate max-w-[150px]" title={rec.deviceOut || ''}>{rec.deviceOut || '--'}</td>
                                <td className="px-4 py-2.5 text-slate-500">{rec.ipOut || '--'}</td>
                              </tr>
                            )}
                          </React.Fragment>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
