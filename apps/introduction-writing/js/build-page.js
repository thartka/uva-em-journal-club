/**
 * Page 6: build the hypotension timing introduction one sentence at a time.
 * Sentences are dealt in one fixed order (BUILD_ORDER) that mixes the four paragraphs, so every
 * phone in the room sees the same sentence at the same time. Each paragraph's sentences still
 * arrive in their original order, so a correct pick appends to the end.
 * Follows the abstract module's build page.
 */
(() => {
    const { PARTS, BUILD, BUILD_ORDER } = IntroData;
    const labelOf = Object.fromEntries(PARTS.map(p => [p.id, p.label]));
    const TOTAL = PARTS.reduce((n, p) => n + BUILD[p.id].length, 0);

    const progressEl = document.getElementById('build-progress');
    const sentenceEl = document.getElementById('current-sentence');
    const dealCard = document.getElementById('deal-card');
    const choiceHost = document.getElementById('choice-buttons');
    const feedbackEl = document.getElementById('build-feedback');
    const scoreEl = document.getElementById('build-score');
    const builtHost = document.getElementById('built-intro');
    const donePanel = document.getElementById('done-panel');
    const doneScore = document.getElementById('done-score');
    const restartBtns = document.querySelectorAll('.restart-btn');

    let deck = [];
    let pos = 0;
    let firstTry = 0;
    let missedThisOne = false;
    const partBodies = {};
    const choiceBtns = {};

    function buildDeck() {
        const dealt = Object.fromEntries(PARTS.map(p => [p.id, 0]));
        return BUILD_ORDER.map(id => ({ part: id, ...BUILD[id][dealt[id]++] }));
    }

    // Build the empty introduction and the four answer buttons once.
    PARTS.forEach((p, i) => {
        const block = document.createElement('div');
        block.className = `built-section part-${p.id}`;
        block.innerHTML = `<h3 class="built-heading">Paragraph ${i + 1}: ${p.label}</h3>`;
        const body = document.createElement('p');
        body.className = 'built-body';
        block.appendChild(body);
        builtHost.appendChild(block);
        partBodies[p.id] = body;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `btn choice-btn part-${p.id}`;
        btn.textContent = p.label;
        btn.addEventListener('click', () => choose(p.id));
        choiceHost.appendChild(btn);
        choiceBtns[p.id] = btn;
    });

    function setFeedback(kind, html) {
        feedbackEl.className = `build-feedback ${kind}`;
        feedbackEl.innerHTML = html;
    }

    function showCurrent() {
        Object.values(choiceBtns).forEach(b => { b.disabled = false; b.classList.remove('wrong'); });
        missedThisOne = false;
        if (pos >= deck.length) {
            finish();
            return;
        }
        progressEl.textContent = `Sentence ${pos + 1} of ${TOTAL}`;
        sentenceEl.textContent = deck[pos].text;
        dealCard.classList.remove('dealt');
        void dealCard.offsetWidth; // restart the entry animation
        dealCard.classList.add('dealt');
    }

    function choose(partId) {
        const card = deck[pos];
        if (partId !== card.part) {
            missedThisOne = true;
            const btn = choiceBtns[partId];
            btn.disabled = true;
            btn.classList.add('wrong');
            setFeedback('feedback-incorrect', `<strong>Not ${labelOf[partId]}.</strong> ${card.hint}`);
            return;
        }

        if (!missedThisOne) firstTry++;
        const span = document.createElement('span');
        span.className = 'placed just-placed';
        span.textContent = card.text + ' ';
        partBodies[card.part].appendChild(span);
        setTimeout(() => span.classList.remove('just-placed'), 1600);

        setFeedback('feedback-correct', `<strong>Placed in ${labelOf[card.part]}.</strong>`);
        pos++;
        scoreEl.textContent = `Right on the first try: ${firstTry} of ${pos}`;
        showCurrent();
    }

    function finish() {
        dealCard.classList.add('hidden');
        choiceHost.classList.add('hidden');
        feedbackEl.className = 'build-feedback hidden';
        doneScore.textContent = `You placed ${firstTry} of ${TOTAL} sentences correctly on the first try.`;
        donePanel.classList.remove('hidden');
    }

    function start() {
        deck = buildDeck();
        pos = 0;
        firstTry = 0;
        Object.values(partBodies).forEach(b => { b.textContent = ''; });
        dealCard.classList.remove('hidden');
        choiceHost.classList.remove('hidden');
        donePanel.classList.add('hidden');
        feedbackEl.className = 'build-feedback hidden';
        scoreEl.textContent = '';
        showCurrent();
    }

    restartBtns.forEach(b => b.addEventListener('click', () => {
        start();
        dealCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }));

    start();
})();
