# Sunwai-AI — Voice-First Vernacular Civic Grievance & RTI Assistant

Sunwai-AI lets everyday Indian citizens report local civic hazards (burst water pipes, open potholes, garbage pileups, broken streetlights) in natural Tenglish, Hinglish, Telugu, Hindi, or English—with zero typing—and automatically generates legally structured bilingual complaints & RTI Section 6(1) notices.

## Quick Start (One Command via Docker)

No API keys or `.env` file are required to run the full prototype:

```bash
docker-compose up --build
```

Once running, open **http://localhost:3000** in your browser.

## Local Development (Without Docker)

```bash
npm install
npm run dev
```

## Key Features Demonstrated
1. **Zero-Typing Voice Intake:** Central pulsing microphone with browser Web Speech API (`SpeechRecognition` & `speechSynthesis`) plus one-tap Tenglish/Hinglish voice test scenarios.
2. **Smart Clarifying Loop & Noise Guard:** Detects missing landmarks and asks a single spoken follow-up question; handles street noise gracefully without guessing.
3. **Bilingual Grievance & RTI Generator:** Outputs formal English + Telugu/Hindi notices with GPS coordinates, mapped municipal department, and a 21-day resolution tracker.
4. **Officer Dashboard & First Appeal Escalation:** Toggle any ticket status to `Overdue` in the Officer Dashboard and trigger a spoken First Appeal escalation under RTI Section 19(1).
