/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Employee {
  id: string;
  employeeId: string;
  name: string;
  email: string;
  phone: string;
  emergencyContact: string;
  department: string;
  designation: string;
  managerId: string; // ID of another employee
  joiningDate: string;
  profilePicture: string;
  status: 'active' | 'disabled';
  deviceId: string;
  deviceName: string;
  deviceOS: string;
  isDeviceApproved: boolean;
  role: 'super_admin' | 'manager' | 'employee';
}

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  date: string; // YYYY-MM-DD
  timeIn: string; // HH:MM:SS
  timeOut: string | null; // HH:MM:SS
  workingHours: number; // in hours
  latIn: number;
  lngIn: number;
  latOut: number | null;
  lngOut: number | null;
  addressIn: string;
  addressOut: string | null;
  deviceIn: string;
  deviceOut: string | null;
  ipIn: string;
  ipOut: string | null;
  status: 'present' | 'late' | 'absent' | 'leave' | 'holiday';
  selfieIn: string | null; // base64 or placeholder url
  selfieOut: string | null;
  isRegularized: boolean;
}

export interface LeaveRequest {
  id: string;
  employeeId: string;
  leaveType: 'Annual' | 'Sick' | 'Casual' | 'Emergency' | 'Half Day' | 'WFH';
  startDate: string;
  endDate: string;
  numberOfDays: number;
  reason: string;
  attachment: string | null;
  status: 'pending' | 'approved' | 'rejected';
  managerApproval: 'pending' | 'approved' | 'rejected';
  adminApproval: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

export interface RegularizationRequest {
  id: string;
  employeeId: string;
  date: string;
  timeIn: string;
  timeOut: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

export interface DeviceBindingRequest {
  id: string;
  employeeId: string;
  currentDeviceId: string;
  currentDeviceName: string;
  requestedDeviceId: string;
  requestedDeviceName: string;
  requestedDeviceOS: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

export interface SystemSettings {
  officeLat: number;
  officeLng: number;
  allowedRadiusMeters: number;
  lateTimeThreshold: string; // e.g. "09:00"
  selfieRequired: boolean;
}

export interface Notification {
  id: string;
  employeeId: string;
  title: string;
  body: string;
  isRead: boolean;
  type: 'leave' | 'attendance' | 'announcement' | 'device';
  createdAt: string;
}

export interface ApiLog {
  id: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  endpoint: string;
  status: number;
  requestBody: string;
  responseBody: string;
  timestamp: string;
  latency: number; // in ms
}
