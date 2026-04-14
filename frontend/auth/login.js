(() => {
  const body = document.body;
  const tabLogin = document.getElementById('tab-login');
  const tabSignup = document.getElementById('tab-signup');
  const submitBtn = document.getElementById('submit-btn');
  const authForm = document.getElementById('auth-form');
  const roleCards = document.querySelectorAll('.role-card');
  const roleError = document.getElementById('role-error');

  const emailInput = document.getElementById('email');
  const passwordInput = document.getElementById('password');
  const nameInput = document.getElementById('name');

  let isSignupMode = false;
  let selectedRole = null;

  function setMode(signup) {
    isSignupMode = signup;
    body.classList.toggle('signup-mode', signup);
    tabLogin.classList.toggle('active', !signup);
    tabSignup.classList.toggle('active', signup);
    submitBtn.textContent = signup ? 'Create Account' : 'Log In';
    roleError.classList.remove('visible');
    document.querySelectorAll('.role-title[data-login-label]').forEach(el => {
      el.textContent = signup ? el.dataset.signupLabel : el.dataset.loginLabel;
    });
  }

  tabLogin.onclick = () => setMode(false);
  tabSignup.onclick = () => setMode(true);

  roleCards.forEach(card => {
    card.onclick = () => {
      roleCards.forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      selectedRole = card.dataset.role;
      roleError.classList.remove('visible');
    };
  });

  function isValidPassword(password) {
    return password.length >= 8;
  }

  function redirectByRole(role) {
    // map internal role values to the correct landing pages
    if (role === "gig_worker" || role === "User_login") {
      return "/frontend/landing/landing.html";
    } else if (role === "business_lender") {
      return "/frontend/lender/lender.html";
    } else {
      // default to user landing for unknown roles
      return "/frontend/landing/landing.html";
    }
  }

  authForm.addEventListener('submit', (event) => {
    event.preventDefault();

    if (!selectedRole) {
      roleError.textContent = "Please select a role";
      roleError.classList.add('visible');
      return;
    }

    const email = emailInput.value.trim();

    // -------------------------
    // SIGNUP
    // -------------------------
    if (isSignupMode) {
      const password = passwordInput.value;

      if (!isValidPassword(password)) {
        roleError.textContent = "Weak password";
        roleError.classList.add('visible');
        return;
      }

      if (selectedRole === "business_lender") {
        window.location.href = "/frontend/subscription(lender)/pricing.html";
        return;
      }

      fetch("http://localhost:3001/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: nameInput.value.trim(),
          email,
          password,
          role: selectedRole
        })
      })
        .then(res => res.json())
        .then(data => {
          if (data.error) {
            roleError.textContent = data.error;
            roleError.classList.add('visible');
            return;
          }

          // Save the newly registered user as the current user
          const newUser = data.user || { name: nameInput.value.trim(), email, role: selectedRole };
          localStorage.setItem("currentUser", JSON.stringify(newUser));

          window.location.href = "/frontend/subscription/pricing.html?role=gigWorker";
        });

    } 
    
    // -------------------------
    // LOGIN
    // -------------------------
    else {
      const password = passwordInput.value;

      fetch("http://localhost:3001/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      })
        .then(res => res.json())
        .then(data => {
          if (data.error) {
            roleError.textContent = data.error;
            roleError.classList.add('visible');
            return;
          }

          console.log("Login success:", data.user);

          if (data.user.role && data.user.role !== selectedRole) {
            roleError.textContent = "Role mismatch. Please select the correct role for your account.";
            roleError.classList.add('visible');
            return;
          }

          // 🔥 SAVE USER EMAIL (IMPORTANT) - ensure most-recent login becomes current
          try {
            const user = data.user;

            // overwrite currentUser (always set to the most recently logged-in user)
            localStorage.setItem("currentUser", JSON.stringify(user));

            // maintain a recentUsers list (most-recent-first) for convenience
            const raw = localStorage.getItem("recentUsers");
            let recent = [];
            try { recent = raw ? JSON.parse(raw) : []; } catch (e) { recent = []; }

            // remove any existing entry for this email
            recent = recent.filter(u => u.email !== user.email);

            // add to front
            recent.unshift({ email: user.email, name: user.name, role: user.role, lastSeen: new Date().toISOString() });

            // cap list to 10
            recent = recent.slice(0, 10);

            localStorage.setItem("recentUsers", JSON.stringify(recent));

          } catch (e) {
            console.error('Failed to update recentUsers in localStorage', e);
          }

          // decide target and navigate — force reload if already on that page so the new currentUser is applied
          const target = redirectByRole(data.user.role || selectedRole);
          try {
            const currentPath = window.location.pathname || window.location.href;
            if (currentPath.endsWith(target)) {
              // same page — reload to ensure UI reads new currentUser
              window.location.reload();
            } else {
              window.location.href = target;
            }
          } catch (e) {
            // fallback
            window.location.href = target;
          }
        });
    }
  });
})();