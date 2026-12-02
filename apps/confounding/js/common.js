/**
 * Shared helpers for the Confounding module:
 * a seeded random number generator (so every phone and the projector
 * show the same simulated people), percent formatting, bar charts,
 * and segmented toggles.
 */

const Common = (() => {

    /** Mulberry32: small, fast, deterministic. Returns a function giving [0, 1). */
    function rng(seed) {
        let a = seed >>> 0;
        return function () {
            a = (a + 0x6D2B79F5) >>> 0;
            let t = a;
            t = Math.imul(t ^ (t >>> 15), t | 1);
            t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    }

    function pct(x, digits) {
        return `${(x * 100).toFixed(digits === undefined ? 1 : digits)}%`;
    }

    function fmt(n) {
        return n.toLocaleString('en-US');
    }

    /**
     * Bar panels.
     *   panels: [{ title, rows: [{ label, cls, num, den }], summary }]
     *   opts.max: proportion that fills the whole track (default 0.4)
     */
    function renderBars(container, panels, opts) {
        const max = (opts && opts.max) || 0.4;
        container.innerHTML = '';
        const row = document.createElement('div');
        row.className = `bar-panel-row${panels.length > 1 ? ' two' : ''}`;

        const fills = [];
        panels.forEach(panel => {
            const box = document.createElement('div');
            box.className = 'bar-panel';

            const h = document.createElement('h3');
            h.textContent = panel.title;
            box.appendChild(h);

            panel.rows.forEach(r => {
                const p = r.num / r.den;
                const line = document.createElement('div');
                line.className = 'bar-row';
                line.innerHTML = `
                    <div class="bar-label">${r.label}</div>
                    <div class="bar-track">
                        <div class="bar-fill ${r.cls}" style="width:0"></div>
                    </div>
                    <div class="bar-value">${pct(p)}<span class="bar-count">${fmt(r.num)} of ${fmt(r.den)}</span></div>`;
                fills.push([line.querySelector('.bar-fill'), Math.min(100, (p / max) * 100)]);
                box.appendChild(line);
            });

            if (panel.summary) {
                const s = document.createElement('p');
                s.className = 'bar-summary';
                s.innerHTML = panel.summary;
                box.appendChild(s);
            }
            row.appendChild(box);
        });
        container.appendChild(row);

        requestAnimationFrame(() => requestAnimationFrame(() => {
            fills.forEach(([fill, w]) => { fill.style.width = `${w}%`; });
        }));
    }

    /**
     * Segmented toggle. buttons: [{ value, label }]. Calls onChange(value) on click
     * and once at start with the first value.
     */
    function segmented(container, buttons, onChange) {
        container.innerHTML = '';
        container.classList.add('segmented');
        container.setAttribute('role', 'group');
        const els = buttons.map(b => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.textContent = b.label;
            btn.addEventListener('click', () => select(b.value));
            container.appendChild(btn);
            return btn;
        });

        function select(value) {
            buttons.forEach((b, i) => {
                const on = b.value === value;
                els[i].classList.toggle('selected', on);
                els[i].setAttribute('aria-pressed', on ? 'true' : 'false');
            });
            onChange(value);
        }

        select(buttons[0].value);
        return { select };
    }

    return { rng, pct, fmt, renderBars, segmented };
})();
