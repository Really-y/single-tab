const $ = (id) => document.getElementById(id);

chrome.storage.local.get("autoClose").then(({ autoClose }) => {
  const { enabled, minutes } = autoClose ?? { enabled: false, minutes: 1440 };
  const unit = [1440, 60, 1].find((u) => minutes % u === 0);
  $("enabled").checked = enabled;
  $("unit").value = unit;
  $("amount").value = minutes / unit;
});

$("form").addEventListener("submit", async (event) => {
  event.preventDefault();
  await chrome.storage.local.set({
    autoClose: {
      enabled: $("enabled").checked,
      minutes: Number($("amount").value) * Number($("unit").value),
      since: Date.now(),
    },
  });
  $("status").textContent = "Yadda saxlanıldı";
});
