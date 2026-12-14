const STORAGE_KEY = "meta_ahorro_compras_v1";

let state = {
  money: 50,
  save: 20,
  items: [
    { id: 1, name: "Combo comida rápida", price: 8.50 },
    { id: 2, name: "Entrada al cine + canguil", price: 14.00 },
    { id: 3, name: "Camiseta o gorra", price: 25.00 },
    { id: 4, name: "Audífonos inalámbricos", price: 45.00 }
  ]
};

const moneyInput = document.getElementById("total-money");
const saveInput = document.getElementById("save-goal");

function loadState() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      state = JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
  }
  moneyInput.value = state.money;
  saveInput.value = state.save;
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function formatMoney(val) {
  return "$" + val.toFixed(2);
}

window.setSavePercent = function(percent) {
  const money = parseFloat(moneyInput.value) || 0;
  const calculatedSave = +(money * (percent / 100)).toFixed(2);
  saveInput.value = calculatedSave;
  state.money = money;
  state.save = calculatedSave;
  saveState();
  updateUI();
};

function updateUI() {
  const money = Math.max(parseFloat(moneyInput.value) || 0, 0);
  const save = Math.max(parseFloat(saveInput.value) || 0, 0);

  state.money = money;
  state.save = save;
  saveState();

  const banner = document.getElementById("result-banner");
  const spendableEl = document.getElementById("spendable-amount");
  const msgEl = document.getElementById("status-message");
  const saveBar = document.getElementById("save-bar");
  const spendBar = document.getElementById("spend-bar");
  const legendSave = document.getElementById("legend-save");
  const legendSpend = document.getElementById("legend-spend");

  let spendable = 0;

  if (save > money) {
    const missing = save - money;
    banner.classList.add("warning");
    spendableEl.textContent = "$0.00";
    msgEl.textContent = `Tu meta de ahorro supera lo que tienes por ${formatMoney(missing)}. No deberías gastar nada aún.`;
    saveBar.style.width = "100%";
    spendBar.style.width = "0%";
    legendSave.textContent = formatMoney(money);
    legendSpend.textContent = "$0.00";
  } else {
    spendable = +(money - save).toFixed(2);
    banner.classList.remove("warning");
    spendableEl.textContent = formatMoney(spendable);
    msgEl.textContent = `Si guardas ${formatMoney(save)} para tu ahorro, te quedan ${formatMoney(spendable)} disponibles para comprar.`;

    const savePct = money > 0 ? (save / money) * 100 : 0;
    const spendPct = money > 0 ? (spendable / money) * 100 : 0;
    saveBar.style.width = savePct + "%";
    spendBar.style.width = spendPct + "%";
    legendSave.textContent = formatMoney(save);
    legendSpend.textContent = formatMoney(spendable);
  }

  renderItems(spendable);
}

function renderItems(spendable) {
  const list = document.getElementById("items-list");
  list.innerHTML = "";

  if (state.items.length === 0) {
    list.innerHTML = '<li style="color:#64748b; justify-content:center;">Agrega artículos arriba para ver si te alcanza.</li>';
    return;
  }

  state.items.forEach((item) => {
    const canBuy = spendable >= item.price;
    const units = item.price > 0 ? Math.floor(spendable / item.price) : 0;
    const missing = +(item.price - spendable).toFixed(2);

    const li = document.createElement("li");
    li.className = canBuy ? "affordable" : "expensive";

    const statusText = canBuy
      ? `¡Te alcanza! (Puedes comprar hasta ${units} ${units === 1 ? "unidad" : "unidades"})`
      : `Te faltan ${formatMoney(missing)} de dinero libre`;

    li.innerHTML = `
      <div class="item-info">
        <span class="item-title">${item.name}</span>
        <span class="item-status">${statusText}</span>
      </div>
      <div class="item-actions">
        <span class="item-price">${formatMoney(item.price)}</span>
        <button type="button" class="btn-del" onclick="deleteItem(${item.id})" title="Quitar">&times;</button>
      </div>
    `;
    list.appendChild(li);
  });
}

moneyInput.addEventListener("input", updateUI);
saveInput.addEventListener("input", updateUI);

document.getElementById("item-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const nameInput = document.getElementById("item-name");
  const priceInput = document.getElementById("item-price");

  const name = nameInput.value.trim();
  const price = parseFloat(priceInput.value);

  if (name && price > 0) {
    state.items.unshift({
      id: Date.now(),
      name,
      price
    });
    nameInput.value = "";
    priceInput.value = "";
    saveState();
    updateUI();
  }
});

window.deleteItem = function(id) {
  state.items = state.items.filter((item) => item.id !== id);
  saveState();
  updateUI();
};

loadState();
updateUI();
