// The keys that answer a question, shared by the main menu's settings and the player screen.
const ANSWER_KEYS = [
  ...['▲', '◆', '●', '■'].map((shape, i) => ({ id: `answer${i + 1}`, label: `Answer ${shape}`, keys: [`Digit${i + 1}`, `Numpad${i + 1}`] })),
  { id: 'submit', label: 'Submit several answers', keys: ['Enter', 'NumpadEnter'] },
];
