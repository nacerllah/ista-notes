export function formaterDate(dateIso) {
    if (!dateIso) return "—";
    return dateIso.split("-").reverse().join("/");
}