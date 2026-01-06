(() => {
  /** @typedef {{ id: string, name: string, price: number, qty: number }} Article */
  /** @typedef {{ isAuthenticated: boolean, activeTab: "login" | "register" | "logout", articles: Article[] | null, selectedArticleIds: Set<string> }} State */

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

  const createArticleSection = document.getElementById("createArticleSection");
  const listArticleSection = document.getElementById("listArticleSection");

  const articlesMessage = document.getElementById("articlesMessage");
  const articlesList = document.getElementById("articlesList");
  const articlesActions = document.getElementById("articlesActions");
  const deleteSelectedArticlesButton = document.getElementById(
    "deleteSelectedArticlesButton"
  );
  const articlesSelectedCount = document.getElementById(
    "articlesSelectedCount"
  );
  const createArticleForm = document.getElementById("createArticleForm");

  /** @type {State} */
  const state = {
    isAuthenticated: false,
    activeTab: "login",
    articles: null,
    selectedArticleIds: new Set(),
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
      "text-slate-600",
      "text-slate-900",
      "border-slate-300",
      "border-b-white",
      "border-b-slate-200"
    );

    if (active) {
      buttonEl.classList.add(
        "text-slate-900",
        "border-slate-300",
        "border-b-white"
      );
      buttonEl.setAttribute("aria-selected", "true");
      return;
    }

    buttonEl.classList.add("text-slate-600", "border-b-slate-200");
    buttonEl.setAttribute("aria-selected", "false");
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

    setHidden(createArticleSection, !showLogoutOnly);
    setHidden(listArticleSection, false);

    setHidden(articlesMessage, showLogoutOnly);
    setHidden(articlesList, !showLogoutOnly);
    setHidden(articlesActions, !showLogoutOnly);
    setHidden(createArticleForm, !showLogoutOnly);

    if (articlesSelectedCount) {
      const count = state.selectedArticleIds.size;
      articlesSelectedCount.textContent =
        count > 0 ? `${count} sélectionné${count > 1 ? "s" : ""}` : "";
    }

    if (showLogoutOnly) {
      renderArticles(state.articles, state.selectedArticleIds);
    } else {
      renderArticles(null, state.selectedArticleIds);
    }
  };

  /** @param {Article[] | null} articles @param {Set<string>} selectedIds */
  const renderArticles = (articles, selectedIds) => {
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

      if (id) {
        const label = document.createElement("label");
        label.className = "mr-2 inline-flex items-center gap-2";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.className = "h-4 w-4";
        checkbox.checked = selectedIds.has(id);
        checkbox.addEventListener("change", () => {
          const next = new Set(state.selectedArticleIds);
          if (checkbox.checked) next.add(id);
          else next.delete(id);
          updateState({ selectedArticleIds: next });
        });

        label.appendChild(checkbox);
        li.appendChild(label);
      }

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

  /** @param {string} url */
  const deleteNoContent = async (url) => {
    const res = await fetch(url, {
      method: "DELETE",
      credentials: "include",
    });

    if (!res.ok) {
      const data = await readJsonOrText(res);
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
    const articles = Array.isArray(data) ? data : [];

    const validIds = new Set(
      articles
        .map((a) =>
          a && typeof a === "object" && typeof a.id === "string" ? a.id : null
        )
        .filter(Boolean)
    );
    const nextSelected = new Set(
      Array.from(state.selectedArticleIds).filter((id) => validIds.has(id))
    );

    updateState({ articles, selectedArticleIds: nextSelected });
  };

  /** @param {unknown} err */
  const handleAuthErrorIfNeeded = (err) => {
    const status = getErrorStatus(err);
    if (status === 401 || status === 403) {
      updateState({
        isAuthenticated: false,
        activeTab: "login",
        articles: null,
        selectedArticleIds: new Set(),
      });
      return true;
    }
    return false;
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
        selectedArticleIds: new Set(),
      });
    } catch (err) {
      setStatus(`Erreur logout: ${getErrorMessage(err)}`, "error");
    }
  };

  /** @param {Event} event */
  const handleCreateArticle = async (event) => {
    event.preventDefault();

    const name = getInputValue("articleName");
    const priceRaw = getInputValue("articlePrice");
    const qtyRaw = getInputValue("articleQty");

    const price = Number(priceRaw);
    const qty = Number(qtyRaw);

    if (!isNonEmpty(name)) {
      setStatus("Nom requis.", "error");
      return;
    }
    if (!Number.isFinite(price) || price < 0) {
      setStatus("Prix invalide.", "error");
      return;
    }
    if (!Number.isFinite(qty) || !Number.isInteger(qty) || qty < 0) {
      setStatus("Qté invalide.", "error");
      return;
    }

    setStatus("Création de l'article…", "info");

    try {
      await postJson("/api/articles", {
        name: name.trim(),
        price,
        qty,
      });
      setStatus("Article créé.", "success");
      updateState({ selectedArticleIds: new Set() });

      const nameEl = document.getElementById("articleName");
      const priceEl = document.getElementById("articlePrice");
      const qtyEl = document.getElementById("articleQty");
      if (nameEl instanceof HTMLInputElement) nameEl.value = "";
      if (priceEl instanceof HTMLInputElement) priceEl.value = "";
      if (qtyEl instanceof HTMLInputElement) qtyEl.value = "";

      await refreshArticles();
    } catch (err) {
      if (handleAuthErrorIfNeeded(err)) return;
      setStatus(`Erreur création: ${getErrorMessage(err)}`, "error");
    }
  };

  const handleDeleteSelectedArticles = async () => {
    const ids = Array.from(state.selectedArticleIds);
    if (ids.length === 0) {
      setStatus("Aucun article sélectionné.", "info");
      return;
    }

    setStatus("Suppression…", "info");

    try {
      for (const id of ids) {
        await deleteNoContent(`/api/articles/${encodeURIComponent(id)}`);
      }
      updateState({ selectedArticleIds: new Set() });
      await refreshArticles();
      setStatus("Articles supprimés.", "success");
    } catch (err) {
      if (handleAuthErrorIfNeeded(err)) return;
      setStatus(`Erreur suppression: ${getErrorMessage(err)}`, "error");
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

  if (createArticleForm) {
    createArticleForm.addEventListener("submit", handleCreateArticle);
  }

  if (deleteSelectedArticlesButton) {
    deleteSelectedArticlesButton.addEventListener(
      "click",
      handleDeleteSelectedArticles
    );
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
        selectedArticleIds: new Set(),
      });
    } catch (err) {
      const status = getErrorStatus(err);
      if (status === 401 || status === 403) {
        return;
      }
    }
  })();
})();
