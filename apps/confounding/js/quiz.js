/**
 * Confounding module: pre-quiz and post-quiz.
 * The same three questions are asked before and after the module.
 * Options always appear in the order listed here, so the projector
 * matches every phone in the room.
 */

const Quiz = (() => {

    const STORAGE_KEY = 'confounding_quiz';

    const QUESTIONS = [
        {
            id: 'q1',
            prompt: 'A cohort study finds that daily coffee drinkers live longer. People who exercise are more likely to drink coffee, and exercise independently lengthens life. In this study, physical activity is best described as a:',
            options: [
                { key: 'A', text: 'Mediator' },
                { key: 'B', text: 'Confounder' },
                { key: 'C', text: 'Collider' },
                { key: 'D', text: 'Outcome' }
            ],
            correct: 'B',
            explanations: {
                A: 'A mediator is caused by the exposure and sits on the pathway to the outcome. Coffee does not make people exercise here. Exercise is linked to coffee drinking and separately affects survival, which makes it a confounder.',
                B: 'Correct. Physical activity is associated with the exposure (coffee) and independently affects the outcome (survival), so it can distort the observed relationship between them.',
                C: 'A collider is caused by both the exposure and the outcome: two arrows point into it. Here the arrows point out of physical activity, toward coffee drinking and toward survival.',
                D: 'The outcome is survival. Physical activity is a third variable that affects both coffee drinking and survival.'
            }
        },
        {
            id: 'q2',
            prompt: 'Why does randomization control confounding better than multivariable adjustment?',
            options: [
                { key: 'A', text: 'It produces larger effect sizes' },
                { key: 'B', text: 'It removes mediators from the causal pathway' },
                { key: 'C', text: 'It balances both measured and unmeasured confounders between groups' },
                { key: 'D', text: 'It allows a smaller sample size' }
            ],
            correct: 'C',
            explanations: {
                A: 'Randomization does not make effects larger. It makes the comparison fair, which often makes an apparent effect smaller or makes it disappear.',
                B: 'Randomization leaves mediators in place: the treatment still works through its mechanisms. What it breaks is the arrow from confounders into the exposure.',
                C: 'Correct. A coin flip decides who is exposed, so no patient characteristic can influence exposure, including ones nobody measured. Adjustment can only handle confounders that were measured, and measured well.',
                D: 'Randomization does not reduce the sample size a study needs. Many trials need very large samples.'
            }
        },
        {
            id: 'q3',
            prompt: 'Early in the COVID-19 pandemic, several studies of hospitalized patients found that smokers were less likely than nonsmokers to have COVID-19. What is the most likely explanation?',
            options: [
                { key: 'A', text: 'Smoking protects against COVID-19' },
                { key: 'B', text: 'Smoking is a mediator between infection and hospitalization' },
                { key: 'C', text: 'Random chance' },
                { key: 'D', text: 'Restricting the study to hospitalized patients created a false association' }
            ],
            correct: 'D',
            explanations: {
                A: 'The data come only from hospitalized patients. Smoking-related illness and COVID-19 are both reasons for admission, so selecting on admission can make one look protective against the other even when it is not.',
                B: 'A mediator lies on the pathway from exposure to outcome. The problem here is who was let into the study, not the mechanism of disease.',
                C: 'The pattern appeared in several studies, so chance is an unlikely explanation. It is systematic, and it comes from how patients were selected.',
                D: 'Correct. Hospitalization is a collider: both smoking and COVID-19 can lead to admission. Among admitted patients, smokers are often there for other reasons, so fewer of them have COVID-19, even though smoking does not protect anyone.'
            }
        }
    ];

    function _load() {
        try {
            return JSON.parse(sessionStorage.getItem(STORAGE_KEY)) || {};
        } catch { return {}; }
    }

    function _save(data) {
        try {
            sessionStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        } catch { /* storage unavailable: answers simply are not remembered */ }
    }

    function _storeAnswer(phase, questionId, answerKey) {
        const data = _load();
        if (!data[phase]) data[phase] = {};
        data[phase][questionId] = answerKey;
        _save(data);
    }

    function clear() {
        try { sessionStorage.removeItem(STORAGE_KEY); } catch { /* ignore */ }
    }

    /** Pre-quiz: optional, no feedback. */
    function renderPreQuiz(container, onComplete) {
        const stored = _load();
        const pre = stored.pre || {};

        container.innerHTML = '';
        const form = document.createElement('div');
        form.className = 'quiz-form';

        QUESTIONS.forEach(q => {
            const block = _buildQuestionBlock(q, pre[q.id] || null, false);
            block.addEventListener('change', () => {
                const selected = block.querySelector(`input[name="${q.id}"]:checked`);
                if (selected) _storeAnswer('pre', q.id, selected.value);
            });
            form.appendChild(block);
        });

        const btnRow = document.createElement('div');
        btnRow.className = 'buttons';

        const skipBtn = document.createElement('button');
        skipBtn.className = 'btn btn-secondary';
        skipBtn.textContent = 'Skip';
        skipBtn.onclick = () => onComplete();

        const nextBtn = document.createElement('button');
        nextBtn.className = 'btn btn-primary';
        nextBtn.textContent = 'Submit & Continue';
        nextBtn.onclick = () => onComplete();

        btnRow.appendChild(skipBtn);
        btnRow.appendChild(nextBtn);
        form.appendChild(btnRow);
        container.appendChild(form);
    }

    /** Post-quiz: all questions required, shows the earlier answer and feedback. */
    function renderPostQuiz(container, onComplete, onSubmitted) {
        const stored = _load();
        const preAnswers = stored.pre || {};
        const post = stored.post || {};

        container.innerHTML = '';
        const form = document.createElement('div');
        form.className = 'quiz-form';

        QUESTIONS.forEach(q => {
            const block = _buildQuestionBlock(q, post[q.id] || null, true, preAnswers[q.id] || null);
            block.addEventListener('change', () => {
                const selected = block.querySelector(`input[name="${q.id}"]:checked`);
                if (selected) _storeAnswer('post', q.id, selected.value);
            });
            form.appendChild(block);
        });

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
            finishBtn.onclick = () => onComplete();
            btnRow.appendChild(finishBtn);

            if (onSubmitted) onSubmitted();
        };

        btnRow.appendChild(submitBtn);
        form.appendChild(btnRow);
        container.appendChild(form);
    }

    function _buildQuestionBlock(question, selectedKey, showPrevious, previousKey) {
        const block = document.createElement('div');
        block.className = 'question-block';
        block.dataset.qid = question.id;

        const prompt = document.createElement('p');
        prompt.className = 'question-prompt';
        prompt.textContent = `${question.id.slice(1)}. ${question.prompt}`;
        block.appendChild(prompt);

        if (showPrevious && previousKey) {
            const prev = document.createElement('p');
            prev.className = 'previous-answer';
            const prevOpt = question.options.find(o => o.key === previousKey);
            prev.textContent = `Your initial answer: ${previousKey}) ${prevOpt ? prevOpt.text : ''}`;
            block.appendChild(prev);
        }

        const optList = document.createElement('div');
        optList.className = 'options-list';
        question.options.forEach(opt => {
            const label = document.createElement('label');
            label.className = 'option-label';

            const radio = document.createElement('input');
            radio.type = 'radio';
            radio.name = question.id;
            radio.value = opt.key;
            if (selectedKey === opt.key) radio.checked = true;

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
            if (!block) return;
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

    return {
        QUESTIONS,
        renderPreQuiz,
        renderPostQuiz,
        clear
    };
})();
