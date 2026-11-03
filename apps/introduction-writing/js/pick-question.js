/**
 * Single-best-answer question used on page 2.
 * Options keep their written order. Each tapped option gets a check or an X and its explanation.
 * Once the right one is tapped, the question locks and the untapped options show their
 * explanations without a mark, so the room ends on the same screen.
 */
const IntroPick = (() => {

    function render(host, options) {
        const list = document.createElement('div');
        list.className = 'pick-list';
        host.appendChild(list);

        const rows = options.map((opt, i) => {
            const row = document.createElement('div');
            row.className = 'pick-row';

            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'pick-option';
            btn.innerHTML = `<span class="pick-letter">${String.fromCharCode(65 + i)}</span>` +
                '<span class="pick-text"></span><span class="pick-mark" aria-hidden="true"></span>';
            btn.querySelector('.pick-text').textContent = opt.text;

            const why = document.createElement('p');
            why.className = 'pick-why hidden';
            why.textContent = opt.why;

            row.append(btn, why);
            list.appendChild(row);
            btn.addEventListener('click', () => choose(i));
            return { row, btn, why };
        });

        function choose(i) {
            const { row, btn, why } = rows[i];
            const right = Boolean(options[i].best);
            row.classList.add('chosen', right ? 'right' : 'wrong');
            btn.querySelector('.pick-mark').textContent = right ? '✓' : '✗';
            btn.setAttribute('aria-label', `${options[i].text} (your pick: ${right ? 'correct' : 'incorrect'})`);
            btn.disabled = true;
            why.classList.remove('hidden');
            if (!right) return;

            rows.forEach(r => {
                if (r.btn.disabled) return;
                r.row.classList.add('revealed');
                r.btn.disabled = true;
                r.why.classList.remove('hidden');
            });
        }
    }

    return { render };
})();
