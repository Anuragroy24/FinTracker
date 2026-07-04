const authView = document.querySelector("#authView");
const appView = document.querySelector("#appView");
const registerPanel = document.querySelector("#registerPanel");
const loginPanel = document.querySelector("#loginPanel");

const registerForm = document.querySelector("#registerForm");
const loginForm = document.querySelector("#loginForm");
const showLoginBtn = document.querySelector("#showLogin");
const showRegisterBtn = document.querySelector("#showRegister");

const dashboardPage = document.querySelector("#dashboardPage");
const settingsPage = document.querySelector("#settingsPage");
const dashboardNav = document.querySelector("#dashboardNav");
const settingsNav = document.querySelector("#settingsNav");
const logoutBtn = document.querySelector("#logoutBtn");
const userDisplayName = document.querySelector("#userDisplayName");

const currentBalance = document.querySelector("#currentBalance");
const totalIncome = document.querySelector("#totalIncome");
const totalExpense = document.querySelector("#totalExpense");
const transactionCount = document.querySelector("#transactionCount");
const transactionRows = document.querySelector("#transactionRows");
const searchInput = document.querySelector("#searchInput");
const typeFilter = document.querySelector("#typeFilter");

const openTransactionBtn = document.querySelector("#openTransaction");
const transactionModal = document.querySelector("#transactionModal");
const modalTitle = document.querySelector("#modalTitle");
const transactionForm = document.querySelector("#transactionForm");
const closeModalBtns = document.querySelectorAll("[data-close-modal]");

const settingsForm = document.querySelector("#settingsForm");
const fullNameInput = document.querySelector("#fullNameInput");
const currencyInput = document.querySelector("#currencyInput");
const darkModeToggle = document.querySelector("#darkModeToggle");
const resetDataBtn = document.querySelector("#resetDataBtn");
const toast = document.querySelector("#toast");

const usersArr = JSON.parse(localStorage.getItem("fintrackpro_users")) || [];
let currentUser = localStorage.getItem("fintrackpro_current_user") || "";
let transactionsArr = [];
let settingsObj = {};
let updateIndex = null;
let cashChart = null;

const currencySymbols = {
  USD: "$",
  EUR: "\u20ac",
  GBP: "\u00a3",
  INR: "\u20b9",
  JPY: "\u00a5"
};

const showToast = (message) => {
  toast.innerText = message;
  toast.classList.remove("hidden");
  toast.style.display = "block";
  setTimeout(() => {
    toast.style.display = "none";
    toast.classList.add("hidden");
  }, 2200);
};

const transactionStorageKey = () => "fintrackpro_transactions_" + currentUser;
const settingsStorageKey = () => "fintrackpro_settings_" + currentUser;

const saveUsers = () => {
  localStorage.setItem("fintrackpro_users", JSON.stringify(usersArr));
};

const saveTransactions = () => {
  localStorage.setItem(transactionStorageKey(), JSON.stringify(transactionsArr));
};

const saveSettings = () => {
  localStorage.setItem(settingsStorageKey(), JSON.stringify(settingsObj));
};

const openRegisterPage = () => {
  registerPanel.classList.remove("hidden");
  registerPanel.style.display = "block";
  loginPanel.style.display = "none";
  loginPanel.classList.add("hidden");
};


const openLoginPage = () => {
  loginPanel.classList.remove("hidden");
  loginPanel.style.display = "block";
  registerPanel.style.display = "none";
  registerPanel.classList.add("hidden");
};

const openAuth = () => {
  authView.classList.remove("hidden");
  authView.style.display = "grid";
  appView.style.display = "none";
  appView.classList.add("hidden");
};

const openApp = () => {
  appView.classList.remove("hidden");
  appView.style.display = "grid";
  authView.style.display = "none";
  authView.classList.add("hidden");
};

const formatMoney = (amount) => {
  const symbol = currencySymbols[settingsObj.currency] || "$";
  const sign = amount < 0 ? "-" : "";
  return sign + symbol + Math.abs(amount).toFixed(2);
};

const getTotals = () => {
  let income = 0;
  let expense = 0;
  transactionsArr.forEach((elem) => {
    if (elem.type === "income") {
      income += elem.amount;
    } else {
      expense += elem.amount;
    }
  });
  return {
    income,
    expense,
    balance: income - expense
  };
};

const escapeText = (value) => {
  return value.replace(/[&<>"']/g, (char) => {
    const letters = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    };
    return letters[char];
  });
};

