/**
 * Static DAG diagrams drawn as inline SVG.
 * Same look as the Causality module: rounded boxes, navy arrows,
 * orange dashed curves for associations that are not causal.
 *
 * Dag.render(container, spec)
 *   spec.nodes:    [{ id, label, sub, x, y, w, h, cls }]   cls: 'shaded' | 'highlight'
 *   spec.edges:    [{ from, to, cls, label, cross, dash, noArrow }]
 *                  cls: 'faded'; dash: 'dotted' | 'dashed'; noArrow: plain line, no arrowhead
 *   spec.spurious: [{ from, to, bend }]                    dashed curve, bend > 0 bows below a left-to-right link
 */

const Dag = (() => {

    const NS = 'http://www.w3.org/2000/svg';
    let counter = 0;

    function el(name, attrs, text) {
        const node = document.createElementNS(NS, name);
        Object.entries(attrs || {}).forEach(([k, v]) => node.setAttribute(k, String(v)));
        if (text !== undefined) node.textContent = text;
        return node;
    }

    /** Point where a ray from the node's centre toward (tx, ty) leaves its box, plus padding. */
    function boxExit(node, tx, ty, pad) {
        const dx = tx - node.x;
        const dy = ty - node.y;
        const hw = node.w / 2 + pad;
        const hh = node.h / 2 + pad;
        const t = Math.min(
            dx === 0 ? Infinity : hw / Math.abs(dx),
            dy === 0 ? Infinity : hh / Math.abs(dy)
        );
        return { x: node.x + dx * t, y: node.y + dy * t };
    }

    function endpoints(a, b, pad) {
        const start = boxExit(a, b.x, b.y, pad);
        const end = boxExit(b, a.x, a.y, pad);
        return { x1: start.x, y1: start.y, x2: end.x, y2: end.y };
    }

    function render(container, spec) {
        counter += 1;
        const uid = `dag${counter}`;
        const width = spec.width || 400;
        const height = spec.height || 215;
        const nodes = Object.fromEntries(spec.nodes.map(n => [n.id, { h: 44, ...n }]));

        const svg = el('svg', {
            class: 'dag-svg',
            viewBox: `0 0 ${width} ${height}`,
            role: 'img',
            'aria-label': spec.label || 'Causal diagram'
        });

        const defs = el('defs');
        // Markers scale with stroke width; the orange one sits on a thicker
        // dotted line, so it is drawn smaller to end up the same size.
        [['n', '#232D4B', 1], ['f', '#b0b4bd', 1], ['o', '#E57200', 2.5 / 3.5]].forEach(([suffix, color, k]) => {
            const marker = el('marker', {
                id: `${uid}-${suffix}`,
                markerWidth: 9 * k, markerHeight: 9 * k, refX: 8 * k, refY: 3.5 * k, orient: 'auto'
            });
            marker.appendChild(el('polygon', { points: `0 0, ${9 * k} ${3.5 * k}, 0 ${7 * k}`, fill: color }));
            defs.appendChild(marker);
        });
        svg.appendChild(defs);

        (spec.spurious || []).forEach(link => {
            const a = nodes[link.from];
            const b = nodes[link.to];
            const { x1, y1, x2, y2 } = endpoints(a, b, 2);
            const dx = x2 - x1;
            const dy = y2 - y1;
            const dist = Math.hypot(dx, dy) || 1;
            const bend = link.bend === undefined ? 45 : link.bend;
            const cx = (x1 + x2) / 2 + (-dy / dist) * bend;
            const cy = (y1 + y2) / 2 + (dx / dist) * bend;
            svg.appendChild(el('path', { class: 'dag-spurious', d: `M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}` }));
        });

        (spec.edges || []).forEach(edge => {
            const a = nodes[edge.from];
            const b = nodes[edge.to];
            const { x1, y1, x2, y2 } = endpoints(a, b, 4);
            const faded = edge.cls === 'faded';
            const line = el('line', {
                class: `dag-edge${faded ? ' faded' : ''}${edge.dash ? ' ' + edge.dash : ''}`,
                x1, y1, x2, y2
            });
            const markerColor = faded ? 'f' : (edge.dash === 'dotted' ? 'o' : 'n');
            if (!edge.noArrow) line.setAttribute('marker-end', `url(#${uid}-${markerColor})`);
            svg.appendChild(line);

            const mx = (x1 + x2) / 2;
            const my = (y1 + y2) / 2;

            if (edge.cross) {
                const s = 11;
                svg.appendChild(el('line', { class: 'dag-cross', x1: mx - s, y1: my - s, x2: mx + s, y2: my + s }));
                svg.appendChild(el('line', { class: 'dag-cross', x1: mx - s, y1: my + s, x2: mx + s, y2: my - s }));
            }

            if (edge.label) {
                svg.appendChild(el('text', {
                    class: 'dag-edge-label', x: mx, y: my - 10, 'text-anchor': 'middle'
                }, edge.label));
            }
        });

        Object.values(nodes).forEach(n => {
            const g = el('g', { class: `dag-node${n.cls ? ' ' + n.cls : ''}`, transform: `translate(${n.x}, ${n.y})` });
            g.appendChild(el('rect', { x: -n.w / 2, y: -n.h / 2, width: n.w, height: n.h, rx: 8 }));
            // Baselines scale with box height, so taller boxes can carry bigger labels
            if (n.sub) {
                g.appendChild(el('text', { 'text-anchor': 'middle', y: -n.h * 0.08 }, n.label));
                g.appendChild(el('text', { class: 'dag-sublabel', 'text-anchor': 'middle', y: n.h * 0.3 }, n.sub));
            } else {
                g.appendChild(el('text', { 'text-anchor': 'middle', y: n.h * 0.12 }, n.label));
            }
            svg.appendChild(g);
        });

        container.innerHTML = '';
        container.appendChild(svg);
        return svg;
    }

    /**
     * For a confounder or mediator: one node on top, exposure bottom left, outcome bottom right.
     * Returns node specs with ids 'top', 'exposure' and 'outcome'.
     */
    function triangle(top, exposure, outcome) {
        return [
            { id: 'top', x: 200, y: 42, w: 150, ...top },
            { id: 'exposure', x: 82, y: 178, w: 138, ...exposure },
            { id: 'outcome', x: 318, y: 178, w: 138, ...outcome }
        ];
    }

    /**
     * For a collider, the triangle upside down: exposure top left, outcome top right,
     * and the node they both point into underneath.
     * Returns node specs with ids 'exposure', 'outcome' and 'bottom'.
     */
    function vee(bottom, exposure, outcome) {
        return [
            { id: 'exposure', x: 82, y: 37, w: 138, ...exposure },
            { id: 'outcome', x: 318, y: 37, w: 138, ...outcome },
            { id: 'bottom', x: 200, y: 173, w: 150, ...bottom }
        ];
    }

    return { render, triangle, vee };
})();
