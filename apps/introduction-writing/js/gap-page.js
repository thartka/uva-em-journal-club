/**
 * Page 4: sort gap statements from published EM papers by the kind of gap they describe.
 * Each card has one button per gap type, always in the same order. A wrong tap greys out that
 * button with a nudge; the right tap locks the card and explains it.
 */
(() => {
    const { GAP_TYPES, GAP_STATEMENTS } = IntroData;
    const host = document.getElementById('gap-cards');
    const scoreEl = document.getElementById('gap-score');
    const labelOf = Object.fromEntries(GAP_TYPES.map(t => [t.id, t.label]));

    let solved = 0;
    let firstTry = 0;

    GAP_STATEMENTS.forEach((st, i) => {
        const card = document.createElement('div');
        card.className = 'gap-card';
        card.innerHTML = `<p class="gap-source">${i + 1}. ${st.source}</p>`;

        const text = document.createElement('p');
        text.className = 'gap-text';
        text.textContent = st.text;

        const choices = document.createElement('div');
        choices.className = 'gap-choices';

        const feedback = document.createElement('p');
        feedback.className = 'gap-feedback hidden';

        let missed = false;
        const buttons = GAP_TYPES.map(type => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'gap-choice';
            btn.textContent = type.label;
            btn.addEventListener('click', () => {
                if (type.id !== st.type) {
                    missed = true;
                    btn.disabled = true;
                    btn.classList.add('wrong');
                    feedback.className = 'gap-feedback feedback-incorrect';
                    feedback.innerHTML = '<strong>Try again.</strong> Does evidence exist, and if so, what is wrong with it?';
                    return;
                }
                buttons.forEach(b => { b.disabled = true; });
                btn.classList.add('right');
                card.classList.add('solved');
                feedback.className = 'gap-feedback feedback-correct';
                feedback.innerHTML = `<strong>${labelOf[st.type]}.</strong> ${st.why}`;
                solved++;
                if (!missed) firstTry++;
                if (solved === GAP_STATEMENTS.length) {
                    scoreEl.textContent = `Right on the first try: ${firstTry} of ${GAP_STATEMENTS.length}`;
                }
            });
            choices.appendChild(btn);
            return btn;
        });

        card.append(text, choices, feedback);
        host.appendChild(card);
    });
})();
