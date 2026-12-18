(() => {
    const views = {
        gate: document.getElementById('view-gate'),
        error404: document.getElementById('view-404'),
        cv: document.getElementById('view-cv'),
        compatibility: document.getElementById('view-compatibility'),
    };

    const memeButtons = document.querySelectorAll('.meme-card[data-choice]');
    const btnRetryGate = document.getElementById('btn-retry-gate');
    const btnBackToGate = document.getElementById('btn-back-to-gate');
    const btnStartCompat = document.getElementById('btn-start-compat');
    const btnBackToCv = document.getElementById('btn-back-to-cv');
    const btnReviewCv = document.getElementById('btn-review-cv');

    const cvWelcomeText = document.getElementById('cv-welcome-text');
    const respostaInicialInput = document.getElementById('resposta-inicial-input');
    const skillTriggers = document.querySelectorAll('.skill-trigger');
    const skillFeedback = document.getElementById('skill-feedback');

    const compatLoading = document.getElementById('compat-loading');
    const compatResult = document.getElementById('compat-result');
    const compatConfirmation = document.getElementById('compat-confirmation');
    const compatProgressBar = document.getElementById('compat-progressbar');
    const compatProgressFill = document.getElementById('compat-progress-fill');
    const compatStepLog = document.getElementById('compat-step-log');
    const compatPercent = document.getElementById('compat-percent');
    const confettiLayer = document.getElementById('confetti-layer');

    const brunchForm = document.getElementById('brunch-form');
    const contactoInput = document.getElementById('contacto-input');
    const mensagemInput = document.getElementById('mensagem-input');
    const formErrorMsg = document.getElementById('form-error-msg');
    const btnSubmitBrunch = document.getElementById('btn-submit-brunch');
    const confirmedContact = document.getElementById('confirmed-contact');
    const confirmedNoteRow = document.getElementById('confirmed-note-row');
    const confirmedNote = document.getElementById('confirmed-note');

    let compatTimer = null;

    function showView(targetKey) {
        Object.entries(views).forEach(([key, el]) => {
            const isTarget = key === targetKey;
            el.hidden = !isTarget;
            el.classList.toggle('is-active', isTarget);
            if (!isTarget && key === 'cv') {
                el.classList.remove('skills-animated');
            }
        });

        window.scrollTo({ top: 0, behavior: 'smooth' });

        if (targetKey === 'cv') {
            requestAnimationFrame(() => {
                setTimeout(() => {
                    views.cv.classList.add('skills-animated');
                }, 120);
            });
        }
    }

    // View 1: Meme choice handling
    memeButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            const choice = btn.dataset.choice;
            const answerLabel = btn.dataset.answer || choice;

            if (choice === 'nao') {
                showView('error404');
                return;
            }

            respostaInicialInput.value = answerLabel;
            if (choice === 'sim') {
                cvWelcomeText.textContent = 'Acesso VIP desbloqueado! Prazer em apresentar-me oficialmente.';
            } else {
                cvWelcomeText.textContent = 'A curiosidade falou mais alto — sem compromisso, só para conheceres melhor!';
            }
            showView('cv');
        });
    });

    // View 2: Retry from 404
    btnRetryGate.addEventListener('click', () => {
        showView('gate');
    });

    // View 3: Back to gate or forward to compatibility test
    btnBackToGate.addEventListener('click', () => {
        showView('gate');
    });

    // Playful interactive skill validation
    const validatedSkills = new Set();
    skillTriggers.forEach((trigger) => {
        trigger.addEventListener('click', () => {
            const item = trigger.closest('.skill-item');
            const skillName = item ? item.dataset.skill : 'Competência';
            const nowValidated = !trigger.classList.contains('is-validated');

            trigger.classList.toggle('is-validated', nowValidated);
            trigger.setAttribute('aria-pressed', String(nowValidated));

            if (nowValidated) {
                validatedSkills.add(skillName);
                skillFeedback.textContent = `"${skillName}" marcada na lista de requisitos!`;
            } else {
                validatedSkills.delete(skillName);
                skillFeedback.textContent = validatedSkills.size > 0
                    ? `${validatedSkills.size} competência(s) na lista de interesse.`
                    : '';
            }
        });
    });

    // View 4: Compatibility test sequence
    function launchConfetti() {
        confettiLayer.innerHTML = '';
        const colors = ['#FF37A0', '#D722EA', '#961CFF', '#EF64FF', '#FFFFFF'];
        for (let i = 0; i < 24; i += 1) {
            const piece = document.createElement('span');
            piece.className = 'confetti-piece';
            piece.style.left = `${Math.random() * 100}%`;
            piece.style.backgroundColor = colors[i % colors.length];
            piece.style.animationDelay = `${(Math.random() * 0.45).toFixed(2)}s`;
            confettiLayer.appendChild(piece);
        }
    }

    function startCompatibilityTest() {
        if (compatTimer) {
            clearInterval(compatTimer);
            compatTimer = null;
        }

        compatLoading.hidden = false;
        compatResult.hidden = true;
        compatConfirmation.hidden = true;
        confettiLayer.innerHTML = '';
        formErrorMsg.hidden = true;

        compatProgressFill.style.width = '0%';
        compatProgressBar.setAttribute('aria-valuenow', '0');
        compatPercent.textContent = '0%';
        compatStepLog.textContent = 'Verificando nível de humor...';

        showView('compatibility');

        const steps = [
            { at: 20, text: 'Verificando nível de humor...' },
            { at: 50, text: 'Avaliando potencial de boas risadas...' },
            { at: 80, text: 'Cruzando agenda de fins de semana...' },
            { at: 100, text: 'Resultado encontrado!' },
        ];

        let progress = 0;
        const durationMs = 2200;
        const tickMs = 50;
        const increment = 100 / (durationMs / tickMs);

        compatTimer = setInterval(() => {
            progress = Math.min(100, progress + increment);
            const rounded = Math.round(progress);

            compatProgressFill.style.width = `${rounded}%`;
            compatProgressBar.setAttribute('aria-valuenow', String(rounded));
            compatPercent.textContent = `${rounded}%`;

            const activeStep = steps.find((step) => rounded <= step.at) || steps[steps.length - 1];
            compatStepLog.textContent = activeStep.text;

            if (progress >= 100) {
                clearInterval(compatTimer);
                compatTimer = null;
                setTimeout(() => {
                    compatLoading.hidden = true;
                    compatResult.hidden = false;
                    launchConfetti();
                    contactoInput.focus();
                }, 260);
            }
        }, tickMs);
    }

    btnStartCompat.addEventListener('click', startCompatibilityTest);

    btnBackToCv.addEventListener('click', () => {
        showView('cv');
    });

    btnReviewCv.addEventListener('click', () => {
        showView('cv');
    });

    // Netlify AJAX submission with clean local-preview fallback
    function isLocalEnvironment() {
        const host = window.location.hostname;
        return window.location.protocol === 'file:' || host === 'localhost' || host === '127.0.0.1';
    }

    function showConfirmation(contact, note) {
        confirmedContact.textContent = contact;
        if (note) {
            confirmedNote.textContent = note;
            confirmedNoteRow.hidden = false;
        } else {
            confirmedNoteRow.hidden = true;
        }
        compatResult.hidden = true;
        compatConfirmation.hidden = false;
        launchConfetti();
    }

    brunchForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        formErrorMsg.hidden = true;

        const contact = contactoInput.value.trim();
        const note = mensagemInput.value.trim();

        if (!contact) {
            formErrorMsg.textContent = 'Por favor, indica o teu número ou email para continuarmos.';
            formErrorMsg.hidden = false;
            contactoInput.focus();
            return;
        }

        btnSubmitBrunch.disabled = true;
        btnSubmitBrunch.textContent = 'A enviar...';

        const formData = new FormData(brunchForm);
        const encoded = new URLSearchParams(formData).toString();

        try {
            const response = await fetch(window.location.pathname || '/cv/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: encoded,
            });

            if (response.ok || isLocalEnvironment()) {
                showConfirmation(contact, note);
            } else {
                throw new Error(`HTTP ${response.status}`);
            }
        } catch (err) {
            if (isLocalEnvironment()) {
                showConfirmation(contact, note);
            } else {
                formErrorMsg.textContent = 'Não foi possível enviar agora. Podes tentar novamente dentro de instantes?';
                formErrorMsg.hidden = false;
            }
        } finally {
            btnSubmitBrunch.disabled = false;
            btnSubmitBrunch.textContent = 'Prosseguir para o Brunch';
        }
    });
})();
