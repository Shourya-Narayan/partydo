export const NO_EXCUSES = [
  'Nahi Dungi',
  'Budget tight hai',
  'Kuch Blinkit krdu?',
  'Month end chal raha',
  'Next week pakka?',
  'UPI down hai yaar',
  'Ghar pe khana bana hai',
  'Mummy mana karegi',
  'Arey ruk jaa yaar',
  'Theek hai, sochti hoon...',
  'Click the other one',
];

export const GOLDEN_EXCUSE_INDEX = 2;

export const DRAMATIC_PLEAS = [
  'Ek chhoti si treat se kya hi chala jayega?',
  'Budget tight hai? Chhoti si treat bhi chalegi yaar...',
  'Blinkit se kaam nahi chalega, asli wali party chahiye!',
  'Month end toh har mahine aata hai, dil mat tod.',
  '"Next week" bolke log gayab ho jaate hain.',
  'UPI down hai toh cash nikaal, bahane mat bana.',
  'Ghar ka khana roz hota hai, party roz nahi hoti.',
  'Aunty ko mat laa beech mein, party tu de rahi hai.',
  'Dekh le, aankhon se poora samundar bhar gaya hai.',
  'Ab bas kar, kitna rulaayegi bechaare ko?',
  'Tera dil patthar ka hai kya? Haan bol de ab.',
];

export const POKE_LINES = [
  'ouch... dil pe lagta hai',
  'bas ek party hi toh maangi hai',
  'ab toh rula hi diya',
  'sad face intensifying...',
  'party de de yaar please',
  'aansu ruk nahi rahe',
];

export const SILENCED_BUBBLES = [
  'okay sorry... chup hoon... (par party?)',
  'theek hai, knife neeche rakho!!',
  'muh band... bas aankhon se maang raha hoon',
  'haan madam, ekdum shaant...',
  'dara diya yaar... par treat toh chahiye',
];

export const SILENCED_SUBTITLES = [
  '*pin-drop silence* ... (whispering: party?)',
  'Bilkul chup. Ek shabd nahi bolunga. Bas treat de dena.',
  'Okay okay sorry! Muh pe tape laga liya, ab khush?',
  'Knife se darr lagta hai... par bhookh usse zyada lagti hai.',
  'Ekdum silent mode ON. (Still waiting for party tho.)',
];

export const DUKH_STAGES = [
  { min: 0, label: 'Quietly Hoping', act: 'ACT I · SAD FACE' },
  { min: 15, label: 'Thoda Udaas', act: 'ACT I · SAD FACE' },
  { min: 35, label: 'Dil Toot Raha Hai', act: 'ACT II · SAD FACE' },
  { min: 55, label: 'Aansu Overflow', act: 'ACT II · DEEP DUKH' },
  { min: 75, label: 'Extreme Emotional Damage', act: 'ACT III · BETRAYAL' },
  { min: 92, label: 'Peak Heartbreak', act: 'FINAL ACT · SEND HELP' },
];

export function getDukhStage(dukhLevel) {
  let current = DUKH_STAGES[0];
  for (const stage of DUKH_STAGES) {
    if (dukhLevel >= stage.min) current = stage;
  }
  return current;
}
