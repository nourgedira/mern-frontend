import { useState, useEffect } from "react";
import {
  getMyApplications,
  withdrawApplication
} from "../services/api";
export default function MyInterviews() {
  const [interviews, setInterviews] = useState([]);

  useEffect(() => {
    fetchMyInterviews().then((res) => setInterviews(res.data));
  }, []);

  return (
    <div>
      <h2>Mes entretiens</h2>
      {interviews.length === 0 && <p>Aucun entretien planifié.</p>}
      {interviews.map((i) => (
        <div key={i._id} className="card">
          <h3>{i.application?.offer?.title} · {i.application?.offer?.company}</h3>
          <p>Le {new Date(i.date).toLocaleString("fr-FR")}</p>
          <p>Lieu : {i.location || "À préciser"}</p>
        </div>
      ))}
    </div>
  );
}