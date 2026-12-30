import { guessIcon, iconOf } from './icons';

test.each([
  ['Morning run', 'run'],
  ['Drink water', 'water'],
  ['Strength training', 'gym'],
  ['Late-night snacking', 'snack'],
  ['Brush teeth', 'care'],
  ['Read 10 pages', 'book'],
  ['Coffee', 'coffee'],
  ['Team standup', 'check'],
  ['Bread', 'check'],
])('%s gets the %s icon', (name, icon) => {
  expect(guessIcon(name)).toBe(icon);
});

test('a chosen icon wins over the guess', () => {
  expect(iconOf({ name: 'Coffee', icon: 'star' })).toBe('star');
  expect(iconOf(undefined)).toBe('check');
});
