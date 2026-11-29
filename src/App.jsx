import React, { useState, useEffect } from 'react';
import { Mic, ShieldCheck, Globe } from 'lucide-react';
import VoiceAssistant from './components/VoiceAssistant';
import OfficerDashboard from './components/OfficerDashboard';

const INITIAL_TICKETS = [
  {
    id: 'SNW-2026-4109',
    category: 'Water Supply',
    department: 'Hyderabad Metropolitan Water Supply & Sewerage Board (HMWSSB)',
    severity: 'High',
    landmark: 'Kondapur Bus Stop',
    gps: '17.4589° N, 78.3728° E',
    summary: 'Severe water pipeline burst causing road flooding near Kondapur Bus Stop.',
    rawTranscript:
      'Kondapur bus stop pakkana morning nundi water pipe burst ayyi road anta flood ayindi',
    status: 'Submitted',
    createdAt: '07 Nov 2026',
    dueDate: '28 Nov 2026',
    escalated: false
  }
];

export default function App() {
  const [activeTab, setActiveTab] = useState('citizen');
  const [language, setLanguage] = useState('Telugu');
  const [tickets, setTickets] = useState(() => {
    try {
      const saved = localStorage.getItem('sunwai_tickets_v1');
      return saved ? JSON.parse(saved) : INITIAL_TICKETS;
    } catch {
      return INITIAL_TICKETS;
    }
  });
  const [activeTicket, setActiveTicket] = useState(tickets[0] || null);

  useEffect(() => {
    try {
      localStorage.setItem('sunwai_tickets_v1', JSON.stringify(tickets));
    } catch {
      // Ignore storage quota errors
    }
  }, [tickets]);

  const handleCreateTicket = (details) => {
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const now = new Date();
    const due = new Date(now.getTime() + 21 * 24 * 60 * 60 * 1000);

    const formatDate = (d) =>
      d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

    const newTicket = {
      id: `SNW-2026-${randomNum}`,
      category: details.category,
      department: details.department,
      severity: details.severity || 'High',
      landmark: details.landmark,
      gps: details.gps,
      summary: details.summary,
      rawTranscript: details.rawTranscript,
      status: 'Submitted',
      createdAt: formatDate(now),
      dueDate: formatDate(due),
      escalated: false
    };

    setTickets((prev) => [newTicket, ...prev]);
    return newTicket;
  };

  const handleUpdateStatus = (id, newStatus) => {
    setTickets((prev) =>
      prev.map((t) =>
        t.id === id
          ? { ...t, status: newStatus, escalated: newStatus === 'Overdue' ? t.escalated : false }
          : t
      )
    );
    if (activeTicket?.id === id) {
      setActiveTicket((prev) => ({
        ...prev,
        status: newStatus,
        escalated: newStatus === 'Overdue' ? prev.escalated : false
      }));
    }
  };

  const handleEscalateTicket = (id) => {
    let updatedTicket = null;
    setTickets((prev) =>
      prev.map((t) => {
        if (t.id === id) {
          updatedTicket = { ...t, status: 'Overdue', escalated: true };
          return updatedTicket;
        }
        return t;
      })
    );
    return updatedTicket;
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Navigation Bar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
          {/* Brand Logo */}
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold text-lg shadow-sm">
              S
            </div>
            <div>
              <h1 className="text-lg font-extrabold tracking-tight text-slate-900 leading-none">
                Sunwai-AI
              </h1>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Zero-Typing Vernacular Civic & RTI Assistant
              </p>
            </div>
          </div>

          {/* Center Tab Switcher */}
          <nav className="flex items-center bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => setActiveTab('citizen')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                activeTab === 'citizen'
                  ? 'bg-white text-indigo-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Mic className="w-3.5 h-3.5" /> Citizen Voice
            </button>
            <button
              onClick={() => setActiveTab('officer')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                activeTab === 'officer'
                  ? 'bg-white text-indigo-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" /> Officer Dashboard ({tickets.length})
            </button>
          </nav>

          {/* Top-Bar Regional Language Toggle */}
          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-2.5 py-1.5 rounded-xl">
            <Globe className="w-3.5 h-3.5 text-indigo-600" />
            <span className="text-xs text-slate-500 hidden sm:inline">State Draft:</span>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              aria-label="Select Regional Language"
              className="bg-transparent text-xs font-bold text-slate-800 focus:outline-none cursor-pointer"
            >
              <option value="Telugu">తెలుగు (Tenglish / Telugu)</option>
              <option value="Hindi">हिन्दी (Hinglish / Hindi)</option>
            </select>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-4 py-6 md:py-8">
        {activeTab === 'citizen' ? (
          <VoiceAssistant
            tickets={tickets}
            activeTicket={activeTicket}
            setActiveTicket={setActiveTicket}
            onCreateTicket={handleCreateTicket}
            onEscalateTicket={handleEscalateTicket}
            language={language}
          />
        ) : (
          <OfficerDashboard
            tickets={tickets}
            onUpdateStatus={handleUpdateStatus}
            onSelectForCitizenView={(ticket) => {
              setActiveTicket(ticket);
              setActiveTab('citizen');
            }}
          />
        )}
      </main>
    </div>
  );
}
