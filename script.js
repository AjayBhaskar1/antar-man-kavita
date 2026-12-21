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
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "hi-IN";
  utterance.rate = 0.82;
  window.speechSynthesis.speak(utterance);
});

document.getElementById("collectionButton").addEventListener("click", () => {
  document.getElementById("poems").scrollIntoView({ behavior: "smooth" });
});