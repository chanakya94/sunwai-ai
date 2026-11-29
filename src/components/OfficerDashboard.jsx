import React from 'react';
import {
  ShieldCheck,
  Clock,
  MapPin,
  AlertTriangle,
  ArrowUpRight
} from 'lucide-react';

const STATUS_OPTIONS = ['Submitted', 'In Progress', 'Resolved', 'Overdue'];

export default function OfficerDashboard({
  tickets,
  onUpdateStatus,
  onSelectForCitizenView
}) {
  const overdueCount = tickets.filter((t) => t.status === 'Overdue').length;
  const resolvedCount = tickets.filter((t) => t.status === 'Resolved').length;

  return (
    <div className="max-w-5xl mx-auto">
      <div className="bg-white rounded-2xl border border-slate-200 p-6 mb-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-indigo-600 font-semibold text-xs uppercase tracking-wider mb-1">
              <ShieldCheck className="w-4 h-4" />
              <span>Municipal Ward Nodal Officer Console</span>
            </div>
            <h2 className="text-xl font-bold text-slate-900">
              Live Civic Grievance & 21-Day SLA Tracker
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Change any ticket status below (e.g., set to <strong>Overdue</strong>) and switch
              back to Citizen Voice to hear the live spoken status & First Appeal escalation.
            </p>
          </div>

          <div className="flex gap-3">
            <div className="px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-center">
              <p className="text-xs text-slate-500">Total Tickets</p>
              <p className="text-xl font-bold text-slate-900">{tickets.length}</p>
            </div>
            <div className="px-4 py-2.5 rounded-xl bg-red-50 border border-red-200 text-center">
              <p className="text-xs text-red-600">Overdue (&gt;21d)</p>
              <p className="text-xl font-bold text-red-700">{overdueCount}</p>
            </div>
            <div className="px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-center">
              <p className="text-xs text-emerald-600">Resolved</p>
              <p className="text-xl font-bold text-emerald-700">{resolvedCount}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {tickets.map((ticket) => (
          <div
            key={ticket.id}
            className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div className="space-y-1.5 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded bg-slate-900 text-white">
                  {ticket.id}
                </span>
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded bg-indigo-50 text-indigo-700">
                  {ticket.category}
                </span>
                {ticket.escalated && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-0.5 rounded bg-red-100 text-red-700">
                    <AlertTriangle className="w-3 h-3" /> First Appeal Escalated
                  </span>
                )}
              </div>

              <p className="font-semibold text-slate-900 text-sm">{ticket.summary}</p>
              <p className="text-xs text-slate-500 italic">
                Citizen Voice: “{ticket.rawTranscript}”
              </p>

              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-1">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-rose-500" /> {ticket.landmark}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-amber-500" /> Due: {ticket.dueDate}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <div>
                <label className="block text-[11px] font-semibold text-slate-400 uppercase mb-1">
                  Update Status
                </label>
                <select
                  value={ticket.status}
                  onChange={(e) => onUpdateStatus(ticket.id, e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-300 bg-slate-50 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {STATUS_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <button
                onClick={() => onSelectForCitizenView(ticket)}
                className="mt-4 inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold transition"
              >
                <span>Open Receipt</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
