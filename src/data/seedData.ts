import {
  AnalysisRecord,
  LearningModule,
  QuizQuestion,
  SafeActionItem,
  ScamCase,
  UserSettings,
} from '../types';

export const AUTH_SHIELD_IMAGE_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrBPRgP8otp44lt_VmCrGsohkdscUwxA-OVYXKaSEbrxToVKpSJwbIGfr0rbz9giItO7cuJYa21Fhb8hH5pg8BwihjD3oN29jjw9i_sqzOB7GZphn8DeJQ9zd7-H0tWYh9E059SuaqJogDBP7Q10HhvW9GjP2zTZk6XCQChqKtrvMVfLx97FPIL3mwqvY3ldBG9THvvGi-e204p3sSWUj3fgVncnkwVUgDrmQAe0KWKJHKydDPKSw2UL0w';

export const SAMPLE_OCR_IMAGE_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrBh9zl2uzI6qm8jt4Cj7xbH-1haYzHBDRM4F-L1lEkrQIlutD4KMMLgBspOStU9wLsaFdvdsJ8pr8jHi0OYqojZzE1f8ESIcoVNbjPHpSku0y-IKUtqu5vgEVdWoJhu3W7n4mQmVMv4aV86wDNKuk4KgsdD6inA23c8HpI9GBdZibJF6rMdgVlBCHRpy9AYyrlFb6PeauT1ORecD6TSiUidHy2BUnlFCuJNONJmOkYjFiAsB5OHxeA';

export const INITIAL_ANALYSES: AnalysisRecord[] = [];

export const DEFAULT_ANALYSIS: AnalysisRecord = {
  id: 'default-scan',
  code: 'CR-000',
  timestamp: 'Just now',
  snippet: 'No active scan analyzed yet. Use Scam Scanner to analyze a message.',
  fullMessage: 'No active scan analyzed yet. Please navigate to Scam Scanner or enter a message to analyze.',
  riskScore: 0,
  riskLevel: 'Low',
  detectedLanguage: 'English',
  shortLanguage: 'en',
  scamCategory: 'None / Ready to Scan',
  confidence: 100,
  confidenceLabel: 'Ready',
  summary: 'No suspicious message has been analyzed in this session yet.',
  uncertaintyNote: 'Use the Scam Scanner tool to evaluate suspicious messages, SMS, or QR codes.',
  highlightedPhrases: [],
  indicators: [],
  manipulationTactics: 'None detected yet.',
  requestedAction: 'Run a scan',
  potentialHarm: 'None',
  safeActions: ['Use the Scam Scanner to test any suspicious message.'],
  journey: {
    stage1Impersonation: {
      riskLabel: 'No Risk',
      summary: 'Awaiting scan',
      evidence: 'None',
      details: 'Run a message through the scam scanner to inspect impersonation tactics.',
    },
    stage2Pressure: {
      riskLabel: 'No Risk',
      summary: 'Awaiting scan',
      evidence: 'None',
      details: 'No urgency signals present.',
    },
    stage3Action: {
      riskLabel: 'No Risk',
      summary: 'Awaiting scan',
      evidence: 'None',
      details: 'No requested action present.',
    },
    stage4Harm: {
      riskLabel: 'No Risk',
      summary: 'Awaiting scan',
      evidence: 'None',
      details: 'No harm pathway identified.',
    },
    stage5Intervention: {
      riskLabel: 'Safe',
      summary: 'Ready for scanning',
      evidence: 'None',
      details: 'Use Scam Scanner to analyze messages.',
    },
  },
};

export const INITIAL_CASES: ScamCase[] = [];

export const INITIAL_CHECKLIST: SafeActionItem[] = [
  {
    id: 'sa-1',
    title: '1. Verify the sender independently',
    description:
      'Look up the official customer care number on the back of your card or official website—never call numbers inside the suspicious message.',
    checked: true,
  },
  {
    id: 'sa-2',
    title: '2. Use official apps or verified contact details',
    description:
      'Check your account, parcel, or KYC status directly inside the verified mobile app.',
    checked: false,
  },
  {
    id: 'sa-3',
    title: '3. Avoid suspicious links & unexpected app installations',
    description:
      'Do not tap shortened URLs or install APK / screen-sharing apps requested by unknown callers.',
    checked: false,
  },
  {
    id: 'sa-4',
    title: '4. Never share OTPs, passwords, or confidential credentials',
    description:
      'Legitimate banks, couriers, and support agents never ask for OTPs, UPI PINs, or CVV codes.',
    checked: false,
  },
];

