(() => {
  const statusEl = document.getElementById("status");
  const registerForm = document.getElementById("registerForm");
  const loginForm = document.getElementById("loginForm");
  const logoutButton = document.getElementById("logoutButton");

  const tabLogin = document.getElementById("tabLogin");
  const tabRegister = document.getElementById("tabRegister");
  const tabLogout = document.getElementById("tabLogout");

  const registerSection = document.getElementById("registerSection");
  const loginSection = document.getElementById("loginSection");
  const logoutSection = document.getElementById("logoutSection");

  const usersMessage = document.getElementById("usersMessage");
  const usersList = document.getElementById("usersList");

  const state = {
    isAuthenticated: false,
    activeTab: "login",
    users: null,
  };

  const updateState = (updates) => {
    Object.assign(state, updates);
    render();
  };

  const setTabActive = (buttonEl, active) => {
    if (!buttonEl) return;

    buttonEl.classList.remove(
      "bg-slate-900",
      "text-white",
      "bg-white",
      "text-slate-900"
    );

    if (active) {
      buttonEl.classList.add("bg-slate-900", "text-white");
      return;
    }

    buttonEl.classList.add("bg-white", "text-slate-900");
  };

  const setHidden = (el, hidden) => {
    if (!el) return;
    el.classList.toggle("hidden", Boolean(hidden));
  };

  const render = () => {
    const showLogoutOnly = state.isAuthenticated === true;

    setHidden(tabLogin, showLogoutOnly);
    setHidden(tabRegister, showLogoutOnly);
    setHidden(tabLogout, !showLogoutOnly);

    const activeTab = showLogoutOnly ? "logout" : state.activeTab;

    setTabActive(tabLogin, activeTab === "login");
    setTabActive(tabRegister, activeTab === "register");
    setTabActive(tabLogout, activeTab === "logout");

    setHidden(loginSection, activeTab !== "login");
    setHidden(registerSection, activeTab !== "register");
    setHidden(logoutSection, activeTab !== "logout");

    setHidden(usersMessage, showLogoutOnly);
    setHidden(usersList, !showLogoutOnly);

    if (showLogoutOnly) {
      renderUsers(state.users);
    } else {
      renderUsers(null);
    }
  };

  const renderUsers = (users) => {
    if (!usersList) return;

    usersList.innerHTML = "";

    if (users === null) {
      return;
    }

    if (!Array.isArray(users) || users.length === 0) {
      const li = document.createElement("li");
      li.className = "py-2 text-sm text-slate-600";
      li.textContent = "Aucun utilisateur.";
      usersList.appendChild(li);
      return;
    }

    for (const user of users) {
      const li = document.createElement("li");
      li.className = "py-2 text-sm";

      const displayName =
        user && typeof user === "object" && typeof user.displayName === "string"
          ? user.displayName
          : user && typeof user === "object" && typeof user.name === "string"
          ? user.name
          : "(sans nom)";

      const email =
        user && typeof user === "object" && typeof user.email === "string"
          ? user.email
          : null;

      const id =
        user && typeof user === "object" && typeof user.id === "string"
          ? user.id
          : null;

      const left = document.createElement("span");
      left.className = "font-medium text-slate-900";
      left.textContent = displayName;
      li.appendChild(left);

      const meta = [email, id].filter(Boolean).join(" · ");
      if (meta.length > 0) {
        const right = document.createElement("span");
        right.className = "ml-2 text-slate-600";
        right.textContent = `(${meta})`;
        li.appendChild(right);
      }

      usersList.appendChild(li);
    }
  };

  const setStatus = (message, type) => {
    if (!statusEl) return;

    statusEl.textContent = message;
    statusEl.classList.remove(
      "hidden",
      "border-emerald-200",
      "bg-emerald-50",
      "text-emerald-800",
      "border-red-200",
      "bg-red-50",
      "text-red-800",
      "border-slate-200",
      "bg-slate-50",
      "text-slate-700"
    );

    if (type === "success") {
      statusEl.classList.add(
        "border-emerald-200",
        "bg-emerald-50",
        "text-emerald-800"
      );
      return;
    }

    if (type === "error") {
      statusEl.classList.add("border-red-200", "bg-red-50", "text-red-800");
      return;
    }

    statusEl.classList.add("border-slate-200", "bg-slate-50", "text-slate-700");
  };

  const readJsonOrText = async (res) => {
    const contentType = res.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      try {
        return await res.json();
      } catch {
        return null;
      }
    }
    try {
      const text = await res.text();
      return text.length > 0 ? text : null;
    } catch {
      return null;
    }
  };

  const postJson = async (url, body) => {
    const res = await fetch(url, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });

    const data = await readJsonOrText(res);

    if (!res.ok) {
      const details =
        data && typeof data === "object" && data.details
          ? ` (${
              Array.isArray(data.details)
                ? data.details.join(", ")
                : String(data.details)
            })`
          : "";
      throw new Error(`HTTP ${res.status} ${res.statusText}${details}`);
    }

    return data;
  };

  const getErrorStatus = (err) => {
    if (!err || typeof err !== "object") return null;
    if (!("status" in err)) return null;
    const status = err["status"];
    return typeof status === "number" ? status : null;
  };

  const getJson = async (url) => {
    const res = await fetch(url, {
      method: "GET",
      credentials: "include",
    });

    const data = await readJsonOrText(res);

    if (!res.ok) {
      const errorCode =
        data && typeof data === "object" && typeof data.error === "string"
          ? data.error
          : null;
      throw {
        status: res.status,
        statusText: res.statusText,
        errorCode,
        message: `HTTP ${res.status} ${res.statusText}`,
      };
    }

    return data;
  };

  const refreshUsers = async () => {
    updateState({ users: null });
    const data = await getJson("/api/users");
    updateState({ users: Array.isArray(data) ? data : [] });
  };

  const isNonEmpty = (value) =>
    typeof value === "string" && value.trim().length > 0;

  const handleRegister = async (event) => {
    event.preventDefault();

    const email = document.getElementById("registerEmail")?.value;
    const displayName = document.getElementById("registerDisplayName")?.value;
    const password = document.getElementById("registerPassword")?.value;

    if (!isNonEmpty(email) || !email.includes("@")) {
      setStatus("Email invalide.", "error");
      return;
    }
    if (!isNonEmpty(displayName)) {
      setStatus("Nom d'affichage requis.", "error");
      return;
    }
    if (!isNonEmpty(password)) {
      setStatus("Mot de passe requis.", "error");
      return;
    }

    setStatus("Création du compte…", "info");

    try {
      await postJson("/api/auth/register", {
        email: email.trim(),
        displayName: displayName.trim(),
        password,
      });
      setStatus("Compte créé.", "success");
    } catch (err) {
      setStatus(`Erreur register: ${err?.message || "inconnue"}`, "error");
    }
  };

  const handleLogin = async (event) => {
    event.preventDefault();

    const email = document.getElementById("loginEmail")?.value;
    const password = document.getElementById("loginPassword")?.value;

    if (!isNonEmpty(email) || !email.includes("@")) {
      setStatus("Email invalide.", "error");
      return;
    }
    if (!isNonEmpty(password)) {
      setStatus("Mot de passe requis.", "error");
      return;
    }

    setStatus("Connexion…", "info");

    try {
      await postJson("/api/auth/login", {
        email: email.trim(),
        password,
      });
      setStatus("Connecté.", "success");
      updateState({ isAuthenticated: true, activeTab: "logout" });
      try {
        await refreshUsers();
      } catch (err) {
        const status = getErrorStatus(err);
        if (status === 401 || status === 403) {
          updateState({
            isAuthenticated: false,
            activeTab: "login",
            users: null,
          });
        }
      }
    } catch (err) {
      setStatus(`Erreur login: ${err?.message || "inconnue"}`, "error");
    }
  };

  const handleLogout = async () => {
    setStatus("Déconnexion…", "info");

    try {
      await postJson("/api/auth/logout");
      setStatus("Déconnecté.", "success");
      updateState({ isAuthenticated: false, activeTab: "login", users: null });
    } catch (err) {
      setStatus(`Erreur logout: ${err?.message || "inconnue"}`, "error");
    }
  };

  if (tabLogin) {
    tabLogin.addEventListener("click", () =>
      updateState({ activeTab: "login" })
    );
  }
  if (tabRegister) {
    tabRegister.addEventListener("click", () =>
      updateState({ activeTab: "register" })
    );
  }
  if (tabLogout) {
    tabLogout.addEventListener("click", () =>
      updateState({ activeTab: "logout" })
    );
  }

  if (registerForm) {
    registerForm.addEventListener("submit", handleRegister);
  }
  if (loginForm) {
    loginForm.addEventListener("submit", handleLogin);
  }
  if (logoutButton) {
    logoutButton.addEventListener("click", handleLogout);
  }

  render();

  // Optional: if a session cookie already exists, show users right away.
  (async () => {
    try {
      const data = await getJson("/api/users");
      updateState({
        isAuthenticated: true,
        activeTab: "logout",
        users: Array.isArray(data) ? data : [],
      });
    } catch (err) {
      const status = getErrorStatus(err);
      if (status === 401 || status === 403) {
        return;
      }
    }
  })();
})();
