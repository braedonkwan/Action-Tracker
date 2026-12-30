// Icon names an action can use, and a guess from its name so that every action
// has a fitting icon without the user choosing one.
const RULES = [
  ['smoke', /\b(smok|cigar|vap|nicotine)/],
  ['drink', /\b(alcohol|beer|wine|drinking|liquor|cocktail)/],
  ['coffee', /\b(coffee|caffeine|espresso|tea\b|latte)/],
  ['water', /\b(water|hydrat)/],
  ['snack', /\b(snack|junk|fast food|candy|sugar|sweets|soda|chips|dessert|chocolate)/],
  ['pill', /\b(vitamin|medic|pill|supplement|creatine)/],
  ['bike', /\b(bik|cycl)/],
  ['swim', /\b(swim|pool)/],
  ['walk', /\b(walk|steps|hik)/],
  ['stretch', /\b(stretch|yoga|meditat|breath|mindful|pilates|pray)/],
  ['run', /\b(run|jog|cardio|sprint)/],
  ['gym', /\b(gym|strength|lift|weights|workout|exercise|push-?ups?|pull-?ups?|squat|train)/],
  ['sleep', /\b(sleep|bed|nap\b|rest\b)/],
  ['book', /\b(read|book)/],
  ['write', /\b(journal|writ|diary|blog)/],
  ['study', /\b(stud|learn|class|course|homework|lecture|language|spanish|french|duolingo)/],
  ['code', /\b(cod(e|ing)|program|leetcode|github)/],
  ['art', /\b(draw|paint|art\b|sketch|design)/],
  ['music', /\b(music|guitar|piano|sing|practice|violin|drum)/],
  ['clean', /\b(clean|laundry|dishes|tidy|vacuum|chore)/],
  ['meal', /\b(cook|meal|eat|breakfast|lunch|dinner|fruit|vegetable|salad|protein)/],
  ['money', /\b(sav(e|ing)|money|budget|invest)/],
  ['shop', /\b(shop|spend|buy|purchase|online order)/],
  ['phone', /\b(phone|scroll|social media|instagram|tiktok|twitter|reddit|screen)/],
  ['game', /\b(gam(e|ing)|xbox|playstation)/],
  ['tv', /\b(tv\b|netflix|youtube|movie|show)/],
  ['pet', /\b(dog|cat\b|pet)/],
  ['people', /\b(call|family|friend|mom|dad|parents)/],
  ['care', /\b(floss|teeth|brush|skin|shower|shave)/],
  ['sun', /\b(sun|outside|outdoors|morning|wake)/],
];

export const DEFAULT_ICON = 'check';
export const ICON_NAMES = [DEFAULT_ICON, ...RULES.map(([name]) => name), 'heart', 'star'];

export function guessIcon(name) {
  const text = name.toLowerCase();
  const rule = RULES.find(([, pattern]) => pattern.test(text));
  return rule ? rule[0] : DEFAULT_ICON;
}

export const iconOf = (action) => (action ? action.icon || guessIcon(action.name) : DEFAULT_ICON);
