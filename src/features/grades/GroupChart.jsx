import { Bar, BarChart, CartesianGrid, Rectangle, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { mention } from "../../utils/calculs";
import { formaterNote } from "../../utils/format";

function couleur(moyenne) {
  if (moyenne >= 14) return "#198754";
  if (moyenne >= 10) return "#ffc107";
  return "#dc3545";
}

export default function GroupChart({ stagiaires }) {
  const donnees = stagiaires.map((s) => ({
    id: s.id,
    nom: `${s.nom} ${s.prenom.charAt(0)}.`,
    moyenne: s.moyenne,
  }));

  return (
    <div className="card mb-3">
      <div className="card-body">
        <h2 className="h6">Moyennes du groupe</h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={donnees} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="#dee2e6" />
            <XAxis
              dataKey="nom"
              interval={0}
              angle={-35}
              textAnchor="end"
              height={70}
              tick={{ fontSize: 12, fill: "#6c757d" }}
            />
            <YAxis domain={[0, 20]} ticks={[0, 5, 10, 15, 20]} tick={{ fontSize: 12, fill: "#6c757d" }} />
            <Tooltip
              cursor={{ fill: "#f1f3f5" }}
              formatter={(valeur) => [`${formaterNote(valeur)} · ${mention(valeur)}`, "Moyenne"]}
            />
            <ReferenceLine y={10} stroke="#6c757d" strokeDasharray="4 4" />
            <Bar
              dataKey="moyenne"
              maxBarSize={40}
              radius={[4, 4, 0, 0]}
              shape={(props) => <Rectangle {...props} fill={couleur(props.payload.moyenne)} />}
            />
          </BarChart>
        </ResponsiveContainer>
        <p className="small text-muted mb-0">Vert : 14 et plus · Jaune : 10 et plus · Rouge : moins de 10 · Pointillés : 10 / 20</p>
      </div>
    </div>
  );
}