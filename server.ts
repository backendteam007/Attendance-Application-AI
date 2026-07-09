import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { 
  Employee, 
  AttendanceRecord, 
  LeaveRequest, 
  RegularizationRequest, 
  DeviceBindingRequest, 
  SystemSettings, 
  Notification, 
  ApiLog 
} from "./src/types";

// Seed Data
const initialSettings: SystemSettings = {
  officeLat: 37.774929, // Default to San Francisco
  officeLng: -122.419416,
  allowedRadiusMeters: 150,
  lateTimeThreshold: "09:00",
  selfieRequired: true,
};

const initialEmployees: Employee[] = [
  {
    id: "emp_admin",
    employeeId: "EMP-001",
    name: "Sarah Jenkins",
    email: "admin@company.com",
    phone: "+1 (555) 019-2834",
    emergencyContact: "+1 (555) 019-9999",
    department: "HR & Operations",
    designation: "Chief HR Officer",
    managerId: "",
    joiningDate: "2024-01-15",
    profilePicture: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&h=150&fit=crop&crop=face",
    status: "active",
    deviceId: "dev_admin",
    deviceName: "iPhone 15 Pro",
    deviceOS: "iOS 17.4",
    isDeviceApproved: true,
    role: "super_admin",
  },
  {
    id: "emp_manager",
    employeeId: "EMP-002",
    name: "Michael Chen",
    email: "manager@company.com",
    phone: "+1 (555) 018-4920",
    emergencyContact: "+1 (555) 018-1111",
    department: "Engineering",
    designation: "Engineering Director",
    managerId: "emp_admin",
    joiningDate: "2024-06-01",
    profilePicture: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face",
    status: "active",
    deviceId: "dev_manager",
    deviceName: "Google Pixel 8",
    deviceOS: "Android 14",
    isDeviceApproved: true,
    role: "manager",
  },
  {
    id: "emp_employee",
    employeeId: "EMP-003",
    name: "Alex Rivera",
    email: "employee@company.com",
    phone: "+1 (555) 017-3829",
    emergencyContact: "+1 (555) 017-2222",
    department: "Engineering",
    designation: "Software Engineer",
    managerId: "emp_manager",
    joiningDate: "2025-02-10",
    profilePicture: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face",
    status: "active",
    deviceId: "dev_alex_phone",
    deviceName: "Samsung Galaxy S24",
    deviceOS: "Android 14",
    isDeviceApproved: true,
    role: "employee",
  },
  {
    id: "emp_jane",
    employeeId: "EMP-004",
    name: "Jane Doe",
    email: "jane@company.com",
    phone: "+1 (555) 016-5748",
    emergencyContact: "+1 (555) 016-3333",
    department: "Design",
    designation: "Lead UI/UX Designer",
    managerId: "emp_manager",
    joiningDate: "2025-03-01",
    profilePicture: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop&crop=face",
    status: "active",
    deviceId: "dev_jane_approved",
    deviceName: "iPhone 14",
    deviceOS: "iOS 16.5",
    isDeviceApproved: true,
    role: "employee",
  }
];

