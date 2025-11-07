const noteInput = document.getElementById('noteInput') as HTMLTextAreaElement;
const tagInput = document.getElementById('tagInput') as HTMLInputElement;
const startBtn = document.getElementById('startBtn') as HTMLButtonElement;
const pauseBtn = document.getElementById('pauseBtn') as HTMLButtonElement;
const saveBtn = document.getElementById('saveBtn') as HTMLButtonElement;
const notesList = document.getElementById('notesList') as HTMLUListElement;

const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
if (!SpeechRecognition) alert("Votre navigateur ne supporte pas la dictée vocale !");

const recognition = new SpeechRecognition();
recognition.lang = 'fr-FR';
recognition.interimResults = true;
recognition.continuous = true;

interface Note { text: string; tag?: string; }
let savedNotes: Note[] = JSON.parse(localStorage.getItem('notes') || '[]');

let isDictating = false;
let accumulatedText = '';

recognition.onresult = (event: any) => {
  const transcript = Array.from(event.results).map((r: any) => r[0].transcript).join('');
  noteInput.value = accumulatedText + transcript;
};

recognition.onend = () => { if (isDictating) recognition.start(); };

startBtn.onclick = () => { accumulatedText = noteInput.value; recognition.start(); isDictating = true; };
pauseBtn.onclick = () => { accumulatedText = noteInput.value; recognition.stop(); isDictating = false; };

saveBtn.onclick = () => {
  const text = noteInput.value.trim();
  if (!text) return;
  const tag = tagInput.value.trim() || undefined;
  savedNotes.push({ text, tag });
  localStorage.setItem('notes', JSON.stringify(savedNotes));
  noteInput.value = '';
  tagInput.value = '';
  accumulatedText = '';
  renderNotes();
};

// Fonction pour générer couleur selon le tag
function getTagColor(tag: string): string {
  let hash = 0;
  for (let i = 0; i < tag.length; i++) hash = tag.charCodeAt(i) + ((hash << 5) - hash);
  const c = (hash & 0x00FFFFFF).toString(16).toUpperCase();
  return '#' + '00000'.substring(0, 6 - c.length) + c;
}

function renderNotes() {
  notesList.innerHTML = '';
  [...savedNotes].reverse().forEach((note, i) => {
    const li = document.createElement('li');
    li.className = 'bg-white p-3 rounded shadow flex justify-between items-center';

    const span = document.createElement('span');
    span.className = 'flex items-center gap-2';
    
    const textSpan = document.createElement('span');
    textSpan.textContent = note.text;
    span.appendChild(textSpan);

    if (note.tag) {
      const tagSpan = document.createElement('span');
      tagSpan.textContent = `#${note.tag}`;
      tagSpan.className = 'text-white text-xs px-2 py-0.5 rounded';
      tagSpan.style.backgroundColor = getTagColor(note.tag); // couleur dynamique
      span.appendChild(tagSpan);
    }

    const deleteBtn = document.createElement('span');
    deleteBtn.className = 'bg-red-500 text-white px-2 py-0.5 rounded cursor-pointer hover:bg-red-600';
    deleteBtn.textContent = '❌';
    deleteBtn.onclick = () => {
      savedNotes.splice(savedNotes.length - 1 - i, 1);
      localStorage.setItem('notes', JSON.stringify(savedNotes));
      renderNotes();
    };

    li.appendChild(span);
    li.appendChild(deleteBtn);
    notesList.appendChild(li);
  });
}
renderNotes();
