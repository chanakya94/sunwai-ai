import React, { useState, useEffect, useRef } from 'react';
import {
  Mic,
  MicOff,
  Volume2,
  MapPin,
  Sparkles,
  AlertCircle,
  Check,
  RotateCcw,
  Radio
} from 'lucide-react';
import { detectIntent, extractCivicDetails } from '../utils/nlpEngine';
import ReceiptCard from './ReceiptCard';

const h = React.createElement;

const DEMO_SCENARIOS = [
  {
    label: 'Tenglish: Burst Water Pipe',
    text: 'Kondapur bus stop pakkana morning nundi water pipe burst ayyi road anta flood ayindi'
  },
  {
    label: 'Hinglish: Garbage Pileup',
    text: 'MG Road signal ke paas bahut bada garbage pile hai aur smell aa rahi hai'
  },
  {
    label: 'Missing Landmark (Follow-up Test)',
    text: 'There is a huge open pothole on the main road causing accidents'
  },
  {
    label: 'Voice Status Check',
    text: 'What happened to my water complaint?'
  },
  {
    label: 'Escalate Overdue Ticket',
    text: 'Escalate'
  },
  {
    label: 'Simulate Street Noise',
    text: '...'
  }
];

export default function VoiceAssistant({
  tickets,
  activeTicket,
  setActiveTicket,
  onCreateTicket,
  onEscalateTicket,
  language
}) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [assistantMessage, setAssistantMessage] = useState(
    'Tap the mic and speak in Tenglish, Hinglish, Telugu, Hindi, or English to report a civic issue.'
  );
  const [statusType, setStatusType] = useState('idle');
  const [pendingContext, setPendingContext] = useState(null);
  const [pendingConfirmation, setPendingConfirmation] = useState(null);
  const [gpsCoords, setGpsCoords] = useState('17.4486° N, 78.3908° E (Gachibowli / Kondapur)');
  const recognitionRef = useRef(null);
  const silenceTimerRef = useRef(null);

  useEffect(() => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setGpsCoords(
            pos.coords.latitude.toFixed(4) + '° N, ' + pos.coords.longitude.toFixed(4) + '° E'
          );
        },
        () => {}
      );
    }
  }, []);

  const speakBack = (text, autoReopenMic = false) => {
    setAssistantMessage(text);
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-IN';
      utterance.rate = 1.02;
      utterance.onend = () => {
        if (autoReopenMic) {
          startListening();
        }
      };
      window.speechSynthesis.speak(utterance);
    }
  };

  const startListening = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setStatusType('error');
      setAssistantMessage(
        'Browser SpeechRecognition is unavailable here. Use any One-Tap Voice Scenario button below to test the full flow.'
      );
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = language === 'Hindi' ? 'hi-IN' : 'en-IN';
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;
      recognition.continuous = false;

      recognition.onstart = () => {
        setIsListening(true);
        setStatusType('listening');
        setTranscript('');
        clearTimeout(silenceTimerRef.current);
        silenceTimerRef.current = setTimeout(() => {
          recognition.stop();
          setStatusType('error');
          speakBack('I did not hear anything. Tap the microphone whenever you are ready.');
        }, 8000);
      };

      recognition.onresult = (event) => {
        clearTimeout(silenceTimerRef.current);

        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i];
          const text = result[0].transcript;

          if (result.isFinal) {
            finalTranscript += text;
          } else {
            interimTranscript += text;
          }
        }

        // Show live transcript while speaking
        setTranscript(finalTranscript || interimTranscript);

        // Process only when we get the final result
        if (finalTranscript) {
          setIsListening(false);
          processSpokenInput(finalTranscript.trim());
        }
      };

      recognition.onerror = (event) => {
        clearTimeout(silenceTimerRef.current);
        setIsListening(false);
        setStatusType('error');

        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          speakBack('Microphone permission is blocked. Please allow mic access in your browser settings and try again.');
        } else if (event.error === 'no-speech') {
          speakBack('I did not hear anything. Tap the microphone and speak clearly.');
        } else {
          speakBack(
            'I heard street noise and missed that. Please hold the phone closer and repeat the issue.'
          );
        }
      };

      recognition.onend = () => {
        clearTimeout(silenceTimerRef.current);
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setIsListening(false);
      setStatusType('error');
      speakBack('Could not start the microphone. Please try again.');
    }
  };

  const stopListening = () => {
    clearTimeout(silenceTimerRef.current);
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setIsListening(false);
  };

  const processSpokenInput = (inputText) => {
    setTranscript(inputText);
    const lower = inputText.trim().toLowerCase();

    if (pendingConfirmation) {
      if (
        lower.includes('yes') ||
        lower.includes('confirm') ||
        lower.includes('correct') ||
        lower.includes('haan') ||
        lower.includes('avunu')
      ) {
        finalizeTicket(pendingConfirmation);
        return;
      }
      if (lower.includes('repeat') || lower.includes('no') || lower.includes('wrong')) {
        setPendingConfirmation(null);
        setStatusType('idle');
        speakBack('Okay, let us try again. Please speak your civic complaint clearly.');
        return;
      }
    }

    if (pendingContext && pendingContext.awaitingLandmark) {
      const updated = extractCivicDetails(inputText, pendingContext);
      setPendingContext(null);
      setPendingConfirmation(updated);
      setStatusType('confirming');
      speakBack(
        'Did you say ' +
          updated.landmark +
          ' for ' +
          updated.category +
          '? Say Yes to register or Repeat to change.'
      );
      return;
    }

    const intent = detectIntent(inputText);

    if (intent.type === 'NOISY_INPUT') {
      setStatusType('error');
      speakBack(
        'I heard street noise and missed that. Please hold the phone closer and repeat the issue.'
      );
      return;
    }

    if (intent.type === 'ESCALATE_REQUEST') {
      const overdueTicket =
        (activeTicket && activeTicket.status === 'Overdue' ? activeTicket : null) ||
        tickets.find((t) => t.status === 'Overdue');

      if (!overdueTicket) {
        setStatusType('idle');
        speakBack(
          'You have no overdue tickets past 21 days right now. You can mark a ticket Overdue in the Officer Dashboard to test First Appeal escalation.'
        );
        return;
      }

      const escalated = onEscalateTicket(overdueTicket.id);
      setActiveTicket(escalated);
      setStatusType('success');
      speakBack(
        'First Appeal generated for ' +
          escalated.id +
          ' and escalated to the Zonal Appellate Authority.'
      );
      return;
    }

    if (intent.type === 'STATUS_CHECK') {
      const target = activeTicket || (tickets && tickets.length > 0 ? tickets[0] : null);;
      if (!target) {
        setStatusType('idle');
        speakBack('You have not filed any civic complaints yet. Tap the microphone to report one.');
        return;
      }
      setActiveTicket(target);
      if (target.status === 'Overdue') {
        setStatusType('error');
        speakBack(
          'Your ' +
            target.category +
            ' complaint ' +
            target.id +
            ' near ' +
            target.landmark +
            ' is past 21 days and marked Overdue. Say Escalate to generate a First Appeal.'
        );
      } else {
        setStatusType('success');
        speakBack(
          'Your ' +
            target.category +
            ' complaint ' +
            target.id +
            ' near ' +
            target.landmark +
            ' is currently ' +
            target.status +
            ' with ' +
            target.department +
            '.'
        );
      }
      return;
    }

    const extracted = extractCivicDetails(inputText);
    if (!extracted.isComplete) {
      setPendingContext({ ...extracted, awaitingLandmark: true });
      setStatusType('clarifying');
      speakBack(extracted.clarifyingQuestion, false);
      return;
    }

    setPendingConfirmation(extracted);
    setStatusType('confirming');
    speakBack(
      'Did you say ' +
        extracted.landmark +
        ' for ' +
        extracted.category +
        '? Say Yes or tap Confirm to submit.'
    );
  };

  const finalizeTicket = (details) => {
    const newTicket = onCreateTicket({
      ...details,
      gps: gpsCoords
    });
    setPendingConfirmation(null);
    setPendingContext(null);
    setActiveTicket(newTicket);
    setStatusType('success');
    speakBack(
      'Your ' +
        newTicket.category +
        ' complaint is registered under ID ' +
        newTicket.id +
        ' and routed to ' +
        newTicket.department +
        '. Resolution is due in 21 days.'
    );
  };

  const micButtonClass =
    'relative z-10 w-24 h-24 rounded-full flex items-center justify-center text-white shadow-xl transition-transform active:scale-95 ' +
    (isListening ? 'bg-rose-600 hover:bg-rose-700' : 'bg-indigo-600 hover:bg-indigo-700');

  const statusBoxClass =
    'mt-5 max-w-2xl mx-auto rounded-2xl p-4 border text-left flex items-start gap-3 ' +
    (statusType === 'error'
      ? 'bg-red-50 border-red-200 text-red-900'
      : statusType === 'clarifying'
      ? 'bg-amber-50 border-amber-200 text-amber-900'
      : statusType === 'confirming'
      ? 'bg-indigo-50 border-indigo-200 text-indigo-900'
      : 'bg-emerald-50/70 border-emerald-200 text-slate-800');

  return h(
    'div',
    { className: 'max-w-4xl mx-auto' },
    h(
      'div',
      { className: 'bg-white rounded-3xl shadow-sm border border-slate-200 p-6 md:p-8 text-center' },
      h(
        'div',
        {
          className:
            'inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-medium mb-6'
        },
        h(MapPin, { className: 'w-3.5 h-3.5 text-rose-500' }),
        h('span', null, 'Auto-GPS: ' + gpsCoords)
      ),
      h(
        'div',
        { className: 'relative flex items-center justify-center my-4' },
        isListening
          ? h('div', {
              className:
                'animate-ping absolute inline-flex h-32 w-32 rounded-full bg-rose-400 opacity-30'
            })
          : null,
        h(
          'button',
          {
            onClick: isListening ? stopListening : startListening,
            'aria-label': isListening ? 'Stop Listening' : 'Start Voice Complaint',
            className: micButtonClass
          },
          isListening
            ? h(MicOff, { className: 'w-10 h-10' })
            : h(Mic, { className: 'w-10 h-10' })
        )
      ),
      h(
        'p',
        { className: 'text-xs font-semibold uppercase tracking-wider text-slate-400 mt-3' },
        isListening ? 'Listening... Speak naturally' : 'Tap to Speak (Zero Typing)'
      ),
      transcript
        ? h(
            'div',
            {
              className:
                'mt-5 max-w-xl mx-auto bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-700'
            },
            h('span', { className: 'text-xs font-semibold text-slate-400 block mb-0.5' }, 'You said:'),
            '"' + transcript + '"'
          )
        : null,
      h(
        'div',
        { className: statusBoxClass },
        statusType === 'error'
          ? h(AlertCircle, { className: 'w-5 h-5 text-red-600 shrink-0 mt-0.5' })
          : h(Volume2, { className: 'w-5 h-5 text-indigo-600 shrink-0 mt-0.5' }),
        h(
          'div',
          { className: 'flex-1' },
          h('p', { className: 'text-sm font-medium leading-relaxed' }, assistantMessage),
          pendingConfirmation
            ? h(
                'div',
                { className: 'mt-3 flex flex-wrap items-center gap-2' },
                h(
                  'button',
                  {
                    onClick: () => finalizeTicket(pendingConfirmation),
                    className:
                      'inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition'
                  },
                  h(Check, { className: 'w-3.5 h-3.5' }),
                  ' Yes, Register Complaint'
                ),
                h(
                  'button',
                  {
                    onClick: () => {
                      setPendingConfirmation(null);
                      setStatusType('idle');
                      speakBack('Cancelled. Tap the microphone to repeat your complaint.');
                    },
                    className:
                      'inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition'
                  },
                  h(RotateCcw, { className: 'w-3.5 h-3.5' }),
                  ' Repeat'
                )
              )
            : null,
          pendingContext && pendingContext.awaitingLandmark
            ? h(
                'div',
                { className: 'mt-3 flex flex-wrap items-center gap-2' },
                h('span', { className: 'text-xs text-amber-800' }, 'Quick reply or tap mic:'),
                ['Near Kondapur Bus Stop', 'Opposite Madhapur Metro', 'Near MG Road Signal'].map(
                  (spot) =>
                    h(
                      'button',
                      {
                        key: spot,
                        onClick: () => processSpokenInput(spot),
                        className:
                          'px-2.5 py-1 rounded-md bg-white border border-amber-300 text-xs font-medium text-amber-900 hover:bg-amber-100 transition'
                      },
                      '"' + spot + '"'
                    )
                )
              )
            : null
        )
      ),
      h(
        'div',
        { className: 'mt-7 pt-5 border-t border-slate-100' },
        h(
          'div',
          {
            className:
              'flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-500 mb-3'
          },
          h(Sparkles, { className: 'w-3.5 h-3.5 text-indigo-500' }),
          h('span', null, 'One-Tap Voice Test Scenarios (For No-Mic / Docker Evaluation)')
        ),
        h(
          'div',
          { className: 'flex flex-wrap justify-center gap-2' },
          DEMO_SCENARIOS.map((item) =>
            h(
              'button',
              {
                key: item.label,
                onClick: () => processSpokenInput(item.text),
                className:
                  'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-slate-700 border border-slate-200 transition'
              },
              h(Radio, { className: 'w-3 h-3 text-indigo-500' }),
              item.label
            )
          )
        )
      )
    ),
    h(ReceiptCard, {
      ticket: activeTicket,
      language: language,
      onSpeak: (msg) => speakBack(msg),
      onEscalate: (id) => {
        const escalated = onEscalateTicket(id);
        setActiveTicket(escalated);
        speakBack(
          'First Appeal generated for ' +
            escalated.id +
            ' and dispatched to the Appellate Authority.'
        );
      }
    })
  );
}