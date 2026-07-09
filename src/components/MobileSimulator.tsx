/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Employee, 
  AttendanceRecord, 
  LeaveRequest, 
  RegularizationRequest, 
  SystemSettings,
  Notification 
} from '../types';
import { 
  Smartphone, 
  MapPin, 
  ShieldAlert, 
  Camera, 
  Wifi, 
  Battery, 
  LogOut, 
  Clock, 
  Calendar, 
  FileText, 
  User, 
  MapPinOff, 
  AlertTriangle,
  Upload,
  UserCheck,
  CheckCircle,
  Bell,
  RefreshCw,
  X,
  Lock,
  ChevronRight
} from 'lucide-react';

interface MobileSimulatorProps {
  employees: Employee[];
  attendanceRecords: AttendanceRecord[];
  leaveRequests: LeaveRequest[];
  regularizationRequests: RegularizationRequest[];
  systemSettings: SystemSettings;
  notifications: Notification[];
  onLogin: (payload: any) => Promise<any>;
  onClockIn: (payload: any) => Promise<any>;
  onClockOut: (payload: any) => Promise<any>;
  onSubmitLeave: (payload: any) => Promise<any>;
  onSubmitRegularization: (payload: any) => Promise<any>;
  onRegisterDevice: (payload: any) => Promise<any>;
  onMarkNotifRead: (empId: string) => Promise<void>;
  onRefresh: () => void;
}

