import { useEffect, useRef } from 'react';
import type { Sesongmengde } from '@site/src/preferences/storage';
import styles from './Jul.module.css';

const KOLONNE = 4; // px per kolonne i snødekket
const MÅKERADIUS = 40;
const RASVINKEL = 1.5; // største høydeforskjell mellom naboer før snøen raser

// Masse er slik snøen var før mengden kunne velges.
// andel: snødekket blir aldri høyere enn dette av vinduet.
// vekst: px per sekund i full snøstorm. fnugg: andel av fnuggene.
const MENGDE: Record<Sesongmengde, { andel: number; vekst: number; fnugg: number }> = {
    litt: { andel: 0.1, vekst: 0.5, fnugg: 0.2 },
    passe: { andel: 0.3, vekst: 1.5, fnugg: 0.5 },
    masse: { andel: 0.6, vekst: 3, fnugg: 1 },
};

type Fnugg = { x: number; y: number; r: number; vy: number; fase: number };
type Sprut = { x: number; y: number; vx: number; vy: number; r: number; liv: number };

export default function Snø({ mengde: valgt }: { mengde: Sesongmengde }) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    // Leses hver frame, så snødekket blir liggende når mengden endres.
    const mengdeRef = useRef(MENGDE[valgt]);
    mengdeRef.current = MENGDE[valgt];

    useEffect(() => {
        // ?snøfart=10 gjør alt ti ganger raskere, for å se på det uten å vente.
        // Lokalt er det fort som standard; ?snøfart=1 gir vanlig fart.
        const lokalt = window.location.hostname === 'localhost';
        const fart = Math.max(1, Number(new URLSearchParams(window.location.search).get('snøfart')) || (lokalt ? 8 : 1));
        const STILLE_ETTER = 20_000 / fart; // ms uten aktivitet før det begynner å lave ned
        const OPPTRAPPING = 60_000 / fart; // ms fra stille til full snøstorm
        const canvas = canvasRef.current!;
        const ctx = canvas.getContext('2d')!;
        let B = 0;
        let H = 0;
        let dekke = new Float32Array(0);
        const fnugg: Fnugg[] = [];
        const sprut: Sprut[] = [];
        let sistAktiv = performance.now();
        let smelterTil = 0;
        let skjultFra = 0;
        let forrige = performance.now();
        let ramme = 0;
        let mus: { x: number; y: number } | null = null;
        // Faste driver over bredden, så dekket blir bølgete og ikke flatt.
        const φ1 = Math.random() * Math.PI * 2;
        const φ2 = Math.random() * Math.PI * 2;
        const drive = (x: number) => 1 + 0.12 * Math.sin(x / 210 + φ1) + 0.05 * Math.sin(x / 67 + φ2);
        const tak = () => H * mengdeRef.current.andel;

        const tilpass = () => {
            const dpr = window.devicePixelRatio || 1;
            B = window.innerWidth;
            H = window.innerHeight;
            canvas.width = B * dpr;
            canvas.height = H * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            const nytt = new Float32Array(Math.ceil(B / KOLONNE) + 1);
            nytt.set(dekke.subarray(0, nytt.length));
            dekke = nytt;
        };

        const intensitet = (nå: number) => {
            const stille = nå - sistAktiv - STILLE_ETTER;
            return stille <= 0 ? 0 : Math.min(1, stille / OPPTRAPPING);
        };

        const nyttFnugg = (øverst: boolean): Fnugg => ({
            x: Math.random() * B,
            y: øverst ? -5 : Math.random() * H,
            r: 1 + Math.random() * 2.5,
            vy: 0.4 + Math.random() * 0.8,
            fase: Math.random() * Math.PI * 2,
        });

        // Et fnugg som lander, gir bare en liten dump; veksten kommer fra vokse().
        const legg = (kolonne: number, mengde: number) => {
            for (let d = -2; d <= 2; d++) {
                const i = kolonne + d;
                if (i < 0 || i >= dekke.length || dekke[i] >= tak()) continue;
                dekke[i] = Math.min(tak(), dekke[i] + mengde * (1 - Math.abs(d) / 3));
            }
        };

        // Bremser mykt mot taket, så toppen ikke flater ut.
        const vokse = (mengde: number) => {
            const t = tak();
            for (let i = 0; i < dekke.length; i++) {
                if (dekke[i] >= t) continue;
                dekke[i] = t - (t - dekke[i]) * Math.exp((-mengde * drive(i * KOLONNE)) / t);
            }
        };

        // Begge retninger hver gang, ellers glir snøen mot den ene siden.
        const flytt = (i: number, j: number) => {
            const diff = dekke[i] - dekke[j];
            if (Math.abs(diff) <= RASVINKEL) return;
            const mengde = (diff - Math.sign(diff) * RASVINKEL) / 2;
            dekke[i] -= mengde;
            dekke[j] += mengde;
        };
        const ras = () => {
            for (let i = 0; i < dekke.length - 1; i++) flytt(i, i + 1);
            for (let i = dekke.length - 1; i > 0; i--) flytt(i, i - 1);
            // Litt utjevning runder av kantene etter rasvinkelen.
            let venstre = dekke[0];
            for (let i = 1; i < dekke.length - 1; i++) {
                const her = dekke[i];
                dekke[i] += 0.15 * (venstre + dekke[i + 1] - 2 * her);
                venstre = her;
            }
        };

        // Snøen som ville lagt seg mens fanen var skjult, kommer på én gang.
        const tilbake = (stilleTid: number) => {
            if (stilleTid <= 0) return;
            vokse((stilleTid / 1000) * mengdeRef.current.vekst * fart);
            sistAktiv = performance.now() - STILLE_ETTER - OPPTRAPPING;
        };

        const måk = (x: number, y: number, vx: number, vy: number) => {
            const fra = Math.max(0, Math.floor((x - MÅKERADIUS) / KOLONNE));
            const til = Math.min(dekke.length - 1, Math.ceil((x + MÅKERADIUS) / KOLONNE));
            for (let i = fra; i <= til; i++) {
                const dx = i * KOLONNE - x;
                if (Math.abs(dx) > MÅKERADIUS) continue;
                const bunn = y + Math.sqrt(MÅKERADIUS ** 2 - dx ** 2);
                const ny = Math.max(0, H - bunn);
                const fjernet = dekke[i] - ny;
                if (fjernet <= 0) continue;
                dekke[i] = ny;
                const antall = Math.min(3, Math.ceil(fjernet / 6));
                for (let n = 0; n < antall && sprut.length < 600; n++) {
                    sprut.push({
                        x: i * KOLONNE,
                        y: H - ny,
                        vx: vx * 0.4 + (Math.random() - 0.5) * 3,
                        vy: Math.min(vy * 0.4, 0) - 2 - Math.random() * 3,
                        r: 1.5 + Math.random() * 2.5,
                        liv: 1,
                    });
                }
            }
        };

        const onPeker = (e: PointerEvent) => {
            if (mus) måk(e.clientX, e.clientY, e.clientX - mus.x, e.clientY - mus.y);
            mus = { x: e.clientX, y: e.clientY };
            sistAktiv = performance.now();
        };
        const onAktiv = () => {
            sistAktiv = performance.now();
        };
        // Havner fokus under snøen, smelter den, så man ser hva som har fokus.
        const onFokus = (e: FocusEvent) => {
            sistAktiv = performance.now();
            if (!(e.target instanceof Element)) return;
            const rect = e.target.getBoundingClientRect();
            const fra = Math.max(0, Math.floor(rect.left / KOLONNE));
            const til = Math.min(dekke.length - 1, Math.ceil(rect.right / KOLONNE));
            for (let i = fra; i <= til; i++) {
                if (H - dekke[i] < rect.bottom) {
                    smelterTil = sistAktiv + 1500;
                    return;
                }
            }
        };
        const onSynlighet = () => {
            if (document.hidden) {
                skjultFra = performance.now();
                cancelAnimationFrame(ramme);
            } else {
                tilbake(performance.now() - Math.max(skjultFra, sistAktiv + STILLE_ETTER));
                forrige = performance.now();
                ramme = requestAnimationFrame(tegn);
            }
        };

        const tegn = (nå: number) => {
            const dt = Math.min(50, nå - forrige) / 16.67;
            forrige = nå;
            const storm = intensitet(nå);
            const mørk = document.documentElement.dataset.theme === 'dark';

            const { andel, vekst, fnugg: fnuggAndel } = mengdeRef.current;
            const ønsket = Math.round((B / 1400) * (40 + 360 * storm) * fnuggAndel * Math.min(2, 1 + fart / 10));
            while (fnugg.length < ønsket) fnugg.push(nyttFnugg(fnugg.length > 0));
            if (fnugg.length > ønsket + 20) fnugg.length = ønsket;

            if (nå < smelterTil) for (let i = 0; i < dekke.length; i++) dekke[i] = Math.max(0, dekke[i] - 4 * dt);
            // Går mengden ned, smelter snøen ned til det nye taket i stedet for å forsvinne.
            const t = tak();
            for (let i = 0; i < dekke.length; i++) if (dekke[i] > t) dekke[i] = Math.max(t, dekke[i] - 2 * dt);

            const vind = Math.sin(nå / 4000) * 0.4 + storm * 0.6;
            ctx.clearRect(0, 0, B, H);
            ctx.fillStyle = mørk ? 'rgba(255,255,255,0.9)' : 'rgba(190,210,232,0.95)';
            ctx.beginPath();
            for (let n = fnugg.length - 1; n >= 0; n--) {
                const f = fnugg[n];
                f.fase += 0.02 * dt;
                f.y += f.vy * (1 + storm * 1.5) * dt;
                f.x += (Math.sin(f.fase) * 0.5 + vind) * dt;
                if (f.x < -10) f.x += B + 20;
                if (f.x > B + 10) f.x -= B + 20;
                const kolonne = Math.round(f.x / KOLONNE);
                const overflate = H - (dekke[kolonne] ?? 0);
                if (f.y + f.r >= overflate) {
                    legg(kolonne, f.r * 0.4);
                    fnugg[n] = nyttFnugg(true);
                    continue;
                }
                ctx.moveTo(f.x + f.r, f.y);
                ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
            }
            ctx.fill();

            if (storm > 0) vokse((vekst * fart * storm * dt) / 60);
            ras();
            ras();

            // Snødekket
            const grad = ctx.createLinearGradient(0, H * (1 - andel), 0, H);
            grad.addColorStop(0, '#ffffff');
            grad.addColorStop(1, mørk ? '#c9d6e6' : '#dde7f2');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.moveTo(0, H);
            for (let i = 0; i < dekke.length; i++) ctx.lineTo(i * KOLONNE, H - dekke[i]);
            ctx.lineTo(B, H);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = mørk ? 'rgba(255,255,255,0.6)' : 'rgba(120,150,185,0.55)';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            for (let i = 0; i < dekke.length; i++) {
                if (dekke[i] < 0.5) {
                    ctx.moveTo((i + 1) * KOLONNE, H);
                    continue;
                }
                ctx.lineTo(i * KOLONNE, H - dekke[i]);
            }
            ctx.stroke();

            // Snø som er måkt unna
            ctx.fillStyle = mørk ? '#ffffff' : '#e8eff7';
            ctx.strokeStyle = 'rgba(120,150,185,0.5)';
            ctx.lineWidth = 0.5;
            for (let n = sprut.length - 1; n >= 0; n--) {
                const s = sprut[n];
                s.vy += 0.25 * dt;
                s.x += s.vx * dt;
                s.y += s.vy * dt;
                s.liv -= 0.015 * dt;
                if (s.liv <= 0 || s.y > H) {
                    sprut.splice(n, 1);
                    continue;
                }
                ctx.globalAlpha = s.liv;
                ctx.beginPath();
                ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
                ctx.fill();
                if (!mørk) ctx.stroke();
            }
            ctx.globalAlpha = 1;

            ramme = requestAnimationFrame(tegn);
        };

        tilpass();
        window.addEventListener('resize', tilpass);
        window.addEventListener('pointermove', onPeker, { passive: true });
        window.addEventListener('keydown', onAktiv);
        window.addEventListener('focusin', onFokus);
        window.addEventListener('wheel', onAktiv, { passive: true });
        window.addEventListener('touchmove', onAktiv, { passive: true });
        document.addEventListener('visibilitychange', onSynlighet);
        ramme = requestAnimationFrame(tegn);

        return () => {
            cancelAnimationFrame(ramme);
            window.removeEventListener('resize', tilpass);
            window.removeEventListener('pointermove', onPeker);
            window.removeEventListener('keydown', onAktiv);
            window.removeEventListener('focusin', onFokus);
            window.removeEventListener('wheel', onAktiv);
            window.removeEventListener('touchmove', onAktiv);
            document.removeEventListener('visibilitychange', onSynlighet);
        };
    }, []);

    return <canvas ref={canvasRef} className={styles.snø} aria-hidden="true" />;
}
