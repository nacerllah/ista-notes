import { useEffect, useState } from "react";
import api from "./api/axios";

export default function App() {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [erreur, setErreur] = useState(null);

  useEffect(() => {
    const charger = async () => {
      try {
        const res = await api.get("/groups");
        setGroups(res.data);
      } catch (err) {
        setErreur(err.message);
      } finally {
        setLoading(false);
      }
    };
    charger();
  }, []);

  async function ajouterTest() {
    try {
      const res = await api.post("/groups", { code: "TEST", filiere: "Test", annee: 1 });
      setGroups([...groups, res.data]);
    } catch (err) {
      setErreur(err.message);
    }
  }

  async function supprimerDernier() {
    const dernier = groups[groups.length - 1];
    try {
      await api.delete(`/groups/${dernier.id}`);
      setGroups(groups.filter((g) => g.id !== dernier.id));
    } catch (err) {
      setErreur(err.message);
    }
  }

  if (loading) {
    return <p className="container py-5">Chargement…</p>;
  }

  if (erreur) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger">{erreur}</div>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <h1 className="text-primary">ISTA Notes</h1>
      <p className="lead">Test de l'API : {groups.length} groupes</p>

      <ul className="list-group mb-3">
        {groups.map((g) => (
          <li key={g.id} className="list-group-item">
            {g.code} — {g.filiere}
          </li>
        ))}
      </ul>

      <button className="btn btn-success me-2" onClick={ajouterTest}>
        POST : ajouter un groupe TEST
      </button>
      <button className="btn btn-danger" onClick={supprimerDernier}>
        DELETE : supprimer le dernier
      </button>
    </div>
  );
}