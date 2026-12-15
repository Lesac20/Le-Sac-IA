const STORAGE_KEY = "lesac.v0.1.knowledge";
const form = document.querySelector("#chat-form");
const input = document.querySelector("#prompt");
const send = document.querySelector("#send");
const messages = document.querySelector("#messages");
const welcome = document.querySelector("#welcome");
const panel = document.querySelector("#debug-panel");

function loadKnowledge() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"); }
  catch { return []; }
}
function saveKnowledge(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  renderDebug();
}
function addMessage(role, text, source) {
  welcome.hidden = true;
  const row = document.createElement("div");
  row.className = "message " + role;
  if (role === "assistant") {
    const avatar = document.createElement("div");
    avatar.className = "avatar";
    avatar.textContent = "S";
    row.appendChild(avatar);
  }
  const bubble = document.createElement("div");
  bubble.className = "bubble";
  bubble.textContent = text;
  if (source) {
    const link = document.createElement("a");
    link.className = "sources";
    link.href = source;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "Source consultée ↗";
    bubble.appendChild(link);
  }
  row.appendChild(bubble);
  messages.appendChild(row);
  row.scrollIntoView({behavior:"smooth",block:"end"});
}
function renderDebug() {
  const items = loadKnowledge();
  document.querySelector("#memory-count").textContent = items.length + (items.length > 1 ? " connaissances" : " connaissance");
  const list = document.querySelector("#knowledge-list");
  list.replaceChildren();
  if (!items.length) {
    const empty = document.createElement("p");
    empty.className = "empty";
    empty.textContent = "Aucune connaissance sauvegardée.";
    list.appendChild(empty);
    return;
  }
  [...items].reverse().forEach(item => {
    const card = document.createElement("article");
    card.className = "knowledge";
    const title = document.createElement("strong");
    title.textContent = item.fact;
    const detail = document.createElement("p");
    detail.textContent = "Question : " + item.question;
    const link = document.createElement("a");
    link.href = item.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "Consulter la source ↗";
    card.append(title, detail, link);
    list.appendChild(card);
  });
}
function normalize(text) {
  return text.toLocaleLowerCase("fr").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9 ]/g," ").trim();
}
function findSavedAnswer(question) {
  const q = normalize(question);
  const words = q.split(/\s+/).filter(w => w.length > 3 && !["quelle","quels","quelles","comment","situe","situes","trouve","donner","explique"].includes(w));
  const items = loadKnowledge();
  return items.find(item => {
    const fact = normalize(item.fact + " " + item.question);
    return words.length && words.filter(word => fact.includes(word)).length >= Math.min(2, words.length);
  });
}
async function searchWikipedia(question) {
  const endpoint = "https://fr.wikipedia.org/w/api.php";
  const searchUrl = endpoint + "?action=query&list=search&srsearch=" + encodeURIComponent(question) + "&srlimit=1&format=json&origin=*&utf8=1";
  const searchResponse = await fetch(searchUrl);
  if (!searchResponse.ok) throw new Error("Le service de recherche ne répond pas.");
  const searchData = await searchResponse.json();
  const result = searchData.query?.search?.[0];
  if (!result) return null;
  const title = result.title;
  const extractUrl = endpoint + "?action=query&prop=extracts&exintro=1&explaintext=1&redirects=1&titles=" + encodeURIComponent(title) + "&format=json&origin=*";
  const extractResponse = await fetch(extractUrl);
  if (!extractResponse.ok) throw new Error("Impossible de récupérer l'article.");
  const extractData = await extractResponse.json();
  const page = Object.values(extractData.query?.pages || {})[0];
  if (!page?.extract) return null;
  return {
    title: page.title || title,
    extract: page.extract.trim(),
    url: "https://fr.wikipedia.org/wiki/" + encodeURIComponent((page.title || title).replace(/ /g,"_"))
  };
}
function makeAnswer(result) {
  const text = result.extract.replace(/\s+/g," ");
  const sentence = text.split(/(?<=[.!?])\s+/).slice(0,3).join(" ");
  return "J'ai trouvé une information dans Wikipédia.\n\n" + sentence + "\n\nJe viens de sauvegarder cette connaissance dans ma mémoire locale.";
}
async function handleQuestion(question) {
  addMessage("user", question);
  send.disabled = true;
  input.disabled = true;
  addMessage("assistant", "Je cherche une source fiable…");
  const pending = messages.lastElementChild;
  try {
    const saved = findSavedAnswer(question);
    if (saved) {
      pending.querySelector(".bubble").textContent = "J'ai retrouvé cette information dans ma mémoire :\n\n" + saved.fact;
      const link = document.createElement("a");
      link.className = "sources";
      link.href = saved.url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "Source d'origine ↗";
      pending.querySelector(".bubble").appendChild(link);
      return;
    }
    const result = await searchWikipedia(question);
    if (!result) {
      pending.querySelector(".bubble").textContent = "Je n'ai pas trouvé de résultat suffisamment pertinent. Essaie de reformuler ta question.";
      return;
    }
    const fact = result.extract.replace(/\s+/g," ").split(/(?<=[.!?])\s+/).slice(0,3).join(" ");
    const items = loadKnowledge();
    const duplicate = items.some(item => item.url === result.url);
    if (!duplicate) {
      items.push({question, fact, url:result.url, savedAt:new Date().toISOString(), source:"Wikipédia"});
      saveKnowledge(items);
    }
    pending.querySelector(".bubble").textContent = makeAnswer(result);
    const link = document.createElement("a");
    link.className = "sources";
    link.href = result.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "Article Wikipédia : " + result.title + " ↗";
    pending.querySelector(".bubble").appendChild(link);
  } catch (error) {
    pending.querySelector(".bubble").textContent = "Je n'arrive pas à accéder à la recherche pour le moment. Vérifie ta connexion puis réessaie. (" + error.message + ")";
  } finally {
    send.disabled = false;
    input.disabled = false;
    input.focus();
  }
}
form.addEventListener("submit", event => {
  event.preventDefault();
  const question = input.value.trim();
  if (!question || send.disabled) return;
  input.value = "";
  input.style.height = "auto";
  handleQuestion(question);
});
input.addEventListener("input", () => {
  input.style.height = "auto";
  input.style.height = Math.min(input.scrollHeight,140) + "px";
});
document.querySelectorAll("[data-prompt]").forEach(button => button.addEventListener("click", () => {
  input.value = button.dataset.prompt;
  form.requestSubmit();
}));
document.querySelector("#debug-toggle").addEventListener("click", () => {
  panel.hidden = !panel.hidden;
  document.querySelector("#debug-toggle").setAttribute("aria-expanded", String(!panel.hidden));
});
document.querySelector("#debug-close").addEventListener("click", () => { panel.hidden = true; });
document.querySelector("#new-chat").addEventListener("click", () => {
  messages.replaceChildren();
  welcome.hidden = false;
  input.focus();
});
document.querySelector("#clear-memory").addEventListener("click", () => {
  if (confirm("Effacer toutes les connaissances enregistrées dans ce navigateur ?")) saveKnowledge([]);
});
renderDebug();
