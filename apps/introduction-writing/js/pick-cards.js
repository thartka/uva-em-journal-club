/**
 * Pick-the-right-cards exercise used on pages 3 and 5.
 * With `need`, readers tap exactly that many cards; without it, they pick all that apply.
 * Then they check, and every card is graded green or red and explained.
 * `isRight(item)` says which cards should have been picked.
 */
const IntroCards = (() => {

    function render({ host, items, need, isRight }) {
        const grid = document.createElement('div');
        grid.className = 'fact-grid';

        const count = document.createElement('p');
        count.className = 'select-count';

        const buttons = document.createElement('div');
        buttons.className = 'buttons';
        const checkBtn = document.createElement('button');
        checkBtn.type = 'button';
        checkBtn.className = 'btn btn-primary';
        checkBtn.textContent = 'Check my picks';
        const resetBtn = document.createElement('button');
        resetBtn.type = 'button';
        resetBtn.className = 'btn btn-secondary hidden';
        resetBtn.textContent = 'Try again';
        buttons.append(checkBtn, resetBtn);

        host.append(grid, count, buttons);

        const cards = items.map(item => {
            const card = document.createElement('div');
            card.className = 'fact-card';

            const text = document.createElement('p');
            text.className = 'fact-text';
            text.textContent = item.text;

            const toggle = document.createElement('button');
            toggle.type = 'button';
            toggle.className = 'pick-toggle';
            toggle.setAttribute('aria-pressed', 'false');
            toggle.innerHTML = '<span class="pick-box" aria-hidden="true"></span>Pick';
            toggle.addEventListener('click', () => {
                const on = toggle.getAttribute('aria-pressed') !== 'true';
                if (on && need && picked() >= need) return; // already at the limit
                toggle.setAttribute('aria-pressed', String(on));
                card.classList.toggle('picked', on);
                update();
            });

            const why = document.createElement('p');
            why.className = 'fact-why hidden';

            card.append(text, toggle, why);
            grid.appendChild(card);
            return { item, card, toggle, why };
        });

        function picked() {
            return cards.filter(c => c.toggle.getAttribute('aria-pressed') === 'true').length;
        }

        function update() {
            const n = picked();
            count.textContent = need ? `${n} of ${need} picked` : '';
            checkBtn.disabled = need ? n !== need : n === 0;
        }

        checkBtn.addEventListener('click', () => {
            let right = 0;
            cards.forEach(({ item, card, toggle, why }) => {
                const shouldPick = isRight(item);
                const correct = (toggle.getAttribute('aria-pressed') === 'true') === shouldPick;
                if (correct) right++;
                card.classList.add(correct ? 'graded-right' : 'graded-wrong');
                toggle.disabled = true;
                why.innerHTML = `<strong>${shouldPick ? 'Pick.' : 'Leave out.'}</strong> ${item.why}`;
                why.classList.remove('hidden');
            });
            count.textContent = `You judged ${right} of ${cards.length} correctly.`;
            checkBtn.classList.add('hidden');
            resetBtn.classList.remove('hidden');
        });

        resetBtn.addEventListener('click', () => {
            cards.forEach(({ card, toggle, why }) => {
                card.classList.remove('picked', 'graded-right', 'graded-wrong');
                toggle.disabled = false;
                toggle.setAttribute('aria-pressed', 'false');
                why.classList.add('hidden');
            });
            checkBtn.classList.remove('hidden');
            resetBtn.classList.add('hidden');
            update();
        });

        update();
    }

    return { render };
})();
