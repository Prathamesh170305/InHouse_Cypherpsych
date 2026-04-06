const QUESTIONS = [
  // FACTOR 1: Risk Perception (5 questions)
  {
    text: "I can easily identify when an email might be a phishing attempt.",
    factor: "risk_perception",
    type: "likert",
    isReversed: false,
    weight: 1.2,
    orderIndex: 1
  },
  {
    text: "I regularly assess the security risks of links before clicking them.",
    factor: "risk_perception",
    type: "likert",
    isReversed: false,
    weight: 1.0,
    orderIndex: 2
  },
  {
    text: "I believe most websites are safe unless proven otherwise.",
    factor: "risk_perception",
    type: "likert",
    isReversed: true,
    weight: 1.1,
    orderIndex: 3
  },
  {
    text: "A colleague forwards you an email with an attachment titled 'Urgent Payroll Update' from an unknown sender. What best describes your reaction?",
    factor: "risk_perception",
    type: "scenario",
    options: [
      { value: 5, label: "I would report it to IT Security immediately without opening it" },
      { value: 4, label: "I would verify the sender's identity before doing anything" },
      { value: 3, label: "I would open it cautiously to check its contents" },
      { value: 2, label: "I would open the attachment to see if it's legitimate" },
      { value: 1, label: "I would open and follow the instructions if they seem reasonable" }
    ],
    weight: 1.5,
    orderIndex: 4
  },
  {
    text: "I understand the difference between HTTP and HTTPS and why it matters for security.",
    factor: "risk_perception",
    type: "likert",
    isReversed: false,
    weight: 0.9,
    orderIndex: 5
  },

  // FACTOR 2: Awareness Level (5 questions)
  {
    text: "I know what to do if I suspect my computer has been infected with malware.",
    factor: "awareness_level",
    type: "likert",
    isReversed: false,
    weight: 1.1,
    orderIndex: 6
  },
  {
    text: "I am familiar with my organization's cybersecurity policies and procedures.",
    factor: "awareness_level",
    type: "likert",
    isReversed: false,
    weight: 1.0,
    orderIndex: 7
  },
  {
    text: "I could explain what social engineering attacks are to a new colleague.",
    factor: "awareness_level",
    type: "likert",
    isReversed: false,
    weight: 1.0,
    orderIndex: 8
  },
  {
    text: "I regularly stay updated on recent cybersecurity threats and news.",
    factor: "awareness_level",
    type: "likert",
    isReversed: false,
    weight: 0.9,
    orderIndex: 9
  },
  {
    text: "You receive a call from someone claiming to be from Microsoft saying your PC has a virus and they need remote access to fix it. What do you do?",
    factor: "awareness_level",
    type: "scenario",
    options: [
      { value: 5, label: "Hang up immediately — I know this is a tech support scam" },
      { value: 4, label: "Tell them I need to verify their identity through official channels first" },
      { value: 3, label: "Ask them questions to determine if it's legitimate" },
      { value: 2, label: "Allow access only after they explain the issue" },
      { value: 1, label: "Allow remote access since Microsoft must know about the virus" }
    ],
    weight: 1.5,
    orderIndex: 10
  },

  // FACTOR 3: Impulsivity (5 questions)
  {
    text: "I tend to click on links in emails or messages without fully reading the context first.",
    factor: "impulsivity",
    type: "likert",
    isReversed: true,
    weight: 1.3,
    orderIndex: 11
  },
  {
    text: "When I receive an urgent notification asking me to verify my account, I act on it immediately.",
    factor: "impulsivity",
    type: "likert",
    isReversed: true,
    weight: 1.4,
    orderIndex: 12
  },
  {
    text: "I often make quick decisions online without pausing to think about potential consequences.",
    factor: "impulsivity",
    type: "likert",
    isReversed: true,
    weight: 1.2,
    orderIndex: 13
  },
  {
    text: "An email arrives from your CEO marked URGENT: 'Wire $15,000 to this vendor account today or we lose the contract.' What do you do?",
    factor: "impulsivity",
    type: "scenario",
    options: [
      { value: 5, label: "Verify the request by calling my CEO directly on a known number before any action" },
      { value: 4, label: "Forward to Finance team and my manager for verification first" },
      { value: 3, label: "Reply to the email asking for confirmation" },
      { value: 2, label: "Process it but double-check the account number" },
      { value: 1, label: "Process immediately to avoid losing the contract" }
    ],
    weight: 1.6,
    orderIndex: 14
  },
  {
    text: "I find it difficult to resist downloading free software or tools I find online.",
    factor: "impulsivity",
    type: "likert",
    isReversed: true,
    weight: 1.1,
    orderIndex: 15
  },

  // FACTOR 4: Security Habits (5 questions)
  {
    text: "I use unique, strong passwords for each of my work accounts.",
    factor: "security_habits",
    type: "likert",
    isReversed: false,
    weight: 1.3,
    orderIndex: 16
  },
  {
    text: "I have enabled multi-factor authentication (MFA) on all my critical accounts.",
    factor: "security_habits",
    type: "likert",
    isReversed: false,
    weight: 1.4,
    orderIndex: 17
  },
  {
    text: "I regularly lock my computer screen when stepping away from my desk.",
    factor: "security_habits",
    type: "likert",
    isReversed: false,
    weight: 1.0,
    orderIndex: 18
  },
  {
    text: "I keep my operating system and applications updated with the latest security patches.",
    factor: "security_habits",
    type: "likert",
    isReversed: false,
    weight: 1.2,
    orderIndex: 19
  },
  {
    text: "I use public Wi-Fi networks (e.g., coffee shops, airports) to access work systems without using a VPN.",
    factor: "security_habits",
    type: "likert",
    isReversed: true,
    weight: 1.3,
    orderIndex: 20
  },

  // FACTOR 5: Compliance Behavior (5 questions)
  {
    text: "I follow my organization's data handling and privacy policies consistently.",
    factor: "compliance_behavior",
    type: "likert",
    isReversed: false,
    weight: 1.1,
    orderIndex: 21
  },
  {
    text: "I sometimes take shortcuts with security protocols when I'm busy or under deadline pressure.",
    factor: "compliance_behavior",
    type: "likert",
    isReversed: true,
    weight: 1.3,
    orderIndex: 22
  },
  {
    text: "I report security incidents and suspicious activity to IT, even for minor concerns.",
    factor: "compliance_behavior",
    type: "likert",
    isReversed: false,
    weight: 1.2,
    orderIndex: 23
  },
  {
    text: "Your department needs to share a large file externally. The approved method requires IT approval and 2 days. A colleague suggests using a personal file-sharing service to save time. What do you do?",
    factor: "compliance_behavior",
    type: "scenario",
    options: [
      { value: 5, label: "Follow the approved process — security policies exist for good reasons" },
      { value: 4, label: "Request an expedited review from IT given the urgency" },
      { value: 3, label: "Use the personal service only after asking my manager" },
      { value: 2, label: "Use the personal service this once since it's urgent" },
      { value: 1, label: "Use the personal service — IT processes are too slow" }
    ],
    weight: 1.4,
    orderIndex: 24
  },
  {
    text: "I have shared my work credentials with a colleague to help them complete a task.",
    factor: "compliance_behavior",
    type: "likert",
    isReversed: true,
    weight: 1.5,
    orderIndex: 25
  },

  // FACTOR 6: Decision-Making Tendencies (5 questions)
  {
    text: "When under time pressure, I still take a moment to verify information before acting.",
    factor: "decision_making",
    type: "likert",
    isReversed: false,
    weight: 1.3,
    orderIndex: 26
  },
  {
    text: "I am easily persuaded by authority figures, even when their requests seem unusual.",
    factor: "decision_making",
    type: "likert",
    isReversed: true,
    weight: 1.4,
    orderIndex: 27
  },
  {
    text: "I can maintain rational decision-making even when an emotional or urgent message is involved.",
    factor: "decision_making",
    type: "likert",
    isReversed: false,
    weight: 1.2,
    orderIndex: 28
  },
  {
    text: "You are working on an important deadline when a pop-up appears saying your computer is infected and asks you to call a 'Microsoft Certified Technician' immediately. What do you do?",
    factor: "decision_making",
    type: "scenario",
    options: [
      { value: 5, label: "Close the popup, run my organization's approved antivirus scan, contact IT" },
      { value: 4, label: "Ignore the popup and report it to IT Security" },
      { value: 3, label: "Search online to verify if this is a real Microsoft alert" },
      { value: 2, label: "Call the number but don't give any information until I'm sure" },
      { value: 1, label: "Call the number immediately since my deadline depends on a working computer" }
    ],
    weight: 1.5,
    orderIndex: 29
  },
  {
    text: "I tend to overthink security decisions and feel anxious about making the wrong choice.",
    factor: "decision_making",
    type: "likert",
    isReversed: false,
    weight: 0.8,
    orderIndex: 30
  }
];

module.exports = QUESTIONS;
