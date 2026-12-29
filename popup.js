const $ = (id) => document.getElementById(id);
const units = [...document.getElementsByName("unit")];
const unit = () => units.find((u) => u.checked);

function render() {
  const enabled = $("enabled").checked;
  document.body.classList.toggle("on", enabled);
  $("limit").disabled = !enabled;
  if (!enabled) {
    $("summary").textContent = "Söndürülüb, köhnə tablar açıq qalır.";
  } else if (!$("amount").validity.valid) {
    $("summary").textContent = "1 ilə 999 arasında tam ədəd yazın.";
  } else {
    const name = unit().nextElementSibling.textContent;
    $("summary").textContent = `${$("amount").value} ${name} baxılmayan tablar bağlanır.`;
  }
}

function save() {
  render();
  if ($("enabled").checked && !$("amount").validity.valid) return;
  chrome.storage.local.set({
    autoClose: {
      enabled: $("enabled").checked,
      minutes: (Math.trunc($("amount").value) || 1) * Number(unit().value),
      since: Date.now(),
    },
  });
}

function step(by) {
  const value = Math.trunc($("amount").value) + by;
  $("amount").value = Math.min(999, Math.max(1, value));
  save();
}

chrome.storage.local.get("autoClose").then(({ autoClose }) => {
  const { enabled, minutes } = autoClose ?? { enabled: false, minutes: 1440 };
  const size = [1440, 60, 1].find((u) => minutes % u === 0);
  $("enabled").checked = enabled;
  $("amount").value = minutes / size;
  units.find((u) => Number(u.value) === size).checked = true;
  render();

  // Every change is saved at once: the popup can be closed at any moment.
  document.addEventListener("input", save);
  $("less").addEventListener("click", () => step(-1));
  $("more").addEventListener("click", () => step(1));
  requestAnimationFrame(() => document.body.classList.add("ready"));
});
