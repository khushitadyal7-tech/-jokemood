let currentMood = null;
let currentJokeIndex = -1;
let currentMoodJokes = [];

const jokeText = document.getElementById('joke-text');
const jokeCard = document.getElementById('joke-card');
const nextBtn = document.getElementById('next-joke');
const copyBtn = document.getElementById('copy-joke');
const likeBtn = document.getElementById('like-joke');
const moodBtns = document.querySelectorAll('.mood-btn');
const body = document.body;

// Initialize
function init() {
  // jokesDatabase is globally available from jokes_data.js
  if (typeof jokesDatabase !== 'undefined') {
    const totalCount = Object.values(jokesDatabase).reduce((a, b) => a + b.length, 0);
    jokeText.innerHTML = `
      <div class="loader-content">
        <span style="font-size: 2.5rem; margin-bottom: 1rem;">✨</span>
        <span>Welcome! <b>${totalCount}</b> hand-picked jokes are ready to brighten your day.</span>
        <span style="font-size: 0.9rem; margin-top: 1rem; color: var(--text-secondary);">Select a mood to start!</span>
      </div>
    `;
  } else {
    jokeText.innerText = "Error: Joke library not found. Please refresh.";
  }

  moodBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const mood = btn.getAttribute('data-mood');
      setMood(mood);
      
      // Update UI active state
      moodBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      // Update Theme
      body.className = ''; // Reset
      if (mood !== 'random') {
        body.classList.add(`theme-${mood}`);
      }
    });
  });

  nextBtn.addEventListener('click', showNextJoke);
  copyBtn.addEventListener('click', copyJoke);
  likeBtn.addEventListener('click', toggleLike);
}

function setMood(mood) {
  currentMood = mood;
  
  if (mood === 'random') {
    // Combine all jokes for random mode
    currentMoodJokes = Object.values(jokesDatabase).flat();
  } else {
    currentMoodJokes = jokesDatabase[mood] || [];
  }
  
  if (currentMoodJokes.length === 0) {
      jokeText.innerText = "Mood loading... Try another one!";
      return;
  }
  
  showNextJoke();
  
  // Enable buttons
  nextBtn.disabled = false;
  copyBtn.disabled = false;
  likeBtn.disabled = false;
  likeBtn.classList.remove('liked');
}

function showNextJoke() {
  if (currentMoodJokes.length === 0) return;
  
  // Pick a random joke
  let newIndex;
  do {
    newIndex = Math.floor(Math.random() * currentMoodJokes.length);
  } while (newIndex === currentJokeIndex && currentMoodJokes.length > 1);
  
  currentJokeIndex = newIndex;
  const joke = currentMoodJokes[currentJokeIndex];
  
  // Animate transition
  jokeText.style.opacity = 0;
  jokeCard.style.transform = "scale(0.98)";
  
  setTimeout(() => {
    // Process new lines
    jokeText.innerHTML = joke.replace(/\n/g, '<br>');
    jokeText.style.opacity = 1;
    jokeCard.style.transform = "scale(1)";
    jokeText.classList.remove('animate');
    void jokeText.offsetWidth; // Trigger reflow
    jokeText.classList.add('animate');
    likeBtn.classList.remove('liked');
  }, 300);
}

async function copyJoke() {
  const text = jokeText.innerText;
  try {
    await navigator.clipboard.writeText(text);
    const originalContent = copyBtn.innerHTML;
    copyBtn.innerHTML = '<span>Copied! 🎉</span>';
    setTimeout(() => {
      copyBtn.innerHTML = originalContent;
    }, 2000);
  } catch (err) {
    console.error('Failed to copy: ', err);
  }
}

function toggleLike() {
  likeBtn.classList.toggle('liked');
}

init();
