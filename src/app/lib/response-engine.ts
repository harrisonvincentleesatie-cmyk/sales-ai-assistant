// LIFE INSURANCE RESPONSE ENGINE
// Core logic for objection handling

export const lifeInsuranceObjections = [
  "The premium is too high for my budget right now.",
  "I need to talk to my spouse about this first.",
  "I already have enough coverage through work.",
  "I'm too young to need life insurance.",
  "The underwriting process seems too complicated.",
  "I've heard insurance companies don't pay out.",
  "I'd rather invest the money instead.",
  "Can you just email me the information?",
  "I'll think about it and get back to you.",
  "Other companies are offering lower rates."
];

export const lifeInsuranceResponses = {
  PRICE: {
    SOFT: "I understand budget is tight. What if we look at a term policy that's 30% cheaper?",
    ASSERTIVE: "The premium protects your family's future. For ${amount}/month, they get ${coverage} if something happens.",
    CONSULTATIVE: "Let's compare cost vs. benefit. The premium is X, but the payout is 20x that for your family."
  },
  TIMING: {
    SOFT: "Totally understand. When would be better to reconnect?",
    ASSERTIVE: "Rates increase 8% each year after 30. Starting now locks in today's price.",
    CONSULTATIVE: "Would it help if I joined the conversation with your spouse to answer questions?"
  },
  NEED: {
    SOFT: "Work policies often end if you leave. How much would you want to supplement?",
    ASSERTIVE: "Work coverage averages 1-2x salary. Most families need 7-10x for security.",
    CONSULTATIVE: "Can I ask what your work policy covers and for how long?"
  },
  TRUST: {
    SOFT: "I understand the hesitation. Our company has paid 99% of claims for 20 years.",
    ASSERTIVE: "We're rated A+ by AM Best. Let me share our claims payment history.",
    CONSULTATIVE: "What specifically concerns you about insurance companies?"
  },
  GENERAL: {
    SOFT: "I understand your concern. Could you tell me more?",
    ASSERTIVE: "That's important to address. Let me explain how we handle that.",
    CONSULTATIVE: "Help me understand what's most important to you here."
  }
};

// Detect objection type (FAST - under 100ms)
export function detectObjectionType(text: string): string {
  const lower = text.toLowerCase();
  
  if (lower.includes('expensive') || lower.includes('cost') || lower.includes('premium') || lower.includes('budget') || lower.includes('price')) {
    return 'PRICE';
  }
  
  if (lower.includes('think') || lower.includes('later') || lower.includes('spouse') || lower.includes('decide') || lower.includes('talk to')) {
    return 'TIMING';
  }
  
  if (lower.includes('coverage') || lower.includes('already') || lower.includes('work') || lower.includes('need') || lower.includes('young')) {
    return 'NEED';
  }
  
  if (lower.includes('trust') || lower.includes('scam') || lower.includes('complicated') || lower.includes('fine print') || lower.includes('pay out')) {
    return 'TRUST';
  }
  
  return 'GENERAL';
}

// Generate 3 response options
export function generateResponses(objectionType: string, tone: 'SOFT' | 'ASSERTIVE' | 'CONSULTATIVE' = 'CONSULTATIVE'): string[] {
  const responses = lifeInsuranceResponses[objectionType as keyof typeof lifeInsuranceResponses] || lifeInsuranceResponses.GENERAL;
  
  // Always return 3 options with selected tone first
  const allTones: ('SOFT' | 'ASSERTIVE' | 'CONSULTATIVE')[] = ['SOFT', 'ASSERTIVE', 'CONSULTATIVE'];
  const orderedTones = [tone, ...allTones.filter(t => t !== tone)];
  
  const result = orderedTones.map(t => responses[t]).filter(Boolean) as string[];
  
  // Ensure we always have 3 responses
  while (result.length < 3) {
    result.push("I understand. Let me address that specifically.");
  }
  
  return result.slice(0, 3);
}

// Filter out non-compliant phrases
export function filterCompliant(responses: string[]): string[] {
  const bannedPhrases = [
    'guaranteed',
    'won\'t cost you',
    'risk-free',
    '100% safe',
    'no risk',
    'promise',
    'definitely',
    'certainly'
  ];
  
  return responses.filter(response => {
    const lower = response.toLowerCase();
    return !bannedPhrases.some(phrase => lower.includes(phrase));
  });
}

// Calculate confidence score (0-100)
export function calculateConfidence(objectionType: string): number {
  const confidenceScores = {
    'PRICE': 95,
    'TIMING': 90,
    'NEED': 85,
    'TRUST': 80,
    'GENERAL': 70
  };
  
  return confidenceScores[objectionType as keyof typeof confidenceScores] || 70;
}