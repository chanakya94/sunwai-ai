export function generateBilingualDraft(ticket, language = 'Telugu') {
  const today = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });

  const englishDraft =
    'FORMAL CIVIC GRIEVANCE & RTI CITIZEN CHARTER NOTICE\n' +
    'Tracking ID: ' + ticket.id + ' | Date: ' + today + '\n' +
    'To: The Nodal Grievance Officer, ' + ticket.department + '\n' +
    'Location / Landmark: ' + ticket.landmark + ' (GPS: ' + ticket.gps + ')\n' +
    'Category: ' + ticket.category + ' | Priority: ' + ticket.severity + '\n\n' +
    'Subject: Urgent Civic Resolution Request — ' + ticket.summary + '\n\n' +
    'Respected Sir/Madam,\n' +
    'I am reporting an urgent civic issue at ' + ticket.landmark + '. ' + ticket.summary + '\n' +
    'Original Citizen Statement: "' + ticket.rawTranscript + '"\n\n' +
    'Under the Citizen Charter & Right to Information Act, 2005 (Section 6(1)), kindly inspect and resolve this hazard within the mandated 21-day resolution window (Due Date: ' + ticket.dueDate + '), or provide official reasons for delay.\n\n' +
    'Submitted via Sunwai-AI Voice Citizen Interface.';

  if (language === 'Hindi') {
    const hindiDraft =
      'औपचारिक नागरिक शिकायत एवं सूचना का अधिकार (RTI) नोटिस\n' +
      'ट्रैकिंग आईडी: ' + ticket.id + ' | दिनांक: ' + today + '\n' +
      'सेवा में: नोडल शिकायत अधिकारी, ' + ticket.department + '\n' +
      'स्थान / लैंडमार्क: ' + ticket.landmark + ' (GPS: ' + ticket.gps + ')\n' +
      'श्रेणी: ' + ticket.category + '\n\n' +
      'विषय: तत्काल नागरिक समस्या समाधान हेतु आवेदन — ' + ticket.landmark + '\n\n' +
      'महोदय/महोदया,\n' +
      'मैं ' + ticket.landmark + ' के पास एक गंभीर नागरिक समस्या की सूचना दे रहा/रही हूँ: "' + ticket.summary + '"।\n' +
      'नागरिक चार्टर एवं सूचना का अधिकार अधिनियम, 2005 की धारा 6(1) के अंतर्गत कृपया इस समस्या का समाधान 21 दिनों (' + ticket.dueDate + ') के भीतर सुनिश्चित करें।\n\n' +
      'भवदीय,\n' +
      'नागरिक (Sunwai-AI वॉयस असिस्टेंट द्वारा प्रेषित)';

    return { englishDraft, regionalDraft: hindiDraft, regionalLabel: 'हिन्दी (Hindi)' };
  }

  const teluguDraft =
    'అధికారిక పౌర ఫిర్యాదు మరియు సమాచార హక్కు (RTI) నోటీసు\n' +
    'ట్రాకింగ్ ఐడీ: ' + ticket.id + ' | తేదీ: ' + today + '\n' +
    'కు: నోడల్ గ్రీవెన్స్ అధికారి, ' + ticket.department + '\n' +
    'ప్రదేశం / ల్యాండ్‌మార్క్: ' + ticket.landmark + ' (GPS: ' + ticket.gps + ')\n' +
    'విభాగం: ' + ticket.category + '\n\n' +
    'విషయం: తక్షణ పౌర సమస్య పరిష్కారం కొరకు వినతి — ' + ticket.landmark + '\n\n' +
    'గౌరవనీయులైన అధికారి గారికి,\n' +
    ticket.landmark + ' వద్ద ఉన్న తీవ్రమైన పౌర సమస్యను మీ దృష్టికి తీసుకువస్తున్నాను: "' + ticket.summary + '".\n' +
    'సిటిజన్ చార్టర్ మరియు సమాచార హక్కు చట్టం, 2005 సెక్షన్ 6(1) ప్రకారం, దయచేసి 21 రోజులలోపు (' + ticket.dueDate + ') ఈ సమస్యను పరిష్కరించగలరు.\n\n' +
    'ఇట్లు,\n' +
    'పౌరుడు (Sunwai-AI వాయిస్ అసిస్టెంట్ ద్వారా నమోదు చేయబడింది)';

  return { englishDraft, regionalDraft: teluguDraft, regionalLabel: 'తెలుగు (Telugu)' };
}

export function generateFirstAppealDraft(ticket) {
  const today = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });

  return (
    'FIRST APPEAL UNDER SECTION 19(1) OF RTI ACT, 2005 & CITIZEN ESCALATION\n' +
    'Appeal Reference: APPEAL-' + ticket.id + ' | Date: ' + today + '\n' +
    'To: The First Appellate Authority / Zonal Commissioner, ' + ticket.department + '\n' +
    'Original Grievance ID: ' + ticket.id + ' (Filed on ' + ticket.createdAt + ')\n\n' +
    'Subject: Escalation of Unresolved Overdue Civic Grievance at ' + ticket.landmark + '\n\n' +
    'Sir/Madam,\n' +
    'The above-referenced civic grievance regarding "' + ticket.summary + '" at ' + ticket.landmark + ' has exceeded the statutory 21-day resolution timeline without resolution. I formally invoke First Appeal escalation seeking immediate field inspection, accountability action, and a written compliance report within 7 working days.\n\n' +
    'Generated automatically via Sunwai-AI Voice Escalation.'
  );
}
