document.addEventListener('DOMContentLoaded', () => {
  const KEY = 'reviews_v2';

  const form = document.getElementById('review-form');
  const box = document.getElementById('review-box');
  const empty = document.getElementById('empty');
  const clearAllBtn = document.getElementById('clearAll');
  const ratingInput = document.getElementById('rating');
  const starInput = document.getElementById('star-input');

  function readReviews(){ try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch(e){ return []; } }
  function writeReviews(arr){ localStorage.setItem(KEY, JSON.stringify(arr)); }

  let currentRating = 0;

  function updateStars(n){
    if(!starInput) return;
    Array.from(starInput.querySelectorAll('button.star')).forEach(b=>{
      const val = Number(b.getAttribute('data-value') || 0);
      b.classList.toggle('active', val <= n);
      b.textContent = val <= n ? '★' : '☆';
      b.setAttribute('aria-pressed', val <= n ? 'true' : 'false');
    });
  }

  if(starInput){
    starInput.addEventListener('click', (e) => {
      const btn = e.target.closest && e.target.closest('button[data-value]');
      if(!btn) return;
      const v = Number(btn.getAttribute('data-value'));
      currentRating = v;
      if(ratingInput) ratingInput.value = v;
      updateStars(v);
    });

    starInput.addEventListener('mouseover', (e) => {
      const btn = e.target.closest && e.target.closest('button[data-value]');
      if(!btn) return;
      updateStars(Number(btn.getAttribute('data-value')));
    });
    starInput.addEventListener('mouseout', () => updateStars(currentRating));

    starInput.addEventListener('keydown', (e) => {
      const btn = e.target.closest && e.target.closest('button[data-value]');
      if(!btn) return;
      if(e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const v = Number(btn.getAttribute('data-value'));
        currentRating = v;
        if(ratingInput) ratingInput.value = v;
        updateStars(v);
      }
    });
  } else {
    console.warn('star-input element not found — star rating disabled');
  }

  function escapeHtml(s){
    return (s+'').replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  }

  function makeCard(r){
    const el = document.createElement('div');
    el.className = 'review-card';

    const avatar = document.createElement('div');
    avatar.className = 'avatar';
    avatar.textContent = (r.username || 'A').slice(0,1).toUpperCase();

    const body = document.createElement('div');
    body.className = 'card-body';

    const row = document.createElement('div');
    row.className = 'user-row';

    const name = document.createElement('div');
    name.innerHTML = `<div class="user-name">${escapeHtml(r.username || 'Anonymous')}</div>
                      <div class="time">${new Date(r.timestamp).toLocaleString()}</div>`;

    const right = document.createElement('div');
    right.innerHTML = `<div class="stars">${'★'.repeat(r.rating)}${'☆'.repeat(5-r.rating)}</div>`;

    row.appendChild(name);
    row.appendChild(right);

    const comment = document.createElement('div');
    comment.className = 'comment';
    comment.textContent = r.comment;

    const actions = document.createElement('div');
    actions.className = 'card-actions';

    const del = document.createElement('button');
    del.className = 'small-btn';
    del.textContent = 'Delete';
    del.addEventListener('click', () => {
      if(!confirm('Delete this review?')) return;
      const filtered = readReviews().filter(x => x.id !== r.id);
      writeReviews(filtered);
      render();
    });

    actions.appendChild(del);

    body.appendChild(row);
    body.appendChild(comment);
    body.appendChild(actions);

    el.appendChild(avatar);
    el.appendChild(body);

    return el;
  }

  function render(){
    const arr = readReviews();
    box.innerHTML = '';
    if(!arr.length){
      if(empty) empty.style.display = 'block';
      return;
    }
    if(empty) empty.style.display = 'none';

    arr.slice().reverse().forEach(r => box.appendChild(makeCard(r)));
  }

  if(form){
    form.addEventListener('submit', e => {
      e.preventDefault();
      const username = (form.username && form.username.value.trim()) || 'Anonymous';
      const comment = (form.comment && form.comment.value.trim()) || '';
      const rating = Number((form.rating && form.rating.value) || currentRating || 0);

      if(!comment || !rating){
        alert('Please provide a rating and comment.');
        return;
      }

      const review = {
        id: Date.now() + '-' + Math.random().toString(36).slice(2,8),
        username, comment, rating, timestamp: new Date().toISOString()
      };

      const all = readReviews();
      all.push(review);
      writeReviews(all);

      form.reset();
      currentRating = 0;
      updateStars(0);
      render();
    });

    form.addEventListener('reset', () => {
      setTimeout(() => {
        currentRating = 0;
        if(ratingInput) ratingInput.value = '';
        updateStars(0);
      }, 10);
    });
  } else {
    console.error('Form element (#review-form) not found. Reviews cannot be posted.');
  }

  if(clearAllBtn){
    clearAllBtn.addEventListener('click', () => {
      if(!confirm('Clear all saved reviews?')) return;
      try {
        localStorage.removeItem(KEY);
      } catch(e) { console.error('Could not clear storage', e); }
      render();
    });
  } else {
    console.warn('Clear all button (#clearAll) not found.');
  }

  render();
});
