/**
 * Tag each variable with its causal role. One try per variable,
 * buttons always in the order given, feedback shown right away.
 *
 * RolePicker.render(container, {
 *   roles: ['Confounder', 'Mediator'],
 *   items: [{ label, detail, answer, why }],
 *   scoreEl, onComplete
 * })
 */

const RolePicker = (() => {

    function render(container, config) {
        container.innerHTML = '';
        container.classList.add('role-list');
        let answered = 0;
        let correct = 0;

        config.items.forEach(item => {
            const card = document.createElement('div');
            card.className = 'role-card';

            const label = document.createElement('div');
            label.className = 'role-card-label';
            label.textContent = item.label;
            if (item.detail) {
                const detail = document.createElement('div');
                detail.className = 'role-card-detail';
                detail.textContent = item.detail;
                label.appendChild(detail);
            }
            card.appendChild(label);

            const buttons = document.createElement('div');
            buttons.className = 'role-buttons';
            const feedback = document.createElement('div');
            feedback.className = 'role-feedback hidden';

            config.roles.forEach(role => {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.textContent = role;
                btn.addEventListener('click', () => {
                    buttons.querySelectorAll('button').forEach(b => { b.disabled = true; });
                    btn.classList.add('chosen');
                    const right = role === item.answer;
                    card.classList.add(right ? 'correct' : 'incorrect');
                    feedback.textContent = right
                        ? `Correct. ${item.why}`
                        : `Not quite: this is a ${item.answer.toLowerCase()}. ${item.why}`;
                    feedback.classList.remove('hidden');

                    answered += 1;
                    if (right) correct += 1;
                    if (answered === config.items.length) {
                        if (config.scoreEl) {
                            config.scoreEl.textContent = `You tagged ${correct} of ${config.items.length} correctly.`;
                            config.scoreEl.classList.remove('hidden');
                        }
                        if (config.onComplete) config.onComplete(correct);
                    }
                });
                buttons.appendChild(btn);
            });

            card.appendChild(buttons);
            card.appendChild(feedback);
            container.appendChild(card);
        });
    }

    return { render };
})();
