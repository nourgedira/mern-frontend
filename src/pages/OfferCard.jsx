
import { Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";

import {
  BriefcaseBusiness,
  Building2,
  MapPin,
  Clock,
  FileText,
  ArrowUpRight,
  Pencil,
  Trash2,
  Users,
  Sparkles,
  CalendarDays,
  Wallet,
  UsersRound
} from "lucide-react";

import "./OfferCard.css";

export default function OfferCard({
  offer,
  canEdit,
  onEdit,
  onDelete
}) {
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);

  const isCandidate = user?.role === "candidate";
  const isRecruiter = user?.role === "recruiter";
  const isAdmin = user?.role === "admin";

  const canApply = isCandidate && !canEdit;
  const canManage = canEdit && (isRecruiter || isAdmin);

  const skills = Array.isArray(offer.requirements)
    ? offer.requirements
    : Array.isArray(offer.skills)
      ? offer.skills
      : [];

  const handleEdit = () => {
    if (onEdit) {
      onEdit(offer);
    } else {
      navigate(`/offers/${offer._id}/edit`);
    }
  };

  const formatDate = (date) => {
    if (!date) return "Non précisée";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Non précisée";
    }

    return parsedDate.toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  };

  const typeClass = (offer.type || "autre")
    .toLowerCase()
    .replace(/\s+/g, "-");

  return (
    <article className="offer-item-card">

      {/* HEADER */}
      <div className="offer-card-top">

        <div className="offer-card-company">

          <div className="offer-card-icon">
            <BriefcaseBusiness size={23} />
          </div>

          <div className="offer-card-company-info">
            <span className="offer-company-label">
              OPPORTUNITÉ PROFESSIONNELLE
            </span>

            <span className="offer-company-name">
              <Building2 size={14} />
              {offer.company || "Entreprise"}
            </span>
          </div>

        </div>

        <span className={`offer-card-type ${typeClass}`}>
          {offer.type || "Offre"}
        </span>

      </div>

      {/* CONTENT */}
      <div className="offer-card-content">

        <Link
          to={`/offers/${offer._id}`}
          className="offer-card-title-link"
        >
          <h3>{offer.title}</h3>
        </Link>

        {offer.description && (
          <p className="offer-card-description">
            {offer.description.length > 145
              ? `${offer.description.slice(0, 145)}...`
              : offer.description}
          </p>
        )}

        {/* INFORMATIONS */}
        <div className="offer-card-meta">

          <div className="offer-card-info">
            <MapPin size={16} />
            <span>{offer.location || "Non précisé"}</span>
          </div>

          <div className="offer-card-info">
            <Clock size={16} />
            <span>{offer.workMode || "Présentiel"}</span>
          </div>

          {offer.experience && (
            <div className="offer-card-info">
              <UsersRound size={16} />
              <span>{offer.experience}</span>
            </div>
          )}

          {offer.deadline && (
            <div className="offer-card-info">
              <CalendarDays size={16} />
              <span>
                Jusqu'au {formatDate(offer.deadline)}
              </span>
            </div>
          )}

          {offer.salary !== null &&
            offer.salary !== undefined &&
            offer.salary !== "" && (
              <div className="offer-card-info offer-card-salary">
                <Wallet size={16} />
                <span>
                  {Number(offer.salary).toLocaleString("fr-FR")} DT
                </span>
              </div>
            )}

        </div>

        {/* COMPÉTENCES */}
        {skills.length > 0 && (

          <div className="offer-card-skills">

            <div className="skills-heading">
              <Sparkles size={15} />
              Compétences recherchées
            </div>

            <div className="skills-list">

              {skills.slice(0, 5).map((skill, index) => (
                <span key={`${skill}-${index}`}>
                  {skill}
                </span>
              ))}

              {skills.length > 5 && (
                <span className="more-skills">
                  +{skills.length - 5}
                </span>
              )}

            </div>

          </div>
        )}

      </div>

      {/* FOOTER */}
      <div className="offer-card-actions">

        <Link
          to={`/offers/${offer._id}`}
          className="offer-details-btn"
        >
          <FileText size={16} />
          Voir les détails
        </Link>

        {canApply && (
          <button
            type="button"
            className="offer-apply-btn"
            onClick={() => navigate(`/apply/${offer._id}`)}
          >
            Postuler
            <ArrowUpRight size={17} />
          </button>
        )}

      </div>

      {/* RECRUTEUR / ADMIN */}
      {canManage && (

        <div className="offer-card-management">

          <Link
            to={`/dashboard/offers/${offer._id}/applications`}
            className="management-applications"
          >
            <Users size={15} />
            Candidatures
          </Link>

          <div className="management-actions">

            <button
              type="button"
              className="management-edit"
              onClick={handleEdit}
            >
              <Pencil size={15} />
              Modifier
            </button>

            <button
              type="button"
              className="management-delete"
              onClick={() => onDelete?.(offer._id)}
            >
              <Trash2 size={15} />
              Supprimer
            </button>

          </div>

        </div>

      )}

    </article>
  );
}
