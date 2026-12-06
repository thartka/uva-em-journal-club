/**
 * Shared helpers for the Randomized Control Trials module:
 * a seeded random number generator (so every phone and the projector
 * show the same simulated people) and segmented toggles.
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

    /** Standard normal draws from a seeded generator (Box-Muller). */
    function normal(rand) {
        let u = 0;
        while (u === 0) u = rand();
        return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rand());
    }

    /**
     * Segmented toggle. buttons: [{ value, label }]. Calls onChange(value) on click
     * and once at start with the first value. select(value) switches from code.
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

    return { rng, normal, segmented };
})();
