document.addEventListener("DOMContentLoaded", () => {
  const config = window.SITE_CONFIG;
  const contacts = config.contacts;

  const purposeNames = {
    games: "Игры",
    editing: "Монтаж / 3D",
    ai: "Нейросети / ИИ",
    work: "Код / работа",
    surfing: "Интернет-сёрфинг"
  };

  const categoryNames = {
    all: "Все",
    build: "Сборки",
    upgrade: "Апгрейд",
    service: "Обслуживание"
  };

  const formatPrice = (value) => `${(Number(value) || 0).toLocaleString("ru-RU")} ₽`;

  function isValidEmail(email) {
    const atIndex = email.indexOf("@");
    return atIndex > 0 && email.includes(".", atIndex + 1);
  }

  // Тема оформления
  const root = document.documentElement;
  const themeBtn = document.getElementById("themeToggle");
  const themeLabel = document.getElementById("themeToggleLabel");

  function setTheme(theme) {
    root.setAttribute("data-theme", theme);
    themeLabel.textContent = theme === "dark" ? "Светлая" : "Тёмная";
    try {
      localStorage.setItem("kpc_theme", theme);
    } catch (_) {}
  }

  let startTheme = config.defaultTheme || "dark";
  try {
    const stored = localStorage.getItem("kpc_theme");
    if (stored === "dark" || stored === "light") startTheme = stored;
  } catch (_) {}
  setTheme(startTheme);

  themeBtn.addEventListener("click", () => {
    setTheme(root.getAttribute("data-theme") === "dark" ? "light" : "dark");
  });

  // Статус приёма заявок из site-config.js
  const statusPill = document.getElementById("orderStatusPill");
  const statusText = document.getElementById("orderStatusText");
  const configNotice = document.getElementById("configClosedBanner");
  const contactNotice = document.getElementById("contactClosedBanner");

  if (config.acceptingOrders) {
    statusText.textContent = config.statusOpenText;
  } else {
    statusPill.classList.add("is-closed");
    statusText.textContent = config.statusClosedText;
    configNotice.textContent = config.closedNoticeText;
    contactNotice.textContent = config.closedNoticeText;
    configNotice.hidden = false;
    contactNotice.hidden = false;
  }

  // Переключение разделов по #hash
  const views = document.querySelectorAll(".view");
  const navLinks = document.querySelectorAll(".nav__link");
  const topbarTitle = document.getElementById("topbarTitle");
  const burgerBtn = document.getElementById("burgerBtn");
  const mainNav = document.getElementById("mainNav");

  function closeNav() {
    mainNav.classList.remove("is-open");
    burgerBtn.setAttribute("aria-expanded", "false");
  }

  burgerBtn.addEventListener("click", () => {
    const opened = mainNav.classList.toggle("is-open");
    burgerBtn.setAttribute("aria-expanded", String(opened));
  });

  function openRoute(route, updateHash = true) {
    const section = document.querySelector(`.view[data-view="${route}"]`);
    if (!section) return;

    views.forEach((v) => v.classList.remove("is-active"));
    section.classList.add("is-active");

    navLinks.forEach((link) => {
      link.classList.toggle("is-active", link.dataset.route === route);
    });

    topbarTitle.textContent = section.dataset.title || "Главная";
    closeNav();

    if (updateHash && window.location.hash !== `#${route}`) {
      history.pushState(null, "", `#${route}`);
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  document.addEventListener("click", (event) => {
    const link = event.target.closest("[data-route]");
    if (!link) return;
    event.preventDefault();
    openRoute(link.dataset.route, true);
  });

  window.addEventListener("hashchange", () => {
    openRoute(window.location.hash.replace("#", "") || "home", false);
  });

  const initialHash = window.location.hash.replace("#", "") || "home";
  if (document.querySelector(`.view[data-view="${initialHash}"]`)) {
    openRoute(initialHash, false);
  }

  // Готовые сборки
  const buildsGrid = document.getElementById("readyBuildsGrid");
  const contactMessage = document.getElementById("contactMessage");

  function renderBuilds() {
    buildsGrid.innerHTML = config.readyBuilds.map((build) => {
      const specsMarkup = build.specs
        .map((row) => `<div class="build-spec-row"><dt>${row.label}</dt><dd>${row.value}</dd></div>`)
        .join("");

      const fpsMarkup = build.fps
        .map((item) => {
          const width = Math.min(100, Math.round((item.value / item.max) * 100));
          return `
            <div class="fps-item">
              <div class="fps-item__top">
                <span>${item.game}</span>
                <span class="fps-item__val">${item.value} FPS</span>
              </div>
              <div class="fps-bar"><div class="fps-bar__fill" style="width: ${width}%"></div></div>
            </div>`;
        })
        .join("");

      const telemetryMarkup = build.telemetry
        .map((item) => `<div class="telemetry-box"><span>${item.label}</span><strong>${item.value}</strong></div>`)
        .join("");

      return `
        <article class="build-card panel">
          <div class="build-card__top">
            <img src="${build.image}" alt="${build.title}" loading="lazy">
            <div class="build-card__badges">
              <span class="build-pill">${build.code}</span>
              <span class="build-pill build-pill--accent">${build.badge}</span>
            </div>
          </div>
          <div class="build-card__body">
            <div class="build-card__header">
              <h3>${build.title}</h3>
              <span class="build-card__price">${formatPrice(build.price)}</span>
            </div>
            <p class="build-card__sub">${build.subtitle}</p>
            <div>
              <div class="build-section-label mono"><span>КОМПЛЕКТУЮЩИЕ</span></div>
              <dl class="build-specs">${specsMarkup}</dl>
            </div>
            <div>
              <div class="build-section-label mono">
                <span>ТЕСТЫ В ИГРАХ</span>
                <span>${build.fpsResolution}</span>
              </div>
              <div class="fps-list">${fpsMarkup}</div>
            </div>
            <div>
              <div class="build-section-label mono"><span>ЗАМЕРЫ И УСЛОВИЯ</span></div>
              <div class="telemetry-grid">${telemetryMarkup}</div>
            </div>
            <p class="build-extras">${build.extras}</p>
            <div class="build-actions">
              <button type="button" class="btn btn--primary" data-order-build="${build.id}">Заказать за ${formatPrice(build.price)} ↗</button>
              <button type="button" class="btn btn--soft" data-customize-build="${build.id}">Доработать в подборе</button>
            </div>
          </div>
        </article>`;
    }).join("");

    buildsGrid.querySelectorAll("[data-order-build]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const build = config.readyBuilds.find((b) => b.id === btn.dataset.orderBuild);
        if (!build) return;
        const specText = build.specs.map((s) => `— ${s.label}: ${s.value}`).join("\n");
        contactMessage.value = `Интересует готовая сборка ${build.code} (${formatPrice(build.price)}):\n${specText}\n\nДополнительные вопросы: `;
        openRoute("contacts", true);
        contactMessage.focus();
      });
    });

    buildsGrid.querySelectorAll("[data-customize-build]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const build = config.readyBuilds.find((b) => b.id === btn.dataset.customizeBuild);
        if (!build) return;
        setBudget(build.price);
        configWishes.value = `За основу взять готовую сборку ${build.code} (${formatPrice(build.price)}), но хочу уточнить детали: `;
        refreshBrief();
        openRoute("configurator", true);
        configWishes.focus();
      });
    });
  }

  // Портфолио, фильтры и лайтбокс
  const featuredGrid = document.getElementById("featuredWorksGrid");
  const worksGallery = document.getElementById("worksGallery");
  const filterBar = document.getElementById("worksFilterBar");
  const allWorksLink = document.getElementById("homeAllWorksLink");

  const lightbox = document.getElementById("lightbox");
  const lbImg = document.getElementById("lightboxImg");
  const lbTag = document.getElementById("lightboxTag");
  const lbTitle = document.getElementById("lightboxTitle");
  const lbDesc = document.getElementById("lightboxDesc");
  const lbSpecs = document.getElementById("lightboxSpecs");
  const lbClose = document.getElementById("lightboxClose");

  function openLightbox(index) {
    const work = config.works[index];
    if (!work) return;
    lbImg.src = work.image;
    lbImg.alt = work.alt;
    lbTag.textContent = work.tag;
    lbTitle.textContent = work.title;
    lbDesc.textContent = work.desc;
    lbSpecs.textContent = work.specs;
    lightbox.classList.add("is-open");
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    lightbox.classList.remove("is-open");
    document.body.style.overflow = "";
  }

  lbClose.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && lightbox.classList.contains("is-open")) closeLightbox();
  });

  function renderWorks() {
    allWorksLink.textContent = `СМОТРЕТЬ ВСЕ (${config.works.length}) →`;

    const featured = config.works
      .map((work, idx) => ({ ...work, idx }))
      .filter((work) => work.featured);

    featuredGrid.innerHTML = featured.map((work) => `
      <article class="work-card panel" data-lightbox-index="${work.idx}">
        <div class="work-card__media">
          <img src="${work.image}" alt="${work.alt}" loading="lazy">
          <span class="work-card__tag mono">${work.tag}</span>
        </div>
        <div class="work-card__body">
          <h3>${work.title}</h3>
          <p class="mono work-card__specs">${work.specs}</p>
        </div>
      </article>`).join("");

    const counts = { all: config.works.length, build: 0, upgrade: 0, service: 0 };
    config.works.forEach((w) => {
      if (w.category in counts) counts[w.category] += 1;
    });

    filterBar.innerHTML = ["all", "build", "upgrade", "service"].map((key) => `
      <button type="button" class="filter-btn ${key === "all" ? "is-active" : ""}" data-filter="${key}">
        ${categoryNames[key]} <span class="mono">${counts[key]}</span>
      </button>`).join("");

    worksGallery.innerHTML = config.works.map((work, idx) => `
      <figure class="work-card panel" data-category="${work.category}" data-lightbox-index="${idx}">
        <div class="work-card__media">
          <img src="${work.image}" alt="${work.alt}" loading="lazy">
          <span class="work-card__tag mono">${work.tag}</span>
        </div>
        <figcaption class="work-card__body">
          <h3>${work.title}</h3>
          <p class="work-card__desc">${work.desc}</p>
          <p class="mono work-card__specs">${work.specs}</p>
        </figcaption>
      </figure>`).join("");

    const filterBtns = filterBar.querySelectorAll(".filter-btn");
    const cards = worksGallery.querySelectorAll(".work-card");

    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const active = btn.dataset.filter;
        filterBtns.forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        cards.forEach((card) => {
          card.classList.toggle("is-hidden", active !== "all" && card.dataset.category !== active);
        });
      });
    });

    document.querySelectorAll("[data-lightbox-index]").forEach((card) => {
      card.addEventListener("click", () => openLightbox(Number(card.dataset.lightboxIndex)));
    });
  }

  // Панель услуг
  const servicesGrid = document.getElementById("servicesGrid");
  const selectedCountEl = document.getElementById("selectedServicesCount");
  const selectedListEl = document.getElementById("selectedServicesList");
  const applyServicesBtn = document.getElementById("applyServicesBtn");
  const pickedServices = new Set();

  function updateServicesBar() {
    const items = Array.from(pickedServices);
    selectedCountEl.textContent = String(items.length);
    selectedListEl.textContent = items.length
      ? items.join(" · ")
      : "Отметьте нужные карточки выше, чтобы сразу перенести их в заявку";
  }

  function renderServices() {
    servicesGrid.innerHTML = config.services.map((srv) => `
      <article class="service-card panel" data-service="${srv.name}">
        <div class="service-card__head">
          <span class="mono service-card__id">${srv.id}</span>
          <span class="service-card__price mono">${srv.price}</span>
        </div>
        <h3>${srv.title}</h3>
        <p>${srv.desc}</p>
        <div class="service-card__foot">
          <span class="mono service-card__time">${srv.time}</span>
          <button type="button" class="toggle-chip">Выбрать</button>
        </div>
      </article>`).join("");

    servicesGrid.querySelectorAll(".service-card").forEach((card) => {
      const btn = card.querySelector(".toggle-chip");
      const name = card.dataset.service;
      btn.addEventListener("click", () => {
        const added = !pickedServices.has(name);
        if (added) {
          pickedServices.add(name);
          card.classList.add("is-selected");
          btn.textContent = "Выбрано ✓";
        } else {
          pickedServices.delete(name);
          card.classList.remove("is-selected");
          btn.textContent = "Выбрать";
        }
        updateServicesBar();
      });
    });
  }

  applyServicesBtn.addEventListener("click", () => {
    if (pickedServices.size > 0) {
      const lines = Array.from(pickedServices).map((item) => `— ${item}`).join("\n");
      contactMessage.value = `Интересуют следующие услуги:\n${lines}\n\nМодель устройства / детали: `;
    }
    openRoute("contacts", true);
    contactMessage.focus();
  });

  // Конфигуратор подбора ПК
  const budgetInput = document.getElementById("budgetNumber");
  const budgetSlider = document.getElementById("budgetRange");
  const presetBtns = document.querySelectorAll(".preset-btn");
  const purposeBoxes = document.querySelectorAll('input[name="purpose"]');
  const strategyInputs = document.querySelectorAll('input[name="strategy"]');
  const conditionInputs = document.querySelectorAll('input[name="condition"]');
  const channelInputs = document.querySelectorAll('input[name="configChannel"]');
  const warrantyBox = document.getElementById("warrantyAccordion");

  const detailFields = {
    games: { el: document.getElementById("gamesInput"), label: "Игры / монитор" },
    editing: { el: document.getElementById("editingInput"), label: "Программы (монтаж/3D)" },
    ai: { el: document.getElementById("aiInput"), label: "Нейросети / параметры" },
    work: { el: document.getElementById("workInput"), label: "Код / рабочие задачи" },
    surfing: { el: document.getElementById("surfingInput"), label: "Интернет-сёрфинг" }
  };

  const configWishes = document.getElementById("configWishes");
  const configName = document.getElementById("configName");
  const configEmail = document.getElementById("configEmail");
  const configNameError = document.getElementById("configNameError");
  const configEmailError = document.getElementById("configEmailError");
  const configStatus = document.getElementById("configStatus");

  const sumBudget = document.getElementById("sumBudget");
  const sumPurpose = document.getElementById("sumPurpose");
  const sumStrategy = document.getElementById("sumStrategy");
  const sumCondition = document.getElementById("sumCondition");
  const sumChannel = document.getElementById("sumChannel");
  const briefPreview = document.getElementById("briefPreview");
  const copyBriefBtn = document.getElementById("copyBriefBtn");

  function updateSliderTrack() {
    const min = Number(budgetSlider.min) || 35000;
    const max = Number(budgetSlider.max) || 350000;
    const val = Number(budgetSlider.value) || min;
    const pct = ((val - min) / (max - min)) * 100;
    budgetSlider.style.background = `linear-gradient(to right, var(--accent) 0%, var(--accent) ${pct}%, var(--line-strong) ${pct}%, var(--line-strong) 100%)`;
  }

  function setBudget(val) {
    const amount = Math.max(30000, Number(val) || 30000);
    budgetInput.value = amount;
    budgetSlider.value = Math.min(350000, Math.max(35000, amount));
    updateSliderTrack();
    presetBtns.forEach((btn) => {
      btn.classList.toggle("is-active", Number(btn.dataset.budget) === amount);
    });
    refreshBrief();
  }

  budgetSlider.addEventListener("input", () => setBudget(budgetSlider.value));
  budgetInput.addEventListener("input", () => setBudget(budgetInput.value));
  presetBtns.forEach((btn) => btn.addEventListener("click", () => setBudget(btn.dataset.budget)));

  purposeBoxes.forEach((box) => {
    box.addEventListener("change", () => {
      const panel = document.getElementById(box.dataset.detail);
      if (panel) panel.classList.toggle("is-open", box.checked);
      refreshBrief();
    });
  });

  document.querySelectorAll(".tag-row").forEach((row) => {
    const target = document.getElementById(row.dataset.target);
    if (!target) return;
    row.querySelectorAll(".mini-tag").forEach((btn) => {
      btn.addEventListener("click", () => {
        const tag = btn.textContent.trim();
        const cur = target.value.trim();
        if (!cur.includes(tag)) {
          target.value = cur ? `${cur}, ${tag}` : tag;
          refreshBrief();
        }
      });
    });
  });

  conditionInputs.forEach((radio) => {
    radio.addEventListener("change", () => {
      const val = document.querySelector('input[name="condition"]:checked')?.value || "";
      warrantyBox.classList.toggle("is-open", val.includes("б/у"));
      refreshBrief();
    });
  });

  strategyInputs.forEach((r) => r.addEventListener("change", refreshBrief));
  channelInputs.forEach((r) => r.addEventListener("change", refreshBrief));
  [
    ...Object.values(detailFields).map((f) => f.el),
    configWishes,
    configName,
    configEmail
  ].forEach((el) => el.addEventListener("input", refreshBrief));

  function buildBriefText() {
    const purposes = Array.from(purposeBoxes)
      .filter((box) => box.checked)
      .map((box) => box.value);
    const strategy = document.querySelector('input[name="strategy"]:checked')?.value || "";
    const condition = document.querySelector('input[name="condition"]:checked')?.value || "";
    const isUsed = condition.includes("б/у");

    const lines = [
      "Заявка на подбор ПК — КПК",
      `Бюджет: ${formatPrice(budgetInput.value)}`,
      `Задачи: ${purposes.length ? purposes.map((p) => purposeNames[p]).join(", ") : "не уточнены"}`
    ];

    purposes.forEach((key) => {
      const field = detailFields[key];
      const text = field?.el.value.trim();
      if (text) lines.push(`— ${field.label}: ${text}`);
    });

    lines.push(`Приоритет: ${strategy}`);
    lines.push(`Комплектующие: ${condition}${isUsed ? " (без магазинной гарантии на б/у — ознакомлен)" : ""}`);

    if (configWishes.value.trim()) lines.push(`Пожелания: ${configWishes.value.trim()}`);
    if (configName.value.trim()) lines.push(`Имя: ${configName.value.trim()}`);
    if (configEmail.value.trim()) lines.push(`Email: ${configEmail.value.trim()}`);

    return lines.join("\n");
  }

  function refreshBrief() {
    const purposes = Array.from(purposeBoxes)
      .filter((box) => box.checked)
      .map((box) => purposeNames[box.value]);
    const strategy = document.querySelector('input[name="strategy"]:checked')?.value || "";
    const condition = document.querySelector('input[name="condition"]:checked')?.value || "";
    const channel = document.querySelector('input[name="configChannel"]:checked')?.value || "telegram";

    sumBudget.textContent = formatPrice(budgetInput.value);
    sumPurpose.textContent = purposes.length ? purposes.join(", ") : "Не выбраны";
    sumStrategy.textContent = strategy;
    sumCondition.textContent = condition.includes("б/у") ? "Частично б/у (без гарантии)" : "Только новые";
    sumChannel.textContent = channel === "telegram" ? "Telegram" : channel === "email" ? "Почта" : "ВКонтакте";

    briefPreview.textContent = buildBriefText();
  }

  // Отправка заявки через выбранный мессенджер или почту
  async function sendToChannel(channel, subject, text, statusNode) {
    statusNode.innerHTML = "";
    statusNode.className = "form-status form-status--ok";

    const tryCopy = async () => {
      try {
        if (navigator.clipboard) {
          await navigator.clipboard.writeText(text);
          return true;
        }
      } catch (_) {}
      return false;
    };

    if (channel === "telegram") {
      const url = `https://t.me/${contacts.tgUsername}?text=${encodeURIComponent(text)}`;
      statusNode.appendChild(document.createTextNode("Заявка готова для Telegram. Если чат не открылся автоматически — "));
      const link = document.createElement("a");
      link.href = url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "нажмите сюда";
      statusNode.appendChild(link);
      window.open(url, "_blank", "noopener,noreferrer");
      return;
    }

    if (channel === "email") {
      const url = `mailto:${contacts.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
      await tryCopy();
      statusNode.appendChild(document.createTextNode("Открыт почтовый клиент (текст также скопирован в буфер). Запасная ссылка: "));
      const link = document.createElement("a");
      link.href = url;
      link.textContent = contacts.email;
      statusNode.appendChild(link);
      window.location.href = url;
      return;
    }

    const copied = await tryCopy();
    const vkUrl = `https://vk.me/${contacts.vkUsername}`;
    const note = copied
      ? "Текст заявки скопирован в буфер обмена — вставьте его (Ctrl+V) в открытый чат ВКонтакте. "
      : "Откройте чат ВКонтакте и вставьте скопированный текст заявки. ";
    statusNode.appendChild(document.createTextNode(note));
    const link = document.createElement("a");
    link.href = vkUrl;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "Открыть диалог ВК";
    statusNode.appendChild(link);
    window.open(vkUrl, "_blank", "noopener,noreferrer");
  }

  copyBriefBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(buildBriefText());
      configStatus.className = "form-status form-status--ok";
      configStatus.textContent = "Текст брифа скопирован в буфер обмена.";
    } catch (_) {
      configStatus.className = "form-status form-status--err";
      configStatus.textContent = "Не удалось скопировать автоматически — выделите текст в правой панели.";
    }
  });

  document.getElementById("pcConfigForm").addEventListener("submit", (event) => {
    event.preventDefault();
    configNameError.textContent = "";
    configEmailError.textContent = "";
    configStatus.textContent = "";

    const name = configName.value.trim();
    const email = configEmail.value.trim();

    if (!name) {
      configNameError.textContent = "Укажите ваше имя.";
      configName.focus();
      return;
    }

    if (!isValidEmail(email)) {
      configEmailError.textContent = "Введите корректный email (с символом @ и доменом).";
      configEmail.focus();
      return;
    }

    const channel = document.querySelector('input[name="configChannel"]:checked')?.value || "telegram";
    sendToChannel(channel, "Заявка на подбор ПК — КПК", buildBriefText(), configStatus);
  });

  // Форма обратной связи в разделе контактов
  const contactForm = document.getElementById("contactForm");
  const contactName = document.getElementById("contactName");
  const contactEmail = document.getElementById("contactEmail");
  const contactEmailError = document.getElementById("contactEmailError");
  const contactStatus = document.getElementById("contactStatus");

  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    contactEmailError.textContent = "";
    contactStatus.textContent = "";

    const name = contactName.value.trim();
    const email = contactEmail.value.trim();
    const message = contactMessage.value.trim();

    if (!name || !message) {
      contactStatus.className = "form-status form-status--err";
      contactStatus.textContent = "Заполните имя и текст заявки.";
      return;
    }

    if (!isValidEmail(email)) {
      contactEmailError.textContent = "Введите корректный email (с символом @ и доменом).";
      contactEmail.focus();
      return;
    }

    const channel = document.querySelector('input[name="contactChannel"]:checked')?.value || "telegram";
    const text = [
      "Заявка с сайта КПК",
      `Имя: ${name}`,
      `Email: ${email}`,
      "",
      message
    ].join("\n");

    sendToChannel(channel, "Заявка с сайта КПК", text, contactStatus);
  });

  renderBuilds();
  renderWorks();
  renderServices();
  updateSliderTrack();
  refreshBrief();
});
