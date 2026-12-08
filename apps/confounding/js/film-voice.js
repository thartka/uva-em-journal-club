/**
 * The film's narrator. Each line of narration has a recorded clip, listed in
 * audio/clips.js (made by tools/make-narration.py). A line with no clip is
 * spoken by the browser's built-in voice instead. The player hands over one
 * line at a time and asks whether it is still being said, so the film can
 * keep step with it.
 */
const FilmVoice = (function () {
    const CLIPS = (window.FilmClips && window.FilmClips.clips) || {};
    const DIR = 'audio/';
    const player = Object.keys(CLIPS).length && typeof Audio === 'function' ? new Audio() : null;
    const synth = window.speechSynthesis;
    const canSpeak = !!synth && typeof SpeechSynthesisUtterance === 'function';
    const supported = !!player || canSpeak;

    const STORE = 'film-voice-muted';
    const GAP = 120;            // ms before a line starts, so dragging the scrubber does not stutter
    const START_BY = 1500;      // ms: a line that has not started by then is not going to
    const SILENCE = 'data:audio/wav;base64,UklGRnQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YVAAAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA==';       // a hundredth of a second of nothing
    // Built-in voices that sound natural, best first. Any English voice will do otherwise.
    const PREFER = [/Ava.*natural/i, /Andrew.*natural/i, /Emma.*natural/i, /Aria.*natural/i, /Jenny.*natural/i, /natural/i, /Google US English/i, /Samantha/i];
    const isEnglish = v => /^en([-_]|$)/i.test(v.lang);
    const isUS = v => /^en[-_]US/i.test(v.lang);

    let muted = false;
    try { muted = localStorage.getItem(STORE) === '1'; } catch (e) { /* storage is off: start with the sound on */ }
    let line = null;            // the line being said
    let unlocked = false;

    /** Roughly how many seconds a line takes to say. */
    function length(text) {
        const clip = player && CLIPS[text];
        return clip ? clip.secs + 0.2 : 0.3 + text.length / 12;
    }

    function stop() {
        if (!line) return;
        clearTimeout(line.timer);
        line = null;
        if (player) player.pause();
        if (canSpeak) synth.cancel();
    }

    function playClip(mine, clip) {
        mine.clip = true;
        player.onplaying = () => { mine.started = true; };
        player.onended = player.onerror = () => { mine.ended = true; };
        player.src = DIR + clip.file;
        const begun = player.play();
        if (begun) begun.catch(() => { mine.ended = true; });       // blocked or interrupted: the film carries on
    }

    function pickVoice() {
        const english = synth.getVoices().filter(isEnglish);
        for (const want of PREFER) {
            const named = english.filter(v => want.test(v.name));
            if (named.length) return named.find(isUS) || named[0];
        }
        return english.find(isUS) || english[0] || null;
    }

    function speak(mine, text) {
        const utter = new SpeechSynthesisUtterance(text);
        const voice = pickVoice();
        if (voice) utter.voice = voice;
        utter.lang = voice ? voice.lang : 'en-US';
        utter.onstart = () => { mine.started = true; };
        utter.onend = utter.onerror = () => { mine.ended = true; };
        mine.utter = utter;     // kept, or some browsers drop the line before it ends
        synth.speak(utter);
    }

    function say(text) {
        if (!supported) return;
        stop();
        if (muted || !text) return;
        const clip = player && CLIPS[text];
        if (!clip && !canSpeak) return;
        const asked = performance.now() + GAP;
        // "until" is longer than the line should need: the film never waits past it
        const mine = { started: false, ended: false, asked, until: asked + 2500 + 1000 * length(text) };
        mine.timer = setTimeout(() => (clip ? playClip(mine, clip) : speak(mine, text)), GAP);
        line = mine;
    }

    /** Holds a recorded line where it is. False for a line that cannot be held (the built-in voice). */
    function pause() {
        if (!line || line.ended || !line.clip || !line.started) return false;
        player.pause();
        line.pausedAt = performance.now();
        return true;
    }

    function resume() {
        const mine = line;
        if (!mine || !mine.pausedAt) return;
        mine.until += performance.now() - mine.pausedAt;
        mine.pausedAt = 0;
        const begun = player.play();
        if (begun) begun.catch(() => { mine.ended = true; });
    }

    function setMuted(value) {
        muted = !!value;
        try { localStorage.setItem(STORE, muted ? '1' : '0'); } catch (e) { /* not remembered, still works */ }
        if (muted) stop();
    }

    // Phones only let a page make sound after a tap, so the first tap or key plays a moment of silence.
    // It also starts fetching the clips, in film order, so each is ready when its line comes.
    function unlock() {
        if (unlocked) return;
        unlocked = true;
        if (player) {
            player.src = SILENCE;
            const begun = player.play();
            if (begun) begun.catch(() => {});
            const files = Object.values(CLIPS).map(c => c.file);
            (function fetchNext(i) {
                if (i >= files.length) return;
                fetch(DIR + files[i]).then(r => r.blob()).catch(() => {}).then(() => fetchNext(i + 1));
            })(0);
        }
        if (canSpeak) {
            const quiet = new SpeechSynthesisUtterance(' ');
            quiet.volume = 0;
            synth.speak(quiet);
        }
    }
    if (supported) {
        document.addEventListener('click', unlock, true);
        document.addEventListener('keydown', unlock, true);
    }
    if (canSpeak) {
        synth.getVoices();          // some browsers only load the list once it is asked for
        window.addEventListener('pagehide', () => synth.cancel());
    }

    return {
        supported, say, stop, pause, resume, setMuted, length,
        get muted() { return muted; },
        /** True while a line is on its way or being said. */
        get busy() {
            if (!line || line.ended) return false;
            if (line.pausedAt) return true;
            const now = performance.now();
            if (!line.started && now > line.asked + START_BY) return false;
            return now < line.until;
        }
    };
})();