export default function MobileSimulator({
  employees,
  attendanceRecords,
  leaveRequests,
  regularizationRequests,
  systemSettings,
  notifications,
  onLogin,
  onClockIn,
  onClockOut,
  onSubmitLeave,
  onSubmitRegularization,
  onRegisterDevice,
  onMarkNotifRead,
  onRefresh
}: MobileSimulatorProps) {
  // Current Session States
  const [currentUser, setCurrentUser] = useState<Employee | null>(null);
  const [authToken, setAuthToken] = useState<string | null>(null);
  
  // Login input states
  const [emailInput, setEmailInput] = useState('employee@company.com');
  const [passwordInput, setPasswordInput] = useState('password');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [isBindingPrompt, setIsBindingPrompt] = useState(false);
  const [bindingInfo, setBindingInfo] = useState<any>(null);

  // Active Screen: 'home' | 'clock' | 'leave' | 'regularize' | 'calendar' | 'profile' | 'notifications'
  const [activeScreen, setActiveScreen] = useState<'home' | 'clock' | 'leave' | 'regularize' | 'calendar' | 'profile' | 'notifications'>('home');

  // Interactive Diagnostic/Mocker Tray States
  const [mockGPSOn, setMockGPSOn] = useState(true);
  const [mockGPSLocation, setMockGPSLocation] = useState<'office' | 'out_bounds' | 'client'>('office');
  const [mockLat, setMockLat] = useState(systemSettings.officeLat);
  const [mockLng, setMockLng] = useState(systemSettings.officeLng);
  const [mockAddress, setMockAddress] = useState('123 Main St, San Francisco, CA 94102');
  const [mockRooted, setMockRooted] = useState(false);
  const [mockFakeLocationApp, setMockFakeLocationApp] = useState(false);
  
  // Selected Simulated Hardware profile
  const [selectedDeviceProfile, setSelectedDeviceProfile] = useState<'alex_phone' | 'jane_phone' | 'manager_phone' | 'foreign_phone'>('alex_phone');
  const [simDeviceId, setSimDeviceId] = useState('dev_alex_phone');
  const [simDeviceName, setSimDeviceName] = useState('Samsung Galaxy S24');
  const [simDeviceOS, setSimDeviceOS] = useState('Android 14');

  // Selfie capture states
  const [selfiePhoto, setSelfiePhoto] = useState<string | null>(null);
  const [capturingSelfie, setCapturingSelfie] = useState(false);

  // Form input states (Leave)
  const [leaveType, setLeaveType] = useState<'Annual' | 'Sick' | 'Casual' | 'Emergency' | 'Half Day' | 'WFH'>('Annual');
  const [leaveStart, setLeaveStart] = useState('');
  const [leaveEnd, setLeaveEnd] = useState('');
  const [leaveReason, setLeaveReason] = useState('');
  const [leaveAttachment, setLeaveAttachment] = useState<string | null>(null);
  const [leaveSuccessMsg, setLeaveSuccessMsg] = useState<string | null>(null);

  // Form input states (Regularization)
  const [regDate, setRegDate] = useState('');
  const [regIn, setRegIn] = useState('09:00');
  const [regOut, setRegOut] = useState('17:00');
  const [regReason, setRegReason] = useState('');
  const [regSuccessMsg, setRegSuccessMsg] = useState<string | null>(null);

  // Profile fields local edits
  const [profPhone, setProfPhone] = useState('');
  const [profEmergency, setProfEmergency] = useState('');
  const [profSuccessMsg, setProfSuccessMsg] = useState<string | null>(null);

  // Calendar selected day
  const [selectedCalendarDay, setSelectedCalendarDay] = useState<string | null>(null);

  // Clock widget tick
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Sync GPS Coordinates based on Mocker Select
  useEffect(() => {
    if (mockGPSLocation === 'office') {
      setMockLat(systemSettings.officeLat);
      setMockLng(systemSettings.officeLng);
      setMockAddress('Global HQ, Geofenced Corporate Site');
    } else if (mockGPSLocation === 'out_bounds') {
      // Shifting slightly away (~350 meters)
      setMockLat(systemSettings.officeLat + 0.0031);
      setMockLng(systemSettings.officeLng + 0.0031);
      setMockAddress('Oak Street Cafe, San Francisco (Out of Bounds)');
    } else if (mockGPSLocation === 'client') {
      // Shifting far (~1.5 km away)
      setMockLat(systemSettings.officeLat + 0.015);
      setMockLng(systemSettings.officeLng - 0.015);
      setMockAddress('Infinite Loop Client Campus, Sunnyvale CA');
    }
  }, [mockGPSLocation, systemSettings.officeLat, systemSettings.officeLng]);

  // Sync Device profile details based on selected mock device
  useEffect(() => {
    if (selectedDeviceProfile === 'alex_phone') {
      setSimDeviceId('dev_alex_phone');
      setSimDeviceName('Samsung Galaxy S24');
      setSimDeviceOS('Android 14');
    } else if (selectedDeviceProfile === 'jane_phone') {
      setSimDeviceId('dev_jane_approved');
      setSimDeviceName('iPhone 14');
      setSimDeviceOS('iOS 16.5');
    } else if (selectedDeviceProfile === 'manager_phone') {
      setSimDeviceId('dev_manager');
      setSimDeviceName('Google Pixel 8');
      setSimDeviceOS('Android 14');
    } else if (selectedDeviceProfile === 'foreign_phone') {
      setSimDeviceId('unauthorized_stranger_hardware_id');
      setSimDeviceName('OnePlus 12');
      setSimDeviceOS('Android 14');
    }
  }, [selectedDeviceProfile]);

  // Profile local state hydration on log-in
  useEffect(() => {
    if (currentUser) {
      setProfPhone(currentUser.phone);
      setProfEmergency(currentUser.emergencyContact);
    }
  }, [currentUser]);

  // Helper: check today's status of logged in user
  const todayDateStr = new Date().toISOString().split('T')[0];
  const myTodayRecord = currentUser 
    ? attendanceRecords.find(r => r.employeeId === currentUser.id && r.date === todayDateStr)
    : null;

  // Actions
  const handleQuickLogin = (email: string) => {
    setEmailInput(email);
    setPasswordInput(email.split('@')[0] === 'admin' ? 'password' : email.split('@')[0]);
    setLoginError(null);
    setIsBindingPrompt(false);
  };

  const handleMobileLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setIsBindingPrompt(false);
    
    try {
      const res = await onLogin({
        email: emailInput,
        password: passwordInput,
        deviceId: simDeviceId,
        deviceName: simDeviceName,
        deviceOS: simDeviceOS
      });

      if (res.error) {
        setLoginError(res.error);
        if (res.code === "DEVICE_BINDING_CREATED" || res.code === "DEVICE_BINDING_PENDING") {
          setIsBindingPrompt(true);
          setBindingInfo({
            code: res.code,
            requestId: res.requestId,
            deviceName: simDeviceName
          });
        }
      } else {
        setCurrentUser(res.user);
        setAuthToken(res.token);
        setActiveScreen('home');
      }
    } catch (err: any) {
      setLoginError("Connection Failed. Backend server unreachable.");
    }
  };

  const handleManualRequestBinding = async () => {
    if (!currentUser) return;
    try {
      const res = await onRegisterDevice({
        employeeId: currentUser.id,
        deviceId: simDeviceId,
        deviceName: simDeviceName,
        deviceOS: simDeviceOS
      });
      alert("Binding request submitted successfully to HR!");
      setIsBindingPrompt(false);
    } catch (err) {
      alert("Failed to submit request.");
    }
  };

  const handleClockInAction = async () => {
    if (!currentUser) return;
    if (!mockGPSOn) {
      alert("Attendance Blocked: Your mobile device's GPS Location services are disabled!");
      return;
    }

    try {
      const res = await onClockIn({
        employeeId: currentUser.id,
        lat: mockLat,
        lng: mockLng,
        address: mockAddress,
        deviceId: simDeviceId,
        deviceName: simDeviceName,
        deviceOS: simDeviceOS,
        ipAddress: "192.168.1." + (Math.floor(Math.random() * 200) + 10),
        isRooted: mockRooted,
        isMockLocation: mockFakeLocationApp,
        selfieBase64: selfiePhoto
      });

      if (res.error) {
        alert(res.error);
      } else {
        alert("Clock In Successful! Recorded within Office HQ Geofence.");
        setSelfiePhoto(null);
        setActiveScreen('home');
      }
    } catch (err) {
      alert("Failed to clock in.");
    }
  };

  const handleClockOutAction = async () => {
    if (!currentUser) return;
    if (!mockGPSOn) {
      alert("Attendance Blocked: GPS disabled");
      return;
    }

    try {
      const res = await onClockOut({
        employeeId: currentUser.id,
        lat: mockLat,
        lng: mockLng,
        address: mockAddress,
        deviceId: simDeviceId,
        deviceName: simDeviceName,
        deviceOS: simDeviceOS,
        ipAddress: "192.168.1." + (Math.floor(Math.random() * 200) + 10),
        isRooted: mockRooted,
        isMockLocation: mockFakeLocationApp,
        selfieBase64: selfiePhoto
      });

      if (res.error) {
        alert(res.error);
      } else {
        alert("Clock Out Successful! Logged total working hours.");
        setSelfiePhoto(null);
        setActiveScreen('home');
      }
    } catch (err) {
      alert("Failed to clock out.");
    }
  };

  const handleLeaveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    if (!leaveStart || !leaveEnd || !leaveReason) {
      alert("Please complete all leave fields");
      return;
    }

    const start = new Date(leaveStart);
    const end = new Date(leaveEnd);
    if (end < start) {
      alert("End date cannot be prior to start date");
      return;
    }

    const diffTime = Math.abs(end.getTime() - start.getTime());
    const days = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

    try {
      const res = await onSubmitLeave({
        employeeId: currentUser.id,
        leaveType,
        startDate: leaveStart,
        endDate: leaveEnd,
        numberOfDays: days,
        reason: leaveReason,
        attachment: leaveAttachment || "medical_certificate_photo.jpg"
      });

      if (res.success) {
        setLeaveSuccessMsg(`Successfully submitted ${days}-day ${leaveType} leave application for manager approval!`);
        setLeaveStart('');
        setLeaveEnd('');
        setLeaveReason('');
        setLeaveAttachment(null);
        setTimeout(() => setLeaveSuccessMsg(null), 5000);
      }
    } catch (err) {
      alert("Failed to submit leave.");
    }
  };

  const handleRegularizationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    if (!regDate || !regIn || !regOut || !regReason) {
      alert("Please complete all regularization fields");
      return;
    }

    try {
      const res = await onSubmitRegularization({
        employeeId: currentUser.id,
        date: regDate,
        timeIn: regIn + ":00",
        timeOut: regOut + ":00",
        reason: regReason
      });

      if (res.success) {
        setRegSuccessMsg(`Attendance regularization correction submitted! Routed to manager.`);
        setRegDate('');
        setRegReason('');
        setTimeout(() => setRegSuccessMsg(null), 5000);
      }
    } catch (err) {
      alert("Failed to submit regularization.");
    }
  };

  const handleUpdateProfileLocal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    
    // Call custom hook or endpoint to merge profile details
    currentUser.phone = profPhone;
    currentUser.emergencyContact = profEmergency;
    setProfSuccessMsg("Profile phone and emergency contact updated successfully!");
    setTimeout(() => setProfSuccessMsg(null), 4000);
  };

  // Simulated Selfie Camera Avatar Selection
  const simulateSelfieCapture = (avatarIdx: number) => {
    const avatarUrls = [
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face", // woman selfie
      "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&h=150&fit=crop&crop=face", // man selfie
      "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face"  // alternative female selfie
    ];
    setSelfiePhoto(avatarUrls[avatarIdx]);
    setCapturingSelfie(false);
  };

  // Calendar render helpers
  const getDaysInCurrentMonth = () => {
    const d = new Date();
    const year = d.getFullYear();
    const month = d.getMonth();
    const date = new Date(year, month, 1);
    const days = [];
    while (date.getMonth() === month) {
      days.push(new Date(date));
      date.setDate(date.getDate() + 1);
    }
    return days;
  };

  const myNotifications = currentUser 
    ? notifications.filter(n => n.employeeId === currentUser.id)
    : [];

  const unreadCount = myNotifications.filter(n => !n.isRead).length;

  const handleReadNotifications = async () => {
    if (!currentUser) return;
    await onMarkNotifRead(currentUser.id);
  };

  return (
    <div className="flex gap-6 h-[calc(100vh-140px)] font-sans text-xs">
      
      {/* 1. Mock Hardware Control Tray (Diagnostics) */}
      <div className="w-80 bg-slate-100 border border-slate-200 rounded-2xl p-4 flex flex-col justify-between shrink-0 overflow-y-auto">
        <div className="space-y-4">
          <div className="border-b border-slate-200 pb-2">
            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-1.5 font-display">
              <Smartphone className="w-4 h-4 text-indigo-600 animate-pulse" /> Mobile Diagnostic Mocker
            </h3>
            <p className="text-[10px] text-slate-500">Tweak hardware inputs to test security policies & validations.</p>
          </div>

          {/* Device Profile Mock */}
          <div className="space-y-1">
            <label className="block font-semibold text-slate-700">Simulated Client Device Profile</label>
            <select
              value={selectedDeviceProfile}
              onChange={e => setSelectedDeviceProfile(e.target.value as any)}
              className="w-full border rounded-lg p-2 bg-white text-xs"
            >
              <option value="alex_phone">Alex's Approved S24 (Android)</option>
              <option value="jane_phone">Jane's Approved iPhone 14 (iOS)</option>
              <option value="manager_phone">Michael's Approved Pixel 8 (Android)</option>
              <option value="foreign_phone">Unauthorized OnePlus 12 (Blocked Device!)</option>
            </select>
            <div className="bg-slate-200/50 p-2 rounded text-[9px] font-mono text-slate-500 leading-tight">
              ID: {simDeviceId.substring(0, 16)}... <br />
              OS: {simDeviceOS} • Profile: {simDeviceName}
            </div>
          </div>

          {/* GPS Location Services Mock */}
          <div className="space-y-2 border-t pt-3">
            <div className="flex items-center justify-between">
              <label className="font-semibold text-slate-700 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-red-500" /> GPS Location Services
              </label>
              <button
                onClick={() => setMockGPSOn(!mockGPSOn)}
                className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                  mockGPSOn ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                }`}
              >
                {mockGPSOn ? 'ENABLED' : 'DISABLED'}
              </button>
            </div>

            <div className="space-y-1.5">
              <span className="block text-[10px] text-slate-500 font-semibold uppercase">MOCK GPS POSITION</span>
              <div className="grid grid-cols-3 gap-1">
                <button
                  onClick={() => setMockGPSLocation('office')}
                  className={`py-1 rounded font-semibold text-[10px] border transition ${
                    mockGPSLocation === 'office' ? 'bg-blue-600 text-white border-blue-600' : 'bg-white hover:bg-slate-200 border-slate-300'
                  }`}
                >
                  At Office
                </button>
                <button
                  onClick={() => setMockGPSLocation('out_bounds')}
                  className={`py-1 rounded font-semibold text-[10px] border transition ${
                    mockGPSLocation === 'out_bounds' ? 'bg-amber-600 text-white border-amber-600' : 'bg-white hover:bg-slate-200 border-slate-300'
                  }`}
                  title="350 meters away - Out of geofence bounds!"
                >
                  Out Bounds
                </button>
                <button
                  onClick={() => setMockGPSLocation('client')}
                  className={`py-1 rounded font-semibold text-[10px] border transition ${
                    mockGPSLocation === 'client' ? 'bg-rose-600 text-white border-rose-600' : 'bg-white hover:bg-slate-200 border-slate-300'
                  }`}
                  title="1.5 km away - Client location"
                >
                  Client Site
                </button>
              </div>
            </div>

            <div className="space-y-1 text-[10px] font-mono text-slate-500 bg-slate-200/50 p-2 rounded">
              <div>LAT: {mockLat.toFixed(6)}</div>
              <div>LNG: {mockLng.toFixed(6)}</div>
              <div className="truncate text-[9px]">ADDRESS: {mockAddress}</div>
            </div>
          </div>

          {/* Developer Hack Triggers (Faking Root & Mock apps) */}
          <div className="space-y-2 border-t pt-3">
            <span className="block font-semibold text-slate-700">Security Hack Simulators</span>
            
            <div className="flex items-center justify-between bg-white p-2 rounded-lg border">
              <div>
                <span className="font-semibold text-slate-700 block text-[11px]">Device is Rooted / Jailbroken</span>
                <span className="text-[9px] text-slate-400">Triggers jailbreak sandbox alarm</span>
              </div>
              <input
                type="checkbox"
                checked={mockRooted}
                onChange={e => setMockRooted(e.target.checked)}
                className="w-3.5 h-3.5 text-blue-600 cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between bg-white p-2 rounded-lg border">
              <div>
                <span className="font-semibold text-slate-700 block text-[11px]">Mock GPS App Active</span>
                <span className="text-[9px] text-slate-400">Fakes location via developer options</span>
              </div>
              <input
                type="checkbox"
                checked={mockFakeLocationApp}
                onChange={e => setMockFakeLocationApp(e.target.checked)}
                className="w-3.5 h-3.5 text-blue-600 cursor-pointer"
              />
            </div>
          </div>

          {/* Selfie Avatar picker */}
          {systemSettings.selfieRequired && (
            <div className="space-y-2 border-t pt-3">
              <span className="block font-semibold text-slate-700">Audit Facial Selfie Simulation</span>
              <p className="text-[9px] text-slate-400">Capture photo verification for audits. Tap an avatar below to mock capturing a selfie:</p>
              
              <div className="flex gap-2">
                <button 
                  onClick={() => simulateSelfieCapture(0)}
                  className={`p-1 border-2 rounded-xl bg-white ${selfiePhoto?.includes('544005313') ? 'border-emerald-500' : 'border-transparent'}`}
                >
                  <img src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=80&h=80&fit=crop&crop=face" className="w-8 h-8 rounded-lg object-cover" />
                </button>
                <button 
                  onClick={() => simulateSelfieCapture(1)}
                  className={`p-1 border-2 rounded-xl bg-white ${selfiePhoto?.includes('506794778') ? 'border-emerald-500' : 'border-transparent'}`}
                >
                  <img src="https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=80&h=80&fit=crop&crop=face" className="w-8 h-8 rounded-lg object-cover" />
                </button>
                <button 
                  onClick={() => simulateSelfieCapture(2)}
                  className={`p-1 border-2 rounded-xl bg-white ${selfiePhoto?.includes('438761681') ? 'border-emerald-500' : 'border-transparent'}`}
                >
                  <img src="https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=80&h=80&fit=crop&crop=face" className="w-8 h-8 rounded-lg object-cover" />
                </button>
                {selfiePhoto && (
                  <button 
                    onClick={() => setSelfiePhoto(null)}
                    className="p-1 border border-slate-300 hover:bg-slate-200 text-slate-600 rounded-xl bg-white text-[9px] font-bold"
                  >
                    Clear Selfie
                  </button>
                )}
              </div>
              {selfiePhoto ? (
                <div className="flex items-center gap-2 text-emerald-600 bg-emerald-50 border border-emerald-200 p-2 rounded-lg text-[10px]">
                  <CheckCircle className="w-4 h-4 shrink-0" />
                  <span>Live Selfie Cached. Verification checklist satisfied.</span>
                </div>
              ) : (
                <div className="text-amber-600 bg-amber-50 border border-amber-200 p-2 rounded-lg text-[10px] flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>No Selfie Captured yet. (Required to Time In/Out)</span>
                </div>
              )}
            </div>
          )}
        </div>

        <button
          onClick={onRefresh}
          className="mt-4 w-full border border-slate-300 hover:bg-slate-200 text-slate-700 bg-white p-2 rounded-xl font-bold transition flex items-center justify-center gap-1.5 shrink-0"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Sync Live Backend State
        </button>
      </div>

      {/* 2. Interactive Mobile Device (iPhone Mockup) */}
      <div className="flex-1 flex justify-center items-center">
        
        {/* Device Container Bezel */}
        <div id="iphone-bezel" className="relative w-80 h-[580px] bg-slate-950 rounded-[40px] shadow-2xl border-4 border-slate-800 p-3.5 flex flex-col justify-between overflow-hidden">
          
          {/* Dynamic Notch */}
          <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-32 h-6 bg-slate-950 rounded-b-2xl z-50 flex items-center justify-center">
            {/* speaker capsule & lens */}
            <div className="w-12 h-1 bg-slate-900 rounded-full mb-1"></div>
            <div className="w-2.5 h-2.5 bg-slate-900 rounded-full absolute right-4 mb-1"></div>
          </div>

          {/* Display screen view */}
          <div className="flex-1 bg-white rounded-[28px] overflow-hidden flex flex-col justify-between select-none relative pt-4">
            
            {/* 2.1 STATUS BAR (Simulated Phone Top OS bar) */}
            <div className="bg-slate-50 px-5 py-1 text-slate-800 flex justify-between items-center text-[9px] font-bold font-mono select-none shrink-0 border-b border-slate-100/40">
              <span>{currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
              <div className="flex items-center gap-1 text-[10px]">
                <Wifi className="w-3 h-3 text-slate-700" />
                <span className="text-[8px]">LTE</span>
                <Battery className="w-4.5 h-3 text-slate-700" />
              </div>
            </div>

            {/* MAIN APP CONTAINER */}
            <div className="flex-1 overflow-y-auto bg-white flex flex-col h-full">
              
              {/* IF NOT LOGGED IN (Secure Login Screen) */}
              {!currentUser ? (
                <div className="flex-1 flex flex-col p-5 justify-between">
                  <div className="my-auto space-y-4">
                    <div className="text-center space-y-1">
                      <div className="w-10 h-10 bg-indigo-600 rounded-2xl flex items-center justify-center text-white font-bold text-lg mx-auto shadow-md">🗂️</div>
                      <h3 className="font-bold text-slate-900 text-sm font-display">Chronos Staff App</h3>
                      <p className="text-[10px] text-slate-400">Org Attendance, Leaves & Regularization</p>
                    </div>

                    <form onSubmit={handleMobileLogin} className="space-y-2.5 text-slate-700">
                      <div>
                        <label className="block mb-1 text-[10px] font-bold text-slate-500 uppercase">Work Email</label>
                        <input
                          type="email"
                          value={emailInput}
                          onChange={e => setEmailInput(e.target.value)}
                          className="w-full border rounded-lg px-3 py-1.5 bg-slate-50 text-[11px] focus:bg-white"
                          required
                        />
                      </div>
                      <div>
                        <div className="flex justify-between items-center mb-1">
                          <label className="text-[10px] font-bold text-slate-500 uppercase">Sanctum Credentials</label>
                          <span className="text-[9px] text-indigo-600 cursor-pointer font-semibold">Forgot Password?</span>
                        </div>
                        <input
                          type="password"
                          value={passwordInput}
                          onChange={e => setPasswordInput(e.target.value)}
                          className="w-full border rounded-lg px-3 py-1.5 bg-slate-50 text-[11px] focus:bg-white"
                          required
                        />
                      </div>

                      {loginError && (
                        <div className="p-2 bg-rose-50 border border-rose-200 text-rose-700 text-[9px] rounded-lg leading-snug space-y-1.5">
                          <div>{loginError}</div>
                          {isBindingPrompt && (
                            <button
                              type="button"
                              onClick={handleManualRequestBinding}
                              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-1 px-2 rounded transition"
                            >
                              Request Device Binding Authorization
                            </button>
                          )}
                        </div>
                      )}

                      <button
                        type="submit"
                        className="w-full bg-slate-900 text-white font-bold py-2 rounded-xl hover:bg-slate-800 transition text-[11px]"
                      >
                        Sign In with Sanctum
                      </button>
                    </form>

                    {/* Pre-fill quick logins */}
                    <div className="space-y-1.5 pt-4 border-t">
                      <span className="block text-[9px] font-bold text-slate-400 uppercase text-center">Quick Login Profiles</span>
                      <div className="flex flex-col gap-1">
                        <button
                          onClick={() => handleQuickLogin('employee@company.com')}
                          className="w-full border border-slate-200 hover:bg-slate-50 text-slate-700 py-1 px-2 rounded-lg text-left flex items-center gap-2"
                        >
                          <img src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=60&h=60&fit=crop" className="w-5 h-5 rounded-full object-cover" />
                          <div className="truncate flex-1">
                            <span className="font-bold text-[10px] block leading-none">Alex Rivera (Staff)</span>
                            <span className="text-[8px] text-slate-400 leading-none">Alex's phone profile</span>
                          </div>
                        </button>
                        
                        <button
                          onClick={() => handleQuickLogin('jane@company.com')}
                          className="w-full border border-slate-200 hover:bg-slate-50 text-slate-700 py-1 px-2 rounded-lg text-left flex items-center gap-2"
                        >
                          <img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=60&h=60&fit=crop" className="w-5 h-5 rounded-full object-cover" />
                          <div className="truncate flex-1">
                            <span className="font-bold text-[10px] block leading-none">Jane Doe (Staff Swap)</span>
                            <span className="text-[8px] text-slate-400 leading-none">Jane's phone profile</span>
                          </div>
                        </button>
                        
                        <button
                          onClick={() => handleQuickLogin('manager@company.com')}
                          className="w-full border border-slate-200 hover:bg-slate-50 text-slate-700 py-1 px-2 rounded-lg text-left flex items-center gap-2"
                        >
                          <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=60&h=60&fit=crop" className="w-5 h-5 rounded-full object-cover" />
                          <div className="truncate flex-1">
                            <span className="font-bold text-[10px] block leading-none">Michael Chen (Mgr)</span>
                            <span className="text-[8px] text-slate-400 leading-none">Manager phone profile</span>
                          </div>
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="text-[9px] text-slate-400 text-center leading-none">
                    Security Protected by Sanctum Client Auth Tokens
                  </div>
                </div>
              ) : (
                /* IF LOGGED IN (App Home / Screens) */
                <div className="flex-1 flex flex-col justify-between">
                  
                  {/* APP INTERNAL SCREEN: HOME */}
                  {activeScreen === 'home' && (
                    <div className="flex-1 flex flex-col justify-between p-4 space-y-4">
                      {/* App Private Header */}
                      <div className="flex items-center justify-between border-b pb-2">
                        <div className="flex items-center gap-2 text-left">
                          <img 
                            src={currentUser.profilePicture} 
                            alt={currentUser.name} 
                            className="w-8 h-8 rounded-full object-cover border border-slate-200" 
                          />
                          <div>
                            <span className="font-bold text-slate-900 block leading-tight text-[11px]">{currentUser.name}</span>
                            <span className="text-[9px] text-slate-400 font-mono leading-none">{currentUser.employeeId} • {currentUser.designation}</span>
                          </div>
                        </div>

                        {/* Notifications link */}
                        <button 
                          onClick={() => {
                            setActiveScreen('notifications');
                            handleReadNotifications();
                          }}
                          className="relative p-1.5 text-slate-500 hover:text-slate-950 bg-slate-50 rounded-full border border-slate-100"
                        >
                          <Bell className="w-4 h-4" />
                          {unreadCount > 0 && (
                            <span className="absolute -top-1 -right-1 bg-red-500 text-white font-sans text-[8px] font-bold px-1 rounded-full">{unreadCount}</span>
                          )}
                        </button>
                      </div>

                      {/* Live Ticking Widget Clock */}
                      <div className="bg-slate-900 text-white p-4 rounded-2xl shadow-sm text-center relative overflow-hidden flex flex-col justify-center">
                        <div className="absolute top-1.5 right-2 font-mono text-[8px] tracking-wider text-slate-500">SECURE LOCAL GMT-7</div>
                        <div className="font-mono text-2xl font-bold tracking-tight text-white mt-1">
                          {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })}
                        </div>
                        <div className="text-[10px] text-slate-400 mt-1 font-semibold">{currentTime.toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' })}</div>
                        
                        {/* Attendance Tracker */}
                        <div className="mt-3 pt-3 border-t border-slate-800 flex justify-between items-center text-[10px]">
                          <span className="text-slate-400">Today's Clock State:</span>
                          <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${
                            myTodayRecord ? 'bg-emerald-950 text-emerald-400' : 'bg-rose-950 text-rose-400'
                          }`}>
                            {myTodayRecord ? `Signed In (${myTodayRecord.status.toUpperCase()})` : 'NOT CLOCKED IN'}
                          </span>
                        </div>
                      </div>

                      {/* Leave Balances Grid */}
                      <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100/80 space-y-1.5 text-center">
                        <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider text-left">Your Leave Balances</span>
                        <div className="grid grid-cols-3 gap-1 text-[10px]">
                          <div className="bg-white p-1 rounded border shadow-2xs">
                            <span className="block text-[11px] font-bold text-slate-800">14 Days</span>
                            <span className="text-[8px] text-slate-400 uppercase">Annual</span>
                          </div>
                          <div className="bg-white p-1 rounded border shadow-2xs">
                            <span className="block text-[11px] font-bold text-slate-800">8 Days</span>
                            <span className="text-[8px] text-slate-400 uppercase">Sick</span>
                          </div>
                          <div className="bg-white p-1 rounded border shadow-2xs">
                            <span className="block text-[11px] font-bold text-slate-800">5 Days</span>
                            <span className="text-[8px] text-slate-400 uppercase">Casual</span>
                          </div>
                        </div>
                      </div>

                      {/* Action Navigation Matrix */}
                      <div className="grid grid-cols-2 gap-2 flex-1">
                        <button
                          onClick={() => setActiveScreen('clock')}
                          className="bg-white border border-slate-100 shadow-3xs p-3 rounded-2xl flex flex-col justify-between hover:bg-slate-50 transition text-left"
                        >
                          <div className="bg-emerald-50 text-emerald-600 p-1.5 rounded-lg w-fit"><Clock className="w-4 h-4" /></div>
                          <div>
                            <span className="font-bold text-slate-900 block text-[10px]">Attendance Clock</span>
                            <span className="text-[8px] text-slate-400">Clock in or out via GPS Geofencing</span>
                          </div>
                        </button>

                        <button
                          onClick={() => setActiveScreen('leave')}
                          className="bg-white border border-slate-100 shadow-3xs p-3 rounded-2xl flex flex-col justify-between hover:bg-slate-50 transition text-left"
                        >
                          <div className="bg-purple-50 text-purple-600 p-1.5 rounded-lg w-fit"><Calendar className="w-4 h-4" /></div>
                          <div>
                            <span className="font-bold text-slate-900 block text-[10px]">Leave Module</span>
                            <span className="text-[8px] text-slate-400">Apply for leaves and track claims</span>
                          </div>
                        </button>

                        <button
                          onClick={() => setActiveScreen('regularize')}
                          className="bg-white border border-slate-100 shadow-3xs p-3 rounded-2xl flex flex-col justify-between hover:bg-slate-50 transition text-left"
                        >
                          <div className="bg-amber-50 text-amber-600 p-1.5 rounded-lg w-fit"><FileText className="w-4 h-4" /></div>
                          <div>
                            <span className="font-bold text-slate-900 block text-[10px]">Missed Regularize</span>
                            <span className="text-[8px] text-slate-400">Submit corrections for missed times</span>
                          </div>
                        </button>

                        <button
                          onClick={() => {
                            setActiveScreen('calendar');
                            setSelectedCalendarDay(todayDateStr);
                          }}
                          className="bg-white border border-slate-100 shadow-3xs p-3 rounded-2xl flex flex-col justify-between hover:bg-slate-50 transition text-left"
                        >
                          <div className="bg-indigo-50 text-indigo-600 p-1.5 rounded-lg w-fit"><Calendar className="w-4 h-4" /></div>
                          <div>
                            <span className="font-bold text-slate-900 block text-[10px]">Calendar & Logs</span>
                            <span className="text-[8px] text-slate-400">Interactive timeline logs history</span>
                          </div>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* APP SCREEN: TIME CLOCK (Clock In / Clock Out page) */}
                  {activeScreen === 'clock' && (
                    <div className="flex-1 p-4 space-y-4 text-left">
                      <div className="flex items-center gap-1.5 border-b pb-2">
                        <Clock className="w-4 h-4 text-indigo-600" />
                        <h4 className="font-bold text-slate-800 text-xs font-display">GPS Geofenced Time Clock</h4>
                      </div>

                      {/* Distance status card */}
                      <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-[10px] space-y-1">
                        <div className="font-semibold text-slate-700">Core Verification Check:</div>
                        <div className="space-y-0.5">
                          <div className="flex justify-between">
                            <span>GPS Coordinates:</span>
                            <span className="font-mono text-slate-600">{mockLat.toFixed(5)}, {mockLng.toFixed(5)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Office Location:</span>
                            <span className="font-mono text-slate-600">{systemSettings.officeLat.toFixed(5)}, {systemSettings.officeLng.toFixed(5)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Office Radius limit:</span>
                            <span className="font-semibold text-slate-900">{systemSettings.allowedRadiusMeters} meters</span>
                          </div>
                          <div className="flex justify-between items-center pt-1 border-t mt-1 font-bold text-slate-900">
                            <span>GPS Status:</span>
                            {mockGPSOn ? (
                              <span className="text-emerald-600">Active pin</span>
                            ) : (
                              <span className="text-rose-600 flex items-center gap-0.5"><MapPinOff className="w-3.5 h-3.5" /> Dead GPS</span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Checklist */}
                      <div className="space-y-1.5">
                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Security Compliance Checklist</span>
                        <div className="grid grid-cols-2 gap-1 text-[10px]">
                          <div className={`p-1 border rounded flex items-center gap-1 ${mockGPSOn ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-800'}`}>
                            <span>{mockGPSOn ? '✓' : '✗'} GPS Signal</span>
                          </div>
                          <div className={`p-1 border rounded flex items-center gap-1 ${mockGPSLocation === 'office' ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-800'}`}>
                            <span>{mockGPSLocation === 'office' ? '✓' : '✗'} Geofence</span>
                          </div>
                          <div className={`p-1 border rounded flex items-center gap-1 ${!mockRooted ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-800'}`}>
                            <span>{!mockRooted ? '✓' : '✗'} Secure OS</span>
                          </div>
                          <div className={`p-1 border rounded flex items-center gap-1 ${!mockFakeLocationApp ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-800'}`}>
                            <span>{!mockFakeLocationApp ? '✓' : '✗'} Real GPS</span>
                          </div>
                          <div className={`col-span-2 p-1 border rounded flex items-center gap-1 ${(!systemSettings.selfieRequired || selfiePhoto) ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-800'}`}>
                            <span>{(!systemSettings.selfieRequired || selfiePhoto) ? '✓' : '✗'} Selfie Verification</span>
                          </div>
                        </div>
                      </div>

                      {/* Main Action Toggles */}
                      <div className="flex flex-col items-center justify-center py-3">
                        {!myTodayRecord ? (
                          /* CLOCK IN */
                          <button
                            onClick={handleClockInAction}
                            className="w-32 h-32 bg-emerald-600 hover:bg-emerald-500 text-white rounded-full flex flex-col items-center justify-center gap-1 shadow-md hover:scale-105 transition-all outline-none border-4 border-emerald-150 animate-pulse cursor-pointer"
                          >
                            <span className="font-extrabold text-xs tracking-wider uppercase">CLOCK IN</span>
                            <span className="text-[10px] font-mono">{currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })}</span>
                          </button>
                        ) : !myTodayRecord.timeOut ? (
                          /* CLOCK OUT */
                          <button
                            onClick={handleClockOutAction}
                            className="w-32 h-32 bg-indigo-600 hover:bg-indigo-500 text-white rounded-full flex flex-col items-center justify-center gap-1 shadow-md hover:scale-105 transition-all outline-none border-4 border-indigo-150 cursor-pointer"
                          >
                            <span className="font-extrabold text-xs tracking-wider uppercase">CLOCK OUT</span>
                            <span className="text-[10px] font-mono">{currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })}</span>
                          </button>
                        ) : (
                          <div className="text-center space-y-1 p-4 bg-slate-50 rounded-xl border w-full">
                            <span className="text-emerald-600 font-bold text-xs block">Attendance Completed Today!</span>
                            <span className="text-[10px] text-slate-500 font-mono">In: {myTodayRecord.timeIn} • Out: {myTodayRecord.timeOut}</span>
                            <span className="text-[10px] text-slate-500 block">Total Hours: {myTodayRecord.workingHours} hrs</span>
                          </div>
                        )}
                      </div>

                      {/* Return button */}
                      <button
                        onClick={() => setActiveScreen('home')}
                        className="w-full py-1.5 border hover:bg-slate-50 font-semibold text-slate-600 text-[11px] rounded-lg text-center transition"
                      >
                        Return Home Dashboard
                      </button>
                    </div>
                  )}

                  {/* APP SCREEN: LEAVE MANAGEMENT */}
                  {activeScreen === 'leave' && (
                    <div className="flex-1 p-4 space-y-4 text-left">
                      <div className="flex items-center gap-1.5 border-b pb-2">
                        <Calendar className="w-4 h-4 text-purple-600" />
                        <h4 className="font-bold text-slate-800 text-xs">Apply Leave Application</h4>
                      </div>

                      {leaveSuccessMsg && (
                        <div className="p-2 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-lg leading-snug text-[10px]">
                          {leaveSuccessMsg}
                        </div>
                      )}

                      <form onSubmit={handleLeaveSubmit} className="space-y-2 text-slate-700">
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-[9px] font-bold text-slate-500 uppercase mb-0.5">Leave Type</label>
                            <select
                              value={leaveType}
                              onChange={e => setLeaveType(e.target.value as any)}
                              className="w-full border rounded-lg p-1.5 bg-slate-50 text-[10px]"
                            >
                              <option value="Annual">Annual Leave</option>
                              <option value="Sick">Sick Leave</option>
                              <option value="Casual">Casual Leave</option>
                              <option value="Emergency">Emergency Leave</option>
                              <option value="Half Day">Half Day</option>
                              <option value="WFH">Work From Home (WFH)</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-[9px] font-bold text-slate-500 uppercase mb-0.5">Mock File attachment</label>
                            <input
                              type="text"
                              placeholder="medical_certificate.jpg"
                              value={leaveAttachment || ''}
                              onChange={e => setLeaveAttachment(e.target.value)}
                              className="w-full border rounded-lg p-1 bg-slate-50 text-[10px]"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-[9px] font-bold text-slate-500 uppercase mb-0.5">Start Date</label>
                            <input
                              required
                              type="date"
                              value={leaveStart}
                              onChange={e => setLeaveStart(e.target.value)}
                              className="w-full border rounded-lg p-1 bg-slate-50 text-[10px]"
                            />
                          </div>
                          <div>
                            <label className="block text-[9px] font-bold text-slate-500 uppercase mb-0.5">End Date</label>
                            <input
                              required
                              type="date"
                              value={leaveEnd}
                              onChange={e => setLeaveEnd(e.target.value)}
                              className="w-full border rounded-lg p-1 bg-slate-50 text-[10px]"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-[9px] font-bold text-slate-500 uppercase mb-0.5">Reason for leave</label>
                          <textarea
                            required
                            placeholder="Please provide justification reason"
                            value={leaveReason}
                            onChange={e => setLeaveReason(e.target.value)}
                            className="w-full border rounded-lg p-1.5 bg-slate-50 text-[10px] h-12"
                          />
                        </div>

                        <button
                          type="submit"
                          className="w-full bg-purple-600 text-white py-1.5 rounded-lg text-[10px] font-bold hover:bg-purple-700 transition"
                        >
                          Submit Leave Request
                        </button>
                      </form>

                      {/* Leaves Log */}
                      <div className="border-t pt-2 space-y-1">
                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Leave Applications logs</span>
                        <div className="space-y-1 max-h-[120px] overflow-y-auto">
                          {leaveRequests.filter(l => l.employeeId === currentUser.id).length === 0 ? (
                            <div className="text-[10px] text-slate-400 italic">No leaves applied.</div>
                          ) : (
                            leaveRequests.filter(l => l.employeeId === currentUser.id).map(leave => (
                              <div key={leave.id} className="border p-2 rounded-lg bg-slate-50 text-[9px] space-y-0.5">
                                <div className="flex justify-between items-center font-semibold">
                                  <span>{leave.leaveType} Leave ({leave.numberOfDays} days)</span>
                                  <span className={`px-1.5 py-0.2 rounded font-bold uppercase text-[7px] ${
                                    leave.status === 'approved' ? 'bg-emerald-100 text-emerald-800' :
                                    leave.status === 'rejected' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                                  }`}>{leave.status}</span>
                                </div>
                                <div className="text-slate-500 font-mono text-[8px]">{leave.startDate} to {leave.endDate}</div>
                                <div className="text-slate-500 truncate">"{leave.reason}"</div>
                              </div>
                            ))
                          )}
                        </div>
                      </div>

                      <button
                        onClick={() => setActiveScreen('home')}
                        className="w-full py-1 border text-slate-600 text-[10px] rounded-lg text-center"
                      >
                        Return Home
                      </button>
                    </div>
                  )}

                  {/* APP SCREEN: MISSED ATTENDANCE REGULARIZATION */}
                  {activeScreen === 'regularize' && (
                    <div className="flex-1 p-4 space-y-4 text-left">
                      <div className="flex items-center gap-1.5 border-b pb-2">
                        <FileText className="w-4 h-4 text-amber-600" />
                        <h4 className="font-bold text-slate-800 text-xs">Attendance Regularization Claim</h4>
                      </div>

                      {regSuccessMsg && (
                        <div className="p-2 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-lg text-[10px]">
                          {regSuccessMsg}
                        </div>
                      )}

                      <form onSubmit={handleRegularizationSubmit} className="space-y-2 text-slate-700">
                        <div>
                          <label className="block text-[9px] font-bold text-slate-500 uppercase mb-0.5">Affected Date</label>
                          <input
                            required
                            type="date"
                            value={regDate}
                            onChange={e => setRegDate(e.target.value)}
                            className="w-full border rounded-lg p-1 bg-slate-50 text-[10px]"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-[9px] font-bold text-slate-500 uppercase mb-0.5">Correct In Time</label>
                            <input
                              required
                              type="time"
                              value={regIn}
                              onChange={e => setRegIn(e.target.value)}
                              className="w-full border rounded-lg p-1 bg-slate-50 text-[10px]"
                            />
                          </div>
                          <div>
                            <label className="block text-[9px] font-bold text-slate-500 uppercase mb-0.5">Correct Out Time</label>
                            <input
                              required
                              type="time"
                              value={regOut}
                              onChange={e => setRegOut(e.target.value)}
                              className="w-full border rounded-lg p-1 bg-slate-50 text-[10px]"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-[9px] font-bold text-slate-500 uppercase mb-0.5">Reason for Correction</label>
                          <textarea
                            required
                            placeholder="e.g. Forgot to log in due to early client meeting onsite."
                            value={regReason}
                            onChange={e => setRegReason(e.target.value)}
                            className="w-full border rounded-lg p-1 bg-slate-50 text-[10px] h-12"
                          />
                        </div>

                        <button
                          type="submit"
                          className="w-full bg-amber-500 text-white py-1.5 rounded-lg text-[10px] font-bold hover:bg-amber-600 transition"
                        >
                          Submit Regularize Claim
                        </button>
                      </form>

                      {/* Regularization Log */}
                      <div className="border-t pt-2 space-y-1">
                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Submitted Correction Claims</span>
                        <div className="space-y-1 max-h-[110px] overflow-y-auto">
                          {regularizationRequests.filter(r => r.employeeId === currentUser.id).length === 0 ? (
                            <div className="text-[10px] text-slate-400 italic">No claims applied.</div>
                          ) : (
                            regularizationRequests.filter(r => r.employeeId === currentUser.id).map(claim => (
                              <div key={claim.id} className="border p-2 rounded-lg bg-slate-50 text-[9px] space-y-0.5">
                                <div className="flex justify-between items-center font-bold">
                                  <span>Correction for {claim.date}</span>
                                  <span className={`px-1.5 py-0.2 rounded font-bold uppercase text-[7px] ${
                                    claim.status === 'approved' ? 'bg-emerald-100 text-emerald-800' :
                                    claim.status === 'rejected' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                                  }`}>{claim.status}</span>
                                </div>
                                <div className="text-slate-500 font-mono text-[8px]">Correct times: In {claim.timeIn} - Out {claim.timeOut}</div>
                              </div>
                            ))
                          )}
                        </div>
                      </div>

                      <button
                        onClick={() => setActiveScreen('home')}
                        className="w-full py-1 border text-slate-600 text-[10px] rounded-lg text-center"
                      >
                        Return Home
                      </button>
                    </div>
                  )}

                  {/* APP SCREEN: CALENDAR & HISTORIC LOGS */}
                  {activeScreen === 'calendar' && (
                    <div className="flex-1 p-4 space-y-3 text-left">
                      <div className="flex items-center gap-1.5 border-b pb-1.5">
                        <Calendar className="w-4 h-4 text-blue-600" />
                        <h4 className="font-bold text-slate-800 text-xs">Attendance Calendar Log</h4>
                      </div>

                      {/* Legend */}
                      <div className="grid grid-cols-5 gap-1 text-[8px] text-center font-semibold text-slate-500 bg-slate-50 p-1 rounded">
                        <div className="flex items-center gap-0.5 justify-center"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Pres</div>
                        <div className="flex items-center gap-0.5 justify-center"><span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span> Late</div>
                        <div className="flex items-center gap-0.5 justify-center"><span className="w-1.5 h-1.5 rounded-full bg-purple-500"></span> Leave</div>
                        <div className="flex items-center gap-0.5 justify-center"><span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span> Abs</div>
                        <div className="flex items-center gap-0.5 justify-center"><span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span> Hol</div>
                      </div>

                      {/* Monthly Grid Calendar */}
                      <div className="grid grid-cols-7 gap-1 text-[9px] text-center">
                        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, idx) => (
                          <span key={idx} className="font-bold text-slate-400 py-0.5">{day}</span>
                        ))}
                        {/* Empty spacing padding before day 1 */}
                        {Array.from({ length: 3 }).map((_, idx) => (
                          <span key={idx}></span> // offset spaces for current July calendar simulation
                        ))}
                        {getDaysInCurrentMonth().map((dateObj, idx) => {
                          const dateStr = dateObj.toISOString().split('T')[0];
                          const rec = attendanceRecords.find(r => r.employeeId === currentUser.id && r.date === dateStr);
                          
                          let bgClass = 'bg-white text-slate-700';
                          let dotClass = '';
                          
                          if (rec) {
                            if (rec.status === 'present') {
                              bgClass = 'bg-emerald-100 text-emerald-900 border border-emerald-300 font-bold';
                              dotClass = 'bg-emerald-500';
                            } else if (rec.status === 'late') {
                              bgClass = 'bg-amber-100 text-amber-900 border border-amber-300 font-bold';
                              dotClass = 'bg-amber-500';
                            } else if (rec.status === 'leave') {
                              bgClass = 'bg-purple-100 text-purple-900 border border-purple-300 font-bold';
                              dotClass = 'bg-purple-500';
                            } else if (rec.status === 'absent') {
                              bgClass = 'bg-rose-100 text-rose-900 border border-rose-300 font-bold';
                              dotClass = 'bg-rose-500';
                            } else if (rec.status === 'holiday') {
                              bgClass = 'bg-blue-100 text-blue-900 border border-blue-300 font-bold';
                              dotClass = 'bg-blue-500';
                            }
                          }

                          return (
                            <button
                              key={idx}
                              onClick={() => setSelectedCalendarDay(dateStr)}
                              className={`py-1 rounded-md transition hover:bg-slate-100 flex flex-col items-center justify-between h-7 border relative ${bgClass}`}
                            >
                              <span>{dateObj.getDate()}</span>
                              {dotClass && <span className={`w-1 h-1 rounded-full ${dotClass}`}></span>}
                            </button>
                          );
                        })}
                      </div>

                      {/* Day Detail Card */}
                      {selectedCalendarDay && (
                        <div className="bg-slate-50 p-2 rounded-xl border border-slate-200 text-[10px] space-y-1">
                          <div className="font-bold text-slate-800 border-b pb-0.5">Details for Date: {selectedCalendarDay}</div>
                          {(() => {
                            const rec = attendanceRecords.find(r => r.employeeId === currentUser.id && r.date === selectedCalendarDay);
                            if (!rec) {
                              return <div className="text-slate-400 italic">No sign-in event logged for this date. (Marked Absent)</div>;
                            }
                            return (
                              <div className="space-y-0.5 font-mono text-[9px] text-slate-600">
                                <div className="flex justify-between"><span>Status:</span><span className="font-sans font-bold uppercase text-slate-800">{rec.status}</span></div>
                                <div className="flex justify-between"><span>Clock In:</span><span className="text-slate-800">{rec.timeIn}</span></div>
                                <div className="flex justify-between"><span>Clock Out:</span><span className="text-slate-800">{rec.timeOut || '--'}</span></div>
                                <div className="flex justify-between"><span>Working Hours:</span><span className="text-slate-850 font-bold">{rec.workingHours} hrs</span></div>
                                <div className="flex justify-between"><span>Logged IP:</span><span>{rec.ipIn}</span></div>
                                <div className="flex justify-between"><span>Device used:</span><span className="truncate max-w-[120px] font-sans">{rec.deviceIn}</span></div>
                              </div>
                            );
                          })()}
                        </div>
                      )}

                      <button
                        onClick={() => setActiveScreen('home')}
                        className="w-full py-1 border text-slate-600 text-[10px] rounded-lg text-center"
                      >
                        Return Home Dashboard
                      </button>
                    </div>
                  )}

                  {/* APP SCREEN: PROFILE MODULE */}
                  {activeScreen === 'profile' && (
                    <div className="flex-1 p-4 space-y-4 text-left">
                      <div className="flex items-center gap-1.5 border-b pb-2">
                        <User className="w-4 h-4 text-blue-600" />
                        <h4 className="font-bold text-slate-800 text-xs">Employee Secure Profile</h4>
                      </div>

                      {profSuccessMsg && (
                        <div className="p-2 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-lg text-[9px]">
                          {profSuccessMsg}
                        </div>
                      )}

                      <form onSubmit={handleUpdateProfileLocal} className="space-y-3 text-slate-700">
                        <div className="flex items-center gap-3 bg-slate-50 p-2.5 rounded-xl border">
                          <img src={currentUser.profilePicture} className="w-12 h-12 rounded-full object-cover border border-slate-200" />
                          <div>
                            <span className="font-bold text-slate-900 text-xs">{currentUser.name}</span>
                            <span className="text-[9px] text-slate-500 block">Department: {currentUser.department}</span>
                            <span className="text-[9px] text-slate-500 block">Designation: {currentUser.designation}</span>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <div>
                            <label className="block text-[9px] font-bold text-slate-500 uppercase mb-0.5">Phone Number</label>
                            <input
                              type="text"
                              value={profPhone}
                              onChange={e => setProfPhone(e.target.value)}
                              className="w-full border rounded-lg p-1.5 bg-slate-50 text-[10px]"
                            />
                          </div>

                          <div>
                            <label className="block text-[9px] font-bold text-slate-500 uppercase mb-0.5">Emergency Contact</label>
                            <input
                              type="text"
                              value={profEmergency}
                              onChange={e => setProfEmergency(e.target.value)}
                              className="w-full border rounded-lg p-1.5 bg-slate-50 text-[10px]"
                            />
                          </div>
                        </div>

                        <button
                          type="submit"
                          className="w-full bg-blue-600 text-white py-1.5 rounded-lg text-[10px] font-bold hover:bg-blue-700 transition"
                        >
                          Save Contact Changes
                        </button>
                      </form>

                      {/* Device binding status display */}
                      <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-[10px] space-y-1">
                        <span className="font-bold text-slate-700 block">Device Binding Audit trail</span>
                        <div className="font-mono text-[9px] text-slate-500">
                          <div>BOUND DEVICE ID: <span className="text-slate-800">{currentUser.deviceId || 'Unbound'}</span></div>
                          <div>HARDWARE NAME: <span className="text-slate-800">{currentUser.deviceName || 'None'}</span></div>
                          <div>OS SPEC: <span className="text-slate-800">{currentUser.deviceOS || 'None'}</span></div>
                        </div>
                      </div>

                      <button
                        onClick={() => setActiveScreen('home')}
                        className="w-full py-1 border text-slate-600 text-[10px] rounded-lg text-center"
                      >
                        Return Home
                      </button>
                    </div>
                  )}

                  {/* APP SCREEN: NOTIFICATIONS */}
                  {activeScreen === 'notifications' && (
                    <div className="flex-1 p-4 space-y-3 text-left">
                      <div className="flex items-center justify-between border-b pb-1.5">
                        <div className="flex items-center gap-1.5">
                          <Bell className="w-4 h-4 text-blue-600" />
                          <h4 className="font-bold text-slate-800 text-xs">Notifications Hub</h4>
                        </div>
                        <button
                          onClick={() => {
                            setActiveScreen('home');
                          }}
                          className="text-slate-400 hover:text-slate-700"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="space-y-1.5 overflow-y-auto max-h-[350px]">
                        {myNotifications.length === 0 ? (
                          <div className="text-center py-10 text-slate-400 italic">No notifications yet.</div>
                        ) : (
                          myNotifications.map(n => (
                            <div key={n.id} className={`p-2.5 rounded-xl border leading-snug space-y-0.5 text-[10px] ${
                              !n.isRead ? 'bg-blue-50/50 border-blue-200 text-blue-900' : 'bg-slate-50 border-slate-100 text-slate-600'
                            }`}>
                              <div className="flex justify-between items-center font-bold">
                                <span>{n.title}</span>
                                <span className="text-[8px] font-normal text-slate-400">{new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                              </div>
                              <p className="text-[10px] font-sans">{n.body}</p>
                            </div>
                          ))
                        )}
                      </div>

                      <button
                        onClick={() => setActiveScreen('home')}
                        className="w-full py-1.5 border text-slate-600 text-[10px] rounded-lg text-center mt-2 font-bold"
                      >
                        Return Home Dashboard
                      </button>
                    </div>
                  )}

                  {/* 2.2 APP BOTTOM TAB BAR (OS Tab Navigation panel) */}
                  <div className="bg-slate-50 border-t border-slate-200 px-3 py-1 flex justify-around items-center shrink-0">
                    <button 
                      onClick={() => setActiveScreen('home')}
                      className={`flex flex-col items-center gap-0.5 py-1 flex-1 cursor-pointer ${activeScreen === 'home' ? 'text-blue-600' : 'text-slate-400'}`}
                    >
                      <Smartphone className="w-4.5 h-4.5" />
                      <span className="text-[8px] font-bold">Home</span>
                    </button>
                    
                    <button 
                      onClick={() => setActiveScreen('clock')}
                      className={`flex flex-col items-center gap-0.5 py-1 flex-1 cursor-pointer ${activeScreen === 'clock' ? 'text-blue-600' : 'text-slate-400'}`}
                    >
                      <Clock className="w-4.5 h-4.5" />
                      <span className="text-[8px] font-bold">Time</span>
                    </button>

                    <button 
                      onClick={() => {
                        setActiveScreen('calendar');
                        setSelectedCalendarDay(todayDateStr);
                      }}
                      className={`flex flex-col items-center gap-0.5 py-1 flex-1 cursor-pointer ${activeScreen === 'calendar' ? 'text-blue-600' : 'text-slate-400'}`}
                    >
                      <Calendar className="w-4.5 h-4.5" />
                      <span className="text-[8px] font-bold">Logs</span>
                    </button>

                    <button 
                      onClick={() => setActiveScreen('profile')}
                      className={`flex flex-col items-center gap-0.5 py-1 flex-1 cursor-pointer ${activeScreen === 'profile' ? 'text-blue-600' : 'text-slate-400'}`}
                    >
                      <User className="w-4.5 h-4.5" />
                      <span className="text-[8px] font-bold">Profile</span>
                    </button>

                    <button 
                      onClick={() => {
                        setCurrentUser(null);
                        setAuthToken(null);
                      }}
                      className="flex flex-col items-center gap-0.5 py-1 flex-1 text-rose-500 hover:text-rose-700 cursor-pointer"
                    >
                      <LogOut className="w-4.5 h-4.5" />
                      <span className="text-[8px] font-bold">Exit</span>
                    </button>
                  </div>

                </div>
              )}
            </div>

            {/* Simulated Phone Bottom OS Bar Indicator */}
            <div className="bg-white pb-1 w-full flex justify-center shrink-0">
              <div className="w-24 h-1 bg-slate-400 rounded-full my-0.5"></div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
