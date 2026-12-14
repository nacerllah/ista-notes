export function formaterDate(dateIso) {
    if (!dateIso) return "—";
    return dateIso.split("-").reverse().join("/");
}
export function formaterNote(note) {
  if (note === null || note === undefined) return "—";
  return note.toFixed(2);
}