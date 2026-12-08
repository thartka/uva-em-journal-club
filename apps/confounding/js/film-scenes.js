/**
 * Randomized Control Trials, as one continuous film.
 * Six acts: coffee (confounders and mediators), colliders, why RCTs work,
 * where fair trials began, a quiz, and a finale. The drawn backdrops live in film-art.js.
 * Each act is a pure function of its local time; see film-kit.js.
 */

const FilmScenes = (() => {
    const { make, span, lerp, ease, pop, NAVY, ORANGE } = Film;

    const W = 520, H = 470;
    // Where the three boxes of a causal diagram sit. A confounder or mediator goes
    // above the two boxes it relates to (P); a collider goes below them (BELOW).
    const P = {
        x: { x: 120, y: 350, w: 150, h: 60 },
        y: { x: 400, y: 350, w: 150, h: 60 },
        c: { x: 260, y: 130 }
    };
    const BELOW = {
        x: { x: 120, y: 150, w: 150, h: 60 },
        y: { x: 400, y: 150, w: 150, h: 60 },
        c: { x: 260, y: 365 }
    };
    const SKIN = ['#f1c9a5', '#8d5a3c', '#d9a074', '#f6d7bd', '#6f4a34'];

    // =====================================================================
    // Act 1: coffee drinkers, confounders and mediators
    // =====================================================================
    function coffeeAct() {
        const ITEMS = [
            {
                label: 'Socioeconomic status', role: 'Confounder', why: 'linked to coffee and to survival',
                say: 'A confounder. Socioeconomic status is linked to how much coffee people drink, and to how long they live.'
            },
            {
                label: 'Less inflammation', role: 'Mediator', why: 'one way coffee could help',
                say: 'A mediator. Lowering inflammation is one of the ways coffee itself might help people live longer.'
            },
            {
                label: 'Age', role: 'Confounder', why: 'linked to coffee and to survival',
                say: 'A confounder again. Coffee drinking peaks in early and middle adulthood, which is also when people tend to be healthiest.'
            },
            {
                label: 'Better insulin sensitivity', role: 'Mediator', why: 'one way coffee could help',
                say: 'Another mediator. Better insulin sensitivity is one more way coffee could do its work.'
            }
        ];
        const FIRST = 27.5, STEP = 7, ASK = 1.5;      // each item: card, question, answer drawn
        const roleEdges = (role, at) => (role === 'Confounder'
            ? [{ a: 'c', b: 'x', at }, { a: 'c', b: 'y', at: at + 0.4 }]
            : [{ a: 'x', b: 'c', at }, { a: 'c', b: 'y', at: at + 0.6 }]);

        const captions = [
            [0, 'Coffee drinkers live longer.'],
            [4.5, 'Why?'],
            [8, 'Does coffee protect them?'],
            [12, 'A confounder affects both.'],
            [15.5, 'It can make a link look real when it isn’t.'],
            [19.3, 'A mediator is on the path.'],
            [22.5, 'It explains how the link happens.'],
            [26.6, 'Your turn.']
        ];
        // What the narrator says, and when. The film slows a little wherever a line needs more time.
        const voice = [
            [0, 'Study after study finds that people who drink coffee live longer. But why? Maybe coffee really does protect them. Or maybe coffee drinkers are different in some other way.'],
            [12, 'A confounder is something that affects both the coffee and the survival. It can make a link look real when it isn’t.'],
            [19.3, 'A mediator is different. It sits on the path from coffee to survival, and it explains how the effect happens.'],
            [26.6, 'Your turn. Here are four things to sort.']
        ];
        const gates = [];
        ITEMS.forEach((item, i) => {
            const from = FIRST + STEP * i;
            captions.push([from, `${item.label}?`], [from + ASK, `${item.role}: ${item.why}.`]);
            voice.push([from + ASK, item.say]);
            gates.push({
                id: `tag${i}`, t: from + ASK, hold: STEP - ASK - 0.4, caption: 'Confounder or mediator?',
                say: `${item.label}. Is it a confounder, or a mediator?`,
                build: Film.choiceGate({
                    question: item.label,
                    options: ['Confounder', 'Mediator'],
                    correct: item.role === 'Confounder' ? 0 : 1,
                    feedback: (choice, right) => `${right ? 'Correct.' : 'Not quite.'} ${item.role}: ${item.why}.`
                })
            });
        });

        /** How far a mug is lifted (0 on the table, 1 at the mouth). */
        function sip(starts, lt) {
            for (const start of starts) {
                const u = lt - start;
                if (u >= 0 && u <= 2.4) return u < 0.8 ? ease(u / 0.8) : (u < 1.6 ? 1 : ease(1 - (u - 1.6) / 0.8));
            }
            return 0;
        }

        function build(layer) {
            // The cafe
            const S = 1.45, MUG = 1.9;      // how large the drinkers and their mugs are drawn
            const cafe = make('g');
            layer.appendChild(cafe);
            const art = FilmArt.cafe([177, 307, 437]);
            cafe.appendChild(art.back);
            const armLayer = make('g'), mugLayer = make('g');
            const drinkers = [
                { x: 125, skin: SKIN[0], hair: '#5b3a21', shirt: '#5b7bb5', style: 'long', sips: [0.8, 5.6] },
                { x: 255, skin: SKIN[1], hair: '#1e1e1e', shirt: '#4c9a7b', style: 'curly', sips: [2.6] },
                { x: 385, skin: SKIN[2], hair: '#b0532a', shirt: '#a05fa8', style: 'bun', sips: [4.4] }
            ];
            drinkers.forEach(d => { d.fig = Film.person(cafe, Object.assign({ armLayer }, d)); });
            cafe.append(art.front, armLayer, mugLayer);      // mugs sit in front of the arms that hold them
            // The middle drinker's mug and heart outlive the cafe: they become the icons on the two boxes
            drinkers.forEach((d, j) => {
                d.mug = Film.mug(j === 1 ? layer : mugLayer, ORANGE);
                if (j !== 1) d.heart = Film.heart(cafe);
            });
            const whys = [190, 320].map(x => {
                const q = make('text', { class: 'f-q', 'text-anchor': 'middle' }, '?');
                cafe.appendChild(q);
                return { q, x };
            });

            // The diagram
            const coffee = Film.node(layer, 'Coffee', { w: P.x.w, h: P.x.h });
            const survival = Film.node(layer, 'Survival', { w: P.y.w, h: P.y.h });
            const heart = Film.heart(layer);
            const link = Film.edge(layer, 'dashed');
            const slides = [
                { from: 12, to: 19.3, third: { label: 'Confounder' }, edges: roleEdges('Confounder', 0.7) },
                { from: 19.3, to: 26.6, third: { label: 'Mediator' }, edges: roleEdges('Mediator', 0.7) },
                ...ITEMS.map((item, i) => ({
                    from: FIRST + STEP * i, to: FIRST + STEP * (i + 1),
                    third: { label: item.label, size: 19, sub: item.role.toLowerCase(), revealAt: ASK + 0.3 },
                    edges: roleEdges(item.role, ASK + 0.3)
                }))
            ].map(spec => Film.dagSlide(layer, P, spec));

            function render(lt) {
                const cafeFade = 1 - span(lt, 8, 9.2);
                cafe.setAttribute('display', cafeFade > 0 ? '' : 'none');
                cafe.setAttribute('opacity', cafeFade);
                art.render(lt);
                const fly = ease(span(lt, 8, 9.6));
                drinkers.forEach((d, j) => {
                    const s = sip(d.sips, lt);
                    const mx = lerp(d.x + 52, d.x + 25, s), my = lerp(387, 327, s);
                    // The hand holds the handle, which swings round as the mug tips
                    const tip = -24 * s * Math.PI / 180;
                    const gx = mx + MUG * (14 * Math.cos(tip) + 8 * Math.sin(tip));
                    const gy = my + MUG * (14 * Math.sin(tip) - 8 * Math.cos(tip));
                    d.fig.pose({
                        x: d.x, y: 380, scale: S, t: lt, tilt: -9 * s,
                        hand: [(gx - d.x) / S, (gy - 380) / S]
                    });
                    // A heart pops over each drinker
                    const beat = span(lt, 1.3 + 0.6 * j, 1.8 + 0.6 * j);
                    const size = beat > 0 ? 1.25 * pop(beat) : 0;
                    if (j === 1) {
                        d.mug.place(lerp(mx, P.x.x - 50, fly), lerp(my, P.x.y - 30, fly),
                            { rot: -24 * s, scale: lerp(MUG, 1.3, fly), steam: 1 - s, phase: lt + j });
                        heart.place(lerp(d.x, P.y.x + 52, fly), lerp(224, P.y.y - 41, fly),
                            lerp(size, 1.1 + 0.06 * Math.sin(lt * 5), fly));
                    } else {
                        d.mug.place(mx, my, { rot: -24 * s, scale: MUG, steam: 1 - s, phase: lt + j });
                        d.heart.place(d.x, 224, size);
                    }
                });
                whys.forEach((w, i) => {
                    const q = span(lt, 4.5 + 0.3 * i, 5 + 0.3 * i);
                    w.q.setAttribute('transform', `translate(${w.x} 270) scale(${q > 0 ? 1.3 * pop(q) : 0})`);
                });

                const boxes = span(lt, 9.6, 10.4);
                Film.placeNode(coffee, { x: P.x.x, y: P.x.y, opacity: boxes });
                Film.placeNode(survival, { x: P.y.x, y: P.y.y, opacity: boxes });
                Film.drawEdge(link, Film.border(P.x, P.y, 5), Film.border(P.y, P.x, 11), ease(span(lt, 10.4, 11.8)));
                slides.forEach(s => s.render(lt));
            }

            return { render };
        }

        return { title: 'Confounders and mediators', dur: FIRST + STEP * ITEMS.length, captions, voice, gates, build };
    }

    // =====================================================================
    // Act 2: residency applicants and the collider
    // =====================================================================
    function colliderAct() {
        // ---- The example. Change these labels to swap in a different story. ----
        const EX = {
            x: 'Board score',
            y: 'Research',
            collider: 'Matched',
            colliderSub: 'selected on',
            intro: 'Now, residency applicants.',
            goal: 'Are board scores and research related?',
            everyone: 'All applicants',
            selected: 'Matched residents',
            choices: ['Positive', 'Negative', 'None'],
            askAll: 'What is the relationship?',
            answerAll: 'Positive',
            explainAll: 'More research goes with higher board scores.',
            askSelected: 'Same question. What is the relationship now?',
            answerSelected: 'Negative',
            explainSelected: 'Same data, opposite answer.',
            rule: 'Don’t select on, or adjust for, a common effect.'
        };

        // Same seed and same people as the standard page
        const N = 300, SEED = 2, RHO = 0.4, BAR = 1.5;
        const rand = Common.rng(SEED);
        const people = Array.from({ length: N }, (_, i) => {
            const x = Common.normal(rand);
            const y = RHO * x + Math.sqrt(1 - RHO * RHO) * Common.normal(rand);
            return { x, y, sum: x + y, order: i };
        });
        // Matching mostly follows the total (board score + research), with a few exceptions each way:
        // some applicants below the line match anyway, and as many above it miss out.
        const EXCEPTIONS = 5;
        const spread = pool => {
            const along = [...pool].sort((a, b) => (a.x - a.y) - (b.x - b.y));
            return Array.from({ length: EXCEPTIONS }, (_, i) => along[Math.round((i + 0.5) * along.length / EXCEPTIONS - 0.5)]);
        };
        people.forEach(p => { p.score = p.sum; });
        spread(people.filter(p => p.sum > BAR - 1.6 && p.sum < BAR - 0.4)).forEach((p, i) => { p.score = BAR + 0.02 + 0.01 * i; });
        spread(people.filter(p => p.sum > BAR + 0.3 && p.sum < BAR + 1.3)).forEach((p, i) => { p.score = BAR - 0.02 - 0.01 * i; });
        const ranked = [...people].sort((a, b) => b.score - a.score);   // most likely to match first
        ranked.forEach((p, i) => { p.rank = i; });
        const K0 = people.filter(p => p.score > BAR).length;            // 75 match by default
        // The matched dots light up one at a time, scattered across the plot
        const LIGHT = 22.5, LIT = 25;
        ranked.slice(0, K0).sort((a, b) => a.order - b.order).forEach((p, i) => { p.turn = LIGHT + (LIT - LIGHT - 0.4) * i / K0; });

        function fit(points) {
            const n = points.length;
            const mx = points.reduce((s, p) => s + p.x, 0) / n;
            const my = points.reduce((s, p) => s + p.y, 0) / n;
            let sxy = 0, sxx = 0, syy = 0;
            points.forEach(p => {
                sxy += (p.x - mx) * (p.y - my);
                sxx += (p.x - mx) ** 2;
                syy += (p.y - my) ** 2;
            });
            const xs = points.map(p => p.x);
            return { r: sxy / Math.sqrt(sxx * syy), slope: sxy / sxx, mx, my, minX: Math.min(...xs), maxX: Math.max(...xs) };
        }
        const fitAll = fit(people);
        const fmtR = v => (Math.abs(v) < 0.005 ? '0.00' : v.toFixed(2).replace('-', '−'));

        const PL = 62, PR = 506, PT = 18, PB = 412, LIM = 3.8;
        const sx = v => PL + ((v + LIM) / (2 * LIM)) * (PR - PL);
        const sy = v => PB - ((v + LIM) / (2 * LIM)) * (PB - PT);
        // The two traits sit in the same place for the opening question and for the collider diagram
        const DAG = { x: BELOW.x, y: BELOW.y, c: { x: BELOW.c.x, y: BELOW.c.y, w: 170, h: 72 } };
        const AXIS = { x: { x: (PL + PR) / 2, y: 448 }, y: { x: 24, y: (PT + PB) / 2, rot: -90 } };
        const ASK_ALL = 14.5, ASK_SEL = 28.5, EXPLORE = 35.5;

        let k = K0;                 // how many match (the slider)
        let slider = null, readout = null;

        const ask = (question, answer, explain) => Film.choiceGate({
            question,
            options: EX.choices,
            correct: EX.choices.indexOf(answer),
            feedback: (choice, right) => `${right ? 'Correct.' : `${answer}.`} ${explain}`
        });

        function buildSlider(div, finish, rerender) {
            div.innerHTML = '<p class="predict-question">How many applicants match?</p>'
                + `<input type="range" min="15" max="${N}" step="1" aria-label="Number of applicants who match">`
                + '<div class="k-ends"><span>Few</span><span>Everyone</span></div>'
                + '<p class="k-readout"></p>'
                + '<button type="button" class="btn btn-primary">Continue</button>';
            slider = div.querySelector('input');
            readout = div.querySelector('.k-readout');
            slider.addEventListener('input', () => { k = Number(slider.value); rerender(); });
            div.querySelector('button').addEventListener('click', () => finish(k));
            function reset() { k = K0; slider.value = K0; }
            reset();
            return { reset };
        }

        const gates = [
            { id: 'all', t: ASK_ALL, hold: 6.5, caption: 'Your turn. What do you see?', say: 'Your turn. Looking at everyone, what is the relationship?', build: ask(EX.askAll, EX.answerAll, EX.explainAll) },
            { id: 'matched', t: ASK_SEL, hold: 6.5, caption: 'Now look only at the orange dots.', say: 'Now look only at the orange dots, the ones who matched. What is the relationship now?', build: ask(EX.askSelected, EX.answerSelected, EX.explainSelected) },
            { id: 'slider', t: EXPLORE, caption: 'Slide to change how many match. Watch r.', say: 'Try it yourself. Slide to change how many applicants match, and watch the correlation.', build: buildSlider }
        ];

        const captions = [
            [0, EX.intro],
            [3.2, EX.goal],
            [7, `Start with all ${N} applicants.`],
            [10.5, 'Each dot is one applicant.'],
            [ASK_ALL, EX.explainAll],
            [21.5, 'But programs mostly match the strongest.'],
            [25, `${K0} ${EX.selected.toLowerCase()}, in orange.`],
            [ASK_SEL, EX.explainSelected],
            [EXPLORE, 'Matching depends on both.'],
            [40.7, 'Select on it, and the two become linked.'],
            [44, 'A collider. This is Berkson’s paradox.']
        ];
        const voice = [
            [0, 'Now for a different trap. Think about residency applicants. Are board scores and research related?'],
            [7, `Here are ${N} applicants. Each dot is one person, placed by their board score and their research.`],
            [ASK_ALL, 'Across everyone, it’s positive. People with more research tend to have higher board scores too.'],
            [21.5, 'But programs don’t take everyone. They mostly match the strongest applicants, shown here in orange.'],
            [ASK_SEL, 'Now it runs the other way. Same data, opposite answer. To match with a lower board score, you needed more research.'],
            [EXPLORE, 'Matching depends on both board scores and research.'],
            [40.7, 'So a study that looks only at people who matched finds a link that the selection created. That shared effect is a collider, and this is Berkson’s paradox.']
        ];

        function build(layer) {
            // The study hall
            const room = make('g');
            layer.appendChild(room);
            const art = FilmArt.library();
            room.appendChild(art.back);
            const armLayer = make('g');
            const students = [
                { skin: SKIN[3], hair: '#2b2b2b', shirt: '#5b7bb5', style: 'long' },
                { skin: SKIN[1], hair: '#1e1e1e', shirt: '#d98b3a', style: 'curly' },
                { skin: SKIN[0], hair: '#b0532a', shirt: '#4c9a7b', style: 'bun' },
                { skin: SKIN[4], hair: '#111111', shirt: '#a05fa8', style: 'short' },
                { skin: SKIN[2], hair: '#5b3a21', shirt: '#c25e5e', style: 'side' }
            ];
            students.forEach((s, i) => {
                s.x = 70 + 95 * i;
                s.fig = Film.person(room, Object.assign({ armLayer }, s));
            });
            students.forEach(s => {
                FilmArt.desk(room, s.x, 372);
                Film.book(room, s.x - 12, 372);
                FilmArt.deskLamp(room, s.x, 372);
            });
            room.appendChild(armLayer);

            // The scatter plot (fades out as a whole before the diagram returns)
            const plot = make('g');
            const xAxis = make('line', { class: 'f-axis', x1: PL, y1: PB, x2: PL, y2: PB });
            const yAxis = make('line', { class: 'f-axis', x1: PL, y1: PB, x2: PL, y2: PB });
            const ticks = make('g');
            ticks.append(
                make('text', { class: 'f-tick', x: PL, y: PB + 18, 'text-anchor': 'start' }, 'low'),
                make('text', { class: 'f-tick', x: PR, y: PB + 18, 'text-anchor': 'end' }, 'high')
            );
            const dotLayer = make('g');
            // Weakest first in the DOM, so matched dots always sit on top
            const dots = [...ranked].reverse().map(p => {
                const el = make('circle', { class: 'scatter-dot all', cx: sx(p.x), cy: sy(p.y), r: 0 });
                dotLayer.appendChild(el);
                return { p, el, r: 0, cls: 'all' };
            });
            const trendAll = make('line', { class: 'f-trend', opacity: 0 });
            const trendSel = make('line', { class: 'f-trend', opacity: 0 });
            const badge = make('g', { opacity: 0 });
            const badgeLabel = make('text', { class: 'f-badge-label', x: PL + 14, y: PT + 24 });
            const badgeValue = make('text', { class: 'f-badge-value', x: PL + 14, y: PT + 56 });
            badge.append(make('rect', { class: 'f-badge-bg', x: PL + 6, y: PT + 2, width: 250, height: 66, rx: 6 }), badgeLabel, badgeValue);
            plot.append(xAxis, yAxis, ticks, dotLayer, trendAll, trendSel, badge);
            layer.appendChild(plot);

            // The first five students turn into the first five dots, each leaving a short trail
            const flyers = students.map((s, i) => ({
                from: { x: s.x, y: 306 }, to: { x: sx(people[i].x), y: sy(people[i].y) }, start: 7.2 + 0.1 * i,
                trail: [0, 1, 2, 3].map(() => {
                    const el = make('circle', { fill: NAVY, opacity: 0 });
                    layer.appendChild(el);
                    return el;
                })
            }));

            // The diagram: the two trait boxes double as the axis labels
            const introEdge = Film.edge(layer, 'dotted');
            const introQ = make('text', { class: 'f-q', 'text-anchor': 'middle' }, '?');
            layer.appendChild(introQ);
            const edgeXC = Film.edge(layer, 'solid');
            const edgeYC = Film.edge(layer, 'solid');
            const edgeXY = Film.edge(layer, 'dotted');
            const nodeX = Film.node(layer, EX.x, { w: 150, h: 60 });
            const nodeY = Film.node(layer, EX.y, { w: 150, h: 60 });
            const nodeC = Film.node(layer, EX.collider, { w: 170, h: 72, sub: EX.colliderSub });
            const arrows = [nodeX, nodeY].map(n => {
                const a = make('text', { class: 'f-label', 'dominant-baseline': 'middle', y: 1, opacity: 0, x: n.text.getComputedTextLength() / 2 + 7 }, '→');
                n.g.appendChild(a);
                return a;
            });

            function render(lt, ctx) {
                const live = lt >= EXPLORE - 1e-6;          // the slider applies from here on
                if (!live && k !== K0) { k = K0; slider.value = K0; }
                const kNow = live ? k : K0;

                // Study hall
                const roomFade = 1 - span(lt, 7, 8.2);
                room.setAttribute('display', roomFade > 0 ? '' : 'none');
                room.setAttribute('opacity', roomFade);
                art.render(lt);
                art.veil.setAttribute('opacity', 0.62 * span(lt, 2.8, 3.6));
                const leave = ease(span(lt, 7, 7.8));
                students.forEach((s, i) => {
                    s.fig.pose({
                        x: s.x, y: 372, scale: lerp(1, 0.3, leave), opacity: 1 - leave, t: lt,
                        tilt: 7 + 2 * Math.sin(lt * 0.9 + i), bob: 2,
                        hand: [15 + 4 * Math.sin(lt * 7 + i * 1.7), -5 + Math.cos(lt * 7 + i * 1.7)]
                    });
                });
                flyers.forEach(f => {
                    const on = lt >= f.start && lt < 9.3;
                    f.trail.forEach((el, n) => {
                        const p = ease(span(lt - 0.07 * n, f.start, 9.2));
                        el.setAttribute('cx', lerp(f.from.x, f.to.x, p));
                        el.setAttribute('cy', lerp(f.from.y, f.to.y, p) - 70 * Math.sin(Math.PI * p));
                        el.setAttribute('r', lerp(15, 4.5, p));
                        el.setAttribute('opacity', on ? (n === 0 ? lerp(0.9, 0.6, p) : 0.24 - 0.05 * n) : 0);
                    });
                });

                // Boxes <-> axis labels
                const m = ease(span(lt, 7, 9)) * (1 - ease(span(lt, 36.1, 38.1)));
                const boxFade = 1 - Film.clamp01(m * 1.6);
                Film.placeNode(nodeX, {
                    x: lerp(DAG.x.x, AXIS.x.x, m), y: lerp(DAG.x.y, AXIS.x.y, m),
                    scale: lerp(1, 0.86, m), opacity: span(lt, 3.2, 3.9), box: boxFade
                });
                Film.placeNode(nodeY, {
                    x: lerp(DAG.y.x, AXIS.y.x, m), y: lerp(DAG.y.y, AXIS.y.y, m), rot: AXIS.y.rot * m,
                    scale: lerp(1, 0.86, m), opacity: span(lt, 3.6, 4.3), box: boxFade
                });
                arrows.forEach(a => a.setAttribute('opacity', m));
                const reveal = span(lt, 40.7, 41.5);
                Film.placeNode(nodeC, { x: DAG.c.x, y: DAG.c.y, opacity: span(lt, 38.1, 38.9), shade: reveal, sub: reveal });

                // The opening question: a dotted arrow and a question mark
                const introFade = 1 - span(lt, 7, 7.7);
                Film.drawEdge(introEdge, Film.border(DAG.x, DAG.y, 6), Film.border(DAG.y, DAG.x, 12), ease(span(lt, 4.2, 5.6)), introFade);
                const q = span(lt, 5.6, 6.1);
                introQ.setAttribute('transform', `translate(260 128) scale(${q > 0 ? pop(q) : 0})`);
                introQ.setAttribute('opacity', introFade);

                // The collider diagram at the end
                Film.drawEdge(edgeXC, Film.border(DAG.x, DAG.c, 4), Film.border(DAG.c, DAG.x, 10), ease(span(lt, 38.9, 40.1)));
                Film.drawEdge(edgeYC, Film.border(DAG.y, DAG.c, 4), Film.border(DAG.c, DAG.y, 10), ease(span(lt, 39.4, 40.6)));
                Film.drawEdge(edgeXY, Film.border(DAG.x, DAG.y, 6), Film.border(DAG.y, DAG.x, 12), ease(span(lt, 41.7, 43.3)));

                // Scatter plot
                plot.setAttribute('opacity', 1 - span(lt, EXPLORE, EXPLORE + 1.3));
                const grow = ease(span(lt, 8.1, 9.3));
                xAxis.setAttribute('x2', lerp(PL, PR, grow));
                yAxis.setAttribute('y2', lerp(PB, PT, grow));
                xAxis.setAttribute('opacity', grow > 0 ? 1 : 0);
                yAxis.setAttribute('opacity', grow > 0 ? 1 : 0);
                ticks.setAttribute('opacity', span(lt, 9.1, 9.7));

                // Dots: the five students land, the rest pop in. Later the matched ones turn orange
                // one at a time, and then everyone else fades to gray.
                dots.forEach(d => {
                    const start = d.p.order < 5 ? 9.2 : 9.5 + 3.6 * d.p.order / N;
                    const a = d.p.order < 5 ? (lt >= start ? 1 : 0) : span(lt, start, start + 0.4);
                    let cls = 'all', bump = 0;
                    if (live) {
                        cls = d.p.rank < kNow ? 'in' : 'out';
                    } else if (lt >= LIGHT) {
                        const lit = d.p.turn !== undefined && lt >= d.p.turn;
                        cls = lit ? 'in' : (lt >= LIT ? 'out' : 'all');
                        if (lit) bump = Math.sin(Math.PI * span(lt, d.p.turn, d.p.turn + 0.4));
                    }
                    const r = a > 0 ? 4.5 * pop(a) * (1 + 0.9 * bump) : 0;
                    if (r !== d.r) { d.el.setAttribute('r', r); d.r = r; }
                    if (cls !== d.cls) { d.el.setAttribute('class', `scatter-dot ${cls}`); d.cls = cls; }
                });

                // Trend lines
                const yAt = (f, x) => f.my + f.slope * (x - f.mx);
                const pAll = ease(span(lt, 14.8, 16.8));
                Film.drawEdge(trendAll, { x: sx(fitAll.minX), y: sy(yAt(fitAll, fitAll.minX)) },
                    { x: sx(fitAll.maxX), y: sy(yAt(fitAll, fitAll.maxX)) }, pAll, 1 - span(lt, 21.5, 22.5));
                const fitSel = fit(ranked.slice(0, kNow));
                const pSel = ease(span(lt, 28.8, 30.8));
                Film.drawEdge(trendSel, { x: sx(fitSel.minX), y: sy(yAt(fitSel, fitSel.minX)) },
                    { x: sx(fitSel.maxX), y: sy(yAt(fitSel, fitSel.maxX)) }, pSel);

                // Badge: who is being counted, and r
                if (lt < 22.5) {
                    badge.setAttribute('opacity', span(lt, 13.3, 13.9) * (1 - span(lt, 21.5, 22.3)));
                    badgeLabel.textContent = `${EX.everyone} (n = ${N})`;
                    badgeValue.textContent = lt <= 14.8 ? 'r = ?' : `r = ${fmtR(fitAll.r * pAll)}`;
                    badgeValue.setAttribute('class', 'f-badge-value');
                } else {
                    badge.setAttribute('opacity', span(lt, 25.7, 26.4));
                    badgeLabel.textContent = `${EX.selected} (n = ${kNow})`;
                    badgeValue.textContent = lt <= 28.8 ? 'r = ?' : `r = ${fmtR(fitSel.r * pSel)}`;
                    badgeValue.setAttribute('class', 'f-badge-value sel');
                }

                if (ctx.locked === 'slider') {
                    readout.textContent = `${k} of ${N} match (${Math.round(100 * k / N)}%). r = ${fmtR(fitSel.r)}`;
                }
            }

            return { render };
        }

        return {
            title: 'Colliders', dur: 50, captions, voice, gates, build,
            notes: [{ from: 44.5, to: 51, text: EX.rule }]
        };
    }

    // =====================================================================
    // Act 3: why randomized trials work
    // =====================================================================
    function rctAct() {
        const NEUTRAL = '#8f98ad', GRAY = '#a7adb8', DARK = '#2e221a';
        // Hair colour stands for any trait, measured or not. Each arm gets three of each.
        const CAST = [
            ['gray', 'T'], ['dark', 'C'], ['dark', 'T'], ['gray', 'C'], ['gray', 'C'], ['dark', 'T'],
            ['dark', 'C'], ['gray', 'T'], ['gray', 'T'], ['dark', 'C'], ['dark', 'T'], ['gray', 'C']
        ];
        const FLIP0 = 6.6, FLIP = 0.36;
        const BALANCE = 11.4;       // the scales appear
        const UNKNOWN = 14.4;       // an unmeasured trait lands on them
        const T0 = 17.5;            // the diagram takes over
        const FLIP_GATE = T0 + 23;
        const COLLIDERS = [T0 + 16.5, T0 + 38];     // when each collider slide starts
        const angleOf = arm => (arm === 'T' ? 0 : Math.PI);

        const captions = [
            [0, 'A coin flip decides who gets treated.'],
            [5, 'Each person gets a flip.'],
            [BALANCE, 'The groups end up alike.'],
            [UNKNOWN, 'Even on things nobody measured.'],
            [T0, 'In observational data, three things go wrong.'],
            [T0 + 3.5, 'Not adjusted, or never measured: a false link.', 'bad'],
            [T0 + 10, 'Adjusted for: the real effect disappears.', 'bad'],
            [T0 + 16.5, 'Selected on: a false link.', 'bad'],
            [FLIP_GATE, 'Now a coin flip decides treatment.'],
            [T0 + 26, 'Arrow cut. Balanced, measured or not.', 'good'],
            [T0 + 32, 'Left alone. The trial measures the whole effect.', 'good'],
            [T0 + 38, 'Analyze everyone randomized (intention to treat).', 'good']
        ];
        const voice = [
            [0, 'So how do we get a fair comparison? In a randomized trial, a coin flip decides who gets the treatment. Not the doctor, not the patient. Just chance.'],
            [BALANCE, 'With enough people, the two groups end up alike, even on things nobody thought to measure.'],
            [T0, 'In observational data, three things can go wrong.'],
            [T0 + 3.5, 'First, a confounder you didn’t adjust for, or never measured, creates a false link.'],
            [T0 + 10, 'Second, adjust for a mediator, and the real effect disappears.'],
            [T0 + 16.5, 'Third, select on a collider, and you create a link that isn’t there.'],
            [FLIP_GATE, 'Now chance decides the treatment.'],
            [T0 + 26, 'Nothing else can influence who gets treated, so the confounder’s arrow is cut. The groups are balanced, measured or not.'],
            [T0 + 32, 'The mediator is left alone, so the trial measures the whole effect of the treatment.'],
            [T0 + 38, 'And the collider? Analyze everyone who was randomized, whatever happened to them later. That’s intention to treat.']
        ];

        const gates = [{
            id: 'flip', t: FLIP_GATE, hold: 3, caption: 'Your turn. Randomize.', say: 'Your turn. Flip the coin, and fix all three at once.',
            build: Film.buttonGate({ question: 'Fix all three at once.', label: 'Flip the coin' })
        }];

        function build(layer) {
            // A hand tosses the coin, then twelve people each get a flip
            const crowd = make('g');
            layer.appendChild(crowd);
            const spot = Film.gradient(crowd, 'fs-rct-spot', [[0.2, '#ffffff'], [1, '#e3eaf4']], { radial: true });
            crowd.appendChild(make('rect', { width: W, height: H, fill: spot }));
            const panels = [[24, ORANGE], [364, NAVY]].map(([x, color]) => {
                const r = make('rect', {
                    x, y: 100, width: 132, height: 352, rx: 18, fill: color, 'fill-opacity': 0.08,
                    stroke: color, 'stroke-opacity': 0.45, 'stroke-width': 2
                });
                crowd.appendChild(r);
                return r;
            });
            const hand = FilmArt.tossHand(crowd, SKIN[0], '#5b7bb5');
            const slots = { T: [], C: [] };
            [225, 315, 405].forEach(y => {
                slots.T.push([62, y], [117, y]);
                slots.C.push([403, y], [458, y]);
            });
            const cast = CAST.map(([hair, arm], i) => {
                const home = [160 + 40 * (i % 6), 292 + 95 * Math.floor(i / 6)];
                const ring = make('circle', {
                    cx: home[0], cy: home[1] - 24, fill: 'none', stroke: arm === 'T' ? ORANGE : NAVY, 'stroke-width': 3, opacity: 0
                });
                crowd.appendChild(ring);
                const fig = Film.person(crowd, {
                    skin: SKIN[i % SKIN.length], hair: hair === 'gray' ? GRAY : DARK,
                    shirt: NEUTRAL, style: ['short', 'long', 'bun', 'side'][i % 4], legs: true
                });
                return { fig, ring, arm, shown: NEUTRAL, at: FLIP0 + FLIP * i, home, target: slots[arm].shift() };
            });
            const headers = [['Treatment', 90, ORANGE], ['Control', 430, NAVY]].map(([label, x, color]) => {
                const g = make('g', { transform: `translate(${x} 125)` });
                g.append(
                    make('rect', { x: -58, y: -18, width: 116, height: 36, rx: 18, fill: color }),
                    make('text', { class: 'f-pill', 'text-anchor': 'middle', 'dominant-baseline': 'middle', y: 1 }, label)
                );
                crowd.appendChild(g);
                return g;
            });

            // Scales: three gray, three dark, and one unmeasured trait on each side
            const scales = FilmArt.balance(crowd, 260, 222);
            const unknown = [scales.left, scales.right].map(pan => {
                [-14, 0, 14].forEach(x => pan.appendChild(make('circle', { cx: x, cy: 48, r: 6, fill: GRAY, stroke: NAVY, 'stroke-width': 1 })));
                [-12.5, 0, 12.5].forEach(x => pan.appendChild(make('circle', { cx: x, cy: 35.5, r: 6, fill: DARK })));
                const g = make('g');
                g.append(
                    make('circle', { r: 8, fill: '#fff', stroke: ORANGE, 'stroke-width': 2.5 }),
                    make('text', { class: 'f-token', 'text-anchor': 'middle', 'dominant-baseline': 'central' }, '?')
                );
                pan.appendChild(g);
                return g;
            });

            // The diagram, first without and then with randomization
            const treatment = Film.node(layer, 'Treatment', { w: P.x.w, h: P.x.h, sub: 'coin flip' });
            const outcome = Film.node(layer, 'Outcome', { w: P.y.w, h: P.y.h });
            const slides = [
                { from: T0 + 3.5, to: T0 + 10, third: { label: 'Confounder', sub: 'not adjusted' },
                    edges: [{ a: 'c', b: 'x', at: 0.7 }, { a: 'c', b: 'y', at: 1.1 }, { a: 'x', b: 'y', style: 'dashed', at: 2.2 }] },
                { from: T0 + 10, to: T0 + 16.5, third: { label: 'Mediator', sub: 'adjusted', shade: true, revealAt: 2.6 },
                    edges: [{ a: 'x', b: 'c', at: 0.7, fadeAt: 2.6 }, { a: 'c', b: 'y', at: 1.2, fadeAt: 2.6 },
                        { a: 'x', b: 'y', style: 'dashed', at: 1.5, cross: 3.1 }] },
                { below: true, from: COLLIDERS[0], to: T0 + 23.6, third: { label: 'Collider', sub: 'selected on', shade: true, revealAt: 1.9 },
                    edges: [{ a: 'x', b: 'c', at: 0.7 }, { a: 'y', b: 'c', at: 1.1 }, { a: 'x', b: 'y', style: 'dashed', at: 2.6 }] },
                { from: T0 + 26, to: T0 + 32, third: { label: 'Confounder' },
                    edges: [{ a: 'c', b: 'x', at: 0.7, fadeAt: 2.1, cross: 2.1 }, { a: 'c', b: 'y', at: 1.1 }, { a: 'x', b: 'y', at: 2.9 }] },
                { from: T0 + 32, to: T0 + 38, third: { label: 'Mediator' },
                    edges: [{ a: 'x', b: 'c', at: 0.7 }, { a: 'c', b: 'y', at: 1.3 }] },
                { below: true, from: COLLIDERS[1], to: T0 + 44.6, third: { label: 'Collider' },
                    edges: [{ a: 'x', b: 'c', at: 0.7 }, { a: 'y', b: 'c', at: 1.1 }] }
            ].map(spec => Film.dagSlide(layer, spec.below ? BELOW : P, spec));

            const coin = Film.coin(layer, 44);

            // A banner says which kind of study the diagram is showing
            const banners = [['Observational study', 208, '#8e1c1c'], ['Randomized trial', 180, '#1f6b2a']].map(([label, w, color]) => {
                const g = make('g', { transform: 'translate(260 42)', opacity: 0 });
                g.append(
                    make('rect', { x: -w / 2, y: -19, width: w, height: 38, rx: 19, fill: color }),
                    make('text', { class: 'f-pill', 'text-anchor': 'middle', 'dominant-baseline': 'middle', y: 1 }, label)
                );
                layer.appendChild(g);
                return g;
            });

            function render(lt) {
                // Treatment and Outcome sit under a confounder or mediator, and rise above a collider
                const rise = ease(span(lt, COLLIDERS[0], COLLIDERS[0] + 0.6)) * (1 - ease(span(lt, T0 + 23.6, T0 + 24.3)))
                    + ease(span(lt, COLLIDERS[1], COLLIDERS[1] + 0.6));
                const boxY = lerp(P.x.y, BELOW.x.y, rise);
                banners[0].setAttribute('opacity', span(lt, T0 + 1, T0 + 1.8) * (1 - span(lt, FLIP_GATE + 0.2, FLIP_GATE + 0.8)));
                banners[1].setAttribute('opacity', span(lt, FLIP_GATE + 1.2, FLIP_GATE + 1.8));

                // Coin: a big toss, then a flip for each person, then (after the gate) onto Treatment
                if (lt < FLIP_GATE) {
                    const toss = span(lt, 0.5, 4.5);
                    const settle = ease(span(lt, 5, 6));
                    let angle = 6 * Math.PI * toss;
                    if (lt >= FLIP0 - FLIP) {
                        const j = Math.min(CAST.length - 1, Math.floor((lt - (FLIP0 - FLIP)) / FLIP));
                        const u = Film.clamp01((lt - (FLIP0 - FLIP) - FLIP * j) / FLIP);
                        const prev = j === 0 ? 0 : angleOf(CAST[j - 1][1]);
                        angle = prev + (angleOf(CAST[j][1]) - prev + 2 * Math.PI) * ease(u);
                    }
                    coin.place(260, lerp(290 - 180 * 4 * toss * (1 - toss), 130, settle), angle,
                        { scale: lerp(1, 0.55, settle), opacity: span(lt, 0, 0.4) * (1 - span(lt, T0, T0 + 1)) });
                } else {
                    const drop = ease(span(lt, FLIP_GATE + 0.2, FLIP_GATE + 2));
                    coin.place(P.x.x - 73, lerp(-30, boxY - 30, drop), 4 * Math.PI * (1 - drop), { scale: 0.42 });
                }

                const crowdFade = 1 - span(lt, T0, T0 + 1);
                crowd.setAttribute('display', crowdFade > 0 ? '' : 'none');
                crowd.setAttribute('opacity', crowdFade);
                const boxes = span(lt, T0 + 1, T0 + 1.8);
                Film.placeNode(treatment, { x: P.x.x, y: boxY, opacity: boxes, sub: span(lt, FLIP_GATE + 2, FLIP_GATE + 2.6) });
                Film.placeNode(outcome, { x: P.y.x, y: boxY, opacity: boxes });
                slides.forEach(s => s.render(lt));
                if (crowdFade <= 0) return;

                // The hand flicks the coin up, catches it, and leaves
                const flick = span(lt, 0.4, 0.6) * (1 - span(lt, 0.6, 1.1));
                const land = span(lt, 4.4, 4.6) * (1 - span(lt, 4.6, 5));
                hand.place(260, 338 - 16 * flick + 8 * land + 240 * ease(span(lt, 4.9, 5.7)), 1 - span(lt, 5.4, 5.8));

                // The crowd sorts itself into two groups
                const sorted = span(lt, 6, 6.5);
                headers.forEach(h => h.setAttribute('opacity', sorted));
                panels.forEach(p => p.setAttribute('opacity', sorted));
                cast.forEach((c, i) => {
                    const arrive = span(lt, 5 + 0.05 * i, 5.5 + 0.05 * i);
                    const move = ease(span(lt, c.at, c.at + 0.7));
                    c.fig.pose({
                        x: lerp(c.home[0], c.target[0], move),
                        y: lerp(c.home[1], c.target[1], move) - 18 * Math.sin(Math.PI * move),
                        scale: arrive > 0 ? 0.72 * pop(arrive) : 0, t: lt
                    });
                    const color = lt >= c.at ? (c.arm === 'T' ? ORANGE : NAVY) : NEUTRAL;
                    if (color !== c.shown) { c.fig.shirt(color); c.shown = color; }
                    const ping = span(lt, c.at, c.at + 0.6);
                    c.ring.setAttribute('r', lerp(14, 42, ping));
                    c.ring.setAttribute('opacity', ping > 0 && ping < 1 ? 0.7 * (1 - ping) : 0);
                });

                // The scales rock, then settle level
                const up = span(lt, BALANCE, BALANCE + 0.5);
                const u = lt - BALANCE - 0.3, v = lt - UNKNOWN - 0.2;
                const tip = (u < 0 ? 9 : 9 * Math.exp(-1.2 * u) * Math.cos(4.5 * u))
                    + (v > 0 ? 4 * Math.exp(-2 * v) * Math.sin(8 * v) : 0);
                scales.place(tip, up > 0 ? pop(up) : 0, up > 0 ? 1 : 0);
                const reveal = span(lt, UNKNOWN, UNKNOWN + 0.4);
                unknown.forEach(g => g.setAttribute('transform', `translate(0 21) scale(${reveal > 0 ? pop(reveal) : 0})`));
            }

            return { render };
        }

        return { title: 'Why RCTs work', dur: T0 + 45, captions, voice, gates, build };
    }

    // =====================================================================
    // Act 4: where fair trials began (James Lind and scurvy, 1747)
    // =====================================================================
    function originAct() {
        // Lind's six pairs, in the order he listed them. Only the citrus pair recovered.
        const TREATMENTS = ['Cider', 'Vitriol', 'Vinegar', 'Sea water', 'Citrus', 'Barley water'];
        const CURE = 4;
        const T_SHIP = 3.5, T_LIND = 7.5, T_TREAT = 11.5, T_SAME = 16.5, T_DAYS = 20.5, T_ALL = 25.5, T_COIN = 29, T_GOLD = 32.5;
        const pairX = i => 46 + 85.6 * i;

        const captions = [
            [0, 'Where did fair trials begin?'],
            [T_SHIP, '1747. HMS Salisbury. Scurvy at sea.'],
            [T_LIND, 'James Lind chose twelve sick sailors.'],
            [T_TREAT, 'Six pairs. Six treatments.'],
            [T_SAME, 'Same ship. Same food. One difference.'],
            [T_DAYS, 'Six days later: only the citrus pair recovered.'],
            [T_ALL, 'A fair comparison found the cure.'],
            [T_COIN, 'Add a coin flip: the randomized trial.'],
            [T_GOLD, 'The gold standard.', 'good']
        ];
        const voice = [
            [0, 'So where did the fair trial begin? In seventeen forty-seven, aboard HMS Salisbury, with scurvy spreading through the crew.'],
            [T_LIND, 'The ship’s surgeon, James Lind, chose twelve sick sailors and split them into six pairs. Each pair got a different treatment.'],
            [T_SAME, 'Everything else stayed the same. Same ship, same food.'],
            [T_DAYS, 'Six days later, only the pair given oranges and lemons had recovered. A fair comparison had found the cure.'],
            [T_COIN, 'Lind chose who got what. Let a coin flip make that choice, and you have the randomized trial: the gold standard.']
        ];

        const ICONS = [
            g => g.append(      // cider: a tankard
                make('path', { d: 'M 8 -8 Q 17 -8 17 0 Q 17 8 8 8', fill: 'none', stroke: '#8a5d38', 'stroke-width': 3 }),
                make('rect', { x: -10, y: -11, width: 19, height: 22, rx: 3, fill: '#b9824a' }),
                make('rect', { x: -11, y: -14, width: 21, height: 6, rx: 3, fill: '#fff7e0', stroke: '#d9c9a0', 'stroke-width': 1 })
            ),
            g => g.append(      // elixir of vitriol: a small bottle and a drop
                make('rect', { x: -9, y: -4, width: 14, height: 16, rx: 3, fill: '#7aa6c2' }),
                make('rect', { x: -5, y: -11, width: 6, height: 8, fill: '#7aa6c2' }),
                make('rect', { x: -6, y: -14, width: 8, height: 4, rx: 1, fill: '#8a5d38' }),
                make('path', { d: 'M 12 -7 Q 17 0 12 3 Q 7 0 12 -7 Z', fill: '#4a86ad' })
            ),
            g => g.append(      // vinegar: a tall bottle
                make('path', { d: 'M -6 12 L -6 -2 Q -6 -6 -2.5 -8 L -2.5 -13 L 2.5 -13 L 2.5 -8 Q 6 -6 6 -2 L 6 12 Z', fill: '#b7a24a' }),
                make('rect', { x: -3.5, y: -16, width: 7, height: 4, rx: 1, fill: '#8a5d38' }),
                make('rect', { x: -4.5, y: 0, width: 9, height: 7, fill: '#fff7e0' })
            ),
            g => g.append(      // sea water: a bucket
                make('path', { d: 'M -11 -7 Q 0 -23 11 -7', fill: 'none', stroke: '#5a412b', 'stroke-width': 1.5 }),
                make('path', { d: 'M -11 -7 L 11 -7 L 8 12 L -8 12 Z', fill: '#8f98ad' }),
                make('path', { d: 'M -11 -7 q 3.6 -4 7.3 0 t 7.3 0 t 7.4 0 L 10 -1 L -10 -1 Z', fill: '#3f8fc4' })
            ),
            g => g.append(      // citrus: an orange and a lemon
                make('circle', { cx: -5, cy: 1, r: 9.5, fill: ORANGE }),
                make('ellipse', { cx: 8, cy: 4, rx: 8, ry: 6, fill: '#f2d13a', transform: 'rotate(-20 8 4)' }),
                make('path', { d: 'M -5 -8 Q 0 -15 6 -11 Q 1 -7 -5 -8 Z', fill: '#4c9a7b' })
            ),
            g => g.append(      // barley water: a bowl and spoon
                make('path', { d: 'M 3 -3 L 12 -14', fill: 'none', stroke: '#8f98ad', 'stroke-width': 2.5, 'stroke-linecap': 'round' }),
                make('path', { d: 'M -12 -2 L 12 -2 Q 10 12 0 12 Q -10 12 -12 -2 Z', fill: '#e9d3a7', stroke: '#b9925a', 'stroke-width': 1.5 }),
                make('path', { d: 'M -6 -6 q -3 -3 0 -6 M -1 -6 q -3 -3 0 -6', fill: 'none', stroke: '#b0b4bd', 'stroke-width': 1.5, 'stroke-linecap': 'round' })
            )
        ];
        const plateOf = (title, sub) => {
            const g = make('g');
            g.append(
                make('rect', { x: -78, y: -18, width: 156, height: 36, rx: 7, fill: NAVY }),
                make('text', { class: 'f-plate', 'text-anchor': 'middle', y: -2 }, title),
                make('text', { class: 'f-plate-sub', 'text-anchor': 'middle', y: 12 }, sub)
            );
            return g;
        };

        function build(layer) {
            // On deck
            const deckG = make('g');
            layer.appendChild(deckG);
            const deck = FilmArt.deck();
            const medal = FilmArt.medal(260, 170);
            deckG.append(deck.back, medal.rays);

            // Lind, in a cameo frame
            const cameo = make('g');
            const oval = make('clipPath', { id: 'fs-cameo' });
            oval.appendChild(make('ellipse', { rx: 44, ry: 52 }));
            const bust = make('g', { 'clip-path': 'url(#fs-cameo)' });
            cameo.append(oval, make('ellipse', { rx: 49, ry: 57, fill: '#b9820d' }), make('ellipse', { rx: 44, ry: 52, fill: '#f6ecd6' }), bust);
            const lind = Film.person(bust, { skin: '#f1c9a5', hair: '#e9e6dd', shirt: '#2f4a7a', tie: '#ffffff', style: 'long', jacket: true });
            lind.head.append(
                make('path', { d: 'M -21 -9 Q 0 -16 21 -9 Q 12 -22 0 -24 Q -12 -22 -21 -9 Z', fill: '#1e2a4a' }),
                make('path', { d: 'M -21 -9 Q 0 -16 21 -9', fill: 'none', stroke: '#e3c45a', 'stroke-width': 1.6, 'stroke-linecap': 'round' })
            );
            const lindPlate = plateOf('James Lind', 'Ship’s surgeon, 1747');
            deckG.append(cameo, lindPlate);

            // Twelve sailors in six pairs. A green tint over the face shows who is still sick.
            const tints = make('g');
            const sailors = [];
            TREATMENTS.forEach((_, pair) => [-20, 20].forEach((dx, n) => {
                const i = pair * 2 + n;
                const fig = Film.person(deckG, {
                    skin: SKIN[(i * 2 + 1) % SKIN.length], hair: ['#2e221a', '#5b3a21', '#b0532a', '#1e1e1e'][i % 4],
                    shirt: i % 2 ? '#6f93b8' : '#f4efe2', style: i % 3 === 0 ? 'side' : 'short', legs: true
                });
                fig.head.append(
                    make('path', { d: 'M -15 -6 Q -15 -19.5 0 -19.5 Q 15 -19.5 15 -6 Z', fill: i % 2 ? '#b23b3b' : '#2f4a7a' }),
                    make('rect', { x: -15.8, y: -8.5, width: 31.6, height: 4, rx: 2, fill: i % 2 ? '#8e2c2c' : '#1e2a4a' })
                );
                const tint = make('ellipse', { fill: '#7fae5a', opacity: 0 });
                tints.appendChild(tint);
                sailors.push({ fig, tint, pair, x: pairX(pair) + dx, start: T_LIND + 0.9 + 0.12 * i });
            }));
            deckG.appendChild(tints);

            // A card over each pair says what they were given
            const cards = TREATMENTS.map((label, i) => {
                const g = make('g');
                const frame = make('rect', { x: -39, y: -26, width: 78, height: 52, rx: 8, fill: '#fffaf0', stroke: '#8a5d38', 'stroke-width': 1.5 });
                const icon = make('g', { transform: 'translate(0 -7)' });
                ICONS[i](icon);
                const mark = make('path', i === CURE
                    ? { d: 'M -6 0 L -2 5 L 7 -6', fill: 'none', stroke: '#1f6b2a', 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }
                    : { d: 'M -5 -5 L 5 5 M -5 5 L 5 -5', fill: 'none', stroke: '#c62828', 'stroke-width': 3.5, 'stroke-linecap': 'round' });
                g.append(frame, icon, make('text', { class: 'f-card', 'text-anchor': 'middle', y: 20 }, label), mark);
                deckG.appendChild(g);
                return { g, frame, mark };
            });
            // Afterwards everyone gets oranges and lemons
            const gifts = TREATMENTS.map(() => {
                const g = make('g');
                ICONS[CURE](g);
                deckG.appendChild(g);
                return g;
            });
            const day = make('g', { transform: 'translate(260 70)', opacity: 0 });
            const dayText = make('text', { class: 'f-pill', 'text-anchor': 'middle', 'dominant-baseline': 'middle', y: 1 });
            day.append(make('rect', { x: -46, y: -19, width: 92, height: 38, rx: 19, fill: NAVY }), dayText);
            deckG.appendChild(day);

            // The opening shot: the ship at sea
            const seaG = make('g');
            layer.appendChild(seaG);
            const sea = FilmArt.voyage();
            const shipPlate = plateOf('HMS Salisbury', '1747');
            seaG.append(sea.back, shipPlate);

            const coin = Film.coin(layer, 44);
            layer.appendChild(medal.hang);
            const confetti = FilmArt.confetti(layer, 54, 7);

            function render(lt) {
                // At sea, then the camera pushes in on the ship
                const seaFade = 1 - span(lt, T_LIND - 0.2, T_LIND + 1);
                seaG.setAttribute('display', seaFade > 0 ? '' : 'none');
                if (seaFade > 0) {
                    const push = 1 + 0.06 * span(lt, 0, T_LIND) + 0.7 * ease(span(lt, T_LIND - 0.4, T_LIND + 1));
                    seaG.setAttribute('opacity', seaFade);
                    seaG.setAttribute('transform', `translate(250 270) scale(${push}) translate(-250 -270)`);
                    sea.render(lt);
                    const named = span(lt, T_SHIP + 0.2, T_SHIP + 0.7);
                    shipPlate.setAttribute('transform', `translate(260 434) scale(${named > 0 ? pop(named) : 0})`);
                }
                deckG.setAttribute('display', lt >= T_LIND - 0.2 ? '' : 'none');
                deck.render(lt);

                // Lind's portrait
                const shown = span(lt, T_LIND + 0.4, T_LIND + 0.9);
                const lindFade = 1 - span(lt, T_COIN, T_COIN + 0.6);
                cameo.setAttribute('transform', `translate(82 112) scale(${shown > 0 ? pop(shown) : 0})`);
                cameo.setAttribute('opacity', lindFade);
                lind.pose({ x: 0, y: 56, scale: 1.1, t: lt, tilt: 2 * Math.sin(lt * 0.8) });
                lindPlate.setAttribute('transform', `translate(82 191) scale(${shown > 0 ? pop(shown) : 0})`);
                lindPlate.setAttribute('opacity', lindFade);

                // Sailors: sick and drooping, then well, then cheering
                const cured = ease(span(lt, T_DAYS + 2.4, T_DAYS + 3.6));
                const everyone = ease(span(lt, T_ALL + 0.9, T_ALL + 2.3));
                const cheer = span(lt, T_GOLD + 1, T_GOLD + 1.6);
                sailors.forEach((s, i) => {
                    const arrive = span(lt, s.start, s.start + 0.5);
                    const well = s.pair === CURE ? Math.max(cured, everyone) : everyone;
                    const sick = 1 - well;
                    const scale = arrive > 0 ? 0.8 * pop(arrive) : 0;
                    const spring = s.pair === CURE ? 5 * cured * (1 - everyone) * Math.abs(Math.sin(lt * 4 + i)) : 0;
                    const x = s.x + 1.5 * sick * Math.sin(lt * 1.3 + i);
                    const y = 424 - spring - 9 * cheer * Math.abs(Math.sin(lt * 5 + i * 0.9));
                    const bob = 5 * sick;
                    s.fig.pose({
                        x, y, scale, t: lt, bob,
                        tilt: sick * (i % 2 ? 12 : -12) + well * 2 * Math.sin(lt * 1.5 + i),
                        mouth: cheer > 0.5 ? 'open' : (sick > 0.5 ? 'flat' : 'smile'),
                        hand: cheer > 0 ? [-25, lerp(-8, -72, cheer)] : null,
                        hand2: cheer > 0 ? [25, lerp(-8, -72, cheer)] : null
                    });
                    s.tint.setAttribute('cx', x);
                    s.tint.setAttribute('cy', y + (bob - 63) * scale);
                    s.tint.setAttribute('rx', 13.5 * scale);
                    s.tint.setAttribute('ry', 11 * scale);
                    s.tint.setAttribute('opacity', arrive >= 1 ? 0.5 * sick : 0);
                });

                // Treatment cards, the verdict on each, then oranges and lemons for everyone
                cards.forEach((c, i) => {
                    const dealt = span(lt, T_TREAT + 0.3 + 0.65 * i, T_TREAT + 0.7 + 0.65 * i);
                    const pulse = 1 + 0.07 * Math.sin(Math.PI * span(lt, T_SAME + 0.3 + 0.2 * i, T_SAME + 0.9 + 0.2 * i));
                    const judged = span(lt, T_DAYS + (i === CURE ? 3.2 : 2.8), T_DAYS + (i === CURE ? 3.6 : 3.2));
                    c.g.setAttribute('transform', `translate(${pairX(i)} 302) scale(${dealt > 0 ? pop(dealt) * pulse : 0})`);
                    c.g.setAttribute('opacity', 1 - span(lt, T_ALL, T_ALL + 0.5));
                    c.mark.setAttribute('transform', `translate(29 -17) scale(${judged > 0 ? pop(judged) : 0})`);
                    c.frame.setAttribute('stroke', i === CURE && judged > 0 ? '#1f6b2a' : '#8a5d38');
                    c.frame.setAttribute('stroke-width', i === CURE && judged > 0 ? 3 : 1.5);
                });
                gifts.forEach((g, i) => {
                    const given = span(lt, T_ALL + 0.4 + 0.1 * i, T_ALL + 0.8 + 0.1 * i);
                    g.setAttribute('transform', `translate(${pairX(i)} ${304 - 3 * Math.sin(lt * 2 + i)}) scale(${given > 0 ? 1.4 * pop(given) : 0})`);
                    g.setAttribute('opacity', 1 - span(lt, T_COIN, T_COIN + 0.5));
                });
                day.setAttribute('opacity', span(lt, T_DAYS, T_DAYS + 0.4) * (1 - span(lt, T_ALL, T_ALL + 0.5)));
                dayText.textContent = `Day ${1 + Math.min(5, Math.floor(6 * span(lt, T_DAYS + 0.4, T_DAYS + 2.6)))}`;

                // The coin flip that later trials added, and the medal it earned
                const toss = span(lt, T_COIN + 0.5, T_COIN + 3);
                coin.place(260, 232 - 150 * 4 * toss * (1 - toss), 6 * Math.PI * toss,
                    { scale: 0.8, opacity: span(lt, T_COIN + 0.1, T_COIN + 0.5) * (1 - span(lt, T_GOLD, T_GOLD + 0.4)) });
                const drop = span(lt, T_GOLD + 0.2, T_GOLD + 1.3);
                const w = lt - (T_GOLD + 1.3);
                medal.place(drop > 0 ? pop(drop) : 0, w > 0 ? 7 * Math.exp(-1.2 * w) * Math.sin(5 * w) : 0,
                    span(lt, T_GOLD + 0.9, T_GOLD + 1.8), lt);
                confetti.render(lt - (T_GOLD + 1.1), lt > T_GOLD + 1.1 ? 1 : 0);
            }

            return { render };
        }

        return { title: 'Where it began', dur: T_GOLD + 7.5, captions, voice, build };
    }

    // =====================================================================
    // Act 5: three questions
    // =====================================================================
    function quizAct() {
        const QUESTIONS = Quiz.QUESTIONS;
        const ASK = [5, 16, 27];
        const WRAP = 35;

        const captions = [
            [0, 'Three questions to finish.'],
            [2.5, 'Question 1'],
            [ASK[0], 'Gut bacteria are on the path: a mediator.'],
            [13, 'Question 2'],
            [ASK[1], 'A coin flip balances even what nobody measured.'],
            [24, 'Question 3'],
            [ASK[2], 'Selecting after randomization creates bias.'],
            [WRAP, 'Your score.']
        ];
        const voice = [
            [0, 'Three questions to finish. Question one.'],
            [ASK[0], 'Gut bacteria sit on the path from coffee to survival, so they’re a mediator.'],
            [13, 'Question two.'],
            [ASK[1], 'Adjustment only handles what was measured. Randomization balances everything, even what nobody measured.'],
            [24, 'Last question.'],
            [ASK[2], 'Looking only at patients still in the hospital is selecting after randomization, and that brings the bias back.'],
            [WRAP, 'And here’s your score.']
        ];

        const gates = QUESTIONS.map((q, i) => ({
            id: q.id, t: ASK[i], hold: i === QUESTIONS.length - 1 ? WRAP - ASK[i] : 100,
            caption: `Question ${i + 1}. Choose an answer.`,
            say: q.prompt,
            build: Film.choiceGate({
                question: q.prompt,
                stacked: true,
                options: q.options.map(o => `${o.key}) ${o.text}`),
                correct: q.options.findIndex(o => o.key === q.correct),
                feedback: choice => q.explanations[q.options[choice].key]
            })
        }));

        function build(layer) {
            const title = make('text', { class: 'f-title', 'text-anchor': 'middle' }, 'Quiz');
            const subtitle = make('text', { class: 'f-subtitle', 'text-anchor': 'middle', x: 260, y: 262 }, `${QUESTIONS.length} questions`);
            layer.append(title, subtitle);

            const coffee = Film.node(layer, 'Coffee', { w: P.x.w, h: P.x.h });
            const survival = Film.node(layer, 'Survival', { w: P.y.w, h: P.y.h });
            const treatment = Film.node(layer, 'Treatment', { w: P.x.w, h: P.x.h, sub: 'coin flip' });
            const outcome = Film.node(layer, 'Outcome', { w: P.y.w, h: P.y.h });
            const slides = [
                { from: 2.5, to: 13, third: { label: 'Gut bacteria', sub: 'mediator', revealAt: 2.8 },
                    edges: [{ a: 'x', b: 'c', at: 2.8 }, { a: 'c', b: 'y', at: 3.4 }] },
                { from: 13, to: 24, third: { label: 'Confounder', sub: 'unmeasured' },
                    edges: [{ a: 'c', b: 'x', at: 0.7, fadeAt: 4.7, cross: 4.7 }, { a: 'c', b: 'y', at: 1.1 }, { a: 'x', b: 'y', at: 5.3 }] },
                { below: true, from: 24, to: WRAP, third: { label: 'In hospital on day 3', size: 19, sub: 'selected on', shade: true, revealAt: 3.4 },
                    edges: [{ a: 'x', b: 'c', at: 0.7 }, { a: 'y', b: 'c', at: 1.1 }, { a: 'x', b: 'y', style: 'dotted', at: 4 }] }
            ].map(spec => Film.dagSlide(layer, spec.below ? BELOW : P, spec));
            const coin = Film.coin(layer, 44);

            const score = make('text', { class: 'f-title', 'text-anchor': 'middle' });
            const scoreSub = make('text', { class: 'f-subtitle', 'text-anchor': 'middle', x: 260, y: 262 }, 'correct');
            layer.append(score, scoreSub);

            function render(lt, ctx) {
                const intro = span(lt, 0.3, 0.8);
                const introFade = 1 - span(lt, 1.9, 2.5);
                title.setAttribute('transform', `translate(260 215) scale(${intro > 0 ? pop(intro) : 0})`);
                title.setAttribute('opacity', introFade);
                subtitle.setAttribute('opacity', span(lt, 0.8, 1.3) * introFade);

                const first = span(lt, 2.5, 3.2) * (1 - span(lt, 12.4, 13));
                Film.placeNode(coffee, { x: P.x.x, y: P.x.y, opacity: first });
                Film.placeNode(survival, { x: P.y.x, y: P.y.y, opacity: first });
                const rest = span(lt, 13, 13.7) * (1 - span(lt, WRAP - 0.6, WRAP));
                // Treatment and Outcome rise so that the collider in question 3 sits below them
                const boxY = lerp(P.x.y, BELOW.x.y, ease(span(lt, 24, 24.6)));
                Film.placeNode(treatment, { x: P.x.x, y: boxY, opacity: rest, sub: span(lt, ASK[1] + 1.6, ASK[1] + 2.2) });
                Film.placeNode(outcome, { x: P.y.x, y: boxY, opacity: rest });
                slides.forEach(s => s.render(lt));

                const drop = ease(span(lt, ASK[1] + 0.3, ASK[1] + 1.6));
                coin.place(P.x.x - 73, lerp(-30, boxY - 30, drop), 4 * Math.PI * (1 - drop),
                    { scale: 0.42, opacity: lt > ASK[1] ? rest : 0 });

                const right = QUESTIONS.filter(q => ctx.results[q.id] && ctx.results[q.id].correct).length;
                const wrap = span(lt, WRAP + 0.3, WRAP + 0.8);
                score.textContent = `${right} of ${QUESTIONS.length}`;
                score.setAttribute('transform', `translate(260 215) scale(${wrap > 0 ? pop(wrap) : 0})`);
                scoreSub.setAttribute('opacity', span(lt, WRAP + 0.8, WRAP + 1.3));
            }

            return { render };
        }

        return { title: 'Quiz', dur: 40, captions, voice, gates, build };
    }

    // =====================================================================
    // Act 6: the finale, six seconds with no captions. A crowd of different
    // people is sorted by chance into the two wings of a butterfly, mirror
    // images of each other. The coin becomes its body, it rises, and the
    // letters RCT appear above it.
    // =====================================================================
    function finaleAct() {
        const BX = 260, BY = 340;                       // where the wings join the body, before it rises
        const GAP = 11;                                 // distance between neighbouring seats in a wing
        const T_SORT = 0.6, SORT = 1.8, FLY = 1;        // sorting starts, how long it lasts, one flight
        const T_SEATED = T_SORT + SORT + FLY;
        const T_BEAT = 4, T_LETTERS = 4.5;
        const COLORS = { gold: '#f4c542', pink: '#f2789f', violet: '#b7a4f5', teal: '#4fc3c7', cream: '#f5f1e6' };
        const rad = deg => deg * Math.PI / 180;

        // The right wing, as its reach from the body at each angle (degrees, 0 = straight out, negative = up).
        // An upper lobe and a smaller lower one, with a notch between them.
        const UPPER = { from: -82, to: 8, reach: 168, round: 0.55 };
        const LOWER = { from: 8, to: 78, reach: 112, round: 0.6 };
        const reach = (lobe, deg) => lobe.reach * Math.pow(Math.sin(Math.PI * (deg - lobe.from) / (lobe.to - lobe.from)), lobe.round);
        const SPOT = { x: 0.62 * reach(UPPER, -37) * Math.cos(rad(-37)), y: 0.62 * reach(UPPER, -37) * Math.sin(rad(-37)) };

        /** Seats that fill the right wing, nearest the body first, each with its colour. */
        function seats() {
            const out = [];
            for (let row = -16; row <= 12; row++) {
                for (let col = 0; col <= 17; col++) {
                    const x = GAP * (col + (row % 2 ? 0.5 : 0)), y = GAP * 0.866 * row;
                    const deg = Math.atan2(y, x) * 180 / Math.PI, r = Math.hypot(x, y);
                    const lobe = deg <= UPPER.to ? UPPER : LOWER;
                    if (deg <= lobe.from || deg >= LOWER.to || r < 15) continue;
                    const f = r / (reach(lobe, deg) - 3);
                    if (f > 1) continue;
                    let color;
                    if (lobe === UPPER) color = f < 0.34 ? COLORS.gold : (f < 0.58 ? COLORS.pink : (f < 0.84 ? COLORS.violet : COLORS.cream));
                    else color = f < 0.42 ? COLORS.gold : (f < 0.76 ? COLORS.teal : COLORS.cream);
                    if (Math.hypot(x - SPOT.x, y - SPOT.y) < 15) color = COLORS.teal;      // an eye spot
                    out.push({ x, y, r, color });
                }
            }
            return out.sort((a, b) => a.r - b.r);
        }

        function build(layer) {
            const defs = make('defs');
            layer.appendChild(defs);
            const night = Film.gradient(defs, 'f-finale-night', [[0, '#1b2347'], [1, '#0c1029']]);
            const glow = Film.gradient(defs, 'f-finale-glow', [[0, '#9fb4ff', 0.36], [1, '#9fb4ff', 0]], { radial: true });
            const warm = Film.gradient(defs, 'f-finale-warm', [[0, '#ffb14d', 0.55], [0.6, ORANGE, 0.2], [1, ORANGE, 0]], { radial: true });
            const gold = Film.gradient(defs, 'f-finale-gold', [[0, '#ffe9a3'], [0.55, '#f4c542'], [1, '#c98f12']]);

            const rand = Common.rng(11);
            layer.appendChild(make('rect', { width: W, height: H, fill: night }));
            for (let i = 0; i < 46; i++) {
                layer.appendChild(make('circle', { cx: rand() * W, cy: rand() * H, r: 0.6 + rand(), fill: '#fff', opacity: 0.12 + 0.3 * rand() }));
            }

            // The butterfly: a glow, two wings of dots, and the coin, which turns into the body
            const fly = make('g');
            layer.appendChild(fly);
            const halo = make('circle', { cx: BX, cy: BY - 10, r: 215, fill: glow, opacity: 0 });
            const wings = [make('g'), make('g')];       // one group on each side
            fly.append(halo, ...wings);

            const plan = seats();
            const dots = [];
            plan.forEach((seat, i) => {
                wings.forEach((wing, side) => {
                    const el = make('circle', { fill: seat.color, r: 0 });
                    wing.appendChild(el);
                    dots.push({
                        el, x0: 14 + rand() * (W - 28), y0: 14 + rand() * (H - 28),
                        x1: BX + (side === 0 ? -1 : 1) * seat.x, y1: BY + seat.y,
                        born: 0.4 * rand(), leave: T_SORT + SORT * (i + 0.5 * side) / plan.length
                    });
                });
            });

            const BODY = { x: BX, y: BY + 8 };
            const feelers = [-1, 1].map(side => {
                const path = make('path', {
                    d: `M ${BX + 3 * side} ${BY - 42} Q ${BX + 9 * side} ${BY - 72} ${BX + 27 * side} ${BY - 84}`,
                    fill: 'none', stroke: '#f4c542', 'stroke-width': 2.4, 'stroke-linecap': 'round', 'stroke-dasharray': 60
                });
                const tip = make('circle', { cx: BX + 27 * side, cy: BY - 84, r: 0, fill: '#ffe9a3' });
                fly.append(path, tip);
                return { path, tip };
            });
            const head = make('circle', { cx: BX, cy: BY - 37, r: 0, fill: gold, stroke: '#8a5f06', 'stroke-width': 2 });
            const coin = make('g', { transform: `translate(${BODY.x} ${BODY.y})` });
            const face = make('ellipse', { fill: gold, stroke: '#8a5f06', 'stroke-width': 2.5 });
            const rim = make('ellipse', { ry: 18, fill: 'none', stroke: '#fff', 'stroke-opacity': 0.55, 'stroke-width': 2 });
            coin.append(face, rim);
            fly.append(head, coin);

            // Its name, large and in gold above it
            const shine = make('ellipse', { cx: BX, cy: 96, rx: 245, ry: 92, fill: warm, opacity: 0 });
            layer.appendChild(shine);
            const letters = ['R', 'C', 'T'].map((ch, i) => {
                const el = make('text', { class: 'f-finale-letter', 'text-anchor': 'middle', fill: gold, stroke: '#8a5f06', 'stroke-width': 1.5 }, ch);
                layer.appendChild(el);
                return { el, x: BX + 122 * (i - 1) };
            });
            const sparkles = [[40, 40], [480, 48], [60, 178], [462, 172], [88, 262], [434, 256], [70, 372], [452, 366], [166, 426], [356, 430]].map(([x, y], i) => {
                const el = make('path', { d: 'M0 -8 Q1.3 -1.3 8 0 Q1.3 1.3 0 8 Q-1.3 1.3 -8 0 Q-1.3 -1.3 0 -8Z', fill: '#fff3c4' });
                layer.appendChild(el);
                return { el, x, y, at: T_LETTERS + 0.6 + 0.07 * ((i * 3) % 10), size: 0.55 + 0.25 * (i % 3) };
            });

            function render(lt) {
                dots.forEach(d => {
                    const seen = span(lt, d.born, d.born + 0.3);
                    const u = ease(span(lt, d.leave, d.leave + FLY)), v = 1 - u;
                    // Out of the crowd, past the coin, and into a seat
                    const x = v * v * d.x0 + 2 * u * v * BODY.x + u * u * d.x1;
                    const y = v * v * d.y0 + 2 * u * v * BODY.y + u * u * d.y1;
                    const r = seen > 0 ? 4.3 * pop(seen) : 0;
                    const key = `${x.toFixed(1)} ${y.toFixed(1)} ${r.toFixed(2)}`;
                    if (key === d.key) return;
                    d.key = key;
                    d.el.setAttribute('cx', x);
                    d.el.setAttribute('cy', y);
                    d.el.setAttribute('r', r);
                });
                halo.setAttribute('opacity', span(lt, T_SORT + 0.5, T_SEATED));

                // The coin turns while it sorts, stops edge on, and stretches into the body
                const shown = span(lt, 0.1, 0.5);
                const flat = Math.max(0.08, Math.abs(Math.cos(8.5 * Math.PI * ease(span(lt, T_SORT - 0.3, T_SEATED - 0.3)))));
                const grown = ease(span(lt, T_SEATED - 0.3, T_SEATED + 0.3));
                const size = shown > 0 ? pop(shown) : 0;
                face.setAttribute('rx', size * lerp(25 * flat, 6.5, grown));
                face.setAttribute('ry', size * lerp(25, 40, grown));
                rim.setAttribute('rx', size * 18 * flat);
                rim.setAttribute('opacity', 1 - grown);
                const up = span(lt, T_SEATED, T_SEATED + 0.35);
                head.setAttribute('r', up > 0 ? 8 * pop(up) : 0);
                const out = ease(span(lt, T_SEATED + 0.2, T_SEATED + 0.7));
                feelers.forEach(f => {
                    f.path.setAttribute('stroke-dashoffset', 60 * (1 - out));
                    f.path.setAttribute('opacity', out > 0 ? 1 : 0);
                    f.tip.setAttribute('r', out >= 1 ? 3.2 : 0);
                });

                // Two wingbeats, the second smaller, and it rises
                const beat = 0.62 * Math.sin(Math.PI * span(lt, T_BEAT, T_BEAT + 0.8)) + 0.34 * Math.sin(Math.PI * span(lt, T_BEAT + 0.8, T_BEAT + 1.5));
                wings.forEach(w => w.setAttribute('transform', `translate(${BX} 0) scale(${1 - beat} 1) translate(${-BX} 0)`));
                fly.setAttribute('transform', `translate(0 ${-34 * ease(span(lt, T_BEAT + 0.1, T_BEAT + 1.7))})`);

                letters.forEach((l, i) => {
                    const p = span(lt, T_LETTERS + 0.25 * i, T_LETTERS + 0.25 * i + 0.5);
                    l.el.setAttribute('transform', `translate(${l.x} 150) scale(${p > 0 ? pop(p) : 0})`);
                });
                shine.setAttribute('opacity', 0.7 * span(lt, T_LETTERS, T_LETTERS + 1.2));
                sparkles.forEach(s => {
                    const p = span(lt, s.at, s.at + 0.4);
                    s.el.setAttribute('transform', `translate(${s.x} ${s.y}) scale(${p > 0 ? s.size * pop(p) : 0})`);
                });
            }

            return { render };
        }

        return { title: 'Finale', dur: 6.8, captions: [[0, '']], voice: [], build };
    }

    return { width: W, height: H, acts: () => [coffeeAct(), colliderAct(), rctAct(), originAct(), quizAct(), finaleAct()] };
})();
