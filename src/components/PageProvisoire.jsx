import { useParams } from "react-router-dom";

export default function PageProvisoire({ titre }) {
  const { id } = useParams();

  return (
    <div>
      <h1 className="h3">{titre}</h1>
      {id && <p className="text-muted">Paramètre id : {id}</p>}
      <div className="alert alert-info">Page en construction</div>
    </div>
  );
}