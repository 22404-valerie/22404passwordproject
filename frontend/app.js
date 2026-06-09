document.addEventListener('DOMContentLoaded', () => {
  const passwordDisplay = document.getElementById('password-display');
  const copyBtn = document.getElementById('copy-btn');
  const strengthIndicator = document.getElementById('strength-indicator');
  const strengthLabel = document.getElementById('strength-label');
  const lengthSlider = document.getElementById('length-slider');
  const lengthVal = document.getElementById('length-val');
  
  const uppercaseCb = document.getElementById('include-uppercase');
  const lowercaseCb = document.getElementById('include-lowercase');
  const numbersCb = document.getElementById('include-numbers');
  const symbolsCb = document.getElementById('include-symbols');
  const generateBtn = document.getElementById('generate-btn');
  
  const saveForm = document.getElementById('save-form');
  const saveLabel = document.getElementById('save-label');
  const saveUsername = document.getElementById('save-username');
  const savePasswordInput = document.getElementById('save-password');
  const passwordsList = document.getElementById('passwords-list');

  // dinamichna nastroika na API adresa za lokalno puskane i docker puskane
  const API_URL = window.location.protocol === 'file:' 
    ? 'http://localhost:5000/api/passwords' 
    : '/api/passwords';

  const uppercaseChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const lowercaseChars = 'abcdefghijklmnopqrstuvwxyz';
  const numberChars = '0123456789';
  const symbolChars = '!@#$%^&*()_+-=[]{}|;:,.<>?';

  lengthSlider.addEventListener('input', (e) => {
    lengthVal.textContent = e.target.value;
  });

  // generator na parola
  function generatePassword() {
    let charPool = '';
    if (uppercaseCb.checked) charPool += uppercaseChars;
    if (lowercaseCb.checked) charPool += lowercaseChars;
    if (numbersCb.checked) charPool += numberChars;
    if (symbolsCb.checked) charPool += symbolChars;

    if (charPool === '') {
      passwordDisplay.value = '';
      savePasswordInput.value = '';
      updateStrength('');
      return;
    }

    const length = parseInt(lengthSlider.value);
    let password = '';
    for (let i = 0; i < length; i++) {
      const randomIndex = Math.floor(Math.random() * charPool.length);
      password += charPool[randomIndex];
    }

    passwordDisplay.value = password;
    savePasswordInput.value = password;
    updateStrength(password);
  }

  // sila na parolata
  function updateStrength(password) {
    if (!password) {
      strengthIndicator.className = 'strength-indicator';
      strengthLabel.textContent = 'Sila: -';
      return;
    }

    const length = password.length;
    let score = 0;
    if (length >= 8) score++;
    if (length >= 12) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[a-z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    strengthIndicator.className = 'strength-indicator';
    if (score <= 3 || length < 8) {
      strengthIndicator.classList.add('weak');
      strengthLabel.textContent = 'Sila: Slaba';
    } else if (score === 4 || score === 5) {
      strengthIndicator.classList.add('medium');
      strengthLabel.textContent = 'Sila: Sredna';
    } else {
      strengthIndicator.classList.add('strong');
      strengthLabel.textContent = 'Sila: Silna';
    }
  }

  // kopirane na parolata v clipboard
  copyBtn.addEventListener('click', () => {
    const pass = passwordDisplay.value;
    if (!pass) return;

    navigator.clipboard.writeText(pass).then(() => {
      const origSvg = copyBtn.innerHTML;
      copyBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="feather feather-check"><polyline points="20 6 9 17 4 12"></polyline></svg>`;
      setTimeout(() => { copyBtn.innerHTML = origSvg; }, 1500);
    });
  });

  generateBtn.addEventListener('click', generatePassword);

  // vzimame zapazenite paroli
  async function fetchPasswords() {
    try {
      const response = await fetch(API_URL);
      const data = await response.json();
      renderPasswords(data);
    } catch (err) {
      passwordsList.innerHTML = `<div class="empty-state">Greshka pri vruzka s backend API.</div>`;
    }
  }

  // pokazvame parolite v lista
  function renderPasswords(passwords) {
    if (passwords.length === 0) {
      passwordsList.innerHTML = `<div class="empty-state">Nqma zapazeni paroli.</div>`;
      return;
    }

    passwordsList.innerHTML = '';
    passwords.forEach(item => {
      const card = document.createElement('div');
      card.className = 'password-card';
      
      const createdDate = new Date(item.createdAt).toLocaleDateString('bg-BG', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });

      card.innerHTML = `
        <div class="password-details">
          <div class="password-label">${escapeHtml(item.label)}</div>
          ${item.username ? `<div class="password-user">User: ${escapeHtml(item.username)}</div>` : ''}
          <div class="password-val-container">
            <span class="password-hidden-val" id="val-${item._id}">••••••••</span>
            <button class="icon-btn toggle-visibility-btn" data-id="${item._id}" data-password="${escapeHtml(item.password)}" title="Pokaji/Skrii">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="feather feather-eye"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
            </button>
            <button class="icon-btn copy-item-btn" data-password="${escapeHtml(item.password)}" title="Kopiraj">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="feather feather-copy"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
            </button>
          </div>
          <div class="password-user" style="font-size: 0.65rem; margin-top: 2px;">Zapazeno na: ${createdDate}</div>
        </div>
        <div class="password-actions">
          <button class="icon-btn btn-delete" data-id="${item._id}" title="Iztrij">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="feather feather-trash-2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
          </button>
        </div>
      `;
      passwordsList.appendChild(card);
    });

    setupCardEvents();
  }

  // nastoiki za kopirane, pokazvane, triene v kartite
  function setupCardEvents() {
    document.querySelectorAll('.toggle-visibility-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const targetBtn = e.currentTarget;
        const id = targetBtn.dataset.id;
        const password = targetBtn.dataset.password;
        const displaySpan = document.getElementById(`val-${id}`);
        
        if (displaySpan.textContent === '••••••••') {
          displaySpan.textContent = password;
          targetBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="feather feather-eye-off"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 19c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>`;
        } else {
          displaySpan.textContent = '••••••••';
          targetBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="feather feather-eye"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>`;
        }
      });
    });

    document.querySelectorAll('.copy-item-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const targetBtn = e.currentTarget;
        const password = targetBtn.dataset.password;
        navigator.clipboard.writeText(password).then(() => {
          const origSvg = targetBtn.innerHTML;
          targetBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="feather feather-check"><polyline points="20 6 9 17 4 12"></polyline></svg>`;
          setTimeout(() => { targetBtn.innerHTML = origSvg; }, 1500);
        });
      });
    });

    document.querySelectorAll('.btn-delete').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        const id = e.currentTarget.dataset.id;
        if (confirm('Sigurni li ste che iskate da iztriete tazi parola?')) {
          try {
            await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
            fetchPasswords();
          } catch (err) {
            alert('Greshka pri triene.');
          }
        }
      });
    });
  }

  // zapisvane na parola
  saveForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const label = saveLabel.value.trim();
    const username = saveUsername.value.trim();
    const password = savePasswordInput.value;

    if (!label || !password) {
      alert('Molq generiraite parola i napishete kude shte se polzva!');
      return;
    }

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ label, username, password })
      });

      if (response.ok) {
        saveLabel.value = '';
        saveUsername.value = '';
        savePasswordInput.value = '';
        fetchPasswords();
      } else {
        alert('Greshka pri zapis na parola.');
      }
    } catch (err) {
      alert('Greshka pri komunikaciq s baza danni.');
    }
  });

  function escapeHtml(str) {
    if (!str) return '';
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  generatePassword();
  fetchPasswords();
});
