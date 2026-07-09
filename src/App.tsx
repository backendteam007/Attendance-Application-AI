/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Employee, 
  AttendanceRecord, 
  LeaveRequest, 
  RegularizationRequest, 
  DeviceBindingRequest, 
  SystemSettings, 
  Notification, 
  ApiLog 
} from './types';
import MobileSimulator from './components/MobileSimulator';
import AdminPortal from './components/AdminPortal';
import ApiConsole from './components/ApiConsole';
import { 
  Smartphone, 
  LayoutDashboard, 
  Terminal, 
  RefreshCw, 
  AlertCircle, 
  Database,
  Wifi,
  MapPin,
  Lock,
  Cpu
} from 'lucide-react';

export default function App() {
  // Navigation: 'mobile' | 'admin' | 'api'
  const [activeTab, setActiveTab] = useState<'mobile' | 'admin' | 'api'>('mobile');
  
  // Real Server State synced via REST APIs
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [regularizationRequests, setRegularizationRequests] = useState<RegularizationRequest[]>([]);
  const [deviceBindingRequests, setDeviceBindingRequests] = useState<DeviceBindingRequest[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [systemSettings, setSystemSettings] = useState<SystemSettings | null>(null);
  
  // API console logs
  const [apiLogs, setApiLogs] = useState<ApiLog[]>([]);
  
  // Loading & status states
  const [isLoading, setIsLoading] = useState(true);
  const [isServerOnline, setIsServerOnline] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  // Sync state helper
  const syncStateAndLogs = async () => {
    try {
      const [stateRes, logsRes] = await Promise.all([
        fetch('/api/state'),
        fetch('/api/logs')
      ]);

      if (!stateRes.ok || !logsRes.ok) {
        throw new Error("HTTP response was not OK");
      }

      const stateData = await stateRes.json();
      const logsData = await logsRes.json();

      setEmployees(stateData.employees);
      setAttendanceRecords(stateData.attendanceRecords);
      setLeaveRequests(stateData.leaveRequests);
      setRegularizationRequests(stateData.regularizationRequests);
      setDeviceBindingRequests(stateData.deviceBindingRequests);
      setNotifications(stateData.notifications);
      setSystemSettings(stateData.systemSettings);
      
      setApiLogs(logsData.logs);
      setIsServerOnline(true);
      setServerError(null);
    } catch (err: any) {
      console.error("State Sync Failure:", err);
      setIsServerOnline(false);
      setServerError("Connecting to full-stack Express service container... Please make sure port 3000 is active.");
    } finally {
      setIsLoading(false);
    }
  };

  // Run initial state synchronization
  useEffect(() => {
    syncStateAndLogs();
    // Poll logs and state every 6 seconds to keep screens perfectly aligned in real-time
    const interval = setInterval(syncStateAndLogs, 6000);
    return () => clearInterval(interval);
  }, []);

  // REST API Actions mapped directly to Laravel equivalent routes
  
  const handleLoginApi = async (payload: any) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      await syncStateAndLogs();
      if (!res.ok) {
        return { error: data.error, code: data.code, requestId: data.requestId };
      }
      return data;
    } catch (err) {
      return { error: "Network authentication error" };
    }
  };

  const handleClockInApi = async (payload: any) => {
    try {
      const res = await fetch('/api/attendance/clock-in', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      await syncStateAndLogs();
      if (!res.ok) {
        return { error: data.error };
      }
      return data;
    } catch (err) {
      return { error: "GPS Check in transaction failure" };
    }
  };

  const handleClockOutApi = async (payload: any) => {
    try {
      const res = await fetch('/api/attendance/clock-out', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      await syncStateAndLogs();
      if (!res.ok) {
        return { error: data.error };
      }
      return data;
    } catch (err) {
      return { error: "GPS Check out transaction failure" };
    }
  };

  const handleSubmitLeaveApi = async (payload: any) => {
    try {
      const res = await fetch('/api/leaves', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      await syncStateAndLogs();
      return data;
    } catch (err) {
      return { error: "Error submitting leave application" };
    }
  };

  const handleSubmitRegularizationApi = async (payload: any) => {
    try {
      const res = await fetch('/api/regularization', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      await syncStateAndLogs();
      return data;
    } catch (err) {
      return { error: "Error submitting regularization correction" };
    }
  };

  const handleRegisterDeviceApi = async (payload: any) => {
    try {
      const res = await fetch('/api/auth/register-device', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      await syncStateAndLogs();
      return data;
    } catch (err) {
      return { error: "Device binding request registration failure" };
    }
  };

  const handleMarkNotifReadApi = async (empId: string) => {
    try {
      await fetch('/api/notifications/read', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ employeeId: empId })
      });
      await syncStateAndLogs();
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateSettingsApi = async (settings: Partial<SystemSettings>) => {
    try {
      await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings)
      });
      await syncStateAndLogs();
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateEmployeeApi = async (empData: any) => {
    try {
      const res = await fetch('/api/admin/employees', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(empData)
      });
      if (!res.ok) {
        const errData = await res.json();
        alert(errData.error || "Failed to create employee");
      }
      await syncStateAndLogs();
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateEmployeeApi = async (id: string, empData: any) => {
    try {
      const res = await fetch(`/api/admin/employees/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(empData)
      });
      await syncStateAndLogs();
    } catch (err) {
      console.error(err);
    }
  };

  const handleApproveRejectLeaveApi = async (id: string, action: 'approve' | 'reject') => {
    try {
      const res = await fetch(`/api/leaves/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ approverId: "emp_admin", action })
      });
      await syncStateAndLogs();
    } catch (err) {
      console.error(err);
    }
  };

  const handleApproveRejectRegularizationApi = async (id: string, action: 'approve' | 'reject') => {
    try {
      const res = await fetch(`/api/regularization/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ approverId: "emp_admin", action })
      });
      await syncStateAndLogs();
    } catch (err) {
      console.error(err);
    }
  };

  const handleApproveRejectDeviceApi = async (id: string, action: 'approve' | 'reject') => {
    try {
      const res = await fetch(`/api/admin/device-bindings/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action })
      });
      await syncStateAndLogs();
    } catch (err) {
      console.error(err);
    }
  };

  const handleClearLogsApi = async () => {
    try {
      await fetch('/api/logs/clear', { method: 'POST' });
      await syncStateAndLogs();
    } catch (err) {
      console.error(err);
    }
  };

  const handleResetSystemApi = async () => {
    if (confirm("Are you sure you want to reset all employee, attendance records, leaves, and configurations to original seed states?")) {
      try {
        await fetch('/api/reset', { method: 'POST' });
        await syncStateAndLogs();
        alert("Database successfully re-seeded!");
      } catch (err) {
        alert("Reset failed.");
      }
    }
  };

  if (isLoading && !systemSettings) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center text-white gap-4 font-sans text-xs">
        <RefreshCw className="w-8 h-8 animate-spin text-blue-500" />
        <p className="font-semibold text-slate-300">Synchronizing secure clock-in database state...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-800 flex flex-col font-sans select-none overflow-x-hidden relative">
      
      {/* Absolute Geometric Grid Pattern Background overlay */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none z-0">
        <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="1"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      {/* Dynamic Master Header */}
      <header className="bg-[#0F172A] border-b border-slate-800 px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-4 select-none shrink-0 text-white shadow-xl z-10 relative">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-600 p-2.5 rounded-xl border border-indigo-500/30 text-white flex items-center justify-center shadow-lg">
            <Cpu className="w-5 h-5" />
          </div>
          <div className="text-left">
            <h1 className="text-base font-black tracking-tight uppercase flex items-center gap-1.5 font-display">
              Chronos <span className="bg-indigo-500/20 text-indigo-400 font-mono text-[10px] font-bold px-1.5 py-0.5 rounded border border-indigo-500/30">MOBILE FULL-STACK</span>
            </h1>
            <p className="text-[11px] text-slate-400 font-medium">GPS Geofencing, Device-Binding, Leave approvals & Audit logs</p>
          </div>
        </div>

        {/* Tab switcher */}
        <div className="bg-[#1E293B] p-1 rounded-xl border border-slate-800 flex shadow-inner">
          <button
            onClick={() => setActiveTab('mobile')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all flex items-center gap-2 ${
              activeTab === 'mobile' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Smartphone className="w-4 h-4" /> Employee Mobile App
          </button>
          <button
            onClick={() => setActiveTab('admin')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all flex items-center gap-2 ${
              activeTab === 'admin' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            <LayoutDashboard className="w-4 h-4" /> HR Admin Portal
          </button>
          <button
            onClick={() => setActiveTab('api')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all flex items-center gap-2 ${
              activeTab === 'api' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Terminal className="w-4 h-4" /> REST API Console
          </button>
        </div>

        {/* Server Connection Status indicators */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 bg-slate-950/80 px-3 py-1.5 rounded-lg border border-slate-800">
            <Wifi className={`w-3.5 h-3.5 ${isServerOnline ? 'text-emerald-400 animate-pulse' : 'text-rose-500'}`} />
            <span className="font-mono text-[10px] text-slate-300">
              {isServerOnline ? 'API SERVER ACTIVE' : 'API DISCONNECTED'}
            </span>
          </div>
          
          <button
            onClick={handleResetSystemApi}
            className="bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-[10px] font-bold px-3 py-1.5 rounded-lg transition border border-slate-700 cursor-pointer"
          >
            Reset Database
          </button>
        </div>
      </header>

      {/* Connection Failure banner */}
      {serverError && (
        <div className="bg-rose-900/30 text-rose-200 border-b border-rose-900/50 px-6 py-2.5 flex items-center gap-2 text-xs font-semibold justify-center z-10 relative">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
          <span>{serverError}</span>
        </div>
      )}

      {/* Main Workspace Body Content */}
      <main className="flex-1 p-6 lg:p-8 select-none z-10 relative">
        
        {activeTab === 'mobile' && systemSettings && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Guide Card Column */}
            <div className="lg:col-span-4 bg-white border border-slate-200 text-slate-600 p-6 rounded-3xl shadow-sm text-left space-y-5">
              <div>
                <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3 font-display">
                  <Database className="w-4.5 h-4.5 text-indigo-600" /> Employee Simulation Guide
                </h3>
                <p className="text-[11px] text-slate-500 mt-2 leading-relaxed">This module represents the organization's GPS-enabled mobile application (built using React Native ecosystem interacting with secure Laravel REST APIs).</p>
              </div>

              <div className="space-y-4 text-[11.5px] leading-relaxed">
                <div className="bg-[#F8FAFC] p-4 rounded-2xl border border-slate-100 space-y-2">
                  <span className="font-bold text-indigo-600 block text-[10px] uppercase tracking-wider">🚨 TEST SCENARIO: Geofencing Radius Check</span>
                  <p className="text-slate-600">1. Select <span className="font-semibold text-slate-800">Alex's Approved S24</span> device profile on the left diagnostic panel.</p>
                  <p className="text-slate-600">2. Set Mock GPS position slider to <span className="text-amber-600 font-semibold">"Out Bounds" (350m away)</span>.</p>
                  <p className="text-slate-600">3. Tap <span className="font-bold text-slate-850">Time Clock</span> inside the mobile app simulator and press <span className="text-emerald-600 font-semibold">CLOCK IN</span>. The server will reject the check-in for being outside the headquarters' <span className="font-bold text-slate-900">{systemSettings.allowedRadiusMeters} meters</span> radius limit!</p>
                  <p className="text-slate-600">4. Toggle back to <span className="text-emerald-600 font-semibold">"At Office"</span> to pass.</p>
                </div>

                <div className="bg-[#F8FAFC] p-4 rounded-2xl border border-slate-100 space-y-2">
                  <span className="font-bold text-emerald-600 block text-[10px] uppercase tracking-wider">🔒 TEST SCENARIO: Device Binding Policy</span>
                  <p className="text-slate-600">1. Inside the mobile, logout or click Exit.</p>
                  <p className="text-slate-600">2. Select <span className="font-semibold text-slate-800">"Unauthorized OnePlus 12"</span> profile on the diagnostics.</p>
                  <p className="text-slate-600">3. Attempt login as Alex Rivera. The secure Sanctum authenticator blocks your login, citing device mismatches and prompts you to request authorization.</p>
                  <p className="text-slate-600">4. Go to the <span className="font-bold text-slate-850">HR Admin Portal</span> tab to approve the binding!</p>
                </div>

                <div className="bg-[#F8FAFC] p-4 rounded-2xl border border-slate-100 space-y-2">
                  <span className="font-bold text-amber-600 block text-[10px] uppercase tracking-wider">🛡️ TEST SCENARIO: Sandbox Safety Checks</span>
                  <p className="text-slate-600">Toggle <span className="font-semibold text-slate-800">Device is Rooted</span> or <span className="font-semibold text-slate-800">Mock GPS App Active</span> inside diagnostics and see real-time security restrictions in action during clock-in!</p>
                </div>
              </div>
            </div>

            {/* Mobile Simulator Column */}
            <div className="lg:col-span-8">
              <MobileSimulator 
                employees={employees}
                attendanceRecords={attendanceRecords}
                leaveRequests={leaveRequests}
                regularizationRequests={regularizationRequests}
                systemSettings={systemSettings}
                notifications={notifications}
                onLogin={handleLoginApi}
                onClockIn={handleClockInApi}
                onClockOut={handleClockOutApi}
                onSubmitLeave={handleSubmitLeaveApi}
                onSubmitRegularization={handleSubmitRegularizationApi}
                onRegisterDevice={handleRegisterDeviceApi}
                onMarkNotifRead={handleMarkNotifReadApi}
                onRefresh={syncStateAndLogs}
              />
            </div>
          </div>
        )}

        {activeTab === 'admin' && systemSettings && (
          <AdminPortal 
            employees={employees}
            attendanceRecords={attendanceRecords}
            leaveRequests={leaveRequests}
            regularizationRequests={regularizationRequests}
            deviceBindingRequests={deviceBindingRequests}
            systemSettings={systemSettings}
            currentUserId="emp_admin"
            onUpdateSettings={handleUpdateSettingsApi}
            onCreateEmployee={handleCreateEmployeeApi}
            onUpdateEmployee={handleUpdateEmployeeApi}
            onApproveRejectLeave={handleApproveRejectLeaveApi}
            onApproveRejectRegularization={handleApproveRejectRegularizationApi}
            onApproveRejectDevice={handleApproveRejectDeviceApi}
          />
        )}

        {activeTab === 'api' && (
          <ApiConsole 
            logs={apiLogs}
            onClearLogs={handleClearLogsApi}
            onRefresh={syncStateAndLogs}
          />
        )}

      </main>

      {/* Master Footer */}
      <footer className="bg-[#0F172A] border-t border-slate-800 py-4 px-6 text-center text-slate-400 text-[11px] shrink-0 font-medium z-10 relative">
        <span>Attendance Verification Suite • Real Geolocation Verification • Secured with Laravel 12 Sanctum Architecture Simulation</span>
      </footer>

    </div>
  );
}
