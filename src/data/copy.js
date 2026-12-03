export const NO_EXCUSES = [
  'Nahi Dunga',
  'Budget tight hai',
  'Month end chal raha',
  'Next week pakka?',
  'Bas chai pila du?',
  'UPI down hai yaar',
  'Ghar pe khana bana hai',
  'Mummy mana karegi',
  'Arey ruk jaa bhai',
  'Theek hai, sochta hoon...',
  'Click the other one',
];

export const DRAMATIC_PLEAS = [
  'Ek chhoti si treat se kya hi chala jayega?',
  'Budget tight hai? Samosa-chai bhi chalegi yaar...',
  'Month end toh har mahine aata hai, dil mat tod.',
  '"Next week" bolke log gayab ho jaate hain.',
  'Chai? Seriously? Itna sasta samjha hai mujhe?',
  'UPI down hai toh cash nikaal, bahane mat bana.',
  'Ghar ka khana roz hota hai, party roz nahi hoti.',
  'Aunty ko mat laa beech mein, party tu de raha hai.',
  'Dekh le, aankhon se poora samundar bhar gaya hai.',
  'Ab bas kar, kitna rulaayega bechaare ko?',
  'Tera dil patthar ka hai kya? Haan bol de ab.',
];

export const POKE_LINES = [
  'ouch... dil pe lagta hai',
  'bas ek party hi toh maangi hai',
  'ab toh rula hi diya',
  'sad face intensifying...',
  'party de de bhai please',
  'aansu ruk nahi rahe',
];

export const DUKH_STAGES = [
  { min: 0, label: 'Quietly Hoping', act: 'ACT I · SAD FACE' },
  { min: 15, label: 'Thoda Udaas', act: 'ACT I · SAD FACE' },
  { min: 35, label: 'Dil Toot Raha Hai', act: 'ACT II · SAD FACE' },
  { min: 55, label: 'Aansu Overflow', act: 'ACT II · DEEP DUKH' },
  { min: 75, label: 'Extreme Emotional Damage', act: 'ACT III · BETRAYAL' },
  { min: 92, label: 'Peak Heartbreak', act: 'FINAL ACT · SEND HELP' },
];

export const TREAT_OPTIONS = [
  { id: 'biryani', label: 'Biryani', tag: 'Royal Feast' },
  { id: 'pizza', label: 'Pizza', tag: 'Extra Cheese' },
  { id: 'cafe', label: 'Cafe Treat', tag: 'Coffee + Dessert' },
  { id: 'full', label: 'Full Party', tag: 'No Budget Cap' },
  { id: 'chai', label: 'Chai + Samosa', tag: 'Classic Tapri' },
];

export const WHEN_OPTIONS = [
  'Aaj Shaam',
  'Kal Pakka',
  'This Weekend',
  'Whenever You Say',
];

export function getDukhStage(dukhLevel) {
  let current = DUKH_STAGES[0];
  for (const stage of DUKH_STAGES) {
    if (dukhLevel >= stage.min) current = stage;
  }
  return current;
}
