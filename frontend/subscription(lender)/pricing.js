(() => {
  const form = document.getElementById('contact-form');
  const confirmation = document.getElementById('confirmation');
  const formError = document.getElementById('form-error');

  function showError(msg) {
    formError.textContent = msg;
    formError.classList.add('visible');
  }

  function clearError() {
    formError.textContent = '';
    formError.classList.remove('visible');
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    clearError();

    const name = document.getElementById('contact-name').value.trim();
    const company = document.getElementById('contact-company').value.trim();
    const email = document.getElementById('contact-email').value.trim();
    const type = document.getElementById('contact-type').value;

    if (!name) {
      showError('Please enter your full name.');
      return;
    }
    if (!company) {
      showError('Please enter your company name.');
      return;
    }
    if (!email || !isValidEmail(email)) {
      showError('Please enter a valid work email.');
      return;
    }
    if (!type) {
      showError('Please select your organization type.');
      return;
    }

    form.style.display = 'none';
    confirmation.classList.add('visible');
  });
})();
