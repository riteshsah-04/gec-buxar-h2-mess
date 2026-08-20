const PROFANITY = [
  'fuck', 'shit', 'bitch', 'bastard', 'asshole', 'dick', 'piss',
  'cunt', 'motherfucker', 'wanker', 'slut', 'whore', 'bollocks',
];

export function cleanProfanity(text: string): string {
  let cleaned = text;
  for (const word of PROFANITY) {
    const re = new RegExp(word, 'gi');
    cleaned = cleaned.replace(re, '*'.repeat(word.length));
  }
  return cleaned;
}
