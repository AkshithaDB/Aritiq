import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './Profile.css';

const Profile = () => {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchArticles();
  }, []);

  const fetchArticles = async () => {
    try {
      const response = await fetch('http://localhost:3000/api/articles');
      const data = await response.json();

      if (data.success) {
        setArticles(data.articles);
      } else {
        setError(data.error);
      }
    } catch {
      setError('Failed to connect to server');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const truncateContent = (content, maxLength = 150) => {
    if (!content) return 'No content preview available';
    if (content.length <= maxLength) return content;
    return content.substring(0, maxLength) + '...';
  };

  if (loading) {
    return (
      <div className="profile-container">
        <div className="loading-spinner">Loading your articles...</div>
      </div>
    );
  }

  return (
    <div className="profile-container">
      <header className="profile-header">
        <div className="profile-info">
          <div className="avatar">W</div>
          <div className="profile-details">
            <h1>Writer</h1>
            <p className="article-count">{articles.length} article{articles.length !== 1 ? 's' : ''} To be reviewed</p>
          </div>
        </div>
        <Link to="/" className="btn-write">
          Write New Article
        </Link>
      </header>

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      <section className="articles-section">
        <h2>Your Articles</h2>

        {articles.length === 0 ? (
          <div className="empty-state">
            <p>You haven't uploaded any articles yet.</p>
            <Link to="/" className="btn-start-writing">Start Writing</Link>
          </div>
        ) : (
          <div className="articles-list">
            {articles.map((article) => (
              <Link to={`/article/${article.id}`} key={article.id} className="article-card-link">
                <article className="article-card">
                  <div className="article-content">
                    <div className="article-meta">
                      <span className="article-type">{article.type.toUpperCase()}</span>
                      <span className="article-status">{article.status}</span>
                      <span className="article-date">{formatDate(article.created_at)}</span>
                    </div>
                    <h3 className="article-title">{article.title}</h3>
                    {article.type === 'text' && (
                      <p className="article-preview">{truncateContent(article.content)}</p>
                    )}
                    {article.type === 'pdf' && (
                      <p className="article-preview pdf-indicator"> PDF Document</p>
                    )}
                  </div>
                </article>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Profile;