const initialAttendance: AttendanceRecord[] = [
  // Yesterday's attendance for Alex (Present)
  {
    id: "att_1",
    employeeId: "emp_employee",
    date: getPastDateString(1),
    timeIn: "08:45:12",
    timeOut: "17:32:45",
    workingHours: 8.79,
    latIn: 37.774910,
    lngIn: -122.419400,
    latOut: 37.774915,
    lngOut: -122.419410,
    addressIn: "123 Main St, San Francisco, CA 94102",
    addressOut: "123 Main St, San Francisco, CA 94102",
    deviceIn: "Samsung Galaxy S24 (Android 14)",
    deviceOut: "Samsung Galaxy S24 (Android 14)",
    ipIn: "192.168.1.101",
    ipOut: "192.168.1.101",
    status: "present",
    selfieIn: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=80&h=80&fit=crop&crop=face",
    selfieOut: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=80&h=80&fit=crop&crop=face",
    isRegularized: false
  },
  // Yesterday's attendance for Manager (Present)
  {
    id: "att_2",
    employeeId: "emp_manager",
    date: getPastDateString(1),
    timeIn: "08:55:00",
    timeOut: "18:05:00",
    workingHours: 9.17,
    latIn: 37.774920,
    lngIn: -122.419412,
    latOut: 37.774925,
    lngOut: -122.419415,
    addressIn: "123 Main St, San Francisco, CA 94102",
    addressOut: "123 Main St, San Francisco, CA 94102",
    deviceIn: "Google Pixel 8 (Android 14)",
    deviceOut: "Google Pixel 8 (Android 14)",
    ipIn: "192.168.1.102",
    ipOut: "192.168.1.102",
    status: "present",
    selfieIn: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&h=80&fit=crop&crop=face",
    selfieOut: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&h=80&fit=crop&crop=face",
    isRegularized: false
  },
  // 2 Days ago attendance for Alex (Late)
  {
    id: "att_3",
    employeeId: "emp_employee",
    date: getPastDateString(2),
    timeIn: "09:22:30",
    timeOut: "17:35:10",
    workingHours: 8.21,
    latIn: 37.774930,
    lngIn: -122.419420,
    latOut: 37.774910,
    lngOut: -122.419390,
    addressIn: "123 Main St, San Francisco, CA 94102",
    addressOut: "123 Main St, San Francisco, CA 94102",
    deviceIn: "Samsung Galaxy S24 (Android 14)",
    deviceOut: "Samsung Galaxy S24 (Android 14)",
    ipIn: "192.168.1.101",
    ipOut: "192.168.1.101",
    status: "late",
    selfieIn: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=80&h=80&fit=crop&crop=face",
    selfieOut: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=80&h=80&fit=crop&crop=face",
    isRegularized: false
  },
  // 3 Days ago attendance for Alex (Present)
  {
    id: "att_4",
    employeeId: "emp_employee",
    date: getPastDateString(3),
    timeIn: "08:50:11",
    timeOut: "17:01:45",
    workingHours: 8.19,
    latIn: 37.774929,
    lngIn: -122.419416,
    latOut: 37.774929,
    lngOut: -122.419416,
    addressIn: "123 Main St, San Francisco, CA 94102",
    addressOut: "123 Main St, San Francisco, CA 94102",
    deviceIn: "Samsung Galaxy S24 (Android 14)",
    deviceOut: "Samsung Galaxy S24 (Android 14)",
    ipIn: "192.168.1.101",
    ipOut: "192.168.1.101",
    status: "present",
    selfieIn: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=80&h=80&fit=crop&crop=face",
    selfieOut: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=80&h=80&fit=crop&crop=face",
    isRegularized: false
  }
];

const initialLeaves: LeaveRequest[] = [
  {
    id: "leave_1",
    employeeId: "emp_employee",
    leaveType: "Sick",
    startDate: getPastDateString(-5), // future
    endDate: getPastDateString(-4),
    numberOfDays: 2,
    reason: "Severe fever and wisdom tooth extraction recovery.",
    attachment: "medical_cert_v1.pdf",
    status: "pending",
    managerApproval: "pending",
    adminApproval: "pending",
    createdAt: getPastDateString(2),
  },
  {
    id: "leave_2",
    employeeId: "emp_jane",
    leaveType: "Annual",
    startDate: getPastDateString(10), // historical
    endDate: getPastDateString(8),
    numberOfDays: 3,
    reason: "Pre-planned family vacation trip.",
    attachment: null,
    status: "approved",
    managerApproval: "approved",
    adminApproval: "approved",
    createdAt: getPastDateString(20),
  }
];

const initialRegularizations: RegularizationRequest[] = [
  {
    id: "reg_1",
    employeeId: "emp_employee",
    date: getPastDateString(4), // 4 days ago
    timeIn: "08:52:00",
    timeOut: "17:30:00",
    reason: "Forgot to Time In due to critical early client meeting right upon arrival.",
    status: "pending",
    createdAt: getPastDateString(3)
  }
];

const initialDeviceRequests: DeviceBindingRequest[] = [
  {
    id: "db_1",
    employeeId: "emp_jane",
    currentDeviceId: "dev_jane_approved",
    currentDeviceName: "iPhone 14",
    requestedDeviceId: "dev_jane_new_phone",
    requestedDeviceName: "iPhone 15 Pro Max",
    requestedDeviceOS: "iOS 17.5",
    status: "pending",
    createdAt: getPastDateString(1)
  }
];

const initialNotifications: Notification[] = [
  {
    id: "notif_1",
    employeeId: "emp_employee",
    title: "Clock-In Reminder",
    body: "Don't forget to mark your Time In today before 09:00 AM!",
    isRead: false,
    type: "attendance",
    createdAt: new Date().toISOString()
  },
  {
    id: "notif_2",
    employeeId: "emp_manager",
    title: "New Leave Application",
    body: "Alex Rivera has applied for a 2-day Sick Leave.",
    isRead: false,
    type: "leave",
    createdAt: new Date().toISOString()
  }
];

