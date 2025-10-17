document.addEventListener('DOMContentLoaded', () => {
  // --- Element Declarations ---
  const masterPasswordModal = document.getElementById('master-password-modal');
  const masterPasswordInput = document.getElementById('master-password-input');
  const masterPasswordSubmit = document.getElementById('master-password-submit');
  const masterPasswordError = document.getElementById('master-password-error');
  const modalInstructions = document.getElementById('modal-instructions');
  const appContainer = document.getElementById('app-container');
  
  const themeToggle = document.getElementById('theme-toggle');
  const toggleFormBtn = document.getElementById('toggle-form-btn');
  const addPasswordForm = document.getElementById('add-password-form');
  
  const websiteInput = document.getElementById('website');
  const usernameInput = document.getElementById('username');
  const passwordInput = document.getElementById('password');
  const togglePasswordVisibility = document.getElementById('toggle-password-visibility');
  const generatePasswordBtn = document.getElementById('generate-password-btn');
  const savePasswordButton = document.getElementById('save-password');
  const searchBar = document.getElementById('search-bar');
  const passwordsList = document.getElementById('passwords-list');
  const emptyState = document.getElementById('empty-state');
  
  // --- Security Layer: Master Password ---
  let masterPassword = localStorage.getItem('masterPassword');
  
  if (!masterPassword) {
    masterPasswordModal.querySelector('h2').textContent = 'Set Your Master Password';
    modalInstructions.textContent = 'This password will unlock your vault. Choose something memorable.';
    masterPasswordSubmit.textContent = 'Set Password & Save';
  }
  
  masterPasswordSubmit.addEventListener('click', handleMasterPassword);
  masterPasswordInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') handleMasterPassword();
  });
  
  function handleMasterPassword() {
    const enteredPassword = masterPasswordInput.value;
    if (!masterPassword) { // Setting password for the first time
      if (enteredPassword.length < 4) {
        masterPasswordError.textContent = 'Password must be at least 4 characters long.';
        return;
      }
      masterPassword = btoa(enteredPassword); // Base64 encoding
      localStorage.setItem('masterPassword', masterPassword);
      unlockApp();
    } else { // Unlocking existing vault
      if (btoa(enteredPassword) === masterPassword) {
        unlockApp();
      } else {
        masterPasswordError.textContent = 'Incorrect password. Please try again.';
      }
    }
  }
  
  function unlockApp() {
    masterPasswordModal.style.display = 'none';
    appContainer.classList.remove('hidden');
    loadPasswords();
  }
  
  // --- Theme Management ---
  themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');
    if (document.body.classList.contains('dark-mode')) {
      themeToggle.classList.replace('bx-sun', 'bx-moon');
      localStorage.setItem('theme', 'dark');
    } else {
      themeToggle.classList.replace('bx-moon', 'bx-sun');
      localStorage.setItem('theme', 'light');
    }
  });
  
  function loadTheme() {
    if (localStorage.getItem('theme') === 'dark') {
      document.body.classList.add('dark-mode');
      themeToggle.classList.replace('bx-sun', 'bx-moon');
    }
  }
  loadTheme();
  
  // --- Core App Functionality ---
  toggleFormBtn.addEventListener('click', () => {
    addPasswordForm.classList.toggle('hidden-form');
  });
  
  // NEW: Toggle visibility for the password input
  togglePasswordVisibility.addEventListener('click', () => {
    if (passwordInput.type === 'password') {
      passwordInput.type = 'text';
      togglePasswordVisibility.classList.replace('bxs-hide', 'bxs-show');
    } else {
      passwordInput.type = 'password';
      togglePasswordVisibility.classList.replace('bxs-show', 'bxs-hide');
    }
  });
  
  // NEW: Generate Strong Password
  function generateStrongPassword(length = 16) {
    const lower = "abcdefghijklmnopqrstuvwxyz";
    const upper = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const numbers = "0123456789";
    const symbols = "!@#$%^&*()_+-=[]{}|;:,.<>?";
    
    // Ensure at least one character from each set
    let password = "";
    password += lower[Math.floor(Math.random() * lower.length)];
    password += upper[Math.floor(Math.random() * upper.length)];
    password += numbers[Math.floor(Math.random() * numbers.length)];
    password += symbols[Math.floor(Math.random() * symbols.length)];
    
    const allChars = lower + upper + numbers + symbols;
    
    // Fill the rest of the password length
    for (let i = password.length; i < length; i++) {
      password += allChars[Math.floor(Math.random() * allChars.length)];
    }
    
    // Shuffle the generated password to avoid predictable patterns
    return password.split('').sort(() => 0.5 - Math.random()).join('');
  }
  
  generatePasswordBtn.addEventListener('click', (e) => {
    e.preventDefault(); // Prevent form submission if it was type="submit"
    const newPassword = generateStrongPassword();
    passwordInput.value = newPassword;
    passwordInput.dispatchEvent(new Event('input', { bubbles: true })); // Helps with floating labels
  });
  
  
  savePasswordButton.addEventListener('click', () => {
    const website = websiteInput.value.trim();
    const username = usernameInput.value.trim();
    const password = passwordInput.value.trim();
    
    if (website && username && password) {
      const newPassword = {
        id: Date.now(),
        website,
        username,
        password: btoa(password) // Base64 encoding for storage
      };
      const passwords = getPasswords();
      passwords.push(newPassword);
      savePasswords(passwords);
      loadPasswords();
      websiteInput.value = '';
      usernameInput.value = '';
      passwordInput.value = '';
      addPasswordForm.classList.add('hidden-form');
    }
  });
  
  searchBar.addEventListener('input', (e) => loadPasswords(e.target.value.toLowerCase()));
  
  function getPasswords() {
    const passwords = localStorage.getItem('passwords');
    return passwords ? JSON.parse(passwords) : [];
  }
  
  function savePasswords(passwords) {
    localStorage.setItem('passwords', JSON.stringify(passwords));
  }
  
  function loadPasswords(searchTerm = '') {
    let passwords = getPasswords();
    if (searchTerm) {
      passwords = passwords.filter(p =>
        p.website.toLowerCase().includes(searchTerm) ||
        p.username.toLowerCase().includes(searchTerm)
      );
    }
    displayPasswords(passwords);
  }
  
  function displayPasswords(passwords) {
    passwordsList.innerHTML = '';
    if (passwords.length === 0 && searchBar.value === '') {
      emptyState.classList.remove('hidden');
    } else {
      emptyState.classList.add('hidden');
      passwords.forEach(p => {
        const card = document.createElement('div');
        card.className = 'password-card';
        card.innerHTML = `
                    <div class="password-info">
                        <h3>${p.website}</h3>
                        <p data-username="${p.username}">${p.username}</p>
                    </div>
                    <div class="password-actions">
                        <i class='bx bxs-show show-hide-btn' title="Show/Hide Password"></i>
                        <i class='bx bx-copy copy-btn' title="Copy Password"></i>
                        <i class='bx bxs-trash delete-btn' data-id="${p.id}" title="Delete"></i>
                    </div>
                `;
        passwordsList.appendChild(card);
      });
    }
  }
  
  // --- Event Delegation for Password Actions ---
  passwordsList.addEventListener('click', (e) => {
    const target = e.target;
    const card = target.closest('.password-card');
    if (!card) return;
    
    // Find the full data object for the clicked card
    let passwords = getPasswords();
    const cardWebsite = card.querySelector('h3').textContent;
    const cardUsername = card.querySelector('p').dataset.username;
    const passwordData = passwords.find(p => p.website === cardWebsite && p.username === cardUsername);
    
    // Delete Password
    if (target.classList.contains('delete-btn')) {
      const id = parseInt(target.dataset.id);
      savePasswords(passwords.filter(p => p.id !== id));
      loadPasswords(searchBar.value.toLowerCase());
    }
    
    // Show/Hide Password
    if (target.classList.contains('show-hide-btn')) {
      const passwordInfoP = card.querySelector('.password-info p');
      if (target.classList.contains('bxs-show')) {
        target.classList.replace('bxs-show', 'bxs-hide');
        passwordInfoP.textContent = atob(passwordData.password);
      } else {
        target.classList.replace('bxs-hide', 'bxs-show');
        passwordInfoP.textContent = passwordData.username;
      }
    }
    
    // Copy Password
    if (target.classList.contains('copy-btn')) {
      navigator.clipboard.writeText(atob(passwordData.password)).then(() => {
        target.classList.replace('bx-copy', 'bxs-check-circle');
        target.style.color = '#2ecc71';
        setTimeout(() => {
          target.classList.replace('bxs-check-circle', 'bx-copy');
          target.style.color = '';
        }, 2000);
      });
    }
  });
});