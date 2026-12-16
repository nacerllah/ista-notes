import { Link, useNavigate } from "react-router-dom";

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="text-center py-5">
      <h1 className="display-1 fw-bold text-primary">404</h1>
      <p className="lead">Page introuvable</p>
      <p className="text-muted">L'adresse demandée n'existe pas dans ISTA Notes.</p>
      <button className="btn btn-outline-secondary me-2" onClick={() => navigate(-1)}>
        Retour
      </button>
      <Link to="/" className="btn btn-primary">
        Tableau de bord
      </Link>
    </div>
  );
}