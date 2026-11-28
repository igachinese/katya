import {startRoute, wireChoices, saveFields, wireCompletion} from './dec06-activities.js';

wireChoices();
const homework = document.querySelector('#mark-complete');
if (homework) wireCompletion('chinese-homework:katya:task-route-diary-nov29');
saveFields(homework ? 'katya.route-diary.v1' : 'katya.cinema-route.v1');
const wordToggle = document.querySelector('#hide-words');
wordToggle?.addEventListener('click', () => {
  const conceal = wordToggle.getAttribute('aria-pressed') === 'false';
  wordToggle.setAttribute('aria-pressed', String(conceal));
  wordToggle.textContent = conceal ? 'Показать китайский текст' : 'Спрятать китайский текст';
  document.querySelectorAll('#route-words .dec-zh, #route-words .dec-pinyin').forEach(word => {
    word.hidden = conceal;
  });
});
startRoute();
