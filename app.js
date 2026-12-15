const STORAGE_KEY = "lesac.v0.1.knowledge";
const form = document.querySelector("#chat-form");
const input = document.querySelector("#prompt");
const send = document.querySelector("#send");
const messages = document.querySelector("#messages");
const welcome = document.querySelector("#welcome");
const panel = document.querySelector("#debug-panel");
const modeLabel = document.querySelector("#engine-mode");

let lastMode = "En attente";
let conversation = [];

function setMode(mode) {
  lastMode = mode;
  if (modeLabel) modeLabel.textContent = mode;
}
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
    link.href = source.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = source.label || "Source consultée ↗";
    bubble.appendChild(link);
  }
  row.appendChild(bubble);
  messages.appendChild(row);
  row.scrollIntoView({behavior:"smooth",block:"end"});
  conversation.push({role, text, at:new Date().toISOString()});
  if (conversation.length > 30) conversation = conversation.slice(-30);
  return bubble;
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
  return text.toLocaleLowerCase("fr").normalize("NFD")
    .replace(/[\u0300-\u036f]/g,"")
    .replace(/[^a-z0-9 ]/g," ").replace(/\s+/g," ").trim();
}
function findSavedAnswer(question) {
  const q = normalize(question);
  const words = q.split(/\s+/).filter(w => w.length > 3 &&
    !["quelle","quels","quelles","comment","situe","situes","trouve","donner","explique","cest","quoi"].includes(w));
  const items = loadKnowledge();
  return items.find(item => {
    const fact = normalize(item.fact + " " + item.question);
    return words.length && words.filter(word => fact.includes(word)).length >= Math.min(2, words.length);
  });
}
function conversationalReply(message) {
  const q = normalize(message);
  if (/^(salut|bonjour|bonsoir|coucou|hello|hey|yo)( |$)/.test(q)) {
    return "Salut ! 😄 Content de te retrouver. Qu'est-ce qu'on fait aujourd'hui ?";
  }
  if (/^(ca va|comment ca va|tu vas bien|comment vas tu)/.test(q)) {
    return "Ça va bien, merci ! Je suis prêt à discuter ou à chercher des infos avec toi. Et toi, comment ça va ?";
  }
  if (/^(merci|merci beaucoup|thanks)( |$)/.test(q)) {
    return "Avec plaisir ! 😄";
  }
  if (/^(au revoir|a plus|a bientot|bonne nuit|bonne journee)/.test(q)) {
    return "À bientôt ! Prends soin de toi. 👋";
  }
  if (/(qui es tu|qui est tu|tu es qui|presente toi|comment tu t appelles)/.test(q)) {
    return "Je suis Le Sac, un assistant conversationnel expérimental imaginé et développé par Lesac20. 😄 Je suis encore en construction : je peux discuter simplement, rechercher des informations et retenir certaines connaissances dans ce navigateur.";
  }
  if (/(qui ta cree|qui t a cree|qui est ton createur|qui ta developpe)/.test(q)) {
    return "C'est Lesac20 qui m'a imaginé et qui développe le projet ! ChatGPT (OpenAI) l'aide dans la conception et le développement. 😄";
  }
  if (/(que sais tu faire|que peux tu faire|tes fonctionnalites|comment tu fonctionnes)/.test(q)) {
    return "Pour le moment, je peux discuter sur quelques sujets simples, rechercher des informations dans Wikipédia et mémoriser localement des connaissances utiles. Mon véritable modèle neuronal est encore à construire : je ne prétends pas déjà être aussi avancé que ChatGPT.";
  }
  if (/(tu connais|tu sais ce que|est ce que tu connais)/.test(q)) {
    return null;
  }
  if (/\?$/.test(message.trim()) || /^(c est quoi|cest quoi|quest ce que|qui est|ou se trouve|ou se situent|pourquoi|comment|quand|combien|explique|parle moi de)/.test(q)) {
    return null;
  }
  return "Je vois ce que tu veux dire. 🙂 Je suis encore en train d'apprendre à discuter naturellement, alors raconte-moi un peu plus !";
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
function conciseExtract(extract) {
  return extract.replace(/\s+/g," ").split(/(?<=[.!?])\s+/).slice(0,3).join(" ");
}
async function handleQuestion(question) {
  addMessage("user", question);
  send.disabled = true;
  input.disabled = true;
  const bubble = addMessage("assistant", "Laisse-moi réfléchir…");
  try {
    const socialReply = conversationalReply(question);
    if (socialReply !== null && !/^(tu connais|tu sais ce que|est ce que tu connais)/.test(normalize(question))) {
      setMode("Conversation");
      bubble.textContent = socialReply;
      return;
    }

    const q = normalize(question);
    const isFactual = /\\?$/.test(question.trim()) ||
      /^(c est quoi|cest quoi|quest ce que|qui est|ou se trouve|ou se situent|pourquoi|comment|quand|combien|explique|parle moi de|tu connais)/.test(q);

    if (!isFactual) {
      setMode("Conversation");
      bubble.textContent = socialReply || "Je t'écoute. 🙂";
      return;
    }

    const saved = findSavedAnswer(question);
    if (saved) {
      setMode("Mémoire");
      bubble.textContent = "J'ai retrouvé une information dans ma mémoire :\n\n" + saved.fact;
      const link = document.createElement("a");
      link.className = "sources";
      link.href = saved.url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "Source d'origine ↗";
      bubble.appendChild(link);
      return;
    }

    setMode("Recherche Wikipédia");
    bubble.textContent = "Je vérifie ce que je peux trouver…";
    const result = await searchWikipedia(question);
    if (!result) {
      bubble.textContent = "Je n'ai pas trouvé de résultat suffisamment pertinent. Tu peux reformuler ta question ?";
      return;
    }
    const fact = conciseExtract(result.extract);
    const items = loadKnowledge();
    const duplicate = items.some(item => item.url === result.url);
    if (!duplicate) {
      items.push({question, fact, url:result.url, savedAt:new Date().toISOString(), source:"Wikipédia"});
      saveKnowledge(items);
    }
    bubble.textContent = "Voilà ce que j'ai trouvé !\n\n" + fact +
      "\n\nJ'ai enregistré cette information dans la mémoire de ce navigateur. À noter : je m'appuie ici sur Wikipédia, ce n'est pas encore une vérification croisée de plusieurs sources.";
    const link = document.createElement("a");
    link.className = "sources";
    link.href = result.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "Article Wikipédia : " + result.title + " ↗";
    bubble.appendChild(link);
  } catch (error) {
    setMode("Erreur de recherche");
    bubble.textContent = "Je n'arrive pas à accéder à la recherche pour le moment. Vérifie ta connexion puis réessaie. (" + error.message + ")";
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
  conversation = [];
  welcome.hidden = false;
  setMode("En attente");
  input.focus();
});
document.querySelector("#clear-memory").addEventListener("click", () => {
  if (confirm("Effacer toutes les connaissances enregistrées dans ce navigateur ?")) saveKnowledge([]);
});
renderDebug();
