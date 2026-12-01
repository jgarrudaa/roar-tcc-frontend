import { sessionService } from "../../services/session-service.js";

const tour = document.querySelector("#studentTour");
const title = document.querySelector("#studentTourTitle");
const text = document.querySelector("#studentTourText");
const stepLabel = document.querySelector("#studentTourStep");
const previousButton = document.querySelector("#studentTourPrevious");
const nextButton = document.querySelector("#studentTourNext");
const skipButton = document.querySelector("#studentTourSkip");

const steps = [
    {
        target: "menu",
        title: "Explore o menu",
        text: "Aqui você acessa suas atividades, missões, desempenho, conquistas e a Loja de Dinos. Toque em Ajuda no menu sempre que quiser rever este guia.",
    },
    {
        target: "proximo-modulo",
        title: "Continue sua jornada",
        text: "Este cartão indica o próximo módulo. Toque em “Começar” para iniciar ou continuar.",
    },
    {
        target: "progresso",
        title: "Acompanhe seu progresso",
        text: "Veja seu XP, sua ofensiva de estudos e quantos módulos estão disponíveis.",
    },
    {
        target: "categorias",
        title: "Escolha uma categoria",
        text: "Explore os temas disponíveis e escolha uma atividade para aprender brincando.",
    },
    {
        target: "recentes",
        title: "Volte às atividades recentes",
        text: "Aqui ficam suas atividades feitas recentemente para você encontrá-las com facilidade.",
    },
    {
        target: "atalhos",
        title: "Use os atalhos",
        text: "Acesse rapidamente atividades, desempenho, conquistas, a loja e suas missões.",
    },
];

let currentStep = 0;
let activeTarget = null;

function updateTourSpotlight() {
    if (!activeTarget || !document.body.classList.contains("tour-active")) {
        return;
    }

    const bounds = activeTarget.getBoundingClientRect();
    const padding = 12;
    const left = Math.max(0, bounds.left - padding);
    const top = Math.max(0, bounds.top - padding);
    const right = Math.min(window.innerWidth, bounds.right + padding);
    const bottom = Math.min(window.innerHeight, bounds.bottom + padding);

    document.body.style.setProperty("--tour-hole-left", `${left}px`);
    document.body.style.setProperty("--tour-hole-top", `${top}px`);
    document.body.style.setProperty("--tour-hole-right", `${right}px`);
    document.body.style.setProperty("--tour-hole-bottom", `${bottom}px`);
}

function getCompletionKey() {
    const session = sessionService.get();
    const studentId = session?.user?.id;

    if (!studentId || session?.role !== "student") {
        return null;
    }

    return `roar:student-tour:completed:${studentId}`;
}

function clearHighlight() {
    activeTarget?.classList.remove("tour-target-active");
    activeTarget = null;
}

function finishTour() {
    const completionKey = getCompletionKey();

    if (completionKey) {
        localStorage.setItem(completionKey, "true");
    }

    clearHighlight();

    document.body.classList.remove("tour-active");
    document.body.style.removeProperty("--tour-hole-left");
    document.body.style.removeProperty("--tour-hole-top");
    document.body.style.removeProperty("--tour-hole-right");
    document.body.style.removeProperty("--tour-hole-bottom");

    if (tour) {
        tour.hidden = true;
    }
}

function showStep(index) {
    currentStep = index;

    const step = steps[currentStep];
    const target = document.querySelector(
        `[data-tour="${step.target}"]`,
    );

    clearHighlight();

    if (!target) {
        finishTour();
        return;
    }

    activeTarget = target;
    document.body.classList.add("tour-active");
    activeTarget.classList.add("tour-target-active");
    activeTarget.scrollIntoView({
        behavior: "smooth",
        block: "center",
        inline: "nearest",
    });
    updateTourSpotlight();

    stepLabel.textContent = `Etapa ${currentStep + 1} de ${steps.length}`;
    title.textContent = step.title;
    text.textContent = step.text;

    previousButton.disabled = currentStep === 0;
    nextButton.textContent =
        currentStep === steps.length - 1
            ? "Concluir"
            : "Próximo";

    tour.hidden = false;
}

function initializeTour() {
    const completionKey = getCompletionKey();

    if (!tour || !completionKey) {
        return;
    }

    const helpLink = document.querySelector(
        '[data-action="restart-student-tour"]',
    );

    helpLink?.addEventListener("click", event => {
        event.preventDefault();
        showStep(0);
    });

    nextButton.addEventListener("click", () => {
        if (currentStep === steps.length - 1) {
            finishTour();
            return;
        }

        showStep(currentStep + 1);
    });

    previousButton.addEventListener("click", () => {
        if (currentStep > 0) {
            showStep(currentStep - 1);
        }
    });

    skipButton.addEventListener("click", finishTour);
    window.addEventListener("resize", updateTourSpotlight, { passive: true });
    window.addEventListener("scroll", updateTourSpotlight, {
        passive: true,
        capture: true,
    });

    const currentUrl = new URL(window.location.href);
    const requestedFromMenu = currentUrl.searchParams.get("guia") === "1";

    if (requestedFromMenu) {
        currentUrl.searchParams.delete("guia");
        window.history.replaceState(
            window.history.state,
            "",
            `${currentUrl.pathname}${currentUrl.search}${currentUrl.hash}`,
        );
    }

    if (
        !requestedFromMenu &&
        localStorage.getItem(completionKey) === "true"
    ) {
        return;
    }

    showStep(0);
}

initializeTour();
