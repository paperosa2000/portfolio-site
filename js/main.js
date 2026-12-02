document.addEventListener("DOMContentLoaded", () => {
    // 1. Мобильное меню-бургер
    const burgerBtn = document.getElementById("burgerBtn");
    const mainNav = document.getElementById("mainNav");
    const navLinks = document.querySelectorAll(".nav__link");

    burgerBtn.addEventListener("click", () => {
        const isOpen = mainNav.classList.toggle("nav--open");
        burgerBtn.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.forEach((link) => {
        link.addEventListener("click", () => {
            mainNav.classList.remove("nav--open");
            burgerBtn.setAttribute("aria-expanded", "false");
        });
    });

    // 2. Валидация формы обратной связи и отправка заявки в Telegram
    const TG_USERNAME = "Amanito777";
    // Если нужна тихая отправка в фоне через бота — вставь токен от @BotFather и свой ID от @userinfobot:
    const TG_BOT_TOKEN = "";
    const TG_CHAT_ID = "";

    const form = document.getElementById("feedbackForm");
    const nameInput = document.getElementById("userName");
    const emailInput = document.getElementById("userEmail");
    const messageInput = document.getElementById("userMessage");
    const emailError = document.getElementById("emailError");
    const formStatus = document.getElementById("formStatus");
    const submitBtn = document.getElementById("submitBtn");

    function openTelegramFallback(tgLink, userName, prefixText) {
        formStatus.innerHTML = "";
        formStatus.className = "form__status form__status--ok";
        const textNode = document.createTextNode(`${prefixText} `);
        const linkEl = document.createElement("a");
        linkEl.href = tgLink;
        linkEl.target = "_blank";
        linkEl.rel = "noopener noreferrer";
        linkEl.textContent = "Открыть чат в Telegram";
        formStatus.appendChild(textNode);
        formStatus.appendChild(linkEl);
        window.open(tgLink, "_blank", "noopener,noreferrer");
    }

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        emailError.textContent = "";
        formStatus.textContent = "";
        formStatus.className = "form__status";

        const name = nameInput.value.trim();
        const email = emailInput.value.trim();
        const message = messageInput.value.trim();

        if (!name || !message) {
            formStatus.textContent = "Заполните имя и текст сообщения.";
            formStatus.classList.add("form__status--err");
            return;
        }

        if (!email.includes("@") || email.indexOf("@") === 0 || !email.includes(".", email.indexOf("@"))) {
            emailError.textContent = "Введите корректный email (должен содержать символ @ и домен).";
            emailInput.focus();
            return;
        }

        const formattedText = [
            "Новая заявка с сайта PC Craft",
            `Имя: ${name}`,
            `Email: ${email}`,
            `Сообщение: ${message}`
        ].join("\n");

        const directTgUrl = `https://t.me/${TG_USERNAME}?text=${encodeURIComponent(formattedText)}`;

        // Режим А: если заданы токен бота и chat_id — отправляем тихо через Telegram Bot API
        if (TG_BOT_TOKEN && TG_CHAT_ID) {
            submitBtn.disabled = true;
            submitBtn.textContent = "Отправка...";

            try {
                const response = await fetch(`https://api.telegram.org/bot${TG_BOT_TOKEN}/sendMessage`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        chat_id: TG_CHAT_ID,
                        text: formattedText
                    })
                });

                const result = await response.json();

                if (response.ok && result.ok) {
                    formStatus.textContent = `Спасибо, ${name}! Заявка доставлена в Telegram мастера.`;
                    formStatus.classList.add("form__status--ok");
                    form.reset();
                } else {
                    openTelegramFallback(
                        directTgUrl,
                        name,
                        "Не удалось отправить через бота. Отправьте заявку напрямую:"
                    );
                }
            } catch (error) {
                openTelegramFallback(
                    directTgUrl,
                    name,
                    "Ошибка сети при отправке через бота. Отправьте заявку напрямую:"
                );
            } finally {
                submitBtn.disabled = false;
                submitBtn.textContent = "Отправить в Telegram";
            }
            return;
        }

        // Режим Б (по умолчанию): сразу открываем Telegram @Amanito777 с готовым текстом заявки
        openTelegramFallback(
            directTgUrl,
            name,
            `Спасибо, ${name}! Заявка сформирована — подтвердите отправку в Telegram:`
        );
        form.reset();
    });
});
