/**
 * Film kit: a video-style player for teaching animations that stop for
 * interaction and then carry on.
 *
 * A film is a list of acts. Each act draws into its own SVG layer and is a
 * pure function of time, so the scrub bar can jump anywhere. Gates are points
 * on the timeline where playback waits until the viewer has done something.
 * Nothing is random at run time, so the projector matches every phone.
 */

const Film = (() => {
    const NS = 'http://www.w3.org/2000/svg';
    const NAVY = '#232D4B';
    const ORANGE = '#E57200';

    // ---- Small helpers ----
    const make = (name, attrs, text) => {
        const e = document.createElementNS(NS, name);
        Object.entries(attrs || {}).forEach(([k, v]) => e.setAttribute(k, String(v)));
        if (text !== undefined) e.textContent = text;
        return e;
    };
    const clamp01 = v => Math.max(0, Math.min(1, v));
    const span = (t, a, b) => clamp01((t - a) / (b - a));
    const lerp = (a, b, p) => a + (b - a) * p;
    const ease = p => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
    const pop = p => 1 + 2.70158 * Math.pow(p - 1, 3) + 1.70158 * Math.pow(p - 1, 2);
    /** Adds a gradient and returns its paint reference. stops: [[offset, colour, opacity]]. Top to bottom unless o.radial. */
    function gradient(parent, id, stops, o = {}) {
        const g = make(o.radial ? 'radialGradient' : 'linearGradient', o.radial ? { id } : { id, x1: 0, y1: 0, x2: 0, y2: 1 });
        stops.forEach(([offset, color, opacity]) => {
            g.appendChild(make('stop', { offset, 'stop-color': color, 'stop-opacity': opacity === undefined ? 1 : opacity }));
        });
        parent.appendChild(g);
        return `url(#${id})`;
    }

    // ---- Diagram pieces ----
    function defs(svg) {
        const d = make('defs');
        [['n', NAVY, 12], ['f', '#b0b4bd', 12], ['o', ORANGE, 16]].forEach(([key, color, size]) => {
            const m = make('marker', {
                id: `f-arrow-${key}`, viewBox: '0 0 10 10', refX: 8, refY: 5,
                markerWidth: size, markerHeight: size, markerUnits: 'userSpaceOnUse', orient: 'auto'
            });
            m.appendChild(make('path', { d: 'M0 0 L10 5 L0 10 z', fill: color }));
            d.appendChild(m);
        });
        svg.appendChild(d);
    }

    /** A labelled box. Width fits the label unless o.w is given. Must be built while visible. */
    function node(parent, label, o = {}) {
        const h = o.h || 60;
        const g = make('g');
        const box = make('rect', { class: 'f-box', rx: 8 });
        const shaded = make('rect', { class: 'f-box f-shaded', rx: 8, opacity: 0 });
        const text = make('text', { class: 'f-label', 'text-anchor': 'middle', 'dominant-baseline': 'middle' }, label);
        if (o.size) text.style.fontSize = `${o.size}px`;
        const sub = make('text', { class: 'f-sub', 'text-anchor': 'middle', 'dominant-baseline': 'middle', y: h * 0.25, opacity: 0 }, o.sub || '');
        g.append(box, shaded, text, sub);
        parent.appendChild(g);
        const w = o.w || Math.max(130, Math.ceil(text.getComputedTextLength()) + 40);
        [box, shaded].forEach(r => {
            r.setAttribute('x', -w / 2);
            r.setAttribute('y', -h / 2);
            r.setAttribute('width', w);
            r.setAttribute('height', h);
        });
        return { g, box, shaded, text, sub, w, h };
    }

    function placeNode(n, s) {
        n.g.setAttribute('transform', `translate(${s.x} ${s.y}) rotate(${s.rot || 0}) scale(${s.scale === undefined ? 1 : s.scale})`);
        n.g.setAttribute('opacity', s.opacity === undefined ? 1 : s.opacity);
        n.box.setAttribute('opacity', s.box === undefined ? 1 : s.box);
        n.shaded.setAttribute('opacity', s.shade || 0);
        n.sub.setAttribute('opacity', s.sub || 0);
        n.text.setAttribute('y', 1 - n.h * 0.15 * (s.sub || 0));
    }

    /** Point on a box's border (plus padding) on the way to another box. */
    function border(from, to, pad) {
        const dx = to.x - from.x, dy = to.y - from.y;
        const kx = dx === 0 ? Infinity : (from.w / 2 + pad) / Math.abs(dx);
        const ky = dy === 0 ? Infinity : (from.h / 2 + pad) / Math.abs(dy);
        const k = Math.min(kx, ky);
        return { x: from.x + dx * k, y: from.y + dy * k };
    }

    const EDGE_STYLES = {
        solid: ['f-edge', 'n'],
        faded: ['f-edge faded', 'f'],
        dashed: ['f-edge dashed', 'n'],
        dotted: ['f-edge dotted', 'o']
    };

    function styleEdge(line, style) {
        if (line.dataset.style === style) return;
        line.dataset.style = style;
        const [cls, marker] = EDGE_STYLES[style];
        line.setAttribute('class', cls);
        line.setAttribute('marker-end', `url(#f-arrow-${marker})`);
    }

    function edge(parent, style) {
        const line = make('line', { opacity: 0 });
        styleEdge(line, style || 'solid');
        parent.appendChild(line);
        return line;
    }

    /** Draws the arrow from a toward b, p of the way there. */
    function drawEdge(line, a, b, p, opacity) {
        line.setAttribute('x1', a.x);
        line.setAttribute('y1', a.y);
        line.setAttribute('x2', lerp(a.x, b.x, p));
        line.setAttribute('y2', lerp(a.y, b.y, p));
        line.setAttribute('opacity', p > 0.02 ? (opacity === undefined ? 1 : opacity) : 0);
    }

    function cross(parent) {
        const g = make('g', { opacity: 0 });
        g.append(
            make('line', { class: 'f-cross', x1: -10, y1: -10, x2: 10, y2: 10 }),
            make('line', { class: 'f-cross', x1: -10, y1: 10, x2: 10, y2: -10 })
        );
        parent.appendChild(g);
        return g;
    }

    function placeCross(g, x, y, p) {
        g.setAttribute('transform', `translate(${x} ${y}) scale(${p > 0 ? pop(p) : 0})`);
        g.setAttribute('opacity', p > 0 ? 1 : 0);
    }

    /**
     * One causal diagram "slide": a third box (c) plus arrows among it and the
     * two boxes it relates to (x, y), which the caller owns. P says where all
     * three sit: c goes above x and y for a confounder or mediator, below for a collider.
     * spec: { from, to, third: { label, sub, shade, revealAt, size },
     *         edges: [{ a, b, style, at, dur, fadeAt, cross }] }
     * Times inside third and edges are seconds after `from`.
     */
    function dagSlide(parent, P, spec) {
        const g = make('g');
        parent.appendChild(g);
        const third = node(g, spec.third.label, { h: 72, sub: spec.third.sub, size: spec.third.size });
        const at = { x: P.x, y: P.y, c: { x: P.c.x, y: P.c.y, w: third.w, h: third.h } };
        const enter = P.c.y < P.x.y ? -26 : 26;      // drops in from above, or rises from below
        const edges = spec.edges.map(e => Object.assign({}, e, {
            line: edge(g, e.style),
            mark: e.cross === undefined ? null : cross(g)
        }));
        const reveal = spec.third.revealAt === undefined ? 0.3 : spec.third.revealAt;

        function render(lt) {
            const on = lt >= spec.from && lt < spec.to;
            g.setAttribute('display', on ? '' : 'none');
            if (!on) return;
            const s = lt - spec.from;
            g.setAttribute('opacity', Math.min(span(s, 0, 0.5), 1 - span(lt, spec.to - 0.6, spec.to)));
            const r = span(s, reveal, reveal + 0.6);
            placeNode(third, {
                x: at.c.x, y: lerp(at.c.y + enter, at.c.y, ease(span(s, 0, 0.7))),
                shade: spec.third.shade ? r : 0, sub: spec.third.sub ? r : 0
            });
            edges.forEach(e => {
                const a = border(at[e.a], at[e.b], 5), b = border(at[e.b], at[e.a], 11);
                styleEdge(e.line, e.fadeAt !== undefined && s >= e.fadeAt ? 'faded' : (e.style || 'solid'));
                drawEdge(e.line, a, b, ease(span(s, e.at, e.at + (e.dur || 1.1))));
                if (e.mark) placeCross(e.mark, (a.x + b.x) / 2, (a.y + b.y) / 2, span(s, e.cross, e.cross + 0.4));
            });
        }

        return { render };
    }

    // ---- Characters and props ----
    const HAIR = {
        short: 'M -15.8 -1 A 15.8 15.8 0 0 1 15.8 -1 Q 9 -10 0 -9 Q -9 -10 -15.8 -1 Z',
        long: 'M -16.5 13 L -16.5 -1 A 16.5 16.5 0 0 1 16.5 -1 L 16.5 13 L 12 13 L 12 -2 Q 8 -10 0 -9 Q -8 -10 -12 -2 L -12 13 Z',
        side: 'M -15.8 1 A 15.8 15.8 0 0 1 15.8 1 Q 14 -7 6 -10 Q -7 -12 -12 -4 Q -14 -2 -15.8 1 Z'
    };
    HAIR.bun = HAIR.short;
    HAIR.curly = HAIR.short;
    const MOUTH = {
        smile: 'M -4 7 Q 0 10.5 4 7',
        open: 'M -3.6 6.5 Q 0 13 3.6 6.5 Z',
        flat: 'M -3.2 8.2 L 3.2 8.2'
    };
    let castSize = 0;

    /**
     * A drawn figure. Origin is the bottom centre of the torso (the hips).
     * o: { skin, hair, shirt, style: 'short' | 'long' | 'bun' | 'curly' | 'side',
     *      legs, pants, jacket, tie, glasses, beard, armLayer }.
     * Returns { g, head, pose, shirt }; add hats and the like to head.
     * pose({ x, y, scale, opacity, tilt, bob, t, mouth, hand: [x, y], hand2: [x, y] })
     * with hands relative to the origin. Passing t (seconds) makes the figure blink.
     */
    function person(parent, o) {
        const phase = (castSize++) * 1.37;
        const style = o.style || 'short';
        const g = make('g');
        if (o.legs) {
            const pants = o.pants || '#3d4763';
            g.append(
                make('rect', { x: -15, y: -6, width: 12, height: 32, rx: 4, fill: pants }),
                make('rect', { x: 3, y: -6, width: 12, height: 32, rx: 4, fill: pants }),
                make('rect', { x: -18, y: 23, width: 16, height: 7, rx: 3.5, fill: '#23262e' }),
                make('rect', { x: 2, y: 23, width: 16, height: 7, rx: 3.5, fill: '#23262e' })
            );
        }
        const body = make('path', { d: 'M -23 0 L -23 -27 Q -23 -44 -9 -46 L 9 -46 Q 23 -44 23 -27 L 23 0 Z', fill: o.shirt });
        body.style.transition = 'fill 0.35s';
        g.append(
            body,
            make('path', { d: 'M 9 -46 Q 23 -44 23 -27 L 23 0 L 10 0 Q 16 -24 9 -46 Z', fill: '#000', opacity: 0.1 }),
            make('rect', { x: -5, y: -56, width: 10, height: 13, fill: o.skin }),
            make('path', { d: 'M -5 -52 L 5 -52 L 5 -48 Q 0 -45 -5 -48 Z', fill: '#000', opacity: 0.13 })
        );
        if (o.jacket) {
            g.append(
                make('path', { d: 'M -8 -46 L 0 -27 L 8 -46 Z', fill: '#fff' }),
                make('path', { d: 'M -2.6 -45 L 2.6 -45 L 3.6 -35 L 0 -29 L -3.6 -35 Z', fill: o.tie || NAVY }),
                make('path', { d: 'M -8 -46 L -1 -26 M 8 -46 L 1 -26', fill: 'none', stroke: '#000', 'stroke-opacity': 0.3, 'stroke-width': 1.6, 'stroke-linecap': 'round' }),
                make('circle', { cx: 0, cy: -17, r: 1.5, fill: '#000', opacity: 0.35 }),
                make('circle', { cx: 0, cy: -8, r: 1.5, fill: '#000', opacity: 0.35 })
            );
        } else {
            g.appendChild(make('path', { d: 'M -7 -46 Q 0 -38 7 -46 Z', fill: o.skin }));
        }

        const head = make('g');
        const eyes = make('g');
        eyes.append(
            make('ellipse', { cx: -5.2, rx: 1.8, ry: 2.1, fill: NAVY }),
            make('ellipse', { cx: 5.2, rx: 1.8, ry: 2.1, fill: NAVY })
        );
        const mouth = make('path', { stroke: NAVY, 'stroke-width': 1.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
        head.append(
            make('circle', { cx: -14.4, cy: 1.5, r: 3.2, fill: o.skin }),
            make('circle', { cx: 14.4, cy: 1.5, r: 3.2, fill: o.skin })
        );
        if (style === 'bun') head.appendChild(make('circle', { cx: 0, cy: -18, r: 7.5, fill: o.hair }));
        head.append(
            make('ellipse', { rx: 14.6, ry: 15.4, fill: o.skin }),
            make('circle', { cx: -9.5, cy: 6.5, r: 3, fill: '#e2553f', opacity: 0.2 }),
            make('circle', { cx: 9.5, cy: 6.5, r: 3, fill: '#e2553f', opacity: 0.2 })
        );
        if (o.beard) {
            head.appendChild(make('path', { d: 'M -14.4 2 Q -14.4 20 0 21.5 Q 14.4 20 14.4 2 Q 10 6 6 5 Q 0 3 -6 5 Q -10 6 -14.4 2 Z', fill: o.hair }));
        }
        head.appendChild(make('path', { d: HAIR[style], fill: o.hair }));
        if (style === 'curly') {
            for (let a = -160; a <= -20; a += 23.3) {
                const r = a * Math.PI / 180;
                head.appendChild(make('circle', { cx: 15 * Math.cos(r), cy: 15 * Math.sin(r) - 1, r: 5.6, fill: o.hair }));
            }
        }
        head.append(
            make('path', {
                d: 'M -8 -4.6 Q -5.2 -6.2 -2.6 -4.9 M 2.6 -4.9 Q 5.2 -6.2 8 -4.6', fill: 'none',
                stroke: NAVY, 'stroke-opacity': 0.55, 'stroke-width': 1.2, 'stroke-linecap': 'round'
            }),
            eyes, mouth
        );
        if (o.glasses) {
            head.appendChild(make('path', {
                d: 'M -9.7 0.5 a 4.6 4.6 0 1 0 9.2 0 a 4.6 4.6 0 1 0 -9.2 0 M 0.5 0.5 a 4.6 4.6 0 1 0 9.2 0 a 4.6 4.6 0 1 0 -9.2 0',
                fill: '#fff', 'fill-opacity': 0.35, stroke: NAVY, 'stroke-width': 1.3
            }));
        }
        g.appendChild(head);
        parent.appendChild(g);

        function limb() {
            const ag = make('g', { opacity: 0 });
            const path = make('path', { fill: 'none', stroke: o.shirt, 'stroke-width': 9, 'stroke-linecap': 'round' });
            path.style.transition = 'stroke 0.35s';
            const hand = make('circle', { r: 5.5, fill: o.skin });
            ag.append(path, hand);
            (o.armLayer || parent).appendChild(ag);
            return { g: ag, path, hand };
        }
        const arms = [limb(), limb()];

        function reach(a, to, transform, opacity) {
            if (!to) { a.g.setAttribute('opacity', 0); return; }
            const [hx, hy] = to;
            const side = hx < 0 ? -1 : 1;
            const sx = 16 * side, sy = -37;
            a.path.setAttribute('d', `M ${sx} ${sy} Q ${(sx + hx) / 2 + 9 * side} ${(sy + hy) / 2 + 14} ${hx} ${hy}`);
            a.hand.setAttribute('cx', hx);
            a.hand.setAttribute('cy', hy);
            a.g.setAttribute('transform', transform);
            a.g.setAttribute('opacity', opacity);
        }

        let mouthShown = '';
        function pose(s) {
            const t = `translate(${s.x} ${s.y}) scale(${s.scale === undefined ? 1 : s.scale})`;
            const opacity = s.opacity === undefined ? 1 : s.opacity;
            g.setAttribute('transform', t);
            g.setAttribute('opacity', opacity);
            head.setAttribute('transform', `translate(0 ${-66 + (s.bob || 0)}) rotate(${s.tilt || 0})`);

            let open = 1;
            if (s.t !== undefined) {
                const u = (((s.t + phase) % 3.7) + 3.7) % 3.7;
                if (u < 0.16) open = Math.max(0.12, Math.abs(u - 0.08) / 0.08);
            }
            eyes.setAttribute('transform', `translate(0 0.5) scale(1 ${open})`);
            const kind = s.mouth || 'smile';
            if (kind !== mouthShown) {
                mouthShown = kind;
                mouth.setAttribute('d', MOUTH[kind]);
                mouth.setAttribute('fill', kind === 'open' ? '#7a2e2e' : 'none');
            }
            reach(arms[0], s.hand, t, opacity);
            reach(arms[1], s.hand2, t, opacity);
        }

        function shirt(color) {
            body.setAttribute('fill', color);
            arms.forEach(a => a.path.setAttribute('stroke', color));
        }

        return { g, head, pose, shirt };
    }

    /** A coffee mug with steam. Origin is the bottom centre. */
    function mug(parent, color) {
        const g = make('g');
        const steam = make('g');
        steam.append(
            make('path', { class: 'f-steam', d: 'M -4 -20 q -4 -5 0 -10 q 4 -5 0 -10' }),
            make('path', { class: 'f-steam', d: 'M 4 -20 q 4 -5 0 -10 q -4 -5 0 -10' })
        );
        g.append(
            steam,
            make('path', { d: 'M 8 -13 Q 17 -13 17 -8 Q 17 -3 8 -3', fill: 'none', stroke: color, 'stroke-width': 3 }),
            make('rect', { x: -9, y: -16, width: 18, height: 16, rx: 3, fill: color }),
            make('rect', { x: -9, y: -16, width: 18, height: 4, rx: 2, fill: '#fff', opacity: 0.35 })
        );
        parent.appendChild(g);

        /** s: { rot, scale, opacity, steam (0..1), phase (seconds) } */
        function place(x, y, s = {}) {
            g.setAttribute('transform', `translate(${x} ${y}) rotate(${s.rot || 0}) scale(${s.scale === undefined ? 1 : s.scale})`);
            g.setAttribute('opacity', s.opacity === undefined ? 1 : s.opacity);
            const wave = (Math.sin((s.phase || 0) * 2.2) + 1) / 2;
            steam.setAttribute('transform', `translate(0 ${-3 * wave})`);
            steam.setAttribute('opacity', (s.steam === undefined ? 1 : s.steam) * (0.35 + 0.45 * wave));
        }

        return { g, place };
    }

    /** A two-sided coin: T (treatment, orange) at angle 0, C (control, navy) at angle pi. */
    function coin(parent, r) {
        const g = make('g', { opacity: 0 });
        const disc = make('ellipse', { rx: r, 'stroke-width': 4 });
        const rim = make('ellipse', { rx: r * 0.8, fill: 'none', stroke: '#fff', 'stroke-opacity': 0.4, 'stroke-width': 2.5 });
        const letter = make('text', { class: 'f-coin', 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-size': r * 1.05 });
        g.append(disc, rim, letter);
        parent.appendChild(g);

        function place(x, y, angle, s = {}) {
            const c = Math.cos(angle);
            const flat = Math.max(0.07, Math.abs(c));
            const heads = c >= 0;
            disc.setAttribute('ry', r * flat);
            rim.setAttribute('ry', r * 0.8 * flat);
            disc.setAttribute('fill', heads ? ORANGE : NAVY);
            disc.setAttribute('stroke', heads ? '#b85b00' : '#10162b');
            letter.textContent = heads ? 'T' : 'C';
            letter.setAttribute('transform', `scale(1 ${flat})`);
            letter.setAttribute('opacity', flat > 0.3 ? 1 : 0);
            g.setAttribute('transform', `translate(${x} ${y}) scale(${s.scale === undefined ? 1 : s.scale})`);
            g.setAttribute('opacity', s.opacity === undefined ? 1 : s.opacity);
        }

        return { g, place };
    }

    function heart(parent) {
        const g = make('g', { opacity: 0 });
        g.appendChild(make('path', { d: 'M 0 9 C -18 -4 -11 -19 0 -9 C 11 -19 18 -4 0 9 Z', fill: '#c62828' }));
        parent.appendChild(g);
        return { g, place(x, y, scale) { g.setAttribute('transform', `translate(${x} ${y}) scale(${scale})`); g.setAttribute('opacity', scale > 0 ? 1 : 0); } };
    }

    /** An open book. Origin is the bottom of the spine. */
    function book(parent, x, y) {
        const g = make('g', { transform: `translate(${x} ${y})` });
        g.append(
            make('path', { class: 'f-page', d: 'M 0 0 Q -9 -4 -18 -1 L -18 -11 Q -9 -14 0 -10 Z' }),
            make('path', { class: 'f-page', d: 'M 0 0 Q 9 -4 18 -1 L 18 -11 Q 9 -14 0 -10 Z' })
        );
        parent.appendChild(g);
        return g;
    }

    // ---- Gates: the interactive stops ----
    /**
     * A one-try question. o: { question, options: [text], correct: index,
     * feedback(choice, right), stacked }. Finishes with { choice, correct }.
     */
    function choiceGate(o) {
        return function build(div, finish) {
            function reset() {
                div.innerHTML = '';
                const q = document.createElement('p');
                q.className = 'predict-question';
                q.textContent = o.question;
                const buttons = document.createElement('div');
                buttons.className = o.stacked ? 'film-options' : 'role-buttons';
                const fb = document.createElement('p');
                fb.className = 'predict-feedback hidden';
                o.options.forEach((label, i) => {
                    const btn = document.createElement('button');
                    btn.type = 'button';
                    btn.textContent = label;
                    btn.addEventListener('click', () => {
                        buttons.querySelectorAll('button').forEach(b => { b.disabled = true; });
                        const right = i === o.correct;
                        btn.classList.add('chosen');
                        if (o.stacked) {
                            buttons.children[o.correct].classList.add('right');
                            if (!right) btn.classList.add('wrong');
                        }
                        fb.textContent = o.feedback(i, right);
                        fb.className = `predict-feedback ${right ? 'correct' : 'incorrect'}`;
                        finish({ choice: i, correct: right });
                    });
                    buttons.appendChild(btn);
                });
                div.append(q, buttons, fb);
            }
            reset();
            return { reset };
        };
    }

    /** A single button the viewer presses to carry on. o: { question, label }. */
    function buttonGate(o) {
        return function build(div, finish) {
            function reset() {
                div.innerHTML = '';
                const q = document.createElement('p');
                q.className = 'predict-question';
                q.textContent = o.question;
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'btn btn-primary';
                btn.textContent = o.label;
                btn.addEventListener('click', () => { btn.disabled = true; finish(true); });
                div.append(q, btn);
            }
            reset();
            return { reset };
        };
    }

    // ---- Player ----
    const ICONS = {
        play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4l14 8-14 8z"/></svg>',
        pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>',
        replay: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5V1L7 6l5 5V7a6 6 0 1 1-6 6H4a8 8 0 1 0 8-8z"/></svg>',
        sound: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 4V5L7 9H3z" stroke="none"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" fill="none" stroke-width="2" stroke-linecap="round"/></svg>',
        muted: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 4V5L7 9H3z" stroke="none"/><path d="M16 9.5l5 5M21 9.5l-5 5" fill="none" stroke-width="2" stroke-linecap="round"/></svg>'
    };
    const FADE = 0.8;      // seconds of cross-fade between acts

    /**
     * cfg: { el: { stage, poster, caption, play, scrub, marks, clock, chapters, panel, note, mute },
     *        width, height, label, acts, voice, onRender(time, end, ctx) }
     * act: { title, dur, captions: [[from, text, tone]], voice: [[from, text]], notes: [{ from, to, text }],
     *        gates: [{ id, t, caption, say, hold, build }], build(layer) -> { render(localTime, ctx) } }
     * "voice" is the narration, spoken by cfg.voice (FilmVoice): each line starts at its time and the
     * film keeps step with it. An act without one has its captions read out. "say" is what is spoken at a stop.
     */
    function player(cfg) {
        const el = cfg.el;
        const svg = make('svg', { class: 'player-svg', viewBox: `0 0 ${cfg.width} ${cfg.height}`, role: 'img', 'aria-label': cfg.label });
        defs(svg);
        el.stage.prepend(svg);

        const acts = cfg.acts;
        const gates = [];
        let total = 0;
        acts.forEach(act => {
            act.start = total;
            total += act.dur;
            act.layer = make('g');
            svg.appendChild(act.layer);
            act.scene = act.build(act.layer);
            (act.gates || []).forEach(g => gates.push(Object.assign({}, g, { t: act.start + g.t })));
        });
        const END = total;

        // The narration. A line that runs longer than the time before the next one slows the film down,
        // so the pictures keep step with the voice, and the film waits at the next line if it still has not finished.
        const voice = cfg.voice && cfg.voice.supported ? cfg.voice : null;
        acts.forEach(act => { act.lines = act.voice || act.captions.map(c => [c[0], c[1]]); });
        const cues = [...new Set(acts.flatMap(act => act.lines.map(l => act.start + l[0])).concat(gates.map(g => g.t)))]
            .sort((a, b) => a - b);
        const SLOWEST = 0.6;    // the film never runs slower than this for the voice
        let said = null;        // the line the voice last began
        let pace = 1;           // how fast the film runs while that line is spoken

        let time = 0;
        let playing = false;
        let lastFrame = null;
        let shownIcon = '';
        const done = gates.map(() => false);
        const results = {};

        gates.forEach((g, i) => {
            const next = gates[i + 1];
            g.until = Math.min(next ? next.t : END + 1, g.t + (g.hold || 8));
            g.div = document.createElement('div');
            g.div.className = 'gate predict hidden';
            el.panel.appendChild(g.div);
            g.ui = g.build(g.div, result => finish(i, result), () => render());
        });

        const firstOpen = () => done.indexOf(false);
        function lockedGate() {
            const g = firstOpen();
            return g !== -1 && Math.abs(time - gates[g].t) < 1e-6 ? g : null;
        }
        const fmtClock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

        const chapterButtons = acts.map((act, i) => {
            const li = document.createElement('li');
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.textContent = `${i + 1}. ${act.title}`;
            btn.addEventListener('click', () => jump(act.start));
            li.appendChild(btn);
            el.chapters.appendChild(li);
            return btn;
        });

        gates.forEach(g => {
            const mark = document.createElement('span');
            mark.style.left = `calc(8px + (100% - 16px) * ${g.t / END})`;
            el.marks.appendChild(mark);
        });
        el.scrub.max = END;

        function render() {
            const lock = lockedGate();
            const ctx = { results, locked: lock === null ? null : gates[lock].id };

            let current = 0;
            acts.forEach((act, i) => {
                const lt = time - act.start;
                if (lt >= 0) current = i;
                const last = i === acts.length - 1;
                const on = lt >= 0 && (last || lt <= act.dur + FADE);     // the last act stays up at the very end
                act.layer.setAttribute('display', on ? '' : 'none');
                if (!on) return;
                const fadeIn = i === 0 ? 1 : span(lt, 0, FADE);
                const fadeOut = last ? 1 : 1 - span(lt, act.dur, act.dur + FADE);
                act.layer.setAttribute('opacity', Math.min(fadeIn, fadeOut));
                act.scene.render(lt, ctx);
            });

            const act = acts[current];
            const lt = time - act.start;
            let cap = act.captions[0];
            act.captions.forEach(c => { if (lt >= c[0]) cap = c; });
            el.caption.textContent = lock !== null ? gates[lock].caption : cap[1];
            el.caption.className = `player-caption ${lock !== null ? '' : (cap[2] || '')}`;

            const note = (act.notes || []).find(n => lt >= n.from && lt < n.to);
            el.note.textContent = note ? note.text : '';
            el.note.classList.toggle('hidden', !note);

            el.scrub.value = time;
            el.clock.textContent = `${fmtClock(time)} / ${fmtClock(END)}`;
            const icon = playing ? 'pause' : (time >= END ? 'replay' : 'play');
            if (icon !== shownIcon) {
                el.play.innerHTML = ICONS[icon];
                el.play.setAttribute('aria-label', icon === 'pause' ? 'Pause' : (icon === 'replay' ? 'Replay' : 'Play'));
                shownIcon = icon;
            }
            el.poster.classList.toggle('hidden', playing || time > 0);
            chapterButtons.forEach((b, i) => b.classList.toggle('current', i === current));
            gates.forEach((g, i) => {
                g.div.classList.toggle('hidden', !(lock === i || (lock === null && done[i] && time >= g.t && time < g.until)));
            });
            narrate(lock, current, lt);
            if (cfg.onRender) cfg.onRender(time, END, ctx);
        }

        function narrate(lock, actIndex, lt) {
            if (!voice || voice.muted) return;
            if (!playing && lock === null) return;
            let line = null;
            if (lock === null) acts[actIndex].lines.forEach(l => { if (lt >= l[0]) line = l; });
            const text = lock !== null ? (gates[lock].say || gates[lock].caption) : (line ? line[1] : '');
            const key = lock !== null ? `stop ${lock}` : `${actIndex} ${line ? line[0] : ''}`;
            if (!text || key === said) return;
            said = key;
            const next = cues.find(c => c > time + 1e-6);
            const room = (next === undefined ? END : next) - time;
            pace = Math.max(SLOWEST, Math.min(1, room / voice.length(text)));
            voice.say(text);
        }

        function showMute() {
            if (!el.mute) return;
            const off = voice.muted;
            el.mute.innerHTML = ICONS[off ? 'muted' : 'sound'];
            el.mute.setAttribute('aria-pressed', off);
            el.mute.setAttribute('aria-label', off ? 'Turn the voiceover on' : 'Mute the voiceover');
            el.mute.title = off ? 'Voiceover off' : 'Voiceover on';
        }

        function toggleMute() {
            if (!voice) return;
            voice.setMuted(!voice.muted);
            said = null;        // turned back on, it starts with the line on screen
            showMute();
            render();
        }

        function onLock() {
            playing = false;
            const g = lockedGate();
            if (g === null) return;
            render();
            gates[g].div.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }

        function frame(now) {
            if (!playing) { lastFrame = null; return; }
            const dt = lastFrame === null ? 0 : Math.min(0.1, (now - lastFrame) / 1000);
            lastFrame = now;
            const g = firstOpen();
            const speaking = voice && voice.busy;
            let target = time + dt * (speaking ? pace : 1);
            if (speaking) {
                const cue = cues.find(c => c > time + 1e-6);
                if (cue !== undefined && target >= cue) target = Math.max(time, cue - 0.001);
            }
            if (g !== -1 && target >= gates[g].t) {
                time = gates[g].t;
                onLock();
            } else if (target >= END) {
                time = END;
                playing = false;
            } else {
                time = target;
            }
            render();
            if (playing) requestAnimationFrame(frame);
        }

        function play() {
            if (playing) return;
            playing = true;
            if (voice) voice.resume();
            lastFrame = null;
            requestAnimationFrame(frame);
            render();
        }

        function pause() {
            playing = false;
            // A recorded line picks up where it stopped. A line from the built-in voice starts again on play.
            if (voice && voice.busy && !voice.pause()) { voice.stop(); said = null; }
            render();
        }

        function nudge(g) {
            const div = gates[g].div;
            div.classList.remove('nudge');
            void div.offsetWidth;
            div.classList.add('nudge');
            div.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }

        function restart() {
            if (voice) voice.stop();
            said = null;
            time = 0;
            done.fill(false);
            Object.keys(results).forEach(k => { delete results[k]; });
            gates.forEach(g => g.ui.reset());
            play();
        }

        function toggle() {
            const g = lockedGate();
            if (g !== null) { nudge(g); return; }
            if (time >= END) { restart(); return; }
            if (playing) pause(); else play();
        }

        function seek(target) {
            if (voice) { voice.stop(); said = null; }
            const g = firstOpen();
            if (g !== -1 && target >= gates[g].t) target = gates[g].t;
            time = Math.max(0, Math.min(END, target));
            if (lockedGate() !== null) onLock();
            render();
        }

        /** Chapter buttons skip any stops that come before the chapter, so a presenter can jump ahead. */
        function jump(target) {
            gates.forEach((g, i) => { if (g.t < target) done[i] = true; });
            seek(target);
        }

        function finish(i, result) {
            results[gates[i].id] = result;
            done[i] = true;
            if (voice) voice.stop();
            el.stage.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            play();
        }

        el.scrub.addEventListener('input', e => seek(Number(e.target.value)));
        el.play.addEventListener('click', toggle);
        el.stage.addEventListener('click', toggle);
        document.addEventListener('keydown', e => {
            if (e.target.closest('input, button, a')) return;
            if (e.key === ' ') { e.preventDefault(); toggle(); }
            if (e.key === 'ArrowRight') seek(time + 2);
            if (e.key === 'ArrowLeft') seek(time - 2);
            if (e.key === 'm' || e.key === 'M') toggleMute();
        });
        if (el.mute) {
            if (voice) { el.mute.addEventListener('click', toggleMute); showMute(); }
            else el.mute.remove();      // this browser cannot speak
        }

        render();
        return {
            play, pause, seek, toggle,
            get time() { return time; },
            get end() { return END; },
            get playing() { return playing; },
            get locked() { const g = lockedGate(); return g === null ? null : gates[g].id; },
            gates
        };
    }

    return {
        NAVY, ORANGE, make, clamp01, span, lerp, ease, pop, gradient,
        node, placeNode, border, edge, styleEdge, drawEdge, cross, placeCross, dagSlide,
        person, mug, coin, heart, book,
        choiceGate, buttonGate, player
    };
})();
