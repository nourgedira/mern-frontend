
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { getArticles } from "../services/api";
import { Recycle, Heart, ArrowRight } from "lucide-react";

function Accueil() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchArticles = async () => {
      try {
        const response = await getArticles();
        setArticles(
          Array.isArray(response.data)
            ? response.data
            : response.data.articles || []
        );
      } catch (error) {
        console.error("Erreur chargement:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchArticles();
  }, []);

  return (
    <div>
      <section className="hero">
        <div className="hero-content">
          <span className="hero-label">
            ♻ Consommer autrement
          </span>

          <h1>
            Ne jetez plus vos objets,
            <span> donnez-leur une seconde vie.</span>
          </h1>

          <p>
            ReUse AI vous permet de donner, vendre ou échanger
            les objets que vous n'utilisez plus.
            Faites plaisir et protégez notre planète.
          </p>

          <div className="hero-buttons">
            <Link to="/articles" className="primary-btn">
              Découvrir les objets <ArrowRight size={18} />
            </Link>

            <Link to="/register" className="secondary-btn">
              Rejoindre ReUse AI
            </Link>
          </div>
        </div>

        <div className="hero-icon">
          <Recycle size={130} />
          <p>Réutiliser. Partager. Recycler.</p>
        </div>
      </section>

      <section className="features">
        <h2>Pourquoi choisir ReUse AI ?</h2>

        <div className="feature-grid">
          <div className="feature-card">
            <Recycle size={35} />
            <h3>Écologique</h3>
            <p>Réduisez les déchets en réutilisant les objets.</p>
          </div>

          <div className="feature-card">
            <Heart size={35} />
            <h3>Solidaire</h3>
            <p>Offrez ce dont vous n'avez plus besoin.</p>
          </div>

          <div className="feature-card">
            <ArrowRight size={35} />
            <h3>Simple</h3>
            <p>Publiez et trouvez des objets facilement.</p>
          </div>
        </div>
      </section>

      <section className="latest-section">
        <div className="section-heading">
          <h2>Derniers objets publiés</h2>
          <Link to="/articles">Voir tout →</Link>
        </div>

        {loading ? (
          <p>Chargement...</p>
        ) : articles.length === 0 ? (
          <p>Aucun objet disponible pour le moment.</p>
        ) : (
          <div className="article-grid">
            {articles.slice(0, 4).map((article) => (
              <div className="article-card" key={article._id}>
                <img
                  src={article.image || "https://placehold.co/400x250?text=ReUse"}
                  alt={article.title}
                />

                <div className="article-card-content">
                  <span className="category-tag">
                    {article.category}
                  </span>

                  <h3>{article.title}</h3>
                  <p>{article.description}</p>

                  <Link to={`/articles/${article._id}`}>
                    Voir détails →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default Accueil;
