export default function Loader({ texte = "Chargement…" }){
    return (
    <div className="d-flex align-items-center gap-2 text-secondary py-4">
      <div className="spinner-border spinner-border-sm" role="status"></div>
      <span>{texte}</span>
    </div>
  );
}