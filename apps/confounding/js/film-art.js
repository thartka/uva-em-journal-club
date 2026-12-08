/**
 * Film art: the drawn backdrops and props for the story scenes.
 * Everything is plain SVG built in code. Anything that moves is a pure
 * function of time, like the rest of the film (see film-kit.js).
 */

const FilmArt = (() => {
    const { make, lerp, NAVY, ORANGE, gradient } = Film;
    const W = 520, H = 470;
    const WOOD = '#8a5d38';

    const rect = (x, y, w, h, fill, o) => make('rect', Object.assign({ x, y, width: w, height: h, fill }, o));
    const circle = (cx, cy, r, fill, o) => make('circle', Object.assign({ cx, cy, r, fill }, o));
    const path = (d, fill, o) => make('path', Object.assign({ d, fill: fill || 'none' }, o));
    const line = (x1, y1, x2, y2, stroke, width, o) => make('line', Object.assign(
        { x1, y1, x2, y2, stroke, 'stroke-width': width, 'stroke-linecap': 'round' }, o));

    function cloud(parent, scale) {
        const g = make('g', { opacity: 0.92 });
        g.append(
            make('ellipse', { cx: 0, cy: 0, rx: 26, ry: 11, fill: '#fff' }),
            make('ellipse', { cx: -14, cy: -8, rx: 13, ry: 10, fill: '#fff' }),
            make('ellipse', { cx: 6, cy: -11, rx: 16, ry: 13, fill: '#fff' })
        );
        parent.appendChild(g);
        return { place(x, y) { g.setAttribute('transform', `translate(${x} ${y}) scale(${scale})`); } };
    }

    /** A potted plant. Origin is the bottom centre of the pot. */
    function plant(parent, x, y, s) {
        const g = make('g', { transform: `translate(${x} ${y}) scale(${s})` });
        g.append(
            path('M 0 -10 Q -16 -22 -14 -36 Q -4 -28 0 -10 Z', '#4c9a7b'),
            path('M 0 -10 Q 16 -20 16 -34 Q 5 -27 0 -10 Z', '#3f8468'),
            path('M 0 -10 Q -3 -30 2 -44 Q 8 -30 0 -10 Z', '#5aad8b'),
            path('M -9 -12 L 9 -12 L 7 0 L -7 0 Z', '#c97b4a')
        );
        parent.appendChild(g);
    }

    // =====================================================================
    // The cafe: a window onto the street, a chalkboard, shelves, a counter
    // =====================================================================
    /** saucers: x positions on the counter. Returns { back, front, render(t) }. */
    function cafe(saucers) {
        const back = make('g'), front = make('g');
        const defs = make('defs');
        back.appendChild(defs);
        const wall = gradient(defs, 'fa-cafe-wall', [[0, '#fdf2e1'], [1, '#f4dcbc']]);
        const sky = gradient(defs, 'fa-cafe-sky', [[0, '#b9defa'], [1, '#fdf1cf']]);
        const glow = gradient(defs, 'fa-warm-glow', [[0, '#ffe39a', 0.85], [1, '#ffe39a', 0]], { radial: true });
        const wood = gradient(defs, 'fa-cafe-wood', [[0, '#dcb07e'], [1, '#b98650']]);
        const pane = make('clipPath', { id: 'fa-cafe-pane' });
        pane.appendChild(rect(24, 46, 120, 156, '#000', { rx: 3 }));
        defs.appendChild(pane);

        back.append(
            rect(0, 0, W, H, wall),
            rect(0, 252, W, 112, '#ecd0a8'),
            line(0, 252, W, 252, '#dcb98a', 3)
        );

        // Window
        const view = make('g', { 'clip-path': 'url(#fa-cafe-pane)' });
        view.append(
            rect(24, 46, 120, 156, sky),
            circle(112, 82, 40, glow),
            circle(112, 82, 13, '#ffd257'),
            rect(24, 150, 30, 52, '#a9bdd4'), rect(50, 126, 30, 76, '#93abc7'),
            rect(84, 158, 28, 44, '#b3c5d9'), rect(108, 138, 36, 64, '#8fa6c2')
        );
        [[56, 134], [68, 134], [56, 150], [68, 150], [116, 148], [130, 148], [116, 164], [130, 164]].forEach(([x, y]) => {
            view.appendChild(rect(x, y, 6, 8, '#fdf1cf', { opacity: 0.8 }));
        });
        const drift = cloud(view, 0.6);
        back.append(
            view,
            rect(20, 42, 128, 164, 'none', { rx: 5, stroke: WOOD, 'stroke-width': 6 }),
            line(84, 46, 84, 202, WOOD, 4), line(24, 124, 144, 124, WOOD, 4),
            rect(12, 204, 144, 10, '#9a6a41', { rx: 3 }),
            path('M 30 214 L 138 214 L 336 362 L 112 362 Z', '#fff6d2', { opacity: 0.32 })
        );

        // Chalkboard
        back.append(
            line(214, 22, 260, 5, NAVY, 1.5), line(306, 22, 260, 5, NAVY, 1.5), circle(260, 5, 3, NAVY),
            rect(198, 22, 124, 88, WOOD, { rx: 6 }),
            rect(205, 29, 110, 74, '#2c3650', { rx: 3 }),
            make('text', { class: 'f-sign', x: 260, y: 56, 'text-anchor': 'middle' }, 'COFFEE'),
            line(222, 70, 268, 70, '#8f97ad', 3), line(222, 82, 256, 82, '#8f97ad', 3), line(222, 94, 262, 94, '#8f97ad', 3),
            path('M 281 78 h 18 v 7 q 0 8 -9 8 q -9 0 -9 -8 z M 299 80 q 7 0 7 4 q 0 4 -7 4', 'none',
                { stroke: '#fff', 'stroke-width': 2, 'stroke-linejoin': 'round' }),
            path('M 286 73 q -3 -3 0 -6 M 294 73 q -3 -3 0 -6', 'none', { stroke: '#fff', 'stroke-width': 1.5, 'stroke-linecap': 'round' })
        );

        // Shelves: cups above, coffee bags and a plant below
        [98, 170].forEach(y => back.append(rect(366, y, 134, 7, '#9a6a41', { rx: 2 }), rect(366, y + 7, 134, 3, '#000', { opacity: 0.12 })));
        [ORANGE, '#5b7bb5', '#a05fa8', '#4c9a7b'].forEach((color, i) => {
            const x = 376 + 26 * i;
            back.append(
                path(`M ${x + 16} 86 q 7 0 7 4.5 q 0 4.5 -7 4.5`, 'none', { stroke: color, 'stroke-width': 2.5 }),
                rect(x, 82, 17, 16, color, { rx: 3 })
            );
        });
        back.append(rect(482, 74, 14, 24, '#e9d3a7', { rx: 3 }), rect(481, 70, 16, 6, WOOD, { rx: 2 }));
        [[374, '#7a4b2a'], [402, '#a0522d'], [430, '#5c4033']].forEach(([x, color]) => back.append(
            path(`M ${x} 170 L ${x} 142 L ${x + 4} 136 L ${x + 18} 136 L ${x + 22} 142 L ${x + 22} 170 Z`, color),
            rect(x + 5, 150, 12, 9, '#f6e7cf', { rx: 1.5 })
        ));
        plant(back, 478, 170, 0.8);

        // Pendant lamps
        [172, 344].forEach(x => {
            const halo = circle(x, 98, 64, glow);
            back.append(
                halo, line(x, 0, x, 60, NAVY, 2),
                path(`M ${x - 22} 86 Q ${x - 20} 58 ${x} 58 Q ${x + 20} 58 ${x + 22} 86 Z`, NAVY),
                circle(x, 87, 6, '#ffe08a')
            );
        });

        // Counter
        front.append(
            rect(0, 362, W, 38, wood),
            rect(0, 362, W, 4, '#fff', { opacity: 0.35 }),
            rect(0, 398, W, 72, '#96673f'),
            rect(0, 398, W, 11, '#000', { opacity: 0.16 })
        );
        for (let x = 52; x < W; x += 104) front.appendChild(line(x, 414, x, H, '#000', 2, { opacity: 0.12 }));
        (saucers || []).forEach(x => front.append(
            make('ellipse', { cx: x, cy: 391, rx: 29, ry: 6, fill: '#000', opacity: 0.12 }),
            make('ellipse', { cx: x, cy: 388, rx: 27, ry: 6, fill: '#fffaf2' })
        ));
        front.append(
            line(42, 366, 40, 334, '#4c9a7b', 2.5),
            circle(40, 329, 8, ORANGE), circle(40, 329, 3.5, '#ffd257'),
            path('M 33 386 L 35 362 L 49 362 L 51 386 Z', '#5b7bb5'),
            make('ellipse', { cx: 494, cy: 388, rx: 24, ry: 5, fill: '#fffaf2' }),
            path('M 478 384 Q 482 370 494 370 Q 506 370 510 384 Q 502 378 494 379 Q 486 378 478 384 Z', '#d9a05b'),
            path('M 487 373 L 489 379 M 494 371 L 494 378 M 501 373 L 499 379', 'none',
                { stroke: '#b97c3a', 'stroke-width': 1.5, 'stroke-linecap': 'round' })
        );

        function render(t) {
            drift.place(20 + ((t * 6 + 40) % 170), 72);
        }

        return { back, front, render };
    }

    // =====================================================================
    // The library: bookcases, a night window, desks with lamps
    // =====================================================================
    function bookcase(parent, x, y, w, h, seed) {
        const rand = Common.rng(seed);
        const COLORS = ['#c25e5e', '#5b7bb5', '#4c9a7b', '#d98b3a', '#a05fa8', '#e0c56e', '#6d7f9c', '#efe9dc'];
        parent.append(rect(x, y, w, h, '#7b5a3c', { rx: 4 }), rect(x + 6, y + 6, w - 12, h - 12, '#5a412b'));
        const rows = 4, rowH = (h - 12) / rows;
        for (let r = 0; r < rows; r++) {
            const base = y + 6 + rowH * (r + 1) - 5;
            let bx = x + 9;
            while (bx < x + w - 20) {
                const bw = 7 + Math.floor(rand() * 7);
                const bh = (rowH - 12) * (0.62 + 0.36 * rand());
                const color = COLORS[Math.floor(rand() * COLORS.length)];
                if (rand() < 0.12) { bx += bw + 4; continue; }      // a gap on the shelf
                parent.appendChild(rect(bx, base - bh, bw, bh, color, { rx: 1 }));
                bx += bw + 1;
            }
            parent.appendChild(rect(x + 6, base, w - 12, 5, '#8c6846'));
        }
    }

    /** Returns { back, veil, render(t) }. The veil whitens the wall so boxes read clearly over it. */
    function library() {
        const back = make('g');
        const defs = make('defs');
        back.appendChild(defs);
        const wall = gradient(defs, 'fa-lib-wall', [[0, '#eef3f9'], [1, '#dde7f2']]);
        const night = gradient(defs, 'fa-lib-night', [[0, '#1d2a52'], [1, '#6377ad']]);
        const moonGlow = gradient(defs, 'fa-moon-glow', [[0, '#fff6cf', 0.7], [1, '#fff6cf', 0]], { radial: true });
        const ARCH = 'M 196 238 L 196 98 A 64 64 0 0 1 324 98 L 324 238 Z';
        const arch = make('clipPath', { id: 'fa-lib-arch' });
        arch.appendChild(path(ARCH, '#000'));
        defs.appendChild(arch);

        back.append(rect(0, 0, W, H, wall), rect(0, 426, W, 44, '#cdd8e5'), line(0, 426, W, 426, '#b9c6d6', 3));
        bookcase(back, 12, 22, 138, 232, 11);
        bookcase(back, 370, 22, 138, 232, 23);

        // Night window
        const view = make('g', { 'clip-path': 'url(#fa-lib-arch)' });
        view.append(rect(190, 30, 140, 212, night), circle(288, 92, 38, moonGlow), circle(288, 92, 14, '#fdf3c8'));
        const stars = [[214, 78], [236, 122], [248, 62], [306, 150], [222, 170], [272, 180], [302, 56], [240, 196]].map(([x, y]) => {
            const s = circle(x, y, 1.7, '#fff');
            view.appendChild(s);
            return s;
        });
        view.appendChild(path('M 196 238 L 196 214 Q 214 198 232 214 L 232 206 L 252 206 L 252 218 Q 274 200 296 216 L 296 208 L 324 208 L 324 238 Z', '#16213f', { opacity: 0.85 }));
        back.append(
            view,
            path(ARCH, 'none', { stroke: '#fff', 'stroke-width': 8, 'stroke-linejoin': 'round' }),
            line(260, 36, 260, 238, '#fff', 4), line(196, 150, 324, 150, '#fff', 4),
            rect(186, 236, 148, 10, '#fff', { rx: 3 }), rect(186, 246, 148, 3, '#000', { opacity: 0.1 })
        );

        // Clock and a framed certificate
        const minute = line(348, 64, 348, 51, NAVY, 2.5);
        back.append(
            circle(348, 64, 17, '#fff', { stroke: NAVY, 'stroke-width': 3 }),
            line(348, 64, 356, 68, NAVY, 3), minute, circle(348, 64, 2.5, ORANGE),
            rect(158, 46, 30, 38, '#fff', { stroke: '#7b5a3c', 'stroke-width': 3, rx: 2 }),
            line(165, 57, 181, 57, '#b9c6d6', 2), line(165, 64, 181, 64, '#b9c6d6', 2), circle(173, 75, 3.5, ORANGE)
        );

        const veil = rect(0, 0, W, 264, '#fff', { opacity: 0 });
        back.appendChild(veil);

        function render(t) {
            minute.setAttribute('transform', `rotate(${t * 36} 348 64)`);
            stars.forEach((s, i) => s.setAttribute('opacity', 0.55 + 0.45 * Math.sin(t * 2.4 + i * 1.9)));
        }

        return { back, veil, render };
    }

    /** A desk seen from the front. y is where the student's torso ends. */
    function desk(parent, x, y) {
        parent.append(
            rect(x - 40, y, 80, 62, '#b48a5c'),
            rect(x - 40, y, 80, 9, '#000', { opacity: 0.13 }),
            rect(x - 46, y - 10, 92, 14, '#dcbd90', { rx: 4 }),
            rect(x - 46, y - 10, 92, 3, '#fff', { opacity: 0.4, rx: 1.5 })
        );
    }

    /** A small lamp on the right corner of a desk, lighting the book. */
    function deskLamp(parent, x, y) {
        parent.append(
            path(`M ${x + 39} ${y - 41} L ${x + 21} ${y - 43} L ${x - 8} ${y - 10} L ${x + 45} ${y - 10} Z`, '#ffe39a', { opacity: 0.26 }),
            make('ellipse', { cx: x + 37, cy: y - 10, rx: 8, ry: 2.5, fill: NAVY }),
            path(`M ${x + 37} ${y - 11} L ${x + 40} ${y - 40}`, 'none', { stroke: NAVY, 'stroke-width': 2.5, 'stroke-linecap': 'round' }),
            path(`M ${x + 43} ${y - 39} Q ${x + 33} ${y - 56} ${x + 19} ${y - 43} Z`, NAVY),
            circle(x + 31, y - 42, 3, '#ffe08a')
        );
    }

    // =====================================================================
    // At sea: a sky, moving water, a ship, and the view from its deck
    // =====================================================================
    /** Sky with a turning sun, drifting clouds and two birds. Returns render(t). */
    function sky(parent, defs, key, height) {
        const fill = gradient(defs, `fa-${key}-sky`, [[0, '#8fd0f2'], [1, '#e9f6fb']]);
        const sunGlow = gradient(defs, `fa-${key}-sun`, [[0, '#fff3b0', 0.9], [1, '#fff3b0', 0]], { radial: true });
        parent.append(rect(0, 0, W, height, fill), circle(440, 66, 76, sunGlow));
        const rays = make('g');
        for (let i = 0; i < 12; i++) {
            const a = i * Math.PI / 6;
            rays.appendChild(line(440 + 35 * Math.cos(a), 66 + 35 * Math.sin(a), 440 + 47 * Math.cos(a), 66 + 47 * Math.sin(a), '#ffd257', 4));
        }
        parent.append(rays, circle(440, 66, 27, '#ffd257'));
        const clouds = [[cloud(parent, 1), 60, 58, 7], [cloud(parent, 0.7), 250, 36, 4], [cloud(parent, 0.85), 400, 128, 5.5]];
        const birds = [0, 1].map(() => {
            const b = path('M -6 0 Q -3 -4 0 0 Q 3 -4 6 0', 'none', { stroke: NAVY, 'stroke-width': 1.5, 'stroke-linecap': 'round', opacity: 0.55 });
            parent.appendChild(b);
            return b;
        });
        return t => {
            rays.setAttribute('transform', `rotate(${t * 6} 440 66)`);
            clouds.forEach(([c, x, y, speed]) => c.place(((x + t * speed) % (W + 120)) - 60, y));
            birds.forEach((b, i) => {
                const x = ((180 + i * 46 + t * 14) % (W + 60)) - 30;
                b.setAttribute('transform', `translate(${x} ${96 + i * 14 + 5 * Math.sin(t * 1.3 + i)}) scale(${1 + 0.12 * Math.sin(t * 9 + i)} ${1 - 0.3 * Math.sin(t * 9 + i)})`);
            });
        };
    }

    /** A band of water whose top edge is a travelling wave. Returns render(t). */
    function wave(parent, y, amp, len, fill, speed) {
        let d = `M ${-2 * len} ${y}`;
        for (let x = -2 * len; x < W + 2 * len; x += len) d += ` q ${len / 4} ${-amp} ${len / 2} 0 t ${len / 2} 0`;
        d += ` L ${W + 2 * len} ${H} L ${-2 * len} ${H} Z`;
        const el = path(d, fill);
        parent.appendChild(el);
        return t => el.setAttribute('transform', `translate(${(((t * speed) % len) + len) % len - len} 0)`);
    }

    /** A three-masted ship on a rolling sea. Returns { back, render(t) }. */
    function voyage() {
        const back = make('g');
        const defs = make('defs');
        back.appendChild(defs);
        const moving = [sky(back, defs, 'sea', 300)];
        moving.push(wave(back, 262, 5, 90, '#7dbde4', 10), wave(back, 278, 6, 110, '#5aa6d6', -14));

        const ship = make('g');
        back.appendChild(ship);
        const MAST = '#5a412b';
        const sail = (m, y, w, h) => ship.appendChild(path(
            `M ${m - w} ${y} Q ${m} ${y + 7} ${m + w} ${y} L ${m + w * 1.12} ${y + h} Q ${m} ${y + h + 10} ${m - w * 1.12} ${y + h} Z`,
            '#f6efdd', { stroke: '#d9cfb6', 'stroke-width': 1.5 }));
        ship.append(
            line(-72, -6, -72, -152, MAST, 5), line(0, -6, 0, -210, MAST, 6), line(68, -6, 68, -162, MAST, 5),
            line(126, -12, 184, -42, MAST, 4),
            path('M 180 -40 L 70 -158 L 86 -30 Z', '#efe6cf', { stroke: '#d9cfb6', 'stroke-width': 1.5 }),
            path('M 0 -210 L 28 -203 L 0 -196 Z', '#c62828')
        );
        sail(-72, -144, 22, 30); sail(-72, -106, 30, 44);
        sail(0, -188, 22, 30); sail(0, -150, 31, 40); sail(0, -102, 40, 52);
        sail(68, -154, 22, 32); sail(68, -114, 30, 48);
        ship.append(
            path('M -122 -10 L -128 -40 L -84 -40 L -84 -8 Z', '#8a5d38'),
            rect(-119, -32, 9, 9, '#ffe9a8'), rect(-104, -32, 9, 9, '#ffe9a8'),
            path('M -122 -10 L -106 44 Q -102 54 -90 54 L 84 54 Q 104 54 116 32 L 136 -14 L 96 -8 L -84 -8 Z', '#7b5234'),
            path('M -121 -6 L 133 -9 L 127 6 L -117 9 Z', '#e3c45a'),
            path('M -110 30 L -106 44 Q -102 54 -90 54 L 84 54 Q 104 54 116 32 L 118 28 Z', '#5d3d27')
        );
        for (let x = -100; x <= 100; x += 25) ship.appendChild(rect(x, -3, 8, 7, '#3a2a1c'));

        moving.push(wave(back, 322, 7, 120, '#3f8fc4', 18), wave(back, 358, 8, 150, '#2f79b0', -22), wave(back, 404, 9, 170, '#256a9f', 26));

        function render(t) {
            moving.forEach(m => m(t));
            ship.setAttribute('transform', `translate(250 ${278 + 4 * Math.sin(t * 1.4)}) rotate(${2 * Math.sin(t * 1.1)})`);
        }

        return { back, render };
    }

    /** The view across the deck: sky and sea beyond the rail, a mast, planks underfoot. */
    function deck() {
        const back = make('g');
        const defs = make('defs');
        back.appendChild(defs);
        const planks = gradient(defs, 'fa-deck-planks', [[0, '#dcb587'], [1, '#b98b59']]);
        const moving = [sky(back, defs, 'deck', 240)];
        moving.push(wave(back, 196, 3, 70, '#5aa6d6', 8), wave(back, 216, 4, 90, '#3f8fc4', -11));

        // Sail, rigging and mast
        back.append(
            path('M 330 0 L 520 0 L 520 112 Q 440 142 342 100 Z', '#f6efdd', { stroke: '#d9cfb6', 'stroke-width': 2 }),
            line(421, 30, 300, 236, '#5a412b', 2), line(421, 30, 520, 190, '#5a412b', 2),
            rect(410, 0, 22, 300, '#7b5234'), rect(426, 0, 6, 300, '#000', { opacity: 0.15 })
        );
        // Rail
        for (let x = 10; x < W; x += 26) back.appendChild(rect(x, 242, 6, 44, '#7b5234'));
        back.append(rect(0, 232, W, 10, WOOD, { rx: 3 }), rect(0, 284, W, 8, WOOD));
        // Planks
        back.append(rect(0, 290, W, 180, planks), rect(0, 290, W, 8, '#000', { opacity: 0.14 }));
        for (let y = 318; y < H; y += 28) back.appendChild(line(0, y, W, y, '#000', 1.5, { opacity: 0.12 }));
        [[90, 290], [300, 318], [180, 346], [440, 346], [60, 374], [350, 402], [220, 430]].forEach(([x, y]) => {
            back.appendChild(line(x, y, x, y + 28, '#000', 1.5, { opacity: 0.12 }));
        });
        back.appendChild(rect(403, 290, 36, 13, '#5a412b', { rx: 3 }));

        return { back, render(t) { moving.forEach(m => m(t)); } };
    }

    // =====================================================================
    // Props
    // =====================================================================
    /** An open palm on a forearm, reaching up from below. Origin is the top of the palm. */
    function tossHand(parent, skin, sleeve) {
        const g = make('g');
        g.append(
            rect(-17, 16, 34, 260, sleeve, { rx: 8 }),
            rect(-20, 16, 40, 15, '#fff', { rx: 5 }),
            make('ellipse', { cx: -40, cy: 6, rx: 11, ry: 7, fill: skin, transform: 'rotate(-32 -40 6)' }),
            make('ellipse', { cx: 0, cy: 12, rx: 46, ry: 13, fill: skin }),
            path('M -22 13 q 22 7 44 0', 'none', { stroke: '#000', 'stroke-opacity': 0.14, 'stroke-width': 2, 'stroke-linecap': 'round' })
        );
        parent.appendChild(g);
        return {
            place(x, y, opacity) {
                g.setAttribute('transform', `translate(${x} ${y})`);
                g.setAttribute('opacity', opacity);
            }
        };
    }

    /** A pair of scales. Origin is the pivot. Add things to left and right; they hang level. */
    function balance(parent, x, y) {
        const L = 62;
        const g = make('g', { opacity: 0 });
        const beam = line(-L, 0, L, 0, NAVY, 6);
        const pans = [-1, 1].map(side => {
            const pan = make('g');
            pan.append(
                line(0, 0, -30, 56, NAVY, 1.5), line(0, 0, 30, 56, NAVY, 1.5),
                path('M -38 56 L 38 56 Q 30 76 0 76 Q -30 76 -38 56 Z', '#c9cdd6', { stroke: NAVY, 'stroke-width': 2.5, 'stroke-linejoin': 'round' })
            );
            return { side, g: pan };
        });
        g.append(
            path('M -34 192 Q -34 180 -5 178 L -5 0 L 5 0 L 5 178 Q 34 180 34 192 Z', '#8f98ad'),
            beam, pans[0].g, pans[1].g,
            circle(0, 0, 9, ORANGE, { stroke: NAVY, 'stroke-width': 2.5 })
        );
        parent.appendChild(g);

        /** angle in degrees: positive tips the right side down. */
        function place(angle, scale, opacity) {
            g.setAttribute('transform', `translate(${x} ${y}) scale(${scale})`);
            g.setAttribute('opacity', opacity);
            beam.setAttribute('transform', `rotate(${angle})`);
            const a = angle * Math.PI / 180;
            pans.forEach(p => p.g.setAttribute('transform', `translate(${p.side * L * Math.cos(a)} ${p.side * L * Math.sin(a)})`));
        }

        return { left: pans[0].g, right: pans[1].g, place };
    }

    /** A gold medal on a ribbon, with rays behind it. rays and hang are separate so a crowd can stand between. */
    function medal(x, y) {
        const rays = make('g', { opacity: 0 });
        const spin = make('g');
        for (let i = 0; i < 14; i++) {
            spin.appendChild(path('M 0 0 L -14 -190 L 14 -190 Z', '#ffe27a', { opacity: 0.6, transform: `rotate(${i * 360 / 14})` }));
        }
        const STAR = 'M 0 -8 Q 1.5 -1.5 8 0 Q 1.5 1.5 0 8 Q -1.5 1.5 -8 0 Q -1.5 -1.5 0 -8 Z';
        const twinkles = [[-78, -38], [76, -28], [-62, 46], [68, 52], [-4, -74]].map(([dx, dy]) => {
            const s = path(STAR, '#fff', { stroke: '#f2c230', 'stroke-width': 1 });
            s.dataset.at = `${dx} ${dy}`;
            return s;
        });
        rays.append(spin, ...twinkles);

        const hang = make('g', { opacity: 0 });
        const gold = gradient(hang, 'fa-gold', [[0, '#ffeb99'], [0.55, '#f2c230'], [1, '#d99a17']]);
        const points = [];
        for (let i = 0; i < 10; i++) {
            const r = i % 2 ? 4.2 : 10, a = -Math.PI / 2 + i * Math.PI / 5;
            points.push(`${(r * Math.cos(a)).toFixed(2)},${(180 + r * Math.sin(a)).toFixed(2)}`);
        }
        hang.append(
            path('M -32 0 L -12 0 L 11 160 L -9 160 Z', ORANGE),
            path('M 32 0 L 12 0 L -11 160 L 9 160 Z', NAVY),
            circle(0, 200, 48, gold, { stroke: '#b9820d', 'stroke-width': 4 }),
            circle(0, 200, 39, 'none', { stroke: '#fff', 'stroke-width': 2, 'stroke-opacity': 0.65 }),
            make('polygon', { points: points.join(' '), fill: '#7a5200' }),
            make('text', { class: 'f-medal', x: 0, y: 219, 'text-anchor': 'middle' }, 'RCT')
        );

        /** drop: 0 (above the stage) to 1 (hanging). swing in degrees. shine: 0..1 for the rays. t: seconds. */
        function place(drop, swing, shine, t) {
            hang.setAttribute('transform', `translate(${x} ${lerp(y - 480, y - 200, drop)}) rotate(${swing})`);
            hang.setAttribute('opacity', drop > 0 ? 1 : 0);
            rays.setAttribute('transform', `translate(${x} ${y})`);
            rays.setAttribute('opacity', shine);
            spin.setAttribute('transform', `rotate(${t * 10}) scale(${lerp(0.5, 1, shine)})`);
            twinkles.forEach((s, i) => {
                s.setAttribute('transform', `translate(${s.dataset.at}) scale(${0.7 + 0.9 * Math.abs(Math.sin(t * 2.6 + i * 1.3))})`);
            });
        }

        return { rays, hang, place };
    }

    /** Confetti that rains in from the top. render(t, opacity) with t in seconds since it started. */
    function confetti(parent, n, seed) {
        const rand = Common.rng(seed);
        const COLORS = [ORANGE, NAVY, '#f2c230', '#5b7bb5', '#e85d75'];
        const g = make('g', { opacity: 0 });
        parent.appendChild(g);
        const bits = Array.from({ length: n }, (_, i) => {
            const el = rect(-4, -2.5, 8, 5, COLORS[i % COLORS.length], { rx: 1 });
            g.appendChild(el);
            return { el, x: rand() * W, phase: rand(), speed: 70 + 70 * rand(), spin: 150 + 250 * rand(), sway: 8 + 14 * rand() };
        });

        function render(t, opacity) {
            g.setAttribute('opacity', opacity);
            if (opacity <= 0) return;
            bits.forEach(b => {
                const fallen = b.speed * t - b.phase * (H + 60);
                const y = fallen < 0 ? fallen - 30 : (fallen % (H + 60)) - 30;
                const x = b.x + b.sway * Math.sin(t * 2 + b.phase * 9);
                b.el.setAttribute('transform', `translate(${x} ${y}) rotate(${b.spin * t + b.phase * 360})`);
            });
        }

        return { render };
    }

    return { cafe, library, desk, deskLamp, voyage, deck, tossHand, balance, medal, confetti };
})();
