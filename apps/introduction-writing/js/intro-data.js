/**
 * Writing an Introduction module: shared content.
 *
 * PARTS            the four jobs of an introduction, in funnel order
 * OPENERS          page 2: which opening sentence is strongest
 * KNOWN_FACTS      page 3: pick the three facts that make up the "what is known" paragraph
 * GAP_TYPES        page 4: the kinds of gap, and one statement of each kind to sort
 * OBJECTIVE_CHOICE page 5: pick every reasonable objective for a stated primary outcome
 * BUILD            page 6: the hypotension timing introduction, rewritten as four paragraphs
 * BUILD_ORDER      page 6: the fixed order its sentences are dealt in
 *
 * Pages 2, 3 and 5 draw on the BIHCA trial (sodium bicarbonate for in-hospital cardiac arrest,
 * JAMA 2026), paraphrased. Option lists are shown in the order written here, never shuffled, so
 * the projector matches every phone in the room.
 */

const IntroData = (() => {

    const PARTS = [
        { id: 'problem', label: 'Problem', short: 'Problem',
          job: 'Why this condition matters: how common it is and how badly patients do.' },
        { id: 'known', label: 'What is known', short: 'Known',
          job: 'Current practice and the key evidence, only what the reader needs to reach the gap.' },
        { id: 'gap', label: 'The gap', short: 'Gap',
          job: 'Exactly what is not known, and why that matters now.' },
        { id: 'objective', label: 'Objective', short: 'Objective',
          job: 'What this study set out to do, as the last thing the reader sees.' }
    ];

    // Page 2. `best` marks the strongest opener.
    const OPENERS = [
        {
            text: 'Cardiac arrest is the sudden loss of effective cardiac function, resulting in the cessation of circulation.',
            why: 'A textbook definition. Every reader of this paper already knows it, and it says nothing about why this study is needed.'
        },
        {
            text: 'Cardiac arrest is an important clinical problem that affects patients around the world.',
            why: 'True, but vague. "Important" asserts that it matters without showing it. Give the reader numbers.'
        },
        {
            best: true,
            text: 'Each year, about 300 000 patients in the US have a cardiac arrest while in the hospital, and only a quarter to a third survive to discharge.',
            why: 'Specific, quantified, and about this population. In one sentence the reader knows the problem is common and deadly.'
        }
    ];

    // Page 3. `order` marks the three facts that belong, numbered in the order they would print.
    const KNOWN_FACTS = [
        {
            order: 1,
            text: 'Sodium bicarbonate has been part of resuscitation practice for decades.',
            why: 'Current practice. It tells the reader bicarbonate is already in use, which is why the missing evidence matters.'
        },
        {
            order: 2,
            text: 'There is little direct evidence for treating in-hospital arrest; most of what we do is borrowed from out-of-hospital research.',
            why: 'The state of the evidence. The gap will build on it.'
        },
        {
            text: 'The only drugs routinely recommended, epinephrine and amiodarone or lidocaine, were tested in out-of-hospital trials.',
            why: 'A detour. It lists drugs other than bicarbonate; the point about borrowed evidence is already made without it.'
        },
        {
            text: 'Epinephrine raises coronary perfusion pressure through alpha-adrenergic vasoconstriction.',
            why: 'A detour. It explains a different drug and does not lead toward bicarbonate.'
        },
        {
            order: 3,
            text: 'Guidelines treat the two settings alike, yet they differ: in the hospital, drugs are given sooner, which could make them more effective.',
            why: 'Why the borrowed evidence may not fit. It leans straight into the gap.'
        }
    ];

    // Page 4. Each statement is paraphrased from a paper in this year's journal club folder.
    const GAP_TYPES = [
        { id: 'none', label: 'No direct evidence' },
        { id: 'conflict', label: 'Conflicting results' },
        { id: 'limited', label: 'Limited by study design' },
        { id: 'population', label: 'Wrong population' }
    ];

    const GAP_STATEMENTS = [
        {
            source: 'Ondansetron after discharge (NEJM 2025)',
            type: 'conflict',
            text: 'Of two trials that looked at ondansetron after discharge, one suggested harm and the other a modest benefit.',
            why: 'The evidence exists but points in different directions, so a larger trial can settle it.'
        },
        {
            source: 'Sodium bicarbonate in cardiac arrest (JAMA 2026)',
            type: 'none',
            text: 'Bicarbonate might counter acidosis, but it has never been tested in a clinical trial for in-hospital arrest.',
            why: 'Nobody has run the trial. The simplest and strongest kind of gap.'
        },
        {
            source: 'Amoxicillin vs placebo for strep pharyngitis (Eur J Pediatr 2024)',
            type: 'population',
            text: 'A recent systematic review drew mostly on adults and found too little evidence to draw conclusions in children.',
            why: 'The evidence comes from a different population than the one the study cares about.'
        },
        {
            source: 'Piperacillin-tazobactam vs cefepime in sepsis (JAMA Intern Med 2024)',
            type: 'limited',
            text: 'The only randomized trial measured outcomes at 14 days, had frequent crossover, and enrolled relatively low-acuity patients.',
            why: 'A study was done, but its design leaves the question open. Name the specific limits, as this does.'
        }
    ];

    // Page 5. `ok` marks the reasonable objectives.
    const OBJECTIVE_CHOICE = {
        outcome: 'Adults with in-hospital cardiac arrest were randomized to sodium bicarbonate or placebo. The primary outcome was sustained return of spontaneous circulation.',
        options: [
            {
                text: 'The objective of this study was to examine acidosis in cardiac arrest.',
                why: 'Too vague. It names no intervention and no outcome, so the reader cannot tell what will be tested.'
            },
            {
                ok: true,
                text: 'The objective of this trial was to determine whether sodium bicarbonate given during in-hospital cardiac arrest increases sustained return of spontaneous circulation.',
                why: 'Population, intervention, and the exact primary outcome in one sentence.'
            },
            {
                text: 'The objective of this trial was to show that sodium bicarbonate improves survival after cardiac arrest.',
                why: 'It assumes the answer. An objective asks whether the intervention works; setting out to show that it does builds bias into the study before it starts.'
            },
            {
                ok: true,
                text: 'We aimed to compare sodium bicarbonate with placebo during in-hospital cardiac arrest for sustained return of spontaneous circulation, and secondarily for 30-day survival.',
                why: 'Also good. It names the comparator and adds the secondary outcome after the primary one.'
            }
        ]
    };

    // Page 6. A rewrite of Makonnen N, Layng T, Hartka T. Am J Emerg Med. 2023;72:1-6, in the
    // four-paragraph format. Within a part the sentences are listed in the order they print.
    const BUILD = {
        problem: [
            {
                text: 'Hypotension is an ominous finding in the emergency department: about 1% of ED patients have non-traumatic hypotension, and 12% of them die in the hospital.',
                hint: 'How common it is and how many die. That is the burden of the problem.'
            },
            {
                text: 'Mortality rises with the severity of hypotension, and sustained hypotension predicts poor outcomes more strongly than hypoxia, tachycardia, or altered mental status.',
                hint: 'This shows how serious the problem is, which is still the opening job.'
            }
        ],
        known: [
            {
                text: 'In the ED, trauma is the most common cause of hypotension, while sepsis and cardiovascular disease lead the non-traumatic causes.',
                hint: 'What prior studies have found about causes. That is existing evidence.'
            },
            {
                text: 'Hypotension is linked to higher mortality after both blunt and penetrating trauma, and even transient hypotension triples the risk of death in septic ED patients.',
                hint: 'Prior findings in specific groups of patients: what is known.'
            },
            {
                text: 'Among ambulance patients without trauma, hypotension before hospital arrival carries a 32% mortality, possibly because it goes untreated for longer.',
                hint: 'A prior finding, and it plants the idea of untreated time that the hypothesis will use.'
            }
        ],
        gap: [
            {
                text: 'Prior studies have treated hypotension as simply present or absent; none has examined whether it matters when in the ED course it appears.',
                hint: '"None has examined" names exactly what is missing. That is the gap.'
            },
            {
                text: 'Patients who become hypotensive after arrival are already under observation, so if their risk differs from those who arrive hypotensive, monitoring and treatment could be targeted differently.',
                hint: 'This says why the missing piece matters now, which belongs with the gap.'
            }
        ],
        objective: [
            {
                text: 'The objective of this study was to compare in-hospital mortality between patients who were hypotensive on ED arrival and those who developed hypotension during their ED stay.',
                hint: '"The objective of this study was" leaves no doubt.'
            },
            {
                text: 'We hypothesized that both groups would have elevated mortality, but that hypotension on arrival would carry the higher mortality because of untreated time before arrival.',
                hint: 'A hypothesis says what the study expects to find. It belongs with the objective.'
            },
            {
                text: 'Secondary objectives were to examine how time to first hypotension and the number of hypotensive readings relate to mortality.',
                hint: 'Secondary objectives still belong to the objective paragraph.'
            }
        ]
    };

    // Page 6. The order the sentences are dealt in: the same every time, so a whole room works
    // through them together. Each entry takes that paragraph's next sentence.
    const BUILD_ORDER = [
        'known', 'problem', 'objective', 'gap', 'known',
        'problem', 'objective', 'known', 'gap', 'objective'
    ];

    return { PARTS, OPENERS, KNOWN_FACTS, GAP_TYPES, GAP_STATEMENTS, OBJECTIVE_CHOICE, BUILD, BUILD_ORDER };
})();
