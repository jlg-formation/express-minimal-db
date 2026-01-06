(() => {
  /** @typedef {{ id: string, name: string, price: number, qty: number }} Article */
  /** @typedef {{ isAuthenticated: boolean, activeTab: "login" | "register" | "logout", articles: Article[] | null }} State */

  /** @param {string} id */
  const getInputValue = (id) => {
    const el = document.getElementById(id);
    return el instanceof HTMLInputElement ? el.value : "";
  };

  /** @param {unknown} err */
  const getErrorMessage = (err) => {
    if (err && typeof err === "object") {
      const anyErr = /** @type {any} */ (err);
      if (typeof anyErr.message === "string") return anyErr.message;
    }
    if (typeof err === "string") return err;
    return "inconnue";
  };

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

  const articlesMessage = document.getElementById("articlesMessage");
  const articlesList = document.getElementById("articlesList");

  /** @type {State} */
  const state = {
    isAuthenticated: false,
    activeTab: "login",
    articles: null,
  };

  /** @param {Partial<State>} updates */
  const updateState = (updates) => {
    Object.assign(state, updates);
    render();
  };

  /** @param {HTMLElement | null} buttonEl @param {boolean} active */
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

  /** @param {Element | null} el @param {boolean} hidden */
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

    setHidden(articlesMessage, showLogoutOnly);
    setHidden(articlesList, !showLogoutOnly);

    if (showLogoutOnly) {
      renderArticles(state.articles);
    } else {
      renderArticles(null);
    }
  };

  /** @param {Article[] | null} articles */
  const renderArticles = (articles) => {
    if (!articlesList) return;

    articlesList.innerHTML = "";

    if (articles === null) {
      return;
    }

    if (!Array.isArray(articles) || articles.length === 0) {
      const li = document.createElement("li");
      li.className = "py-2 text-sm text-slate-600";
      li.textContent = "Aucun article.";
      articlesList.appendChild(li);
      return;
    }

    for (const article of articles) {
      const li = document.createElement("li");
      li.className = "py-2 text-sm";

      const displayName =
        article &&
        typeof article === "object" &&
        typeof article.name === "string" &&
        article.name.trim().length > 0
          ? article.name
          : "(sans nom)";

      const price =
        article &&
        typeof article === "object" &&
        typeof article.price === "number" &&
        Number.isFinite(article.price)
          ? article.price
          : null;

      const qty =
        article &&
        typeof article === "object" &&
        typeof article.qty === "number" &&
        Number.isFinite(article.qty)
          ? article.qty
          : null;

      const id =
        article && typeof article === "object" && typeof article.id === "string"
          ? article.id
          : null;

      const left = document.createElement("span");
      left.className = "font-medium text-slate-900";
      left.textContent = displayName;
      li.appendChild(left);

      const meta = [
        price === null ? null : `price=${price}`,
        qty === null ? null : `qty=${qty}`,
        id,
      ]
        .filter(Boolean)
        .join(" · ");
      if (meta.length > 0) {
        const right = document.createElement("span");
        right.className = "ml-2 text-slate-600";
        right.textContent = `(${meta})`;
        li.appendChild(right);
      }

      articlesList.appendChild(li);
    }
  };

  /** @param {string} message @param {"success" | "error" | "info" | undefined} type */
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

  /** @param {Response} res */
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

  /** @param {string} url @param {unknown=} body */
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

  /** @param {unknown} err */
  const getErrorStatus = (err) => {
    if (!err || typeof err !== "object") return null;
    if (!("status" in err)) return null;
    const status = err["status"];
    return typeof status === "number" ? status : null;
  };

  /** @param {string} url */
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

  const refreshArticles = async () => {
    updateState({ articles: null });
    const data = await getJson("/api/articles");
    updateState({ articles: Array.isArray(data) ? data : [] });
  };

  /** @param {unknown} value */
  const isNonEmpty = (value) =>
    typeof value === "string" && value.trim().length > 0;

  /** @param {Event} event */
  const handleRegister = async (event) => {
    event.preventDefault();

    const email = getInputValue("registerEmail");
    const displayName = getInputValue("registerDisplayName");
    const password = getInputValue("registerPassword");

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
      setStatus(`Erreur register: ${getErrorMessage(err)}`, "error");
    }
  };

  /** @param {Event} event */
  const handleLogin = async (event) => {
    event.preventDefault();

    const email = getInputValue("loginEmail");
    const password = getInputValue("loginPassword");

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
        await refreshArticles();
      } catch (err) {
        const status = getErrorStatus(err);
        if (status === 401 || status === 403) {
          updateState({
            isAuthenticated: false,
            activeTab: "login",
            articles: null,
          });
        }
      }
    } catch (err) {
      setStatus(`Erreur login: ${getErrorMessage(err)}`, "error");
    }
  };

  const handleLogout = async () => {
    setStatus("Déconnexion…", "info");

    try {
      await postJson("/api/auth/logout");
      setStatus("Déconnecté.", "success");
      updateState({
        isAuthenticated: false,
        activeTab: "login",
        articles: null,
      });
    } catch (err) {
      setStatus(`Erreur logout: ${getErrorMessage(err)}`, "error");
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

  // Optional: if a session cookie already exists, show articles right away.
  (async () => {
    try {
      const data = await getJson("/api/articles");
      updateState({
        isAuthenticated: true,
        activeTab: "logout",
        articles: Array.isArray(data) ? data : [],
      });
    } catch (err) {
      const status = getErrorStatus(err);
      if (status === 401 || status === 403) {
        return;
      }
    }
  })();
})();
