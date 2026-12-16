(() => {
  const $ = (selector) => document.querySelector(selector);
  const dialog = $("#account-dialog");
  if (!dialog) return;

  let apiBase = "";
  let account = null;

  function message(text, isError = false) {
    const node = $("#account-message");
    node.textContent = text;
    node.classList.toggle("error", isError);
  }

  async function request(path, options = {}) {
    if (!apiBase) throw new Error("Le serveur de comptes n'est pas encore configuré. Cette interface est en préparation.");
    const response = await fetch(apiBase + path, {
      ...options,
      credentials: "include",
      headers: { "Content-Type": "application/json", ...(options.headers || {}) }
    });
    let data = {};
    try { data = await response.json(); } catch {}
    if (!response.ok) throw new Error(data.detail || "Une erreur est survenue.");
    return data;
  }

  function showPreferences(value) {
    account = value;
    $("#account-auth").hidden = true;
    $("#account-preferences").hidden = false;
    $("#account-status").textContent = "Compte connecté.";
    $("#account-pseudonym").textContent = "Connecté en tant que " + value.pseudonym;
    const form = $("#preferences-form");
    form.elements.email.value = value.email || "";
    form.elements.security_email_opt_in.checked = !!value.security_email_opt_in;
    form.elements.newsletter_opt_in.checked = !!value.newsletter_opt_in;
  }

  function showAuth(mode = "login") {
    $("#account-auth").hidden = false;
    $("#account-preferences").hidden = true;
    $("#account-login").hidden = mode !== "login";
    $("#account-register").hidden = mode !== "register";
    $("#show-login").classList.toggle("active", mode === "login");
    $("#show-register").classList.toggle("active", mode === "register");
    $("#account-status").textContent = "Identifiant privé, pseudonyme public et e-mail facultatif.";
  }

  function open() {
    dialog.hidden = false;
    message("");
    if (account) showPreferences(account);
    else showAuth("login");
  }

  $("#account-open").addEventListener("click", open);
  $("#account-close").addEventListener("click", () => { dialog.hidden = true; });
  dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.hidden = true; });
  $("#show-login").addEventListener("click", () => { showAuth("login"); message(""); });
  $("#show-register").addEventListener("click", () => { showAuth("register"); message(""); });

  $("#account-login").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const submit = form.querySelector('button[type="submit"]');
    submit.disabled = true;
    message("Connexion en cours…");
    try {
      const data = await request("/v1/auth/login", {
        method: "POST",
        body: JSON.stringify({
          identifier: form.elements.identifier.value.trim(),
          password: form.elements.password.value
        })
      });
      form.reset();
      showPreferences(data.account);
      message("Connexion réussie.");
    } catch (error) {
      message(error.message, true);
    } finally { submit.disabled = false; }
  });

  $("#account-register").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const submit = form.querySelector('button[type="submit"]');
    submit.disabled = true;
    message("Création du compte…");
    try {
      const email = form.elements.email.value.trim();
      const data = await request("/v1/auth/register", {
        method: "POST",
        body: JSON.stringify({
          identifier: form.elements.identifier.value.trim(),
          pseudonym: form.elements.pseudonym.value.trim(),
          password: form.elements.password.value,
          email: email || null,
          security_email_opt_in: form.elements.security_email_opt_in.checked,
          newsletter_opt_in: form.elements.newsletter_opt_in.checked
        })
      });
      form.reset();
      showPreferences(data.account);
      message("Compte créé. Bienvenue sur Le Sac !");
    } catch (error) {
      message(error.message, true);
    } finally { submit.disabled = false; }
  });

  $("#preferences-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const submit = form.querySelector('button[type="submit"]');
    submit.disabled = true;
    message("Enregistrement…");
    try {
      const email = form.elements.email.value.trim();
      const data = await request("/v1/account/preferences", {
        method: "PUT",
        body: JSON.stringify({
          email: email || null,
          security_email_opt_in: form.elements.security_email_opt_in.checked,
          newsletter_opt_in: form.elements.newsletter_opt_in.checked
        })
      });
      showPreferences(data.account);
      message("Préférences enregistrées.");
    } catch (error) {
      message(error.message, true);
    } finally { submit.disabled = false; }
  });

  $("#account-logout").addEventListener("click", async () => {
    try {
      await request("/v1/auth/logout", { method: "POST", body: "{}" });
      account = null;
      showAuth("login");
      message("Déconnexion effectuée.");
    } catch (error) { message(error.message, true); }
  });

  fetch("config/api.json", { cache: "no-store" })
    .then((response) => response.ok ? response.json() : {})
    .then((config) => {
      apiBase = typeof config.base_url === "string" ? config.base_url.replace(/\/$/, "") : "";
      if (apiBase) {
        request("/v1/auth/me").then((data) => { account = data.account; })
          .catch(() => { account = null; });
      }
    })
    .catch(() => { apiBase = ""; });
})();
