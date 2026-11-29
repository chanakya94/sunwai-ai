    const CATEGORY_RULES = [
  {
    category: 'Water Supply',
    department: 'Hyderabad Metropolitan Water Supply & Sewerage Board (HMWSSB)',
    keywords: [
      'water', 'pipe', 'burst', 'leak', 'leaking', 'drainage', 'sewage', 'flood',
      'flooding', 'neellu', 'neeru', 'paani', 'pani', 'tanker', 'nalla', 'tap'
    ],
    severity: 'High'
  },
  {
    category: 'Sanitation & Solid Waste',
    department: 'GHMC Solid Waste & Sanitation Wing',
    keywords: [
      'garbage', 'trash', 'waste', 'dump', 'smell', 'stink', 'clean', 'sweeping',
      'chetha', 'kooda', 'kachra', 'dustbin', 'overflow', 'mosquito', 'filth'
    ],
    severity: 'Medium'
  },
  {
    category: 'Roads & Potholes',
    department: 'Municipal Roads & Traffic Engineering Division',
    keywords: [
      'pothole', 'potholes', 'road', 'broken', 'footpath', 'manhole', 'open',
      'guntalu', 'gadda', 'sadak', 'rasta', 'accident', 'tar', 'crater'
    ],
    severity: 'High'
  },
  {
    category: 'Electricity & Streetlights',
    department: 'TSSPDCL / Municipal Electrical Maintenance Wing',
    keywords: [
      'light', 'streetlight', 'dark', 'current', 'power', 'wire', 'pole', 'spark',
      'transformer', 'bijli', 'velugu', 'outage', 'blackout', 'lamp'
    ],
    severity: 'Medium'
  }
];

const LANDMARK_MARKERS = [
  'near', 'at', 'beside', 'opposite', 'behind', 'in front of', 'pakkana',
  'daggara', 'mundu', 'venuka', 'paas', 'ke paas', 'saamne', 'peeche',
  'stop', 'signal', 'junction', 'crossroad', 'circle', 'metro', 'station',
  'temple', 'masjid', 'church', 'school', 'hospital', 'market', 'colony',
  'nagar', 'gachibowli', 'kondapur', 'madhapur', 'kukatpally', 'miyapur',
  'mg road', 'indiranagar', 'koramangala', 'ameerpet', 'secunderabad'
];

export function detectIntent(transcript) {
  const clean = transcript.trim().toLowerCase();

  if (!clean || clean.length < 4 || clean === '...' || clean === 'uh' || clean === 'um') {
    return { type: 'NOISY_INPUT' };
  }

  if (
    clean.includes('escalate') ||
    clean.includes('first appeal') ||
    clean.includes('appeal') ||
    clean.includes('higher officer')
  ) {
    return { type: 'ESCALATE_REQUEST' };
  }

  if (
    clean.includes('status') ||
    clean.includes('what happened') ||
    clean.includes('update') ||
    clean.includes('em ayindi') ||
    clean.includes('kya hua') ||
    clean.includes('progress') ||
    clean.includes('check my')
  ) {
    return { type: 'STATUS_CHECK', query: clean };
  }

  return { type: 'NEW_COMPLAINT', text: transcript.trim() };
}

export function extractCivicDetails(transcript, existingContext = null) {
  const lower = transcript.toLowerCase();

  let matchedRule = existingContext ? existingContext.matchedRule : null;
  if (!matchedRule) {
    let bestScore = 0;
    for (const rule of CATEGORY_RULES) {
      let score = 0;
      for (const kw of rule.keywords) {
        if (lower.includes(kw)) score += 1;
      }
      if (score > bestScore) {
        bestScore = score;
        matchedRule = rule;
      }
    }
  }

  if (!matchedRule) {
    matchedRule = {
      category: 'General Civic Infrastructure',
      department: 'Municipal Central Grievance Cell',
      severity: 'Medium'
    };
  }

  let landmark = existingContext ? existingContext.landmark : '';
  if (!landmark) {
    if (existingContext && existingContext.awaitingLandmark) {
      landmark = capitalizeWords(transcript.trim());
    } else {
      const hasMarker = LANDMARK_MARKERS.some((marker) => lower.includes(marker));
      if (hasMarker) {
        landmark = extractLandmarkPhrase(transcript);
      }
    }
  }

  const combinedRaw =
    existingContext && existingContext.rawTranscript
      ? existingContext.rawTranscript + '. Landmark: ' + transcript
      : transcript;

  const normalizedSummary = normalizeVernacularToEnglish(
    combinedRaw,
    matchedRule.category,
    landmark
  );

  if (!landmark || landmark.length < 3) {
    return {
      isComplete: false,
      matchedRule: matchedRule,
      landmark: '',
      rawTranscript: transcript,
      clarifyingQuestion:
        'Got it, a ' +
        matchedRule.category.toLowerCase() +
        ' issue. Which crossroad, bus stop, or shop is closest to this spot?'
    };
  }

  return {
    isComplete: true,
    category: matchedRule.category,
    department: matchedRule.department,
    severity: matchedRule.severity,
    landmark: landmark,
    summary: normalizedSummary,
    rawTranscript:
      existingContext && existingContext.rawTranscript
        ? existingContext.rawTranscript + ' (' + transcript + ')'
        : transcript
  };
}

function extractLandmarkPhrase(text) {
  const patterns = [
    /(?:near|at|beside|opposite|behind)\s+([a-zA-Z0-9\s]+?)(?:,|\.|since|from|morning|night|today|$)/i,
    /([a-zA-Z0-9\s]+?)\s+(?:pakkana|daggara|mundu|ke paas|paas|saamne)/i,
    /([a-zA-Z0-9\s]+?(?:bus stop|signal|junction|circle|metro|station|temple|colony|nagar|road))/i
  ];

  for (const regex of patterns) {
    const match = text.match(regex);
    if (match && match && match.trim().length >= 3) {
      return capitalizeWords(match.trim());
    }
  }
  return capitalizeWords(text.slice(0, 45).trim());
}

function normalizeVernacularToEnglish(rawText, category, landmark) {
  const lower = rawText.toLowerCase();
  const place = landmark || 'reported location';
  if (category === 'Water Supply') {
    if (lower.includes('burst') || lower.includes('flood')) {
      return 'Severe water pipeline burst causing road flooding near ' + place + '.';
    }
    return 'Water supply disruption / pipeline leakage reported near ' + place + '.';
  }
  if (category === 'Sanitation & Solid Waste') {
    return 'Uncollected garbage pileup causing hygiene hazard near ' + place + '.';
  }
  if (category === 'Roads & Potholes') {
    return 'Dangerous open pothole / damaged road surface posing commuter risk near ' + place + '.';
  }
  if (category === 'Electricity & Streetlights') {
    return 'Non-functional streetlights / electrical hazard creating safety risk near ' + place + '.';
  }
  return 'Civic infrastructure issue (' + rawText + ') reported near ' + place + '.';
}

function capitalizeWords(str) {
  return str
    .split(' ')
    .map((w) => (w ? w.toUpperCase() + w.slice(1) : ''))
    .join(' ');
}