const transactionUi = () => {
  transactionRows.innerHTML = "";
  const searchText = searchInput.value.trim().toLowerCase();
  const selectedType = typeFilter.value;
  transactionsArr.forEach((elem, index) => {
    const isTypeMatch = selectedType === "all" || elem.type === selectedType;
    const isSearchMatch =
      elem.description.toLowerCase().includes(searchText) ||
      elem.category.toLowerCase().includes(searchText) ||
      elem.date.includes(searchText);
    if (isTypeMatch && isSearchMatch) {
      const amountSign = elem.type === "income" ? "+" : "-";
      const amountClass = elem.type === "income" ? "income-text" : "expense-text";
      transactionRows.innerHTML += `<tr>
        <td>${elem.date}</td>
        <td><strong>${escapeText(elem.description)}</strong></td>
        <td><span class="category-pill">${escapeText(elem.category)}</span></td>
        <td class="${amountClass}"><strong>${amountSign}${formatMoney(elem.amount)}</strong></td>
        <td>
                  <button type="button" class="action-btn edit-btn" onclick="updateTransaction(${index})"><i class="ri-pencil-fill"></i></button>
          <button type="button" class="action-btn delete-btn" onclick="deleteTransaction(${index})"><i class="ri-delete-bin-4-fill"></i></button>
        </td>
              </tr>`;
    }
  });
};


const chartUi = () => {
  const totals = getTotals();
  const canvas = document.querySelector("#cashFlowChart");
  if (cashChart !== null) {
    cashChart.destroy();
  }

  cashChart = new Chart(canvas, {
    type: "bar",
    data: {
      labels: ["Income vs Expenses"],
      datasets: [
        {
          label: "Income",
          data: [totals.income],
          backgroundColor: "#176f38"
        },
        {
          label: "Expenses",
          data: [totals.expense],
          backgroundColor: "#ad1f24"
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          beginAtZero: true
        }
      }
    }
  });
}

const dashboardUi = () => {
  const totals = getTotals();
  currentBalance.innerText = formatMoney(totals.balance);
  totalIncome.innerText = formatMoney(totals.income);
  totalExpense.innerText = formatMoney(totals.expense);
  transactionCount.innerText = transactionsArr.length;
  userDisplayName.innerText = settingsObj.fullName || currentUser;
  transactionUi();
  chartUi();
};

const loadUserData = () => {
  transactionsArr = JSON.parse(localStorage.getItem(transactionStorageKey())) || [];
  settingsObj = JSON.parse(localStorage.getItem(settingsStorageKey())) || {
    fullName: currentUser,
    currency: "USD",
    darkMode: false
  };

  fullNameInput.value = settingsObj.fullName;
  currencyInput.value = settingsObj.currency;
  darkModeToggle.checked = settingsObj.darkMode;
  if (settingsObj.darkMode) {
    document.body.classList.add("dark");
  } else {
    document.body.classList.remove("dark");
  }
};
const showDashboard = () => {
  dashboardPage.classList.remove("hidden");
  dashboardPage.style.display = "block";
  settingsPage.style.display = "none";
  settingsPage.classList.add("hidden");
  dashboardNav.classList.add("active");
  settingsNav.classList.remove("active");
};

const showSettings = () => {
  settingsPage.classList.remove("hidden");
  settingsPage.style.display = "block";
  dashboardPage.style.display = "none";
  dashboardPage.classList.add("hidden");
  settingsNav.classList.add("active");
  dashboardNav.classList.remove("active");
};

const loginToApp = (username) => {
  currentUser = username;
  localStorage.setItem("fintrackpro_current_user", currentUser);
  loadUserData();
  openApp();
  showDashboard();
  dashboardUi();
};

showLoginBtn.addEventListener("click", () => {
  openLoginPage();
});

showRegisterBtn.addEventListener("click", () => {
  openRegisterPage();
});

registerForm.addEventListener("submit", (event) => {
  event.preventDefault();

  let username = event.target[0].value.trim();
  let password = event.target[1].value.trim();

  if (username === "" || password === "") {
    alert("please fill all the fields");
    return;
  }

  let userExist = usersArr.find((elem) => elem.username === username);

  if (userExist) {
    alert("username already exists");
    return;
  }

  let obj = {
    username,
    password
  };
  usersArr.push(obj);
  saveUsers();

  alert("Successfully registered");
  registerForm.reset();
  loginForm[0].value = username;
  openLoginPage();
});

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();

  let username = event.target[0].value.trim();
  let password = event.target[1].value.trim();

  if (username === "" || password === "") {
    alert("please fill all the fields");
    return;
  }

  let user = usersArr.find((elem) => elem.username === username && elem.password === password);

  if (!user) {
    alert("invalid username or password");
    return;
  }

  loginForm.reset();
  loginToApp(username);
});

