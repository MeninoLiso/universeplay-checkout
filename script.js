/*
 * Space Play — Checkout + Pré-checkout integrados.
 * Um único documento, um único estado de página.
 */
(function () {
  "use strict";

  var PLAN_ALIASES = {
    plano1: "PPM",
    plano2: "PNM",
    plano3: "PPT",
    plano4: "PNT",
    plano5: "PPS",
    plano6: "PNS"
  };

  var PLANS = {
    PPM: { id: "PPM", label: "Plano Premium Mensal", period: "1 mês", periodLabel: "1 mês", modalidade: "premium", mode: "monthly", showCard: false, showProceed: true, mainText: "+ Tempo De Acesso", badgeText: "1 Mês Grátis", showUpgradePopup: false, upgradeTo: null },
    PNM: { id: "PNM", label: "Plano Normal Mensal", period: "1 mês", periodLabel: "1 mês", modalidade: "normal", mode: "monthly", showCard: false, showProceed: true, mainText: "+ Tempo De Acesso", badgeText: "1 Mês Grátis", showUpgradePopup: true, upgradeTo: "PPM" },
    PPT: { id: "PPT", label: "Plano Premium Trimestral", period: "3 meses", periodLabel: "3 meses", modalidade: "premium", mode: "quarterly", showCard: true, showProceed: true, mainText: "+ Tempo De Acesso", badgeText: "+1 Mês Grátis", showUpgradePopup: false, upgradeTo: null },
    PNT: { id: "PNT", label: "Plano Normal Trimestral", period: "3 meses", periodLabel: "3 meses", modalidade: "normal", mode: "quarterly", showCard: true, showProceed: true, mainText: "+ Tempo De Acesso", badgeText: "+1 Mês Grátis", showUpgradePopup: true, upgradeTo: "PPT" },
    PPS: { id: "PPS", label: "Plano Premium Semestral", period: "6 meses", periodLabel: "6 meses", modalidade: "premium", mode: "semiannual", showCard: true, showProceed: false, mainText: "Garantir Acesso Vitalício", badgeText: "+1 Mês Grátis", showUpgradePopup: false, upgradeTo: null },
    PNS: { id: "PNS", label: "Plano Normal Semestral", period: "6 meses", periodLabel: "6 meses", modalidade: "normal", mode: "semiannual", showCard: true, showProceed: false, mainText: "Garantir Acesso Vitalício", badgeText: "+1 Mês Grátis", showUpgradePopup: true, upgradeTo: "PPS" }
  };

  var plansView = document.getElementById("plans-view");
  var preView = document.getElementById("pre-view");
  var currentPlanId = "PPT";
  var plan = PLANS[currentPlanId];
  var submitIntent = "proceed";

  function normalizePlan(value) {
    if (!value) return null;
    var key = String(value).toUpperCase();
    if (PLANS[key]) return key;
    var alias = PLAN_ALIASES[String(value).toLowerCase()];
    return alias && PLANS[alias] ? alias : null;
  }

  function getPlanFromUrl() {
    var params = new URLSearchParams(window.location.search);
    return normalizePlan(params.get("plano"));
  }

  function setUrl(planId, replace) {
    var url = new URL(window.location.href);
    if (planId) url.searchParams.set("plano", planId);
    else url.searchParams.delete("plano");
    var method = replace ? "replaceState" : "pushState";
    window.history[method](
      { view: planId ? "pre" : "plans", plan: planId || null },
      "",
      url.pathname + (url.search ? url.search : "") + (url.hash || "")
    );
  }

  function switchTab(tab) {
    document.querySelectorAll(".tab-btn").forEach(function (btn) {
      var active = btn.id === "tab-" + tab;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });

    document.querySelectorAll(".plans-panel").forEach(function (panel) {
      panel.classList.toggle("active", panel.id === "panel-" + tab);
    });

    var activePanel = document.getElementById("panel-" + tab);
    if (activePanel) {
      activePanel.querySelectorAll(".card-premium-wrapper, .card-normal").forEach(function (el) {
        el.style.animation = "none";
        void el.offsetWidth;
        el.style.animation = "";
      });
    }
  }
  window.switchTab = switchTab;

  function applyPlan(nextPlanId) {
    currentPlanId = normalizePlan(nextPlanId) || "PPT";
    plan = PLANS[currentPlanId];

    document.body.dataset.plan = currentPlanId;
    document.body.dataset.planMode = plan.mode;
    document.body.dataset.planType = plan.modalidade;

    var preCard = document.querySelector(".pre-card");
    var headlinePeriod = document.getElementById("plan-headline-period");
    var cardOption = document.querySelector(".card-option");
    var proceedButton = document.getElementById("pre-proceed");
    var moreTimeButton = document.getElementById("pre-more-time");
    var freeMonthBadge = document.getElementById("free-month-badge");

    if (preCard) {
      preCard.classList.remove("plan-monthly", "plan-quarterly", "plan-semiannual", "plan-premium", "plan-normal");
      preCard.classList.add("plan-" + plan.mode, "plan-" + plan.modalidade);
    }

    if (headlinePeriod) headlinePeriod.textContent = plan.period;

    if (cardOption) {
      cardOption.hidden = !plan.showCard;
      cardOption.setAttribute("aria-hidden", plan.showCard ? "false" : "true");
      if (!plan.showCard) {
        cardOption.classList.remove("payment-selected");
        cardOption.setAttribute("aria-checked", "false");
      }
    }

    if (proceedButton) {
      proceedButton.hidden = !plan.showProceed;
      proceedButton.setAttribute("aria-hidden", plan.showProceed ? "false" : "true");
    }

    if (moreTimeButton) moreTimeButton.textContent = plan.mainText;

    if (freeMonthBadge) {
      freeMonthBadge.textContent = plan.badgeText;
      freeMonthBadge.classList.toggle("monthly-free-badge", plan.mode === "monthly");
      freeMonthBadge.classList.toggle("semiannual-free-badge", plan.mode === "semiannual");
    }

    document.title = "Space Play - " + plan.periodLabel + " " +
      (plan.modalidade === "premium" ? "Premium" : "Normal");
  }

  function showPlans(pushUrl) {
    closeUpgradePopup();
    plansView.hidden = false;
    preView.hidden = true;
    document.body.classList.remove("view-pre");
    document.body.classList.add("view-plans");
    document.title = "Garanta Sua Licença – Space Play";

    if (pushUrl) setUrl(null, false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function showPre(planId, pushUrl) {
    applyPlan(planId);
    plansView.hidden = true;
    preView.hidden = false;
    document.body.classList.remove("view-plans");
    document.body.classList.add("view-pre");

    if (pushUrl) setUrl(currentPlanId, false);
    window.scrollTo({ top: 0, behavior: "smooth" });

    var firstInput = document.getElementById("pre-name");
    if (firstInput) {
      window.setTimeout(function () { firstInput.focus(); }, 220);
    }

  }

  function goToCheckout(planId) {
    var validPlan = normalizePlan(planId);
    if (!validPlan) {
      alert("O checkout para este plano ainda não está configurado.");
      return;
    }
    showPre(validPlan, true);
  }
  window.goToCheckout = goToCheckout;

  document.querySelectorAll(".btn-buy[data-plan-id]").forEach(function (button) {
    button.addEventListener("click", function () {
      goToCheckout(button.getAttribute("data-plan-id"));
    });
  });

  document.querySelectorAll(".tab-btn").forEach(function (button) {
    button.addEventListener("click", function () {
      switchTab(button.id.replace("tab-", ""));
    });
  });

  var backFromPlans = document.getElementById("back-from-plans");
  if (backFromPlans) {
    backFromPlans.addEventListener("click", function (event) {
      event.preventDefault();
      if (window.history.length > 1) window.history.back();
    });
  }

  var closeButton = document.querySelector(".close-button");
  if (closeButton) {
    closeButton.addEventListener("click", function () {
      showPlans(true);
    });
  }

  var pendingCheckoutPayload = null;

  function getUpgradePlan() {
    return plan.upgradeTo ? PLANS[plan.upgradeTo] : null;
  }

  function openUpgradePopup() {
    if (!plan.showUpgradePopup) return;

    var popup = document.getElementById("premium-upgrade-popup");
    var upgrade = getUpgradePlan();
    if (!popup || !upgrade) return;

    var lifetimeFeature = document.getElementById("upgrade-lifetime-feature");
    var continueNormal = document.getElementById("upgrade-keep-normal");

    if (lifetimeFeature) {
      lifetimeFeature.textContent = "Acesso vitalício por " + upgrade.period + (upgrade.period === "1 mês" ? " inteiro" : "");
    }

    if (continueNormal) {
      continueNormal.textContent = "Continuar ao plano normal...";
    }

    popup.hidden = false;
    popup.setAttribute("aria-hidden", "false");
    document.body.classList.add("popup-open");
  }

  function closeUpgradePopup() {
    var popup = document.getElementById("premium-upgrade-popup");
    if (!popup) return;
    popup.hidden = true;
    popup.setAttribute("aria-hidden", "true");
    document.body.classList.remove("popup-open");
  }

  function dispatchPreCheckout(payload) {
    window.dispatchEvent(new CustomEvent("preCheckoutValid", { detail: payload }));
    document.dispatchEvent(new CustomEvent("preCheckoutValid", { detail: payload }));
    console.log("Pré-checkout validado:", payload);
  }

  var upgradeToPremiumButton = document.getElementById("upgrade-to-premium");
  if (upgradeToPremiumButton) {
    upgradeToPremiumButton.addEventListener("click", function () {
      var upgrade = getUpgradePlan();
      if (!upgrade) return;

      var originalPayload = pendingCheckoutPayload;
      closeUpgradePopup();
      pendingCheckoutPayload = null;

      showPre(upgrade.id, true);

      if (originalPayload) {
        var premiumPayload = Object.assign({}, originalPayload, {
          plano: upgrade.id,
          modalidade: upgrade.modalidade,
          periodo: upgrade.periodLabel
        });
        dispatchPreCheckout(premiumPayload);
      }
    });
  }

  var keepNormalButton = document.getElementById("upgrade-keep-normal");
  if (keepNormalButton) {
    keepNormalButton.addEventListener("click", function () {
      var payload = pendingCheckoutPayload;
      closeUpgradePopup();
      pendingCheckoutPayload = null;
      if (payload) dispatchPreCheckout(payload);
    });
  }


  var form = document.getElementById("pre-form");
  var nameInput = document.getElementById("pre-name");
  var emailInput = document.getElementById("pre-email");
  var dddInput = document.getElementById("pre-phone-ddd");
  var phoneInput = document.getElementById("pre-phone");
  var paymentInput = document.getElementById("pre-payment");
  var paymentError = document.getElementById("pre-payment-error");
  var paymentOptions = Array.prototype.slice.call(document.querySelectorAll(".payment-option"));

  function setError(input, message) {
    var error = document.getElementById(input.id + "-error");
    input.classList.toggle("input-invalid", !!message);
    input.setAttribute("aria-invalid", message ? "true" : "false");
    if (error) error.textContent = message || "";
  }

  function clearFieldError(input) {
    setError(input, "");
  }

  function normalizeSpaces(value) {
    return value.trim().replace(/\s+/g, " ");
  }

  function validateName() {
    var value = normalizeSpaces(nameInput.value);
    var parts = value.split(" ").filter(Boolean);

    if (!value) {
      setError(nameInput, "Informe seu nome e sobrenome.");
      return false;
    }

    if (parts.length < 2 || parts.some(function (part) { return part.length < 2; })) {
      setError(nameInput, "Digite nome e sobrenome.");
      return false;
    }

    setError(nameInput, "");
    return true;
  }

  function validateEmail() {
    var value = emailInput.value.trim();
    var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    if (!value) {
      setError(emailInput, "Informe seu email.");
      return false;
    }

    if (!emailPattern.test(value)) {
      setError(emailInput, "Informe um email válido.");
      return false;
    }

    setError(emailInput, "");
    return true;
  }

  function getPhoneDigits() {
    return phoneInput.value.replace(/\D/g, "");
  }

  function formatPhone(value) {
    var digits = value.replace(/\D/g, "").slice(0, 9);
    if (digits.length <= 4) return digits;
    if (digits.length <= 8) return digits.slice(0, 4) + "-" + digits.slice(4);
    return digits.slice(0, 5) + "-" + digits.slice(5);
  }

  function getDddDigits() {
    return dddInput.value.replace(/\D/g, "").slice(0, 2);
  }

  function normalizePhoneInputs() {
    var ddd = getDddDigits();
    var number = getPhoneDigits();

    if (number.length >= 10 && !ddd) {
      ddd = number.slice(0, 2);
      number = number.slice(2);
    }

    if (number.length > 9) {
      if (!ddd) ddd = number.slice(0, 2);
      number = number.slice(-9);
    }

    dddInput.value = ddd;
    phoneInput.value = formatPhone(number);

    return { ddd: ddd, number: phoneInput.value.replace(/\D/g, "") };
  }

  function getFullPhone() {
    var phone = normalizePhoneInputs();
    return phone.ddd && phone.number ? "55" + phone.ddd + phone.number : "";
  }

  function validatePhone() {
    var phone = normalizePhoneInputs();
    var allSame = /^(\d)\1+$/.test(phone.ddd + phone.number);
    var valid = phone.ddd.length === 2 &&
      (phone.number.length === 8 || phone.number.length === 9) &&
      !allSame;

    if (!phone.ddd || !phone.number) {
      setError(phoneInput, "Informe seu telefone com DDD.");
      return false;
    }

    if (!valid) {
      setError(phoneInput, "Informe um telefone com DDD válido.");
      return false;
    }

    setError(phoneInput, "");
    return true;
  }

  function selectPayment(option) {
    if (!option || option.hidden) return;

    paymentOptions.forEach(function (item) {
      var selected = item === option;
      item.classList.toggle("payment-selected", selected);
      item.setAttribute("aria-checked", selected ? "true" : "false");
    });

    paymentInput.value = option.getAttribute("data-payment") || "";
    paymentError.textContent = "";
  }

  paymentOptions.forEach(function (option) {
    option.addEventListener("click", function () {
      selectPayment(option);
    });

    option.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        selectPayment(option);
      }
    });
  });

  var proceedButton = document.getElementById("pre-proceed");
  var moreTimeButton = document.getElementById("pre-more-time");

  [proceedButton, moreTimeButton].forEach(function (button) {
    if (!button) return;
    button.addEventListener("click", function () {
      submitIntent = button.getAttribute("data-submit-intent") || "more-time";
    });
  });

  dddInput.addEventListener("input", function () {
    dddInput.value = getDddDigits();
    clearFieldError(phoneInput);
    if (dddInput.value.length === 2) phoneInput.focus();
  });

  phoneInput.addEventListener("input", function () {
    normalizePhoneInputs();
    clearFieldError(phoneInput);
  });

  nameInput.addEventListener("blur", validateName);
  emailInput.addEventListener("blur", validateEmail);
  phoneInput.addEventListener("blur", validatePhone);
  dddInput.addEventListener("blur", validatePhone);

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    var validName = validateName();
    var validEmail = validateEmail();
    var validPhone = validatePhone();
    var validPayment = !!paymentInput.value;

    paymentError.textContent = validPayment
      ? ""
      : "Selecione uma forma de pagamento para prosseguir.";

    if (!validName || !validEmail || !validPhone || !validPayment) {
      var firstInvalid = !validName ? nameInput :
                         !validEmail ? emailInput :
                         !validPhone ? phoneInput : null;

      if (firstInvalid) {
        firstInvalid.focus();
      } else if (!validPayment) {
        var firstVisiblePayment = paymentOptions.find(function (item) { return !item.hidden; });
        if (firstVisiblePayment) firstVisiblePayment.focus();
      }
      return;
    }

    var payload = {
      plano: currentPlanId,
      modalidade: plan.modalidade,
      periodo: plan.periodLabel,
      acao: submitIntent,
      nome: normalizeSpaces(nameInput.value),
      email: emailInput.value.trim(),
      telefone: getFullPhone(),
      pagamento: paymentInput.value
    };

    if (plan.showUpgradePopup) {
      pendingCheckoutPayload = payload;
      openUpgradePopup();
      return;
    }

    dispatchPreCheckout(payload);
  });

  window.addEventListener("popstate", function () {
    var planFromUrl = getPlanFromUrl();
    if (planFromUrl) showPre(planFromUrl, false);
    else showPlans(false);
  });

  var initialPlan = getPlanFromUrl();
  if (initialPlan) {
    showPre(initialPlan, false);
  } else {
    switchTab("semestral");
    showPlans(false);
  }
})();
