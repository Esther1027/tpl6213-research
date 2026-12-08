"use strict";

for (const button of document.querySelectorAll(".copy")) {
    const copyLabel = button.textContent;
    button.hidden = false;
    button.addEventListener("click", async () => {
        const code = button.parentElement.querySelector("code");
        try {
            await navigator.clipboard.writeText(code.textContent);
            button.textContent = "Copied";
            setTimeout(() => { button.textContent = copyLabel; }, 1800);
        } catch {
            const range = document.createRange();
            range.selectNodeContents(code);
            const selection = window.getSelection();
            selection.removeAllRanges();
            selection.addRange(range);
            button.textContent = "Selected · use Copy";
        }
    });
}

const quiz = document.querySelector("#quiz");
if (quiz) {
    const questions = [...quiz.querySelectorAll("fieldset")];
    const result = quiz.querySelector("output");
    quiz.addEventListener("submit", event => {
        event.preventDefault();
        let score = 0;
        for (const question of questions) {
            const isCorrect = question.querySelector(":checked").value === question.dataset.answer;
            score += Number(isCorrect);
            question.querySelector(".quiz-feedback").textContent =
                (isCorrect ? "Correct. " : "Review. ") + question.dataset.explanation;
        }
        result.textContent = `Score: ${score}/${questions.length}. ` +
            (score >= 4 ? "Learning target met." : "Review the explanations and try again.");
    });
    quiz.addEventListener("reset", () => {
        result.textContent = "";
        for (const question of questions) question.querySelector(".quiz-feedback").textContent = "";
    });
}

for (const button of document.querySelectorAll("[data-print]")) {
    button.hidden = false;
    button.addEventListener("click", () => window.print());
}

const menuToggle = document.querySelector(".menu-toggle");
const mainNavigation = document.querySelector("#site-navigation");
if (menuToggle && mainNavigation) {
    const compact = window.matchMedia("(max-width: 1150px)");
    const setMenu = open => {
        menuToggle.setAttribute("aria-expanded", String(open));
        mainNavigation.toggleAttribute("data-collapsed", compact.matches && !open);
    };
    menuToggle.hidden = false;
    setMenu(false);
    compact.addEventListener("change", () => setMenu(false));
    menuToggle.addEventListener("click", () => setMenu(menuToggle.getAttribute("aria-expanded") !== "true"));
    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
            setMenu(false);
            menuToggle.focus();
        }
    });
}

const dropdowns = [...document.querySelectorAll(".nav-dropdown")];
for (const dropdown of dropdowns) {
    dropdown.addEventListener("toggle", () => {
        if (dropdown.open) {
            for (const other of dropdowns) if (other !== dropdown) other.open = false;
        }
    });
    dropdown.addEventListener("keydown", event => {
        if (event.key === "Escape" && dropdown.open) {
            event.stopPropagation();
            dropdown.open = false;
            dropdown.querySelector("summary").focus();
        }
    });
}
document.addEventListener("click", event => {
    for (const dropdown of dropdowns) if (!dropdown.contains(event.target)) dropdown.open = false;
});

for (const trace of document.querySelectorAll("[data-trace]")) {
    const steps = [...trace.querySelectorAll("li")];
    const controls = trace.querySelector(".trace-controls");
    const back = controls.querySelector("[data-back]");
    const next = controls.querySelector("[data-next]");
    const reset = controls.querySelector("[data-reset]");
    const status = controls.querySelector("output");
    let index = 0;
    const render = () => {
        steps.forEach((step, position) => { step.hidden = position !== index; });
        const announcement = steps[index].querySelector("strong").textContent;
        status.textContent = `Step ${index + 1} of ${steps.length} · ${announcement}`;
        back.disabled = index === 0;
        next.disabled = index === steps.length - 1;
    };
    back.addEventListener("click", () => { index--; render(); });
    next.addEventListener("click", () => { index++; render(); });
    reset.addEventListener("click", () => { index = 0; render(); });
    controls.hidden = false;
    render();
}

if (quiz) {
    const progress = quiz.querySelector(".quiz-progress");
    const meter = progress.querySelector("progress");
    const value = progress.querySelector("span");
    const updateProgress = () => {
        meter.value = quiz.querySelectorAll("input:checked").length;
        value.textContent = `${meter.value} / ${meter.max}`;
    };
    progress.hidden = false;
    quiz.addEventListener("change", updateProgress);
    quiz.addEventListener("reset", () => setTimeout(updateProgress, 0));
}

const screenshotLinks = document.querySelectorAll("figure[data-report-figure] > a");
if (screenshotLinks.length && !document.body.classList.contains("site-page-print")) {
    const viewer = document.createElement("dialog");
    viewer.className = "screenshot-viewer";
    viewer.setAttribute("aria-labelledby", "screenshot-title");
    viewer.innerHTML = '<form method="dialog"><a class="button ink" href="#">Open original image</a> <button>Close</button></form><figure><img alt=""><figcaption id="screenshot-title"></figcaption></figure>';
    document.body.append(viewer);
    const image = viewer.querySelector("img");
    const caption = viewer.querySelector("figcaption");
    const original = viewer.querySelector("form a");
    for (const link of screenshotLinks) {
        link.addEventListener("click", event => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            image.src = link.href;
            original.href = link.href;
            image.alt = link.querySelector("img").alt;
            caption.textContent = link.closest("figure").querySelector("figcaption").innerText;
            viewer.showModal();
        });
    }
}
