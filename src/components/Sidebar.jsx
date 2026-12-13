import { NavLink } from "react-router-dom";

const liens = [
  { to: "/", texte: "Tableau de bord", icone: "📊" },
  { to: "/groups", texte: "Groupes", icone: "👥" },
  { to: "/trainees", texte: "Stagiaires", icone: "🎓" },
  { to: "/modules", texte: "Modules", icone: "📚" },
  { to: "/grades", texte: "Saisie des notes", icone: "✏️" },
  { to: "/ranking", texte: "Classement", icone: "🏆" },
];

export default function Sidebar() {
    return(
        <nav className="sidebar bg-dark text-white p-3">
            <h2 className="h4 mb-4">ISTA Notes</h2>
            <ul className="nav nav-pills flex-column gap-1">
                {liens.map((l) => (
                    <li className="nav-item" key={l.to}>
                        <NavLink to={l.to} className="nav-link text-white">
                            {l.icone} {l.texte}
                        </NavLink>
                    </li>
                ))}
            </ul>
        </nav>
    );
}