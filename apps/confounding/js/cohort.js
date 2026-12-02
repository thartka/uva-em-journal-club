/**
 * Simulated cohort for page 4 (randomization).
 * Coffee has NO effect on death. Two confounders:
 *   - high SES (measured): more coffee, fewer deaths
 *   - undiagnosed illness (unmeasured): people who feel unwell quit coffee
 *     (the "sick quitter" effect), and they die sooner
 * Every person's death is fixed in advance, so it does not depend on
 * whether they drink coffee. Seeds are fixed so every phone matches.
 */

const Cohort = (() => {

    const N = 2000;
    const POPULATION_SEED = 2026;

    // Chance of choosing coffee, by [SES][illness]
    const P_COFFEE = { high: { well: 0.75, ill: 0.20 }, low: { well: 0.40, ill: 0.05 } };
    // Chance of dying within 10 years, by [SES][illness]
    const P_DEATH = { high: { well: 0.06, ill: 0.50 }, low: { well: 0.16, ill: 0.60 } };

    function build(rng) {
        const rand = rng(POPULATION_SEED);
        const people = [];
        for (let i = 0; i < N; i += 1) {
            const ses = rand() < 0.5 ? 'high' : 'low';
            const health = rand() < 0.15 ? 'ill' : 'well';
            people.push({
                highSes: ses === 'high',
                ill: health === 'ill',
                choosesCoffee: rand() < P_COFFEE[ses][health],
                dies: rand() < P_DEATH[ses][health]
            });
        }
        return people;
    }

    /** Coffee assignment: the person's own choice, or a coin flip for trial number k. */
    function assign(people, rng, trial) {
        if (!trial) return people.map(p => p.choosesCoffee);
        // Offset chosen so trial 1, the one the room sees first, is well balanced
        const coin = rng(7919 * (trial + 7) + 13);
        return people.map(() => coin() < 0.5);
    }

    function summarize(people, coffee) {
        const arms = { coffee: [], none: [] };
        people.forEach((p, i) => arms[coffee[i] ? 'coffee' : 'none'].push(p));

        const share = (list, key) => list.filter(p => p[key]).length / list.length;

        // Mortality standardized to the whole cohort's SES mix (adjusted for SES only)
        const sesShare = share(people, 'highSes');
        const adjusted = list => {
            const hi = list.filter(p => p.highSes);
            const lo = list.filter(p => !p.highSes);
            return sesShare * share(hi, 'dies') + (1 - sesShare) * share(lo, 'dies');
        };

        const stats = {};
        Object.entries(arms).forEach(([arm, list]) => {
            stats[arm] = {
                n: list.length,
                highSes: share(list, 'highSes'),
                ill: share(list, 'ill'),
                dies: share(list, 'dies'),
                diesAdjusted: adjusted(list)
            };
        });
        return stats;
    }

    return { N, build, assign, summarize };
})();

if (typeof module !== 'undefined') module.exports = Cohort;
