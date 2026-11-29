import React, { useState } from 'react';
import {
  CheckCircle2,
  MapPin,
  Clock,
  Building2,
  FileText,
  AlertTriangle,
  Volume2,
  Copy,
  Check
} from 'lucide-react';
import { generateBilingualDraft, generateFirstAppealDraft } from '../utils/bilingualTemplates';

const h = React.createElement;

export default function ReceiptCard({ ticket, language, onSpeak, onEscalate }) {
  const [copied, setCopied] = useState(false);

  if (!ticket) return null;

  const { englishDraft, regionalDraft, regionalLabel } = generateBilingualDraft(ticket, language);
  const appealDraft = ticket.escalated ? generateFirstAppealDraft(ticket) : null;

  const handleCopy = () => {
    const fullText = englishDraft + '\n\n---\n\n' + regionalDraft;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(fullText);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const statusBadgeColors = {
    Submitted: 'bg-blue-100 text-blue-800 border-blue-200',
    'In Progress': 'bg-amber-100 text-amber-800 border-amber-200',
    Resolved: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    Overdue: 'bg-red-100 text-red-800 border-red-200'
  };

  const badgeClass =
    'px-3 py-1 rounded-full text-xs font-semibold border ' +
    (statusBadgeColors[ticket.status] || statusBadgeColors.Submitted);

  return h(
    'div',
    { className: 'bg-white rounded-2xl shadow-md border border-slate-200 overflow-hidden mt-6' },
    h(
      'div',
      {
        className:
          'bg-slate-900 text-white px-5 py-4 flex flex-wrap items-center justify-between gap-3'
      },
      h(
        'div',
        { className: 'flex items-center gap-2.5' },
        h(CheckCircle2, { className: 'w-6 h-6 text-emerald-400 shrink-0' }),
        h(
          'div',
          null,
          h('p', { className: 'text-xs uppercase tracking-wider text-slate-400' }, 'Official Civic Receipt'),
          h('h3', { className: 'text-lg font-bold tracking-tight' }, ticket.id)
        )
      ),
      h(
        'div',
        { className: 'flex items-center gap-2' },
        h('span', { className: badgeClass }, ticket.status),
        h(
          'button',
          {
            onClick: () =>
              onSpeak(
                'Complaint ' +
                  ticket.id +
                  ' is currently ' +
                  ticket.status +
                  '. Assigned to ' +
                  ticket.department +
                  '.'
              ),
            className: 'p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition',
            title: 'Read Status Aloud'
          },
          h(Volume2, { className: 'w-4 h-4' })
        )
      )
    ),
    h(
      'div',
      {
        className:
          'p-5 grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 border-b border-slate-200 text-sm'
      },
      h(
        'div',
        { className: 'flex items-start gap-2.5' },
        h(Building2, { className: 'w-4 h-4 text-indigo-600 mt-0.5 shrink-0' }),
        h(
          'div',
          null,
          h('p', { className: 'text-xs text-slate-500' }, 'Mapped Department'),
          h('p', { className: 'font-semibold text-slate-800' }, ticket.department)
        )
      ),
      h(
        'div',
        { className: 'flex items-start gap-2.5' },
        h(MapPin, { className: 'w-4 h-4 text-rose-600 mt-0.5 shrink-0' }),
        h(
          'div',
          null,
          h('p', { className: 'text-xs text-slate-500' }, 'Extracted Landmark & GPS'),
          h('p', { className: 'font-semibold text-slate-800' }, ticket.landmark),
          h('p', { className: 'text-xs text-slate-500 font-mono' }, ticket.gps)
        )
      ),
      h(
        'div',
        { className: 'flex items-start gap-2.5' },
        h(FileText, { className: 'w-4 h-4 text-emerald-600 mt-0.5 shrink-0' }),
        h(
          'div',
          null,
          h('p', { className: 'text-xs text-slate-500' }, 'Category & Summary'),
          h('p', { className: 'font-semibold text-slate-800' }, ticket.category),
          h('p', { className: 'text-xs text-slate-600 mt-0.5' }, ticket.summary)
        )
      ),
      h(
        'div',
        { className: 'flex items-start gap-2.5' },
        h(Clock, { className: 'w-4 h-4 text-amber-600 mt-0.5 shrink-0' }),
        h(
          'div',
          null,
          h('p', { className: 'text-xs text-slate-500' }, '21-Day Resolution SLA'),
          h('p', { className: 'font-semibold text-slate-800' }, 'Due by ' + ticket.dueDate),
          h(
            'p',
            { className: 'text-xs text-slate-500' },
            ticket.status === 'Overdue'
              ? 'SLA Breached — Eligible for First Appeal'
              : 'Auto-tracked for 21-day escalation'
          )
        )
      )
    ),
    ticket.status === 'Overdue' && !ticket.escalated
      ? h(
          'div',
          {
            className:
              'bg-red-50 border-b border-red-200 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3'
          },
          h(
            'div',
            { className: 'flex items-center gap-2.5 text-red-800 text-sm' },
            h(AlertTriangle, { className: 'w-5 h-5 text-red-600 shrink-0' }),
            h(
              'span',
              null,
              h('strong', null, 'Past 21 Days: '),
              'Say "Escalate" or tap below to file a First Appeal under RTI Section 19(1).'
            )
          ),
          h(
            'button',
            {
              onClick: () => onEscalate(ticket.id),
              className:
                'px-4 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-lg shadow-sm transition'
            },
            'Trigger First Appeal Escalation'
          )
        )
      : null,
    ticket.escalated && appealDraft
      ? h(
          'div',
          { className: 'p-5 bg-red-50/60 border-b border-red-200' },
          h(
            'div',
            { className: 'flex items-center justify-between mb-2' },
            h(
              'span',
              {
                className:
                  'text-xs font-bold uppercase tracking-wider text-red-700 flex items-center gap-1.5'
              },
              h(AlertTriangle, { className: 'w-4 h-4' }),
              ' Generated First Appeal Notice (Section 19(1))'
            )
          ),
          h(
            'pre',
            {
              className:
                'whitespace-pre-wrap font-mono text-xs bg-white p-3.5 rounded-xl border border-red-200 text-slate-800 leading-relaxed'
            },
            appealDraft
          )
        )
      : null,
    h(
      'div',
      { className: 'p-5' },
      h(
        'div',
        { className: 'flex items-center justify-between mb-3' },
        h('h4', { className: 'text-sm font-bold text-slate-800' }, 'Generated Bilingual Grievance & RTI Draft'),
        h(
          'button',
          {
            onClick: handleCopy,
            className:
              'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 transition'
          },
          copied
            ? h(Check, { className: 'w-3.5 h-3.5 text-emerald-600' })
            : h(Copy, { className: 'w-3.5 h-3.5' }),
          copied ? ' Copied' : ' Copy Both Drafts'
        )
      ),
      h(
        'div',
        { className: 'grid grid-cols-1 lg:grid-cols-2 gap-4' },
        h(
          'div',
          null,
          h(
            'span',
            {
              className:
                'inline-block text-xs font-semibold text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded mb-1.5'
            },
            'English (Administrative & RTI Format)'
          ),
          h(
            'pre',
            {
              className:
                'whitespace-pre-wrap font-sans text-xs bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-slate-800 leading-relaxed h-64 overflow-y-auto'
            },
            englishDraft
          )
        ),
        h(
          'div',
          null,
          h(
            'span',
            {
              className:
                'inline-block text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded mb-1.5'
            },
            regionalLabel + ' (State Official Language)'
          ),
          h(
            'pre',
            {
              className:
                'whitespace-pre-wrap font-sans text-xs bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-slate-800 leading-relaxed h-64 overflow-y-auto'
            },
            regionalDraft
          )
        )
      )
    )
  );
}
