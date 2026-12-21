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

function readStoredArray(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(value) ? value : [];
  } catch (error) {
    console.error(`संग्रहित जानकारी पढ़ी नहीं जा सकी: ${key}`, error);
    return [];
  }
}

function writeStoredArray(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

const deletedDefaultPoems = new Set(readStoredArray("ajay-deleted-default-poems"));
document.querySelectorAll(".poem-card:not(.uploaded-card)").forEach((card) => {
  const poemId = `default-${card.dataset.title}`;
  if (deletedDefaultPoems.has(poemId)) {
    card.remove();
    return;
  }
  card.querySelector(".card-delete").addEventListener("click", () => {
    if (!window.confirm(`“${card.dataset.title}” कविता हटानी है?`)) return;
    try {
      const deleted = readStoredArray("ajay-deleted-default-poems");
      if (!deleted.includes(poemId)) deleted.push(poemId);
      writeStoredArray("ajay-deleted-default-poems", deleted);
      card.remove();
      showUploadFeedback("कविता हटा दी गई है।");
    } catch (error) {
      console.error("कविता हटाई नहीं जा सकी।", error);
      showUploadFeedback("कविता हटाई नहीं जा सकी। कृपया फिर कोशिश करें।", true);
    }
  });
});

document.querySelectorAll(".poem-card:not(.uploaded-card)").forEach((card) => {
  card.querySelector(".read-button").addEventListener("click", () => {
    const poem = poems.find(item => item.title === card.dataset.title);
    if (!poem) return;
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

document.getElementById("collectionButton").addEventListener("click", () => {
  document.getElementById("poems").scrollIntoView({ behavior: "smooth" });
});

const uploadDialog = document.getElementById("uploadDialog");
const uploadClose = document.getElementById("uploadClose");
const titleInput = document.getElementById("poemTitle");
const textInput = document.getElementById("poemText");
const fileInput = document.getElementById("poemFile");
const imageFileInput = document.getElementById("imageFile");
const cropTools = document.getElementById("cropTools");
const cropViewport = document.getElementById("cropViewport");
const cropImage = document.getElementById("cropImage");
const cropZoom = document.getElementById("cropZoom");
const cropResult = document.getElementById("cropResult");
const croppedPreview = document.getElementById("croppedPreview");
const player = document.getElementById("player");
const audioPlayer = document.getElementById("audioPlayer");
const playerToggle = document.getElementById("playerToggle");
let pendingAudioUrl = "";
let pendingImageUrl = "";
let croppedImageData = "";
let cropZoomValue = 1;
let cropOffsetX = 0;
let cropOffsetY = 0;
let cropPointer = null;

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

imageFileInput.addEventListener("change", () => {
  const file = imageFileInput.files[0];
  if (!file) {
    cropTools.hidden = true;
    cropResult.hidden = true;
    croppedImageData = "";
    return;
  }
  if (pendingImageUrl) URL.revokeObjectURL(pendingImageUrl);
  pendingImageUrl = URL.createObjectURL(file);
  croppedImageData = "";
  cropResult.hidden = true;
  cropTools.hidden = false;
  cropImage.onload = () => {
    cropZoomValue = 1;
    cropOffsetX = 0;
    cropOffsetY = 0;
    cropZoom.value = "1";
    renderCrop();
    applyCurrentCrop();
  };
  cropImage.src = pendingImageUrl;
});

function renderCrop() {
  if (!cropImage.naturalWidth || !cropViewport.clientWidth) return;
  const width = cropViewport.clientWidth;
  const height = cropViewport.clientHeight;
  const baseScale = Math.max(width / cropImage.naturalWidth, height / cropImage.naturalHeight);
  const renderedWidth = cropImage.naturalWidth * baseScale * cropZoomValue;
  const renderedHeight = cropImage.naturalHeight * baseScale * cropZoomValue;
  const maxOffsetX = Math.max(0, (renderedWidth - width) / 2);
  const maxOffsetY = Math.max(0, (renderedHeight - height) / 2);
  cropOffsetX = Math.max(-maxOffsetX, Math.min(maxOffsetX, cropOffsetX));
  cropOffsetY = Math.max(-maxOffsetY, Math.min(maxOffsetY, cropOffsetY));
  cropImage.style.width = `${renderedWidth}px`;
  cropImage.style.height = `${renderedHeight}px`;
  cropImage.style.left = `${(width - renderedWidth) / 2 + cropOffsetX}px`;
  cropImage.style.top = `${(height - renderedHeight) / 2 + cropOffsetY}px`;
}

cropZoom.addEventListener("input", () => {
  cropZoomValue = Number(cropZoom.value);
  renderCrop();
  invalidateCrop();
});

cropViewport.addEventListener("pointerdown", (event) => {
  cropPointer = { x: event.clientX, y: event.clientY };
  cropViewport.setPointerCapture(event.pointerId);
});
cropViewport.addEventListener("pointermove", (event) => {
  if (!cropPointer) return;
  cropOffsetX += event.clientX - cropPointer.x;
  cropOffsetY += event.clientY - cropPointer.y;
  cropPointer = { x: event.clientX, y: event.clientY };
  renderCrop();
  invalidateCrop();
});
cropViewport.addEventListener("pointerup", () => {
  cropPointer = null;
});
cropViewport.addEventListener("pointercancel", () => {
  cropPointer = null;
});

document.getElementById("applyCrop").addEventListener("click", applyCurrentCrop);

function applyCurrentCrop() {
  if (!cropImage.naturalWidth) return;
  const viewportRect = cropViewport.getBoundingClientRect();
  const imageRect = cropImage.getBoundingClientRect();
  const scaleX = imageRect.width / cropImage.naturalWidth;
  const scaleY = imageRect.height / cropImage.naturalHeight;
  const sourceX = Math.max(0, (viewportRect.left - imageRect.left) / scaleX);
  const sourceY = Math.max(0, (viewportRect.top - imageRect.top) / scaleY);
  const sourceWidth = Math.min(cropImage.naturalWidth - sourceX, viewportRect.width / scaleX);
  const sourceHeight = Math.min(cropImage.naturalHeight - sourceY, viewportRect.height / scaleY);
  const canvas = document.createElement("canvas");
  canvas.width = 720;
  canvas.height = 480;
  const context = canvas.getContext("2d");
  context.drawImage(cropImage, sourceX, sourceY, sourceWidth, sourceHeight, 0, 0, canvas.width, canvas.height);
  croppedImageData = canvas.toDataURL("image/jpeg", 0.84);
  croppedPreview.src = croppedImageData;
  cropResult.hidden = false;
}

function invalidateCrop() {
  if (!croppedImageData) return;
  croppedImageData = "";
  cropResult.hidden = true;
}

document.getElementById("uploadForm").addEventListener("submit", (event) => {
  event.preventDefault();
  if (!titleInput.value.trim() || !textInput.value.trim()) {
    const missingField = !titleInput.value.trim() ? titleInput : textInput;
    missingField.setCustomValidity("कृपया यह जानकारी भरें।");
    missingField.reportValidity();
    missingField.setCustomValidity("");
    return;
  }
  if (imageFileInput.files.length && !croppedImageData) {
    showFormFeedback("कविता जोड़ने से पहले चित्र का crop चुनें।", true);
    return;
  }

  try {
    const uploaded = readStoredArray("ajay-uploaded-poems");
    const poem = {
      id: createPoemId(),
      title: titleInput.value.trim(),
      text: textInput.value.trim(),
      audioUrl: "",
      imageData: croppedImageData
    };
    uploaded.unshift(poem);
    writeStoredArray("ajay-uploaded-poems", uploaded);
    addUploadedCard(poem, pendingAudioUrl);
    refreshHeroSlideshow();
  } catch (error) {
    console.error("कविता संग्रह में सहेजी नहीं जा सकी।", error);
    showFormFeedback("कविता सहेजी नहीं जा सकी। कृपया फिर कोशिश करें।", true);
    return;
  }

  showFormFeedback("");
  uploadDialog.close();
  titleInput.value = "";
  textInput.value = "";
  fileInput.value = "";
  imageFileInput.value = "";
  cropTools.hidden = true;
  cropResult.hidden = true;
  cropImage.removeAttribute("src");
  croppedPreview.removeAttribute("src");
  if (pendingImageUrl) URL.revokeObjectURL(pendingImageUrl);
  pendingImageUrl = "";
  croppedImageData = "";
  pendingAudioUrl = "";
  document.getElementById("home").scrollIntoView({ behavior: "smooth" });
  showUploadFeedback("कविता संग्रह में जोड़ दी गई है।");
});

function showFormFeedback(message, isError = false) {
  const feedback = document.getElementById("formFeedback");
  feedback.textContent = message;
  feedback.classList.toggle("error", isError);
}

function showUploadFeedback(message, isError = false) {
  const feedback = document.getElementById("uploadFeedback");
  feedback.textContent = message;
  feedback.classList.toggle("error", isError);
  feedback.classList.add("visible");
  window.clearTimeout(showUploadFeedback.timeout);
  showUploadFeedback.timeout = window.setTimeout(() => feedback.classList.remove("visible"), 4000);
}

function addUploadedCard(poem, audioUrl = "") {
  const card = document.createElement("article");
  card.className = "poem-card uploaded-card";
  card.dataset.poemId = poem.id;
  card.innerHTML = `
    <div class="card-image"><span>अ</span></div>
    <div class="card-copy">
      <p class="date">नई रचना · Ajay Ojha</p>
      <h3></h3>
      <p></p>
      <div class="card-actions">
        <button class="card-listen" type="button" aria-label="कविता सुनें">▶</button>
        <button class="card-read" type="button">पूरी कविता</button>
        <button class="card-delete" type="button">कविता हटाएँ</button>
      </div>
    </div>
  `;
  if (poem.imageData) {
    const image = document.createElement("img");
    image.src = poem.imageData;
    image.alt = `चित्र: ${poem.title}`;
    card.querySelector(".card-image").classList.add("has-image");
    card.querySelector(".card-image").append(image);
  }
  card.querySelector("h3").textContent = poem.title;
  card.querySelector(".card-copy > p:not(.date)").textContent = poem.text;
  card.querySelector(".card-read").addEventListener("click", () => {
    dialogTitle.textContent = poem.title;
    dialogText.textContent = poem.text;
    dialogAuthor.textContent = "— Ajay Ojha";
    dialog.showModal();
  });
  card.querySelector(".card-listen").addEventListener("click", () => {
    if (audioUrl) {
      playAudio(poem.title, audioUrl);
    } else {
      speakText(poem.title, poem.text);
    }
  });
  card.querySelector(".card-delete").addEventListener("click", () => {
    if (!window.confirm(`“${poem.title}” कविता हटानी है?`)) return;
    try {
      const uploaded = readStoredArray("ajay-uploaded-poems");
      writeStoredArray("ajay-uploaded-poems", uploaded.filter(item => item.id !== poem.id));
      card.remove();
      refreshHeroSlideshow();
      showUploadFeedback("कविता हटा दी गई है।");
    } catch (error) {
      console.error("कविता हटाई नहीं जा सकी।", error);
      showUploadFeedback("कविता हटाई नहीं जा सकी। कृपया फिर कोशिश करें।", true);
    }
  });
  document.getElementById("poemGrid").prepend(card);
}

function createPoemId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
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

const savedPoems = readStoredArray("ajay-uploaded-poems").map(poem => ({
  ...poem,
  id: poem.id || createPoemId()
}));
writeStoredArray("ajay-uploaded-poems", savedPoems);
savedPoems.forEach(poem => addUploadedCard(poem));

let heroSlides = [];
let heroSlideIndex = 0;
let heroSlideTimer = null;

const heroSlideTitle = document.getElementById("heroSlideTitle");
const heroSlideText = document.getElementById("heroSlideText");
const heroSlideImage = document.getElementById("heroSlideImage");
const heroSlideLabel = document.getElementById("heroSlideLabel");
const heroSlideDots = document.getElementById("heroSlideDots");
const heroSlideControls = document.getElementById("heroSlideControls");

function refreshHeroSlideshow() {
  const uploaded = readStoredArray("ajay-uploaded-poems");
  heroSlides = uploaded.length
    ? uploaded
    : [{
        title: "आज की कविता",
        text: "चाँदनी को ओढ़े जब रात उतरती है,\nहर खामोश लफ्ज़ में बात उतरती है।",
        imageData: ""
      }];

  if (heroSlideIndex >= heroSlides.length) heroSlideIndex = 0;
  renderHeroSlide(heroSlideIndex, false);
}

function renderHeroSlide(index, animate = true) {
  if (!heroSlides.length) return;
  heroSlideIndex = (index + heroSlides.length) % heroSlides.length;
  const poem = heroSlides[heroSlideIndex];
  const applySlide = () => {
    heroSlideLabel.textContent = heroSlideIndex === 0 && heroSlides.length === 1 && !poem.id
      ? "आज की कविता"
      : "अपलोड की गई कविता";
    heroSlideTitle.textContent = poem.title;
    heroSlideText.innerHTML = String(poem.text || "").replace(/\n/g, "<br>");
    heroSlideImage.src = poem.imageData || "hero.svg";
    heroSlideImage.alt = poem.imageData ? `कविता चित्र: ${poem.title}` : "विंटेज परिदृश्य";

    heroSlideDots.innerHTML = "";
    heroSlides.forEach((_, dotIndex) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.classList.toggle("active", dotIndex === heroSlideIndex);
      dot.setAttribute("aria-label", `${dotIndex + 1}वीं कविता`);
      dot.addEventListener("click", () => {
        renderHeroSlide(dotIndex);
        restartHeroSlideshow();
      });
      heroSlideDots.append(dot);
    });

    heroSlideControls.hidden = heroSlides.length < 2;
    heroSlideTitle.classList.remove("slide-changing");
    heroSlideText.classList.remove("slide-changing");
    heroSlideImage.classList.remove("slide-changing");
  };

  if (animate) {
    heroSlideTitle.classList.add("slide-changing");
    heroSlideText.classList.add("slide-changing");
    heroSlideImage.classList.add("slide-changing");
    window.setTimeout(applySlide, 180);
  } else {
    applySlide();
  }
}

function restartHeroSlideshow() {
  window.clearInterval(heroSlideTimer);
  if (heroSlides.length > 1) {
    heroSlideTimer = window.setInterval(() => renderHeroSlide(heroSlideIndex + 1), 6000);
  }
}

document.getElementById("heroPrev").addEventListener("click", () => {
  renderHeroSlide(heroSlideIndex - 1);
  restartHeroSlideshow();
});

document.getElementById("heroNext").addEventListener("click", () => {
  renderHeroSlide(heroSlideIndex + 1);
  restartHeroSlideshow();
});

listenButton.addEventListener("click", () => {
  const poem = heroSlides[heroSlideIndex];
  if (!poem) return;
  speakText(poem.title, poem.text);
});

document.getElementById("heroReadButton").addEventListener("click", () => {
  const poem = heroSlides[heroSlideIndex];
  if (!poem) return;
  dialogTitle.textContent = poem.title;
  dialogText.textContent = poem.text;
  dialogAuthor.textContent = poem.id ? "— Ajay Ojha" : "— आज की कविता";
  dialog.showModal();
});

document.querySelector(".hero").addEventListener("mouseenter", () => window.clearInterval(heroSlideTimer));
document.querySelector(".hero").addEventListener("mouseleave", restartHeroSlideshow);

refreshHeroSlideshow();
restartHeroSlideshow();
