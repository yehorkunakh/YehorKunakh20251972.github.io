/* Interactive competency module and contact form for LW11-LW12 */
document.addEventListener('DOMContentLoaded', () => {
  const STORAGE_KEY = 'yehorCvSkillStatuses';
  const skills = [
    { id: 1, name: 'Python Fundamentals', status: 'Completed', xp: 70 },
    { id: 2, name: 'C++ Fundamentals', status: 'Completed', xp: 60 },
    { id: 3, name: 'AutoCAD Basics', status: 'Completed', xp: 40 },
    { id: 4, name: 'HTML Structure', status: 'Completed', xp: 50 },
    { id: 5, name: 'CSS Layout', status: 'Completed', xp: 50 },
    { id: 6, name: 'Problem Solving', status: 'Completed', xp: 50 },
    { id: 7, name: 'JavaScript Basics', status: 'In Progress', xp: 60 },
    { id: 8, name: 'Git and GitHub', status: 'Planned', xp: 40 }
  ];
  const statuses = ['Planned', 'In Progress', 'Completed'];
  const statusIds = { 'Planned': 'planned', 'In Progress': 'in-progress', 'Completed': 'completed' };

  function loadSkillStatuses() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (Array.isArray(saved)) skills.forEach(skill => {
        const stored = saved.find(item => item.id === skill.id);
        if (stored && statuses.includes(stored.status)) skill.status = stored.status;
      });
    } catch (error) { console.warn('Saved skill progress could not be read.', error); }
  }
  function saveSkillStatuses() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(skills.map(({ id, status }) => ({ id, status }))));
  }
  function renderSkillCards() {
    Object.values(statusIds).forEach(id => {
      const list = document.getElementById(`list-${id}`);
      if (list) list.innerHTML = '';
    });
    skills.forEach(skill => {
      const list = document.getElementById(`list-${statusIds[skill.status]}`);
      if (!list) return;
      const card = document.createElement('article');
      card.className = 'skill-card';
      const title = document.createElement('strong'); title.textContent = skill.name;
      const xp = document.createElement('span'); xp.className = 'skill-xp'; xp.textContent = `${skill.xp} XP`;
      const select = document.createElement('select');
      select.setAttribute('aria-label', `Change status for ${skill.name}`);
      statuses.forEach(status => {
        const option = document.createElement('option'); option.value = status; option.textContent = status;
        option.selected = status === skill.status; select.appendChild(option);
      });
      select.addEventListener('change', () => {
        skill.status = select.value;
        saveSkillStatuses();
        renderSkillCards();
        updateProgressInformation();
      });
      card.append(title, xp, select); list.appendChild(card);
    });
    statuses.forEach(status => {
      const count = skills.filter(skill => skill.status === status).length;
      const target = document.getElementById(`count-${statusIds[status]}`);
      if (target) target.textContent = count;
    });
  }
  function updateProgressInformation() {
    const totalXP = skills.filter(skill => skill.status === 'Completed').reduce((sum, skill) => sum + skill.xp, 0);
    let level, rank, progress, progressText;
    if (totalXP < 50) { level = 1; rank = 'Beginner'; progress = totalXP / 50 * 100; progressText = `${totalXP} / 50 XP`; }
    else if (totalXP < 150) { level = 2; rank = 'Trainee'; progress = (totalXP - 50) / 100 * 100; progressText = `${totalXP - 50} / 100 XP`; }
    else if (totalXP < 300) { level = 3; rank = 'Specialist'; progress = (totalXP - 150) / 150 * 100; progressText = `${totalXP - 150} / 150 XP`; }
    else { level = 4; rank = 'Professional'; progress = 100; progressText = 'Maximum level reached'; }
    document.getElementById('total-xp').textContent = `${totalXP} XP`;
    document.getElementById('current-level').textContent = `Level ${level}`;
    document.getElementById('current-rank').textContent = rank;
    document.getElementById('xp-progress-bar').style.width = `${Math.max(0, Math.min(100, progress))}%`;
    document.getElementById('xp-progress-text').textContent = progressText;
    const completed = skills.filter(skill => skill.status === 'Completed').length;
    document.getElementById('stat-total').textContent = skills.length;
    document.getElementById('stat-completed').textContent = completed;
    document.getElementById('stat-rate').textContent = `${Math.round(completed / skills.length * 100)}%`;
  }
  loadSkillStatuses();
  renderSkillCards();
  updateProgressInformation();

  // Contact form: live validation, Lithuanian mobile formatting and result display.
  const form = document.getElementById('cv-contact-form');
  if (!form) return;
  const fields = ['firstName', 'lastName', 'email', 'phone', 'address'];
  const submit = document.getElementById('submit-contact');
  const result = document.getElementById('form-result');
  const phone = document.getElementById('phone');
  const ratings = ['rating1', 'rating2', 'rating3'];
  const errors = {
    firstName: 'Enter a name using letters only.', lastName: 'Enter a surname using letters only.',
    email: 'Enter a valid email address.', phone: 'Enter a Lithuanian mobile number: +370 6xx xxxxx.',
    address: 'Enter an address.'
  };
  function setError(id, message) {
    const input = document.getElementById(id);
    const error = document.getElementById(`${id}-error`);
    if (error) error.textContent = message || '';
    if (input) input.classList.toggle('invalid', Boolean(message));
  }
  function formatLithuanianPhone(raw) {
    let digits = raw.replace(/\D/g, '');
    if (digits.startsWith('370')) digits = digits.slice(3);
    else if (digits.startsWith('8')) digits = digits.slice(1);
    digits = digits.slice(0, 8);
    if (!digits) return '';
    let formatted = '+370';
    if (digits.length) formatted += ` ${digits.slice(0, 3)}`;
    if (digits.length > 3) formatted += ` ${digits.slice(3)}`;
    return formatted;
  }
  function validPhone(value) { return /^\+370 6\d{2} \d{5}$/.test(value); }
  function validateField(id) {
    const value = document.getElementById(id).value.trim();
    let valid = true;
    if (!value) valid = false;
    else if ((id === 'firstName' || id === 'lastName') && !/^[A-Za-zÀ-ž' -]+$/.test(value)) valid = false;
    else if (id === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) valid = false;
    else if (id === 'phone' && !validPhone(value)) valid = false;
    setError(id, valid ? '' : errors[id]);
    return valid;
  }
  function validateRatings() {
    return ratings.every(id => {
      const input = document.getElementById(id);
      const value = Number(input.value);
      const valid = Number.isInteger(value) && value >= 1 && value <= 10;
      document.getElementById(`${id}-error`).textContent = valid ? '' : 'Choose a value from 1 to 10.';
      return valid;
    });
  }
  function validateForm() {
    const validFields = fields.map(validateField).every(Boolean);
    const validRatings = validateRatings();
    submit.disabled = !(validFields && validRatings);
    return !submit.disabled;
  }
  fields.forEach(id => {
    const input = document.getElementById(id);
    input.addEventListener('input', () => {
      if (id === 'phone') {
        const start = input.selectionStart;
        input.value = formatLithuanianPhone(input.value);
        try { input.setSelectionRange(input.value.length, input.value.length); } catch (_) {}
      }
      validateForm();
    });
    input.addEventListener('blur', validateForm);
  });
  ratings.forEach(id => {
    const input = document.getElementById(id);
    const output = document.getElementById(`${id}-value`);
    input.addEventListener('input', () => { output.value = input.value; output.textContent = input.value; validateForm(); });
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!validateForm()) return;
    const data = {
      firstName: document.getElementById('firstName').value.trim(),
      lastName: document.getElementById('lastName').value.trim(),
      email: document.getElementById('email').value.trim(),
      phone: phone.value.trim(),
      address: document.getElementById('address').value.trim(),
      ratings: ratings.map(id => Number(document.getElementById(id).value))
    };
    const average = (data.ratings.reduce((sum, value) => sum + value, 0) / data.ratings.length).toFixed(2);
    console.log('Contact form data:', data);
    result.innerHTML = `<h3>Submitted information</h3><p><strong>First name:</strong> ${escapeHTML(data.firstName)}</p><p><strong>Last name:</strong> ${escapeHTML(data.lastName)}</p><p><strong>Email:</strong> ${escapeHTML(data.email)}</p><p><strong>Phone number:</strong> ${escapeHTML(data.phone)}</p><p><strong>Address:</strong> ${escapeHTML(data.address)}</p><p><strong>Average rating:</strong> ${average} / 10</p><p><strong>${escapeHTML(data.firstName)} ${escapeHTML(data.lastName)}:</strong> ${average}</p>`;
  });
  function escapeHTML(value) { return value.replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char])); }
  document.getElementById('clear-contact').addEventListener('click', () => {
    form.reset();
    result.innerHTML = '';
    fields.forEach(id => setError(id, ''));
    ratings.forEach(id => { document.getElementById(`${id}-error`).textContent = ''; const input = document.getElementById(id); const output = document.getElementById(`${id}-value`); output.value = input.value; output.textContent = input.value; });
    submit.disabled = true;
  });
  validateForm();
});
