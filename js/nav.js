import "./security.js";

const tabs = document.querySelectorAll(".tabbar button");
const panes = document.querySelectorAll(".tab");

function show(id) {
  panes.forEach((p) => p.classList.toggle("active", p.id === id));
  tabs.forEach((b) => b.classList.toggle("active", b.dataset.tab === id));
  window.scrollTo(0, 0);
}

tabs.forEach((b) => { b.onclick = () => show(b.dataset.tab); });

document.querySelectorAll(".chip").forEach((c) => {
  c.onclick = () => {
    document.getElementById("chat-input").value = c.textContent;
    document.getElementById("btn-chat").click();
  };
});