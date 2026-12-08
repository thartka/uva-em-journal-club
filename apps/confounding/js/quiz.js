/**
 * Randomized Control Trials module: end-of-module quiz.
 * Options always appear in the order listed here, so the projector
 * matches every phone in the room. The correct answer is never the
 * longest option (checked by Quiz.check()).
 */

const Quiz = (() => {

    const QUESTIONS = [
        {
            id: 'q1',
            prompt: 'Coffee positively changes gut bacteria, and healthier gut bacteria lengthen life. In a study of coffee and survival, the change in gut bacteria is a:',
            options: [
                { key: 'A', text: 'Confounder' },
                { key: 'B', text: 'Collider' },
                { key: 'C', text: 'Mediator' },
                { key: 'D', text: 'Outcome' }
            ],
            correct: 'C',
            explanations: {
                A: 'A confounder affects both coffee and survival. Here coffee changes the gut bacteria, so they are on the path.',
                B: 'A collider is caused by both exposure and outcome. Here gut bacteria sit between them.',
                C: 'Correct. Gut bacteria are on the path from coffee to survival: changing them is one way coffee helps.',
                D: 'The outcome is survival. Gut bacteria are a step on the way there.'
            }
        },
        {
            id: 'q2',
            prompt: 'Why does randomization control confounding better than statistical adjustment?',
            options: [
                { key: 'A', text: 'It makes the treatment effect larger' },
                { key: 'B', text: 'It removes mediators from the path between treatment and outcome' },
                { key: 'C', text: 'It needs fewer patients to reach significance' },
                { key: 'D', text: 'It balances confounders, even unmeasured ones' }
            ],
            correct: 'D',
            explanations: {
                A: 'Randomization makes the comparison fair, not the effect bigger.',
                B: 'Mediators stay in place in a trial. The treatment still works through them.',
                C: 'Randomization does not reduce the sample size a trial needs.',
                D: 'Correct. Randomization cannot depend on any patient trait, measured or not. Adjustment only handles what was measured.'
            }
        },
        {
            id: 'q3',
            prompt: 'An RCT of a new sepsis drug reports outcomes only for patients still in the hospital on day 3. What is the main problem?',
            options: [
                { key: 'A', text: 'Being in the hospital on day 3 is a confounder that belongs in the model' },
                { key: 'B', text: 'Selecting patients after randomization can create bias' },
                { key: 'C', text: 'The randomization did not balance the groups at enrollment' },
                { key: 'D', text: 'The trial needed a longer follow-up period' }
            ],
            correct: 'B',
            explanations: {
                A: 'Still being in the hospital is caused by the drug and by how sick patients are: a collider. Adjusting for it adds bias.',
                B: 'Correct. Staying to day 3 depends on both the drug and the outcome. Selecting on it undoes randomization. Analyze everyone randomized.',
                C: 'The groups were balanced at enrollment. The problem is who was dropped afterward.',
                D: 'Follow-up length is not the issue. Dropping patients after randomization is.'
            }
        }
    ];

    /** Throws if any correct answer is the longest option. */
    function check() {
        QUESTIONS.forEach(q => {
            const correct = q.options.find(o => o.key === q.correct).text.length;
            const longest = Math.max(...q.options.filter(o => o.key !== q.correct).map(o => o.text.length));
            if (correct >= longest) throw new Error(`${q.id}: the correct answer is the longest option`);
        });
        return true;
    }

    function render(container, onSubmitted, onFinish) {
        container.innerHTML = '';
        const form = document.createElement('div');
        form.className = 'quiz-form';

        QUESTIONS.forEach(q => form.appendChild(_buildQuestionBlock(q)));

        const errorMsg = document.createElement('p');
        errorMsg.className = 'quiz-error';
        errorMsg.style.display = 'none';
        errorMsg.textContent = 'Please answer all questions before submitting.';
        form.appendChild(errorMsg);

        const btnRow = document.createElement('div');
        btnRow.className = 'buttons';

        const submitBtn = document.createElement('button');
        submitBtn.className = 'btn btn-primary';
        submitBtn.textContent = 'Submit Answers';
        submitBtn.onclick = () => {
            const answers = {};
            QUESTIONS.forEach(q => {
                const selected = form.querySelector(`input[name="${q.id}"]:checked`);
                if (selected) answers[q.id] = selected.value;
            });
            if (!QUESTIONS.every(q => answers[q.id])) {
                errorMsg.style.display = 'block';
                return;
            }
            errorMsg.style.display = 'none';
            _showFeedback(form, answers);
            submitBtn.style.display = 'none';

            const finishBtn = document.createElement('button');
            finishBtn.className = 'btn btn-primary';
            finishBtn.textContent = 'Finish';
            finishBtn.onclick = () => onFinish();
            btnRow.appendChild(finishBtn);

            if (onSubmitted) onSubmitted();
        };

        btnRow.appendChild(submitBtn);
        form.appendChild(btnRow);
        container.appendChild(form);
    }

    function _buildQuestionBlock(question) {
        const block = document.createElement('div');
        block.className = 'question-block';
        block.dataset.qid = question.id;

        const prompt = document.createElement('p');
        prompt.className = 'question-prompt';
        prompt.textContent = `${question.id.slice(1)}. ${question.prompt}`;
        block.appendChild(prompt);

        const optList = document.createElement('div');
        optList.className = 'options-list';
        question.options.forEach(opt => {
            const label = document.createElement('label');
            label.className = 'option-label';

            const radio = document.createElement('input');
            radio.type = 'radio';
            radio.name = question.id;
            radio.value = opt.key;

            const text = document.createElement('span');
            text.textContent = `${opt.key}) ${opt.text}`;

            label.appendChild(radio);
            label.appendChild(text);
            optList.appendChild(label);
        });
        block.appendChild(optList);

        const feedbackDiv = document.createElement('div');
        feedbackDiv.className = 'feedback';
        feedbackDiv.style.display = 'none';
        block.appendChild(feedbackDiv);

        return block;
    }

    function _showFeedback(form, answers) {
        QUESTIONS.forEach(q => {
            const block = form.querySelector(`[data-qid="${q.id}"]`);
            const selected = answers[q.id];
            const isCorrect = selected === q.correct;
            const feedbackDiv = block.querySelector('.feedback');

            feedbackDiv.className = 'feedback ' + (isCorrect ? 'feedback-correct' : 'feedback-incorrect');
            feedbackDiv.textContent = q.explanations[selected] || '';
            feedbackDiv.style.display = 'block';

            block.querySelectorAll('input[type="radio"]').forEach(r => { r.disabled = true; });
            block.querySelectorAll('.option-label').forEach(label => {
                const radio = label.querySelector('input');
                if (radio.value === q.correct) label.classList.add('correct-option');
                if (radio.value === selected && !isCorrect) label.classList.add('incorrect-option');
            });
        });
    }

    return { QUESTIONS, check, render };
})();

if (typeof module !== 'undefined') module.exports = Quiz;
