/**
 * Tag each variable with its causal role. One try per variable,
 * buttons always in the order given, short feedback shown right away.
 *
 * RolePicker.render(container, {
 *   roles: ['Confounder', 'Mediator'],
 *   items: [{ label, answer, why }]
 * })
 */

const RolePicker = (() => {

    function render(container, config) {
        container.innerHTML = '';
        container.classList.add('role-list');

        config.items.forEach(item => {
            const card = document.createElement('div');
            card.className = 'role-card';

            const label = document.createElement('div');
            label.className = 'role-card-label';
            label.textContent = item.label;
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
                    feedback.textContent = right ? `Correct: ${item.why}` : `${item.answer}: ${item.why}`;
                    feedback.classList.remove('hidden');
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
