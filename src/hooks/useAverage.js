import { useMemo } from "react";
import { useSelector } from "react-redux";
import { calculerMoyenneGenerale, mention } from "../utils/calculs";

export default function useAverage(traineeId) {
  const grades = useSelector((state) => state.grades.list);
  const modules = useSelector((state) => state.modules.list);

  return useMemo(() => {
    const notes = grades.filter((n) => n.traineeId === traineeId);
    const moyenne = calculerMoyenneGenerale(notes, modules);
    return { moyenne, mention: mention(moyenne), nombreNotes: notes.length };
  }, [grades, modules, traineeId]);
}