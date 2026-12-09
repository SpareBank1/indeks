// [måned, dag], måned 1–12.
type MånedDag = [number, number];

// Inklusiv i begge ender. Er `fra` senere i året enn `til`, går perioden over årsskiftet.
export function iPeriode(dato: Date, { fra, til }: { fra: MånedDag; til: MånedDag }): boolean {
    const verdi = (dato.getMonth() + 1) * 100 + dato.getDate();
    const start = fra[0] * 100 + fra[1];
    const slutt = til[0] * 100 + til[1];
    return start <= slutt ? verdi >= start && verdi <= slutt : verdi >= start || verdi <= slutt;
}
