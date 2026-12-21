const themeButton = document.getElementById("themeButton");
const listenButton = document.getElementById("listenButton");
const dialog = document.getElementById("poemDialog");
const dialogTitle = document.getElementById("dialogTitle");
const dialogText = document.getElementById("dialogText");
const dialogAuthor = document.getElementById("dialogAuthor");

themeButton.addEventListener("click", () => {
  document.body.classList.toggle("dark");
});

const poems = [
  {
    title: "खामोशी का सफर",
    author: "अज्ञेय",
    text: "सुबह की नर्मी में,\nपहाड़ों की मौन कथा में—\nमन ने अपना पथ स्वयं रचा,\nऔर शब्द बन गए साया।"
  },
  {
    title: "घर की याद",
    author: "सुमन शर्मा",
    text: "वही आँगन, वही तुलसी,\nवही शाम का सुनहरा राग।\nदूर रहकर भी दिल ने रखा,\nउस मिट्टी से अपना अनुराग।"
  },
  {
    title: "इश्क़ की बरसात",
    author: "मेहा सिंह",
    text: "भीगी हुई खिड़कियों से गुज़री थी तुम्हारी याद,\nहर बूँद ने कहा—अभी बाकी है मुलाक़ात।\nबारिश थमी तो सन्नाटा रह गया,\nदिल ने छुपा लिया अपना हर जज़्बात।"
  }
];

document.querySelectorAll(".poem-card").forEach((card, index) => {
  card.querySelector(".read-button").addEventListener("click", () => {
    const poem = poems[index];
    dialogTitle.textContent = poem.title;
    dialogText.innerHTML = poem.text.replace(/\n/g, "<br>");
    dialogAuthor.textContent = `— ${poem.author}`;
    dialog.showModal();
  });
});

document.getElementById("dialogClose").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});

listenButton.addEventListener("click", () => {
  const text = "चाँदनी को ओढ़े जब रात उतरती है, हर खामोश लफ्ज़ में बात उतरती है।";
  speakText("आज की कविता", text);
});

document.getElementById("collectionButton").addEventListener("click", () => {
  document.getElementById("poems").scrollIntoView({ behavior: "smooth" });
});

const uploadDialog = document.getElementById("uploadDialog");
const uploadClose = document.getElementById("uploadClose");
const titleInput = document.getElementById("poemTitle");
const textInput = document.getElementById("poemText");
const fileInput = document.getElementById("poemFile");
const player = document.getElementById("player");
const audioPlayer = document.getElementById("audioPlayer");
const playerToggle = document.getElementById("playerToggle");
let pendingAudioUrl = "";

document.getElementById("openUpload").addEventListener("click", () => uploadDialog.showModal());
document.getElementById("heroUpload").addEventListener("click", () => uploadDialog.showModal());
document.getElementById("collectionUpload").addEventListener("click", () => uploadDialog.showModal());
uploadClose.addEventListener("click", () => uploadDialog.close());

fileInput.addEventListener("change", async (event) => {
  const file = event.target.files[0];
  if (!file) return;
  if (file.type.startsWith("audio/")) {
    titleInput.value ||= file.name.replace(/\.[^.]+$/, "");
    textInput.value ||= "ऑडियो में प्रस्तुत कविता";
    pendingAudioUrl = URL.createObjectURL(file);
  } else if (file.type === "text/plain" || file.name.endsWith(".txt")) {
    textInput.value = await file.text();
    titleInput.value ||= file.name.replace(/\.[^.]+$/, "");
  }
});

document.getElementById("savePoem").addEventListener("click", () => {
  if (!titleInput.value.trim() || !textInput.value.trim()) {
    titleInput.reportValidity();
    textInput.reportValidity();
    return;
  }

  const uploaded = JSON.parse(localStorage.getItem("ajay-uploaded-poems") || "[]");
  uploaded.unshift({
    title: titleInput.value.trim(),
    text: textInput.value.trim(),
    audioUrl: ""
  });
  localStorage.setItem("ajay-uploaded-poems", JSON.stringify(uploaded));
  addUploadedCard(uploaded[0], pendingAudioUrl);
  uploadDialog.close();
  titleInput.value = "";
  textInput.value = "";
  fileInput.value = "";
  pendingAudioUrl = "";
  document.getElementById("poems").scrollIntoView({ behavior: "smooth" });
});

function addUploadedCard(poem, audioUrl = "") {
  const card = document.createElement("article");
  card.className = "poem-card uploaded-card";
  card.innerHTML = `
    <div class="card-image"><span>अ</span></div>
    <div class="card-copy">
      <p class="date">नई रचना · Ajay Ojha</p>
      <h3></h3>
      <p></p>
      <button class="card-listen" type="button" aria-label="कविता सुनें">▶</button>
    </div>
  `;
  card.querySelector("h3").textContent = poem.title;
  card.querySelector(".card-copy > p:not(.date)").textContent = poem.text;
  card.querySelector(".card-listen").addEventListener("click", () => {
    if (audioUrl) {
      playAudio(poem.title, audioUrl);
    } else {
      speakText(poem.title, poem.text);
    }
  });
  document.getElementById("poemGrid").prepend(card);
}

function showPlayer(title, status) {
  document.getElementById("playerTitle").textContent = title;
  document.getElementById("playerStatus").textContent = status;
  playerToggle.textContent = "■";
  player.classList.add("visible");
}

function speakText(title, text) {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(`${title}. ${text}`);
  utterance.lang = "hi-IN";
  utterance.rate = 0.82;
  showPlayer(title, "कविता पढ़ी जा रही है");
  utterance.onend = () => {
    document.getElementById("playerStatus").textContent = "पढ़ना समाप्त";
    playerToggle.textContent = "▶";
  };
  window.speechSynthesis.speak(utterance);
}

function playAudio(title, url) {
  window.speechSynthesis.cancel();
  audioPlayer.src = url;
  showPlayer(title, "ऑडियो कविता चल रही है");
  audioPlayer.play();
  audioPlayer.onended = () => {
    document.getElementById("playerStatus").textContent = "पढ़ना समाप्त";
    playerToggle.textContent = "▶";
  };
}

playerToggle.addEventListener("click", () => {
  if (!audioPlayer.paused) {
    audioPlayer.pause();
    document.getElementById("playerStatus").textContent = "ऑडियो रुका हुआ";
    playerToggle.textContent = "▶";
  } else if (window.speechSynthesis.speaking) {
    window.speechSynthesis.cancel();
    document.getElementById("playerStatus").textContent = "रुका हुआ";
    playerToggle.textContent = "▶";
  }
});

JSON.parse(localStorage.getItem("ajay-uploaded-poems") || "[]").forEach(poem => addUploadedCard(poem));