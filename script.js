const searchInput = document.getElementById('search');
const emojiContainer = document.getElementById('emojis');
const hint = document.getElementById('hint');
const clearButton = document.getElementById('clear');
const toast = document.getElementById('toast');

let allEmojis = [];
let toastTimer;

// Загружаем полный список эмодзи из отдельного JSON-файла.
async function loadEmojis() {
  try {
    const response = await fetch('./emojis.json');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    allEmojis = await response.json();
    hint.textContent = `Загружено эмодзи: ${allEmojis.length}. Введи название или ключевое слово.`;
  } catch (error) {
    console.error('Не удалось загрузить emojis.json:', error);
    hint.textContent = 'Не удалось загрузить emojis.json. Открой проект через Live Server.';
  }
}

function showEmojis(list) {
  emojiContainer.replaceChildren();

  if (!list.length) {
    const empty = document.createElement('div');
    empty.className = 'empty';
    empty.textContent = 'Ничего не найдено. Попробуй другое слово.';
    emojiContainer.appendChild(empty);
    hint.textContent = '0 результатов';
    return;
  }

  const fragment = document.createDocumentFragment();

  list.forEach(item => {
    const card = document.createElement('button');
    card.className = 'card';
    card.type = 'button';
    card.setAttribute('aria-label', `Скопировать ${item.title} ${item.emoji}`);

    const icon = document.createElement('div');
    icon.className = 'emoji';
    icon.textContent = item.emoji;

    const title = document.createElement('h3');
    title.textContent = item.title;

    const keywords = document.createElement('p');
    keywords.textContent = item.keywords;

    card.append(icon, title, keywords);
    card.addEventListener('click', () => copyEmoji(item.emoji));
    fragment.appendChild(card);
  });

  emojiContainer.appendChild(fragment);
  hint.textContent = `${list.length} результатов · нажми на карточку, чтобы скопировать`;
}

function searchEmojis() {
  const query = searchInput.value.trim().toLocaleLowerCase();
  clearButton.classList.toggle('visible', query.length > 0);

  if (!query) {
    emojiContainer.replaceChildren();
    hint.textContent = `Загружено эмодзи: ${allEmojis.length}. Введи название или ключевое слово.`;
    return;
  }

  const results = allEmojis.filter(item => {
    const searchableText = `${item.title} ${item.keywords} ${item.emoji}`.toLocaleLowerCase();
    return searchableText.includes(query);
  });

  showEmojis(results.slice(0, 60));
}

async function copyEmoji(emoji) {
  try {
    await navigator.clipboard.writeText(emoji);
  } catch {
    const temporary = document.createElement('textarea');
    temporary.value = emoji;
    temporary.style.position = 'fixed';
    temporary.style.opacity = '0';
    document.body.appendChild(temporary);
    temporary.select();
    document.execCommand('copy');
    temporary.remove();
  }

  toast.textContent = `Скопировано: ${emoji}`;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 1700);
}

searchInput.addEventListener('input', searchEmojis);
clearButton.addEventListener('click', () => {
  searchInput.value = '';
  searchEmojis();
  searchInput.focus();
});

loadEmojis();
