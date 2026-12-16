// ⚠️ Formule provisoire : à remplacer par celle donnée par le formateur.
export function calculerMoyenneModule(note) {
  return (note.cc1 + note.cc2 + note.efm) / 3;
}

export function calculerMoyenneGenerale(notes, modules) {
  let somme = 0;
  let sommeCoefficients = 0;

  for (const note of notes) {
    const leModule = modules.find((m) => m.id === note.moduleId);
    if (!leModule) continue;
    somme += calculerMoyenneModule(note) * leModule.coefficient;
    sommeCoefficients += leModule.coefficient;
  }

  if (sommeCoefficients === 0) return null;
  return somme / sommeCoefficients;
}

export function moyenneSimple(valeurs) {
  if (valeurs.length === 0) return null;
  let somme = 0;
  for (const v of valeurs) {
    somme += v;
  }
  return somme / valeurs.length;
}

export function mention(moyenne) {
  if (moyenne === null) return "—";
  if (moyenne >= 16) return "Très bien";
  if (moyenne >= 14) return "Bien";
  if (moyenne >= 12) return "Assez bien";
  if (moyenne >= 10) return "Passable";
  return "Ajourné";
}

export function classer(stagiaires) {
  const tries = stagiaires
    .filter((s) => s.moyenne !== null)
    .sort((a, b) => b.moyenne - a.moyenne);

  let rang = 0;
  return tries.map((s, index) => {
    const exAequo = index > 0 && s.moyenne.toFixed(2) === tries[index - 1].moyenne.toFixed(2);
    if (!exAequo) rang = index + 1;
    return { ...s, rang };
  });
}