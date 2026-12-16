import { mention } from "../utils/calculs";
import { formaterNote } from "../utils/format";

export default function AverageBadge({ moyenne }) {
  if (moyenne === null || moyenne === undefined) {
    return <span className="badge text-bg-light border">—</span>;
  }

  let couleur = "danger";
  if (moyenne >= 14) {
    couleur = "success";
  } else if (moyenne >= 10) {
    couleur = "warning";
  }

  return (
    <span className={`badge text-bg-${couleur}`}>
      {formaterNote(moyenne)} · {mention(moyenne)}
    </span>
  );
}