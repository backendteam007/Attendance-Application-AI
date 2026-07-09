/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ApiLog } from '../types';
import { Terminal, Database, Shield, BookOpen, Trash2, RefreshCw } from 'lucide-react';

interface ApiConsoleProps {
  logs: ApiLog[];
  onClearLogs: () => void;
  onRefresh: () => void;
}

export default function ApiConsole({ logs, onClearLogs, onRefresh }: ApiConsoleProps) {
  const [selectedLog, setSelectedLog] = useState<ApiLog | null>(null);
  const [activeTab, setActiveTab] = useState<'logs' | 'docs'>('logs');

  return (
    <div id="api-console-root" className="bg-slate-900 text-slate-100 rounded-3xl border border-slate-800 shadow-2xl flex flex-col h-[calc(100vh-140px)] overflow-hidden">
      {/* Header */}
      <div className="bg-slate-950 border-b border-slate-800 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-emerald-500/10 p-2 rounded-lg border border-emerald-500/20 text-emerald-400">
            <Terminal className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-mono text-sm font-semibold tracking-tight">Laravel 12 API Terminal</h2>
            <p className="text-[11px] text-slate-400 font-mono">Sanctum REST API Logger • Sync Real-Time</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          {/* Tabs */}
          <div className="bg-slate-900 p-0.5 rounded-lg border border-slate-800 flex mr-3">
            <button
              onClick={() => setActiveTab('logs')}
              className={`px-3 py-1 font-mono text-xs rounded-md transition-all flex items-center gap-1.5 ${
                activeTab === 'logs' ? 'bg-slate-800 text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Database className="w-3 h-3" /> Live Logs
            </button>
            <button
              onClick={() => setActiveTab('docs')}
              className={`px-3 py-1 font-mono text-xs rounded-md transition-all flex items-center gap-1.5 ${
                activeTab === 'docs' ? 'bg-slate-800 text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              <BookOpen className="w-3 h-3" /> API Docs
            </button>
          </div>

          <button
            onClick={onRefresh}
            title="Refresh Logs"
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors border border-slate-800"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          
          <button
            onClick={onClearLogs}
            disabled={logs.length === 0}
            className="px-3 py-1.5 bg-rose-950/40 hover:bg-rose-900/40 disabled:opacity-40 text-rose-300 font-mono text-xs rounded-lg transition-colors flex items-center gap-1.5 border border-rose-900/40"
          >
            <Trash2 className="w-3.5 h-3.5" /> Clear
          </button>
        </div>
      </div>

      {activeTab === 'logs' ? (
        <div className="flex-1 flex overflow-hidden">
          {/* Logs List */}
          <div className="w-1/2 border-r border-slate-800 flex flex-col h-full overflow-hidden">
            <div className="bg-slate-950/40 px-4 py-2 border-b border-slate-800 flex justify-between items-center text-[11px] font-mono text-slate-400">
              <span>REQUEST ENDPOINT</span>
              <span>STATUS / LATENCY</span>
            </div>
            
            <div className="flex-1 overflow-y-auto divide-y divide-slate-800/60 font-mono text-xs">
              {logs.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center p-8 text-center text-slate-500 gap-2">
                  <Terminal className="w-8 h-8 opacity-40 animate-pulse text-emerald-500" />
                  <p>Awaiting REST API request events...</p>
                  <p className="text-[10px] text-slate-600 max-w-xs">Perform actions inside the mobile simulator (e.g. login, Clock In, apply leave) to capture backend interactions.</p>
                </div>
              ) : (
                logs.map((log) => {
                  const isSuccess = log.status >= 200 && log.status < 300;
                  const isBlocked = log.status === 403;
                  const isError = log.status >= 400 && !isBlocked;

                  return (
                    <button
                      key={log.id}
                      onClick={() => setSelectedLog(log)}
                      className={`w-full text-left px-4 py-3 transition-colors flex flex-col gap-1.5 hover:bg-slate-800/40 ${
                        selectedLog?.id === log.id ? 'bg-slate-800/60 text-white' : 'text-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full">
                        <div className="flex items-center gap-2">
                          <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                            log.method === 'POST' ? 'bg-indigo-950 text-indigo-400 border border-indigo-900/50' :
                            log.method === 'PUT' ? 'bg-amber-950 text-amber-400 border border-amber-900/50' :
                            log.method === 'DELETE' ? 'bg-rose-950 text-rose-400 border border-rose-900/50' :
                            'bg-slate-850 text-slate-400'
                          }`}>
                            {log.method}
                          </span>
                          <span className="font-semibold text-slate-200 break-all truncate max-w-[160px] md:max-w-xs lg:max-w-[180px]">
                            {log.endpoint}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold font-sans ${
                            isSuccess ? 'bg-emerald-950 text-emerald-400' :
                            isBlocked ? 'bg-amber-950 text-amber-500' :
                            'bg-rose-950 text-rose-400'
                          }`}>
                            {log.status}
                          </span>
                          <span className="text-[10px] text-slate-500">
                            {log.latency}ms
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between text-[10px] text-slate-500 w-full">
                        <span>{new Date(log.timestamp).toLocaleTimeString()}</span>
                        <span className="truncate max-w-[200px] text-slate-600 font-mono text-[9px]">
                          {log.requestBody !== "{}" ? `Payload: ${log.requestBody.replace(/\s+/g, ' ').substring(0, 30)}...` : 'No payload'}
                        </span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Log Detail Viewer */}
          <div className="w-1/2 flex flex-col h-full overflow-hidden bg-slate-950/30">
            {selectedLog ? (
              <div className="flex-1 flex flex-col h-full overflow-hidden">
                <div className="bg-slate-950/60 px-5 py-3 border-b border-slate-800 flex justify-between items-center shrink-0">
                  <div className="flex items-center gap-2 font-mono text-xs">
                    <span className="text-slate-400">Transaction ID:</span>
                    <span className="text-emerald-400 font-semibold">{selectedLog.id}</span>
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono">
                    {new Date(selectedLog.timestamp).toLocaleString()}
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-5 font-mono text-[11px] space-y-4">
                  {/* API endpoint path and headers */}
                  <div className="space-y-1 bg-slate-950/80 p-3 rounded-lg border border-slate-800/80">
                    <div className="text-slate-400 font-bold uppercase text-[9px] tracking-wider mb-1">HTTP Request Details</div>
                    <div><span className="text-amber-500">ROUTE:</span> {selectedLog.method} {selectedLog.endpoint}</div>
                    <div><span className="text-indigo-400">HEADERS:</span></div>
                    <div className="pl-4 text-slate-400 space-y-0.5 text-[10px]">
                      <div>Accept: <span className="text-slate-300">application/json</span></div>
                      <div>Content-Type: <span className="text-slate-300">application/json</span></div>
                      <div>Authorization: <span className="text-slate-300">Bearer sanctum_token_mock_auth_jwt_key_x8...</span></div>
                      <div>X-Device-Secure-ID: <span className="text-slate-300">authorized_hardware_hash_token</span></div>
                    </div>
                  </div>

                  {/* Request Payload */}
                  <div>
                    <div className="text-slate-400 font-bold uppercase text-[9px] tracking-wider mb-1.5 flex items-center justify-between">
                      <span>Request JSON Body</span>
                      <span className="text-[10px] text-slate-600 font-normal">Laravel $request-&gt;all()</span>
                    </div>
                    <pre className="bg-slate-950 p-4 rounded-lg border border-slate-800/60 overflow-x-auto text-emerald-400 max-h-[180px] overflow-y-auto">
                      {selectedLog.requestBody}
                    </pre>
                  </div>

                  {/* Response Payload */}
                  <div>
                    <div className="text-slate-400 font-bold uppercase text-[9px] tracking-wider mb-1.5 flex items-center justify-between">
                      <span>Response JSON Payload</span>
                      <span className="text-[10px] text-slate-600 font-normal">HTTP Response status {selectedLog.status}</span>
                    </div>
                    <pre className={`p-4 rounded-lg border overflow-x-auto max-h-[300px] overflow-y-auto ${
                      selectedLog.status >= 200 && selectedLog.status < 300 
                        ? 'bg-slate-950 border-emerald-900/30 text-slate-200' 
                        : 'bg-rose-950/20 border-rose-900/30 text-rose-200'
                    }`}>
                      {selectedLog.responseBody}
                    </pre>
                  </div>
                </div>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center p-8 text-center text-slate-500 gap-2">
                <Database className="w-8 h-8 opacity-30 text-slate-400" />
                <p className="font-mono text-xs">Select a request log on the left to inspect detailed HTTP request and response states.</p>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="max-w-3xl space-y-6 mx-auto">
            <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
              <Shield className="w-5 h-5 text-emerald-400" />
              <h3 className="font-mono text-sm font-semibold text-slate-200">Laravel 12 Sanctum REST API Specification</h3>
            </div>
            
            <p className="text-slate-300 font-sans text-xs leading-relaxed">
              The Attendance Management Mobile System interacts securely with the Laravel 12 backend using **Laravel Sanctum token authentication**. All private endpoints require the <code className="bg-slate-950 px-1 py-0.5 rounded text-emerald-400 text-[11px] font-mono">Authorization: Bearer &lt;token&gt;</code> header.
            </p>

            <div className="space-y-4 text-xs font-mono">
              {/* Route 1 */}
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                <div className="flex items-center gap-2">
                  <span className="bg-indigo-950 text-indigo-400 border border-indigo-900 px-1.5 py-0.5 rounded font-bold text-[10px]">POST</span>
                  <span className="text-slate-200 font-bold">/api/v1/auth/login</span>
                </div>
                <p className="text-slate-400 text-[11px] font-sans">
                  Authenticates an employee and checks for secure Device Binding. If logging from a new device, blocks login with a <code className="bg-slate-900 px-1 text-amber-400">403 Blocked</code> state and requests authorization.
                </p>
                <div className="text-slate-500 text-[10px]">Parameters:</div>
                <pre className="text-emerald-400 bg-slate-900/60 p-2.5 rounded text-[10px] overflow-x-auto">
{`{
  "email": "employee@company.com",
  "password": "password",
  "deviceId": "dev_alex_phone",
  "deviceName": "Samsung Galaxy S24",
  "deviceOS": "Android 14"
}`}
                </pre>
              </div>

              {/* Route 2 */}
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                <div className="flex items-center gap-2">
                  <span className="bg-indigo-950 text-indigo-400 border border-indigo-900 px-1.5 py-0.5 rounded font-bold text-[10px]">POST</span>
                  <span className="text-slate-200 font-bold">/api/v1/attendance/clock-in</span>
                </div>
                <p className="text-slate-400 text-[11px] font-sans">
                  Clock in. Conducts mandatory validations: GPS check, Geofencing location check (150m boundary), Root/Jailbreak check, Mock Location check, and live Selfie requirement verification.
                </p>
                <div className="text-slate-500 text-[10px]">Parameters:</div>
                <pre className="text-emerald-400 bg-slate-900/60 p-2.5 rounded text-[10px] overflow-x-auto">
{`{
  "employeeId": "emp_employee",
  "lat": 37.774910,
  "lng": -122.419400,
  "address": "123 Main St, San Francisco, CA 94102",
  "deviceId": "dev_alex_phone",
  "isRooted": false,
  "isMockLocation": false,
  "selfieBase64": "data:image/jpeg;base64,..."
}`}
                </pre>
              </div>

              {/* Route 3 */}
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                <div className="flex items-center gap-2">
                  <span className="bg-indigo-950 text-indigo-400 border border-indigo-900 px-1.5 py-0.5 rounded font-bold text-[10px]">POST</span>
                  <span className="text-slate-200 font-bold">/api/v1/leaves</span>
                </div>
                <p className="text-slate-400 text-[11px] font-sans">
                  Submits a leave request. Flows through dual-layer verification (Manager to Admin).
                </p>
                <div className="text-slate-500 text-[10px]">Parameters:</div>
                <pre className="text-emerald-400 bg-slate-900/60 p-2.5 rounded text-[10px] overflow-x-auto">
{`{
  "employeeId": "emp_employee",
  "leaveType": "Sick",
  "startDate": "2026-07-12",
  "endDate": "2026-07-13",
  "numberOfDays": 2,
  "reason": "Dental recovery extraction.",
  "attachment": "cert.pdf"
}`}
                </pre>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
