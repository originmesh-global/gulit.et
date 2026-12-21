(function () {
  const STORAGE_KEY = 'gulit_user';

  const AUTH_ETHIOPIA_REGIONS = {
    "Addis Ababa": ["Addis Ketema", "Akaki Kality", "Arada", "Bole", "Gullele", "Kirkos", "Kolfe Keranio", "Lideta", "Nifas Silk-Lafto", "Yeka"],
    "Afar Region": ["Argoba", "Awsi Rasu", "Fanti Rasu", "Gabi Rasu", "Harri Rasu", "Kilbati Rasu", "Logia", "Semera"], 
    "Amhara": ["Agew Awi","Bahir Dar", "East Gojjam", "North Gondar", "North Shewa", "North Wollo", "South Gondar", "South Wollo", "Wag Hemra", "West Gojjam"],
    "Benishangul-Gumuz": ["Assosa", "Kamashi", "Metekel", "Pawe"],
    "Dire Dawa": ["Dire Dawa", "Gurgura"],
    "Gambela": ["Anuak", "Itang", "Mezhenger","Nuer"],
    "Harari": ["Abadir", "Aboker", "Amir-Nur", "Dire-Teyara", "Erer", "Hakim", "Jin'Eala", "Shenkor", "Sofi"],
    "Oromia": ["Adama", "Arsi", "Bale", "Bedele", "Borena", "East Hararge", "East Shoa", "East Welega", "Guji", "Horo Guduru Welega", "Illubabor", "Jimma", "Kellem Wollega", "North Shoa", "South West Arsi", "West Arsi", "West Guji", "West Hararge", "West Shoa", "West Welega"],
    "SNPPR Region": ["Arba Minch", "Basketo", "Bonga", "Burji", "Dilla", "Hawassa", "Wolaita Sodo",],
    "Somali": ["Jigjiga", "Gode", "kebri Beyah"],
    "Tigray": ["Mekelle", "Adigrat", "Axum", "Shire"]
  };

  function getRegionsMap() {
    return typeof ETHIOPIA_REGIONS !== 'undefined' ? ETHIOPIA_REGIONS : AUTH_ETHIOPIA_REGIONS;
  }

  function initSignupLocationCascade(form) {
    const regionSelect = form.elements.region;
    const citySelect = form.elements.city;
    if (!regionSelect || !citySelect) return;

    const regionsMap = getRegionsMap();
    const regionNames = Object.keys(regionsMap);

    regionSelect.innerHTML =
      '<option value="">Select region</option>' +
      regionNames.map(r => `<option value="${r}">${r}</option>`).join('');

    citySelect.innerHTML = '<option value="">Select city</option>';
    citySelect.disabled = true;

    regionSelect.addEventListener('change', () => {
      const selectedRegion = regionSelect.value;
      const cities = regionsMap[selectedRegion] || [];

      if (!cities.length) {
        citySelect.innerHTML = '<option value="">Select city</option>';
        citySelect.disabled = true;
        return;
      }

      citySelect.disabled = false;
      citySelect.innerHTML =
        '<option value="">Select city</option>' +
        cities.map(c => `<option value="${c}">${c}</option>`).join('');
    });
  }

  function getParams() {
    return new URLSearchParams(window.location.search);
  }

  function preserveQueryLinks() {
    const params = getParams();
    const redirect = params.get('redirect');
    const role = params.get('role');
    const toSignup = document.getElementById('toSignupLink');
    const toLogin = document.getElementById('toLoginLink');

    if (toSignup && redirect) {
      toSignup.href = `signup.html?redirect=${encodeURIComponent(redirect)}`;
    }
    if (toLogin && role) {
      toLogin.href = `login.html?role=${encodeURIComponent(role)}`;
    }
  }

  function getNextUrl() {
    const params = getParams();
    if (params.get('redirect') === 'sell' || params.get('role') === 'merchant') {
      return 'index.html?action=sell';
    }
    return 'index.html';
  }

  preserveQueryLinks();

  document.querySelectorAll('[data-auth-form]').forEach(form => {
    const isSignup = form.dataset.authForm === 'signup';
    if (isSignup) {
      initSignupLocationCascade(form);
    }

    const confirmation = form.elements.passwordConfirm;
    if (confirmation) {
      ['password', 'passwordConfirm'].forEach(name => {
        const field = form.elements[name];
        if (field) {
          field.addEventListener('input', () => confirmation.setCustomValidity(''));
        }
      });
    }

    form.addEventListener('submit', event => {
      event.preventDefault();

      if (isSignup && confirmation) {
        const password = form.elements.password;
        confirmation.setCustomValidity(
          password.value === confirmation.value ? '' : 'Passwords do not match.'
        );
      }

      if (!form.reportValidity()) return;

      const messageEl = form.querySelector('[data-auth-message]');
      const email = (form.elements.email?.value || '').trim();
      const normalizedEmail = email.toLowerCase();

      // The reserved administrator account signs in through this same sign-in page.
      // Do not create a regular shopper session for the administrator identity.
      if (normalizedEmail === 'admin@gulit.et') {
        if (isSignup) {
          if (messageEl) messageEl.textContent = 'This email is reserved. Please sign in with your account.';
          return;
        }

        const adminResult = typeof loginAdmin === 'function'
          ? loginAdmin(email, form.elements.password?.value || '')
          : { ok: false, error: 'Administrator sign-in is unavailable. Please reload the page.' };

        if (!adminResult.ok) {
          if (messageEl) messageEl.textContent = adminResult.error;
          return;
        }

        if (messageEl) messageEl.textContent = 'Administrator signed in. Opening dashboard...';
        window.setTimeout(() => window.location.assign('admin.html'), 250);
        return;
      }

      let existing = {};
      try {
        existing = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') || {};
      } catch (e) {
        existing = {};
      }

      const name = isSignup
        ? (form.elements.name?.value || '').trim()
        : (existing.email === email && existing.name) || email.split('@')[0].replace(/[._-]+/g, ' ');

      const session = {
        name,
        shopName: isSignup
          ? (form.elements.shopName?.value || '').trim()
          : (existing.email === email ? existing.shopName || '' : ''),
        phone: isSignup
          ? (form.elements.phone?.value || '').trim()
          : (existing.email === email ? existing.phone || '' : ''),
        region: isSignup
          ? (form.elements.region?.value || 'Addis Ababa')
          : (existing.email === email ? existing.region || 'Addis Ababa' : 'Addis Ababa'),
        city: isSignup
          ? (form.elements.city?.value || 'Addis Ababa')
          : (existing.email === email ? existing.city || 'Addis Ababa' : 'Addis Ababa'),
        email,
        loggedInAt: Date.now()
      };

      localStorage.setItem(STORAGE_KEY, JSON.stringify(session));

      if (messageEl) {
        messageEl.textContent = isSignup
          ? 'Demo account saved locally. Redirecting...'
          : 'Signed in (demo mode). Redirecting...';
      }

      window.setTimeout(() => {
        window.location.assign(getNextUrl());
      }, 350);
    });
  });
})();