logoutBtn.addEventListener("click", () => {
  localStorage.removeItem("fintrackpro_current_user");
  currentUser = "";
  document.body.classList.remove("dark");
  openAuth();
  openLoginPage();
});

dashboardNav.addEventListener("click", () => {
  showDashboard();
});

settingsNav.addEventListener("click", () => {
  showSettings();
});

openTransactionBtn.addEventListener("click", () => {
  updateIndex = null;
  modalTitle.innerText = "Add Transaction";
  transactionForm.reset();
  transactionForm[4].valueAsDate = new Date();
  transactionModal.classList.remove("hidden");
  transactionModal.style.display = "flex";
});

closeModalBtns.forEach((elem) => {
  elem.addEventListener("click", () => {
    transactionModal.style.display = "none";
    transactionModal.classList.add("hidden");
  });
});

transactionForm.addEventListener("submit", (event) => {
  event.preventDefault();

  let type = event.target[1].value;
  let description = event.target[2].value.trim();
  let amount = event.target[3].value.trim();
  let date = event.target[4].value;
  let category = event.target[5].value;

  if (
    type.trim() === "" ||
    description.trim() === "" ||
    amount.trim() === "" ||
    date.trim() === "" ||
    category.trim() === ""
  ) {
    alert("please fill all the fields");
    return;
  }

  if (Number(amount) <= 0) {
    alert("amount should be greater than 0");
    return;
  }

  let obj = {
    type,
    description,
    amount: Number(amount),
    date,
    category
  };

  if (updateIndex !== null) {
    transactionsArr[updateIndex] = obj;
    updateIndex = null;
    saveTransactions();
  } else {
    transactionsArr.push(obj);
    saveTransactions();
  }

  dashboardUi();
  transactionForm.reset();
  transactionModal.style.display = "none";
  transactionModal.classList.add("hidden");
});

const updateTransaction = (index) => {
  transactionModal.classList.remove("hidden");
  transactionModal.style.display = "flex";
  modalTitle.innerText = "Edit Transaction";

  let transaction = transactionsArr[index];
  updateIndex = index;

  transactionForm[1].value = transaction.type;
  transactionForm[2].value = transaction.description;
  transactionForm[3].value = transaction.amount;
  transactionForm[4].value = transaction.date;
  transactionForm[5].value = transaction.category;
};

const deleteTransaction = (index) => {
  let answer = confirm("Delete this transaction?");
  if (!answer) {
    return;
  }

  transactionsArr.splice(index, 1);
  dashboardUi();
};
settingsForm.addEventListener("submit", (event) => {

  let fullName = event.target[0].value.trim();
  let currency = event.target[1].value;

  if (fullName === "" || currency === "") {
    alert("please fill all the fields");
    return;
  }

  settingsObj.fullName = fullName;
  settingsObj.currency = currency;
  saveSettings();
  dashboardUi();
  showToast("Settings saved");
});

darkModeToggle.addEventListener("change", (event) => {
  settingsObj.darkMode = event.target.checked;
  saveSettings();
  if (event.target.checked) {
    document.body.classList.add("dark");
  } else {
    document.body.classList.remove("dark");
  }

  dashboardUi();
});

resetDataBtn.addEventListener("click", () => {
  let answer = confirm("Reset all data?");

  if (!answer) {
    return
  }

  transactionsArr.splice(0, transactionsArr.length);
  settingsObj = {
    fullName: currentUser,
    currency: "USD",
    darkMode: false
  };

  saveTransactions();
  saveSettings();
  fullNameInput.value = settingsObj.fullName;
  currencyInput.value = settingsObj.currency;
  darkModeToggle.checked = false;
  document.body.classList.remove("dark");
  dashboardUi();
});

searchInput.addEventListener("input", () => {
  transactionUi();
});
typeFilter.addEventListener("change", () => {
  transactionUi();
});
if (currentUser !== "") {
  loginToApp(currentUser);
} else {
  openAuth();
  openRegisterPage();
}