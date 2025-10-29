(function(){
  const actionButtons = document.querySelectorAll('.segmented-btn');
  const forms = {
    login: document.getElementById('loginForm'),
    register: document.getElementById('registerForm'),
    forgot: document.getElementById('forgotForm'),
  };
  const roleSelect = document.getElementById('roleSelect');

  function setAction(action){
    Object.values(forms).forEach(f => f.classList.remove('visible'));
    forms[action].classList.add('visible');

    actionButtons.forEach(b => b.classList.toggle('active', b.dataset.action === action));

    // Toggle role groups only for register
    toggleRoleGroups();
  }

  function toggleRoleGroups(){
    const role = roleSelect.value;
    // Hide all
    document.querySelectorAll('.role-group').forEach(el => el.classList.remove('visible'));
    if (forms.register.classList.contains('visible')) {
      const target = document.querySelector(`.role-group[data-role="${role}"]`);
      if (target) target.classList.add('visible');
    }
  }
  actionButtons.forEach(btn => btn.addEventListener('click', () => {
    const action = btn.dataset.action || '';
    // If the segmented control points to an HTML page (e.g., dashboard.html), navigate
    if (action.endsWith('.html') || action.endsWith('.php')) {
      const roleRaw = (roleSelect && roleSelect.value) ? roleSelect.value.toLowerCase() : '';
      // Map alternative labels if needed (e.g., "management" to existing teacher section)
      const role = roleRaw === 'management' ? 'teacher' : roleRaw;
      const url = `${action}?role=${encodeURIComponent(role)}`;
      window.location.href = url;
      return;
    }
    setAction(action);
  }));
  roleSelect.addEventListener('change', toggleRoleGroups);

  // Basic validation helpers
  function setError(input, msg){
    const span = document.querySelector(`.error[data-for="${input.id}"]`);
    if (span) span.textContent = msg || '';
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
  }
  function require(input, label){
    if (!input.value.trim()) { setError(input, `${label} is required`); return false; }
    setError(input, ''); return true;
  }
  function minLen(input, n, label){
    if (input.value.trim().length < n) { setError(input, `${label} must be at least ${n} characters`); return false; }
    setError(input, ''); return true;
  }
  function isEmail(input){
    const ok = /.+@.+\..+/.test(input.value.trim());
    if (!ok) { setError(input, `Enter a valid email`); return false; }
    setError(input, ''); return true;
  }

  // Login submit
  forms.login.addEventListener('submit', (e) => {
    e.preventDefault();
    const payload = {
      role: roleSelect.value,
      email: document.getElementById('loginEmail'),
      password: document.getElementById('loginPassword'),
    };
    const ok = [
      isEmail(payload.email),
      minLen(payload.password, 6, 'Password')
    ].every(Boolean);
    if (!ok) return;
    alert(`Login submitted (frontend demo)\nRole: ${payload.role}\nEmail: ${payload.email.value}`);
    console.log('LOGIN', { role: payload.role, email: payload.email.value });
  });

  // Register submit
  forms.register.addEventListener('submit', (e) => {
    e.preventDefault();
    const role = roleSelect.value;
    const common = {
      name: document.getElementById('regName'),
      email: document.getElementById('regEmail'),
      password: document.getElementById('regPassword'),
      confirm: document.getElementById('regConfirm'),
    };

    let specific = {};
    if (role === 'student') {
      specific = {
        registrationNumber: document.getElementById('studentRegNo'),
        address: document.getElementById('studentAddress'),
      };
    } else if (role === 'staff') {
      specific = {
        staffNumber: document.getElementById('staffNumber'),
        address: document.getElementById('staffAddress'),
        phone: document.getElementById('staffPhone'),
      };
    } else if (role === 'teacher') {
      specific = {
        teacherNumber: document.getElementById('teacherNumber'),
        address: document.getElementById('teacherAddress'),
        phone: document.getElementById('teacherPhone'),
      };
    }

    const okCommon = [
      require(common.name, 'Name'),
      isEmail(common.email),
      minLen(common.password, 6, 'Password'),
      (function(){
        if (common.password.value !== common.confirm.value) {
          setError(common.confirm, 'Passwords do not match');
          return false;
        }
        setError(common.confirm, '');
        return true;
      })(),
    ].every(Boolean);

    // Soft validation for role-specific fields
    let okSpecific = true;
    Object.entries(specific).forEach(([key, input]) => {
      if (input && !input.value.trim()) {
        // Not strictly required, but nudge user
        setError(input, '');
      }
    });

    if (!okCommon || !okSpecific) return;

    const payload = {
      role,
      name: common.name.value.trim(),
      email: common.email.value.trim(),
      password: common.password.value,
      ...Object.fromEntries(Object.entries(specific).map(([k, el]) => [k, el ? el.value.trim() : '']))
    };

    alert(`Registration submitted (frontend demo)\nRole: ${role}\nName: ${payload.name}\nEmail: ${payload.email}`);
    console.log('REGISTER', payload);
  });

  // Forgot submit
  forms.forgot.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('forgotEmail');
    if (!isEmail(email)) return;
    alert(`Password reset link requested for ${email.value} as ${roleSelect.value}`);
    console.log('FORGOT', { role: roleSelect.value, email: email.value });
  });

  // Default view
  setAction('login');
})();
