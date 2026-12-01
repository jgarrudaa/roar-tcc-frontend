import { sessionService } from "../../services/session-service.js";

const tour = document.querySelector("#professorTour");
const title = document.querySelector("#tourTitle");
const text = document.querySelector("#tourText");
const stepLabel = document.querySelector("#tourStep");
const previousButton = document.querySelector("#tourPrevious");
const nextButton = document.querySelector("#tourNext");
const skipButton = document.querySelector("#tourSkip");

const steps = [
    {
        target: "menu",
        title: "Navegue pelo ROAR",
        text: "Use este menu para acessar o início, os alunos, as atividades, os relatórios e seu perfil. Se quiser rever este guia, selecione Ajuda no menu.",
    },
    {
        target: "novo-aluno",
        title: "Cadastre seus alunos",
        text: "Use este botão para adicionar um aluno e configurar o acesso dele à plataforma.",
    },
    {
        target: "indicadores",
        title: "Acompanhe a turma",
        text: "Aqui você encontra um resumo dos alunos, das atividades e do desempenho da turma.",
    },
    {
        target: "lista-alunos",
        title: "Veja os alunos",
        text: "Esta área mostra os alunos e seus níveis de suporte. O botão “Ver todos” abre a lista completa.",
    },
    {
        target: "atencao",
        title: "Confira quem precisa de atenção",
        text: "Consulte os avisos sobre alunos que podem precisar de acompanhamento.",
    },
    {
        target: "relatorios",
        title: "Gere relatórios",
        text: "Selecione um aluno e gere um resumo do desempenho registrado na plataforma.",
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
    const teacherId = session?.user?.id;

    if (!teacherId || session?.role !== "teacher") {
        return null;
    }

    return `roar:teacher-tour:completed:${teacherId}`;
}

function clearHighlight() {
    activeTarget?.classList.remove("tour-target-active");
    activeTarget = null;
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

function initializeTour() {
    const completionKey = getCompletionKey();

    if (!tour || !completionKey) {
        return;
    }

    const helpLink = document.querySelector(
        '[data-action="restart-professor-tour"]',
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