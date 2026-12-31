const labels = { en_attente: "En attente", retenue: "Retenue", refusee: "Refusée" };

export default function StatusBadge({ status }) {
  return <span className={`badge ${status}`}>{labels[status]}</span>;
}