// Helper to calculate past date strings easily
function getPastDateString(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() - offsetDays);
  return d.toISOString().split("T")[0];
}

// In-Memory Database Store (with reset capabilities)
let employees = [...initialEmployees];
let attendanceRecords = [...initialAttendance];
let leaveRequests = [...initialLeaves];
let regularizationRequests = [...initialRegularizations];
let deviceBindingRequests = [...initialDeviceRequests];
let notifications = [...initialNotifications];
let systemSettings = { ...initialSettings };
let apiLogs: ApiLog[] = [];

// Logger Helper
function logApiCall(
  method: 'GET' | 'POST' | 'PUT' | 'DELETE',
  endpoint: string,
  status: number,
  reqBody: any,
  resBody: any,
  latency: number
) {
  const newLog: ApiLog = {
    id: "log_" + Math.random().toString(36).substr(2, 9),
    method,
    endpoint,
    status,
    requestBody: JSON.stringify(reqBody || {}, null, 2),
    responseBody: JSON.stringify(resBody || {}, null, 2),
    timestamp: new Date().toISOString(),
    latency,
  };
  apiLogs.unshift(newLog);
  if (apiLogs.length > 200) {
    apiLogs.pop();
  }
}

// Distance Calculation (Haversine)
function getDistanceMeters(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371e3; // metres
  const phi1 = lat1 * Math.PI / 180;
  const phi2 = lat2 * Math.PI / 180;
  const deltaPhi = (lat2 - lat1) * Math.PI / 180;
  const deltaLambda = (lon2 - lon1) * Math.PI / 180;

  const a = Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
            Math.cos(phi1) * Math.cos(phi2) *
            Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; // in metres
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  // API middleware to calculate latency and log the API request
  app.use((req, res, next) => {
    const start = Date.now();
    const originalSend = res.send;

    res.send = function (body) {
      const latency = Date.now() - start;
      const endpoint = req.originalUrl;
      const method = req.method as any;
      const status = res.statusCode;

      let parsedResBody = body;
      try {
        parsedResBody = JSON.parse(body);
      } catch (e) {
        // use raw body
      }

      // Skip logging the state sync endpoint or log listing endpoints to prevent noise
      if (!endpoint.startsWith('/api/state') && !endpoint.startsWith('/api/logs')) {
        logApiCall(method, endpoint, status, req.body, parsedResBody, latency);
      }

      return originalSend.apply(res, arguments as any);
    };
    next();
  });

  // REST API Endpoints

  // Reset State to Initial Seed Data
  app.post("/api/reset", (req, res) => {
    employees = [...initialEmployees];
    attendanceRecords = [...initialAttendance];
    leaveRequests = [...initialLeaves];
    regularizationRequests = [...initialRegularizations];
    deviceBindingRequests = [...initialDeviceRequests];
    notifications = [...initialNotifications];
    systemSettings = { ...initialSettings };
    apiLogs = [];
    res.json({ success: true, message: "Database reset to initial seeds!" });
  });

  // Get Whole State for Admin/Sync Panel
  app.get("/api/state", (req, res) => {
    res.json({
      employees,
      attendanceRecords,
      leaveRequests,
      regularizationRequests,
      deviceBindingRequests,
      notifications,
      systemSettings,
    });
  });

  // Get API Logs
  app.get("/api/logs", (req, res) => {
    res.json({ logs: apiLogs });
  });

  app.post("/api/logs/clear", (req, res) => {
    apiLogs = [];
    res.json({ success: true });
  });

  // Secure User Authentication
  app.post("/api/auth/login", (req, res) => {
    const { email, password, deviceId, deviceName, deviceOS } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const employee = employees.find(e => e.email.toLowerCase() === email.toLowerCase());

    if (!employee) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    // In a real Laravel app, password hashing would be used.
    // For our simulator, password is just the part before @ of the email, or "password"
    const expectedPassword = email.split('@')[0];
    if (password !== "password" && password !== expectedPassword) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    if (employee.status === "disabled") {
      return res.status(403).json({ error: "This employee account has been disabled by administrators" });
    }

    // Device binding validation
    if (employee.deviceId && employee.deviceId !== deviceId) {
      // Check if there's already an approved or pending device binding request
      const existingRequest = deviceBindingRequests.find(
        r => r.employeeId === employee.id && r.requestedDeviceId === deviceId && r.status === "pending"
      );

      if (existingRequest) {
        return res.status(403).json({ 
          error: "Your login is blocked on this device pending administrator approval for Device Binding.",
          code: "DEVICE_BINDING_PENDING",
          requestId: existingRequest.id
        });
      }

      // Check if approved recently
      const recentlyApproved = deviceBindingRequests.find(
        r => r.employeeId === employee.id && r.requestedDeviceId === deviceId && r.status === "approved"
      );

      if (!recentlyApproved) {
        // Automatically create a device binding request for convenience
        const newRequest: DeviceBindingRequest = {
          id: "db_" + Math.random().toString(36).substr(2, 9),
          employeeId: employee.id,
          currentDeviceId: employee.deviceId,
          currentDeviceName: employee.deviceName,
          requestedDeviceId: deviceId,
          requestedDeviceName: deviceName || "Unknown Mobile",
          requestedDeviceOS: deviceOS || "Unknown OS",
          status: "pending",
          createdAt: new Date().toISOString()
        };
        deviceBindingRequests.push(newRequest);

        // Add admin notification
        notifications.push({
          id: "notif_" + Math.random().toString(36).substr(2, 9),
          employeeId: "emp_admin",
          title: "Device Binding Requested",
          body: `${employee.name} is attempting to log in from a new device: ${deviceName}. Approval required.`,
          isRead: false,
          type: "device",
          createdAt: new Date().toISOString()
        });

        return res.status(403).json({
          error: "Unauthorized Device. A device binding request has been automatically sent to the administrator for approval.",
          code: "DEVICE_BINDING_CREATED",
          requestId: newRequest.id
        });
      }
    }

    // If employee has no device registered yet, bind it instantly (first login)
    if (!employee.deviceId) {
      employee.deviceId = deviceId;
      employee.deviceName = deviceName || "Simulated Device";
      employee.deviceOS = deviceOS || "Browser";
      employee.isDeviceApproved = true;
    }

    // Return token and employee info (Simulating Laravel Sanctum)
    res.json({
      token: "sanctum_token_mock_" + Math.random().toString(36).substr(2, 20),
      user: employee,
      settings: systemSettings,
    });
  });

  // Request Device Binding Manually
  app.post("/api/auth/register-device", (req, res) => {
    const { employeeId, deviceId, deviceName, deviceOS } = req.body;

    const employee = employees.find(e => e.id === employeeId);
    if (!employee) {
      return res.status(404).json({ error: "Employee not found" });
    }

    const newRequest: DeviceBindingRequest = {
      id: "db_" + Math.random().toString(36).substr(2, 9),
      employeeId,
      currentDeviceId: employee.deviceId || "none",
      currentDeviceName: employee.deviceName || "None",
      requestedDeviceId: deviceId,
      requestedDeviceName: deviceName,
      requestedDeviceOS: deviceOS,
      status: "pending",
      createdAt: new Date().toISOString()
    };
    deviceBindingRequests.push(newRequest);

    res.json({ success: true, message: "Device binding request submitted successfully", request: newRequest });
  });

  // Clock-In API
  app.post("/api/attendance/clock-in", (req, res) => {
    const { 
      employeeId, 
      lat, 
      lng, 
      address, 
      deviceId, 
      deviceName, 
      deviceOS, 
      ipAddress,
      isRooted,
      isMockLocation,
      selfieBase64
    } = req.body;

    const employee = employees.find(e => e.id === employeeId);
    if (!employee) {
      return res.status(404).json({ error: "Employee not found" });
    }

    // Security Verifications
    if (isRooted) {
      return res.status(400).json({ error: "Attendance Blocked: Rooted/Jailbroken device detected for safety compliance" });
    }

    if (isMockLocation) {
      return res.status(400).json({ error: "Attendance Blocked: Mock/Fake Location application usage detected" });
    }

    if (employee.deviceId !== deviceId) {
      return res.status(403).json({ error: "Attendance Blocked: This mobile device is not bound to your employee account" });
    }

    // Geofencing Check
    const distance = getDistanceMeters(lat, lng, systemSettings.officeLat, systemSettings.officeLng);
    if (distance > systemSettings.allowedRadiusMeters) {
      return res.status(400).json({ 
        error: `Out of Bounds: You are ${Math.round(distance)}m away from the office. Allowed radius is ${systemSettings.allowedRadiusMeters}m.` 
      });
    }

    if (systemSettings.selfieRequired && !selfieBase64) {
      return res.status(400).json({ error: "Attendance Blocked: Live Selfie capture is required by HR settings" });
    }

    const todayDate = new Date().toISOString().split("T")[0];
    const existingToday = attendanceRecords.find(r => r.employeeId === employeeId && r.date === todayDate);

    if (existingToday) {
      return res.status(400).json({ error: "You have already clocked in for today" });
    }

    const currentTimeString = new Date().toTimeString().split(" ")[0]; // HH:MM:SS
    const [hours, minutes] = currentTimeString.split(":");
    const [lateH, lateM] = systemSettings.lateTimeThreshold.split(":");
    
    let status: 'present' | 'late' = 'present';
    if (parseInt(hours) > parseInt(lateH) || (parseInt(hours) === parseInt(lateH) && parseInt(minutes) > parseInt(lateM))) {
      status = 'late';
    }

    const newRecord: AttendanceRecord = {
      id: "att_" + Math.random().toString(36).substr(2, 9),
      employeeId,
      date: todayDate,
      timeIn: currentTimeString,
      timeOut: null,
      workingHours: 0,
      latIn: lat,
      lngIn: lng,
      latOut: null,
      lngOut: null,
      addressIn: address || "Office HQ Geofenced Area",
      addressOut: null,
      deviceIn: `${deviceName || 'Mobile'} (${deviceOS || 'OS'})`,
      deviceOut: null,
      ipIn: ipAddress || "192.168.1.100",
      ipOut: null,
      status,
      selfieIn: selfieBase64 || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&h=80&fit=crop&crop=face", // fallback
      selfieOut: null,
      isRegularized: false
    };

    attendanceRecords.push(newRecord);

    // Notify Manager of Clock-in
    if (employee.managerId) {
      notifications.push({
        id: "notif_" + Math.random().toString(36).substr(2, 9),
        employeeId: employee.managerId,
        title: `Team Attendance Alert`,
        body: `${employee.name} clocked in today at ${currentTimeString} (${status === 'late' ? 'LATE' : 'ON TIME'})`,
        isRead: false,
        type: "attendance",
        createdAt: new Date().toISOString()
      });
    }

    res.json({ success: true, record: newRecord, distanceMeters: Math.round(distance) });
  });

  // Clock-Out API
  app.post("/api/attendance/clock-out", (req, res) => {
    const { 
      employeeId, 
      lat, 
      lng, 
      address, 
      deviceId, 
      deviceName, 
      deviceOS, 
      ipAddress,
      isRooted,
      isMockLocation,
      selfieBase64
    } = req.body;

    const employee = employees.find(e => e.id === employeeId);
    if (!employee) {
      return res.status(404).json({ error: "Employee not found" });
    }

    // Validations
    if (isRooted) {
      return res.status(400).json({ error: "Attendance Blocked: Rooted/Jailbroken device detected" });
    }

    if (isMockLocation) {
      return res.status(400).json({ error: "Attendance Blocked: Mock/Fake Location application usage detected" });
    }

    if (employee.deviceId !== deviceId) {
      return res.status(403).json({ error: "Attendance Blocked: Device mismatch" });
    }

    // Geofence Check
    const distance = getDistanceMeters(lat, lng, systemSettings.officeLat, systemSettings.officeLng);
    if (distance > systemSettings.allowedRadiusMeters) {
      return res.status(400).json({ 
        error: `Out of Bounds Clock Out: You are ${Math.round(distance)}m away from office. Allowed radius is ${systemSettings.allowedRadiusMeters}m.` 
      });
    }

    const todayDate = new Date().toISOString().split("T")[0];
    const existingRecord = attendanceRecords.find(r => r.employeeId === employeeId && r.date === todayDate);

    if (!existingRecord) {
      return res.status(400).json({ error: "No Clock-In record found for today. You must Clock-In first." });
    }

    if (existingRecord.timeOut) {
      return res.status(400).json({ error: "You have already Clocked Out for today" });
    }

    const currentTimeString = new Date().toTimeString().split(" ")[0]; // HH:MM:SS
    
    // Calculate Working Hours
    const [inH, inM, inS] = existingRecord.timeIn.split(":").map(Number);
    const [outH, outM, outS] = currentTimeString.split(":").map(Number);
    
    const timeInMs = (inH * 3600 + inM * 60 + inS) * 1000;
    const timeOutMs = (outH * 3600 + outM * 60 + outS) * 1000;
    const diffHours = Number(((timeOutMs - timeInMs) / (1000 * 60 * 60)).toFixed(2));

    existingRecord.timeOut = currentTimeString;
    existingRecord.latOut = lat;
    existingRecord.lngOut = lng;
    existingRecord.addressOut = address || "Office HQ Geofenced Area";
    existingRecord.deviceOut = `${deviceName || 'Mobile'} (${deviceOS || 'OS'})`;
    existingRecord.ipOut = ipAddress || "192.168.1.100";
    existingRecord.workingHours = diffHours >= 0 ? diffHours : 0;
    existingRecord.selfieOut = selfieBase64 || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&h=80&fit=crop&crop=face";

    res.json({ success: true, record: existingRecord });
  });

  // Submit Leave API
  app.post("/api/leaves", (req, res) => {
    const { employeeId, leaveType, startDate, endDate, numberOfDays, reason, attachment } = req.body;

    if (!employeeId || !leaveType || !startDate || !endDate || !numberOfDays || !reason) {
      return res.status(400).json({ error: "Missing required leave parameters" });
    }

    const employee = employees.find(e => e.id === employeeId);
    if (!employee) {
      return res.status(404).json({ error: "Employee not found" });
    }

    const newLeave: LeaveRequest = {
      id: "leave_" + Math.random().toString(36).substr(2, 9),
      employeeId,
      leaveType,
      startDate,
      endDate,
      numberOfDays,
      reason,
      attachment: attachment || null,
      status: "pending",
      managerApproval: "pending",
      adminApproval: "pending",
      createdAt: new Date().toISOString().split("T")[0]
    };

    leaveRequests.push(newLeave);

    // Notify Manager
    if (employee.managerId) {
      notifications.push({
        id: "notif_" + Math.random().toString(36).substr(2, 9),
        employeeId: employee.managerId,
        title: "Leave Request Submitted",
        body: `${employee.name} submitted a ${numberOfDays}-day ${leaveType} leave request.`,
        isRead: false,
        type: "leave",
        createdAt: new Date().toISOString()
      });
    }

    // Also notify Admin
    notifications.push({
      id: "notif_" + Math.random().toString(36).substr(2, 9),
      employeeId: "emp_admin",
      title: "New Leave Application",
      body: `${employee.name} (${employee.department}) requested a ${numberOfDays}-day ${leaveType} leave.`,
      isRead: false,
      type: "leave",
      createdAt: new Date().toISOString()
    });

    res.json({ success: true, leave: newLeave });
  });

  // Approve/Reject Leave API
  app.put("/api/leaves/:id", (req, res) => {
    const { id } = req.params;
    const { approverId, action } = req.body; // action: 'approve' or 'reject'

    if (!approverId || !action) {
      return res.status(400).json({ error: "Approver ID and action required" });
    }

    const leave = leaveRequests.find(l => l.id === id);
    if (!leave) {
      return res.status(404).json({ error: "Leave request not found" });
    }

    const approver = employees.find(e => e.id === approverId);
    if (!approver) {
      return res.status(404).json({ error: "Approver not found" });
    }

    const statusValue = action === "approve" ? "approved" : "rejected";

    if (approver.role === "super_admin") {
      leave.adminApproval = statusValue;
      // If admin approves/rejects, that overrides or triggers full decision
      leave.status = statusValue;
    } else if (approver.role === "manager") {
      leave.managerApproval = statusValue;
      // If manager rejects, it fails. If manager approves, it goes to admin or completes
      if (statusValue === "rejected") {
        leave.status = "rejected";
      } else {
        // Manager approved, if admin is pending or approved, we set it as approved or wait for admin
        leave.status = "approved"; // Simplify for simulation: Manager approval finishes it unless admin explicitly rejects
      }
    }

    // Create Notification for employee
    notifications.push({
      id: "notif_" + Math.random().toString(36).substr(2, 9),
      employeeId: leave.employeeId,
      title: `Leave Application ${action.toUpperCase()}D`,
      body: `Your application for ${leave.leaveType} Leave (${leave.numberOfDays} days) has been ${statusValue} by ${approver.name}.`,
      isRead: false,
      type: "leave",
      createdAt: new Date().toISOString()
    });

    // If approved, create "leave" attendance records for those dates
    if (leave.status === "approved") {
      // Helper: insert leave days into attendance logs to show color
      let current = new Date(leave.startDate);
      const end = new Date(leave.endDate);
      while (current <= end) {
        const dateStr = current.toISOString().split("T")[0];
        // Check if record exists
        const exists = attendanceRecords.some(r => r.employeeId === leave.employeeId && r.date === dateStr);
        if (!exists) {
          attendanceRecords.push({
            id: "att_" + Math.random().toString(36).substr(2, 9),
            employeeId: leave.employeeId,
            date: dateStr,
            timeIn: "00:00:00",
            timeOut: "00:00:00",
            workingHours: 0,
            latIn: systemSettings.officeLat,
            lngIn: systemSettings.officeLng,
            latOut: systemSettings.officeLat,
            lngOut: systemSettings.officeLng,
            addressIn: "Approved Leave",
            addressOut: "Approved Leave",
            deviceIn: "System Process",
            deviceOut: "System Process",
            ipIn: "127.0.0.1",
            ipOut: "127.0.0.1",
            status: "leave",
            selfieIn: null,
            selfieOut: null,
            isRegularized: false
          });
        }
        current.setDate(current.getDate() + 1);
      }
    }

    res.json({ success: true, leave });
  });

  // Attendance Regularization Request
  app.post("/api/regularization", (req, res) => {
    const { employeeId, date, timeIn, timeOut, reason } = req.body;

    if (!employeeId || !date || !timeIn || !timeOut || !reason) {
      return res.status(400).json({ error: "Missing regularization fields" });
    }

    const employee = employees.find(e => e.id === employeeId);
    if (!employee) {
      return res.status(404).json({ error: "Employee not found" });
    }

    const newReg: RegularizationRequest = {
      id: "reg_" + Math.random().toString(36).substr(2, 9),
      employeeId,
      date,
      timeIn,
      timeOut,
      reason,
      status: "pending",
      createdAt: new Date().toISOString().split("T")[0]
    };

    regularizationRequests.push(newReg);

    // Notify Manager/Admin
    if (employee.managerId) {
      notifications.push({
        id: "notif_" + Math.random().toString(36).substr(2, 9),
        employeeId: employee.managerId,
        title: "Attendance Regularization Request",
        body: `${employee.name} submitted a correction for ${date}.`,
        isRead: false,
        type: "attendance",
        createdAt: new Date().toISOString()
      });
    }

    res.json({ success: true, regularization: newReg });
  });

  // Approve/Reject Regularization
  app.put("/api/regularization/:id", (req, res) => {
    const { id } = req.params;
    const { approverId, action } = req.body; // action: 'approve' or 'reject'

    const reg = regularizationRequests.find(r => r.id === id);
    if (!reg) {
      return res.status(404).json({ error: "Regularization request not found" });
    }

    const approver = employees.find(e => e.id === approverId);
    if (!approver) {
      return res.status(404).json({ error: "Approver employee not found" });
    }

    reg.status = action === "approve" ? "approved" : "rejected";

    // If approved, update or insert attendance record!
    if (reg.status === "approved") {
      const existingRecord = attendanceRecords.find(r => r.employeeId === reg.employeeId && r.date === reg.date);

      // Compute working hours
      const [inH, inM] = reg.timeIn.split(":").map(Number);
      const [outH, outM] = reg.timeOut.split(":").map(Number);
      const inS = 0, outS = 0;
      const timeInMs = (inH * 3600 + inM * 60 + inS) * 1000;
      const timeOutMs = (outH * 3600 + outM * 60 + outS) * 1000;
      const diffHours = Number(((timeOutMs - timeInMs) / (1000 * 60 * 60)).toFixed(2));

      if (existingRecord) {
        existingRecord.timeIn = reg.timeIn;
        existingRecord.timeOut = reg.timeOut;
        existingRecord.workingHours = diffHours >= 0 ? diffHours : 8.0;
        existingRecord.status = "present"; // overrides late/absent
        existingRecord.isRegularized = true;
      } else {
        // Insert a new present record
        attendanceRecords.push({
          id: "att_" + Math.random().toString(36).substr(2, 9),
          employeeId: reg.employeeId,
          date: reg.date,
          timeIn: reg.timeIn,
          timeOut: reg.timeOut,
          workingHours: diffHours >= 0 ? diffHours : 8.0,
          latIn: systemSettings.officeLat,
          lngIn: systemSettings.officeLng,
          latOut: systemSettings.officeLat,
          lngOut: systemSettings.officeLng,
          addressIn: "Regularized Attendance Correction",
          addressOut: "Regularized Attendance Correction",
          deviceIn: "Manager Approved Override",
          deviceOut: "Manager Approved Override",
          ipIn: "127.0.0.1",
          ipOut: "127.0.0.1",
          status: "present",
          selfieIn: null,
          selfieOut: null,
          isRegularized: true
        });
      }
    }

    // Notify employee
    notifications.push({
      id: "notif_" + Math.random().toString(36).substr(2, 9),
      employeeId: reg.employeeId,
      title: `Attendance Correction ${action.toUpperCase()}D`,
      body: `Your attendance correction request for ${reg.date} has been ${reg.status} by ${approver.name}.`,
      isRead: false,
      type: "attendance",
      createdAt: new Date().toISOString()
    });

    res.json({ success: true, regularization: reg });
  });

  // Create/Update Employee API (Admin)
  app.post("/api/admin/employees", (req, res) => {
    const { 
      name, 
      email, 
      phone, 
      emergencyContact, 
      department, 
      designation, 
      managerId, 
      joiningDate, 
      role, 
      profilePicture 
    } = req.body;

    if (!name || !email || !department || !designation || !role) {
      return res.status(400).json({ error: "Missing required employee details" });
    }

    const emailExists = employees.some(e => e.email.toLowerCase() === email.toLowerCase());
    if (emailExists) {
      return res.status(400).json({ error: "An employee with this email already exists" });
    }

    const nextIdVal = employees.length + 1;
    const employeeId = `EMP-` + nextIdVal.toString().padStart(3, '0');

    const newEmp: Employee = {
      id: "emp_" + Math.random().toString(36).substr(2, 9),
      employeeId,
      name,
      email,
      phone: phone || "+1 (555) 000-0000",
      emergencyContact: emergencyContact || "+1 (555) 000-0000",
      department,
      designation,
      managerId: managerId || "emp_admin",
      joiningDate: joiningDate || new Date().toISOString().split("T")[0],
      profilePicture: profilePicture || `https://images.unsplash.com/photo-${1500000000000 + Math.floor(Math.random() * 1000000)}?w=150&h=150&fit=crop&crop=face`,
      status: "active",
      deviceId: "",
      deviceName: "",
      deviceOS: "",
      isDeviceApproved: false,
      role
    };

    employees.push(newEmp);
    res.json({ success: true, employee: newEmp });
  });

  // Edit Employee
  app.put("/api/admin/employees/:id", (req, res) => {
    const { id } = req.params;
    const updateData = req.body;

    const emp = employees.find(e => e.id === id);
    if (!emp) {
      return res.status(404).json({ error: "Employee not found" });
    }

    // Merge updates
    Object.assign(emp, updateData);

    res.json({ success: true, employee: emp });
  });

  // Approve/Reject Device Binding
  app.put("/api/admin/device-bindings/:id", (req, res) => {
    const { id } = req.params;
    const { action } = req.body; // action: 'approve' or 'reject'

    const dbRequest = deviceBindingRequests.find(r => r.id === id);
    if (!dbRequest) {
      return res.status(404).json({ error: "Device binding request not found" });
    }

    dbRequest.status = action === "approve" ? "approved" : "rejected";

    if (action === "approve") {
      const employee = employees.find(e => e.id === dbRequest.employeeId);
      if (employee) {
        employee.deviceId = dbRequest.requestedDeviceId;
        employee.deviceName = dbRequest.requestedDeviceName;
        employee.deviceOS = dbRequest.requestedDeviceOS;
        employee.isDeviceApproved = true;
      }
    }

    // Notify employee
    notifications.push({
      id: "notif_" + Math.random().toString(36).substr(2, 9),
      employeeId: dbRequest.employeeId,
      title: `Device Binding ${action.toUpperCase()}D`,
      body: `Your request to bind device '${dbRequest.requestedDeviceName}' has been ${dbRequest.status} by HR Admin.`,
      isRead: false,
      type: "device",
      createdAt: new Date().toISOString()
    });

    res.json({ success: true, request: dbRequest });
  });

  // Update System Geofencing & Threshold Settings
  app.put("/api/admin/settings", (req, res) => {
    const { officeLat, officeLng, allowedRadiusMeters, lateTimeThreshold, selfieRequired } = req.body;

    if (officeLat !== undefined) systemSettings.officeLat = Number(officeLat);
    if (officeLng !== undefined) systemSettings.officeLng = Number(officeLng);
    if (allowedRadiusMeters !== undefined) systemSettings.allowedRadiusMeters = Number(allowedRadiusMeters);
    if (lateTimeThreshold !== undefined) systemSettings.lateTimeThreshold = lateTimeThreshold;
    if (selfieRequired !== undefined) systemSettings.selfieRequired = !!selfieRequired;

    res.json({ success: true, settings: systemSettings });
  });

  // Read notifications
  app.put("/api/notifications/read", (req, res) => {
    const { employeeId } = req.body;
    notifications.forEach(n => {
      if (n.employeeId === employeeId) {
        n.isRead = true;
      }
    });
    res.json({ success: true });
  });

  // Serve static files in production or hook Vite in development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