export const INITIAL_LEARNING_MODULES: LearningModule[] = [
  {
    id: 'lm-1',
    icon: 'pin',
    title: 'OTP & PIN Hygiene',
    description: 'Why one-time passwords authorize actions and should never be read aloud.',
    status: 'Completed',
    keyTakeaway:
      'Every OTP or UPI PIN acts as a digital signature approving a transfer or device change. No genuine bank agent needs it to cancel or refund a payment.',
  },
  {
    id: 'lm-2',
    icon: 'phishing',
    title: 'Phishing & Lookalike Links',
    description: 'Spotting subtle domain misspellings and unencrypted HTTP forms.',
    status: 'Completed',
    keyTakeaway:
      'Check the root domain carefully before the first slash. Lookalikes like sbi-kyc-verify-in.co or indpost-track-help.in mimic official .co.in or .gov.in sites.',
  },
  {
    id: 'lm-3',
    icon: 'work',
    title: 'Fake Job & Internship Offers',
    description: 'Recognizing advance-fee traps and unrealistic daily-task payouts.',
    status: 'Completed',
    keyTakeaway:
      'Genuine employers deduct taxes from payroll—they never collect refundable UPI fees or Telegram task deposits before paying you.',
  },
  {
    id: 'lm-4',
    icon: 'payments',
    title: 'Payment & UPI Fraud',
    description: 'Understanding collect requests, QR traps, and fake payment screenshots.',
    status: 'Completed',
    keyTakeaway:
      'Entering a UPI PIN or scanning a QR code always sends money out. You never authenticate with a PIN to receive funds.',
  },
  {
    id: 'lm-5',
    icon: 'badge',
    title: 'Impersonation Scams',
    description: 'How scammers spoof bank officers, couriers, and known contacts.',
    status: 'In Progress',
    keyTakeaway:
      'Scammers mix regional languages like Tanglish or urgent authority claims to sound local and urgent. Always verify on an independent channel.',
  },
  {
    id: 'lm-6',
    icon: 'link_off',
    title: 'Suspicious Link & APK Safety',
    description: 'Why sideloaded APKs and remote-access apps endanger your device.',
    status: 'Not Started',
    keyTakeaway:
      'Never install .apk files sent over WhatsApp or Telegram. Malicious APKs can silently read incoming bank OTP SMS messages.',
  },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    question:
      'A buyer on a marketplace sends a QR code saying "Scan this to receive ₹5,000 advance." What is true?',
    options: [
      { label: 'A', text: 'Scanning a QR code is required to receive money.', isCorrect: false },
      {
        label: 'B',
        text: 'QR codes and UPI PINs are only for sending money, never receiving.',
        isCorrect: true,
      },
      { label: 'C', text: 'It is safe if the buyer sends a screenshot first.', isCorrect: false },
    ],
    correctFeedback:
      'Correct! You never need to scan a QR code or enter a UPI PIN to receive funds.',
    wrongFeedback:
      'Not quite. Scanning a QR code and entering a PIN authorizes an outgoing payment, not an incoming transfer.',
  },
  {
    id: 'q2',
    question:
      'You receive a Tanglish SMS: "Unga electricity bill update pannala na tonight power cut aagum." with a personal mobile number. What should you do?',
    options: [
      {
        label: 'A',
        text: 'Call the number in the SMS immediately to avoid power cut.',
        isCorrect: false,
      },
      {
        label: 'B',
        text: 'Open your official electricity board portal/app independently to check bill status.',
        isCorrect: true,
      },
      {
        label: 'C',
        text: 'Install the AnyDesk app they suggest so they can update your bill.',
        isCorrect: false,
      },
    ],
    correctFeedback:
      'Correct! Utility disconnection threats are a common pressure tactic—always check directly in your official billing app.',
    wrongFeedback:
      'Careful! Calling the sender or installing screen-sharing apps gives scammers direct access to your device and banking OTPs.',
  },
  {
    id: 'q3',
    question:
      'A courier SMS includes http://indpost-track-help.in without HTTPS or a valid consignment number. What does this indicate?',
    options: [
      {
        label: 'A',
        text: 'A lookalike phishing domain impersonating India Post.',
        isCorrect: true,
      },
      { label: 'B', text: 'A faster express link for regional deliveries.', isCorrect: false },
      { label: 'C', text: 'A verified government domain.', isCorrect: false },
    ],
    correctFeedback:
      'Correct! Official India Post tracking uses indiapost.gov.in and valid consignment IDs.',
    wrongFeedback:
      'Watch out! Unencrypted HTTP lookalike domains are designed to harvest card details under the guise of a small redelivery fee.',
  },
];

export const DEFAULT_USER_SETTINGS: UserSettings = {
  fullName: '',
  email: '',
  defaultLanguage: 'auto',
  autoRedactPhones: true,
  saveHistoryLocally: true,
};

export const PARTIAL_EVIDENCE_JOURNEY = {
  message: '"Hi, please call me back on this number regarding your pending courier parcel."',
  journey: {
    stage1Impersonation: {
      riskLabel: 'Uncertain',
      summary: 'Not established — no specific courier brand or verified sender identity is named.',
      evidence: 'Not established',
      details:
        'Without a named courier company or consignment number, impersonation cannot be confirmed from text alone.',
    },
    stage2Pressure: {
      riskLabel: 'Low Signal',
      summary: 'Not established — no explicit deadline, threat, or reward bait is present.',
      evidence: 'Not established',
      details: 'No time-bound account freeze or legal intimidation is included in the message.',
    },
    stage3Action: {
      riskLabel: 'Medium Signal',
      summary: 'Requests a callback to an unknown phone number.',
      evidence: '"call me back on this number"',
      details: 'Calling unknown numbers can expose you to live social engineering (vishing).',
    },
    stage4Harm: {
      riskLabel: 'Conditional',
      summary: 'Potential voice phishing (vishing) if caller asks for OTP or delivery fee.',
      evidence: 'Not established until call occurs',
      details: 'Harm occurs only if the caller extracts an OTP, UPI PIN, or remote-access install.',
    },
    stage5Intervention: {
      riskLabel: 'Safe Action',
      summary: 'Check your courier tracking number directly on the official courier website.',
      evidence: 'Verify independently first',
      details: 'Never return calls on unverified numbers before checking your order history.',
    },
  },
};
