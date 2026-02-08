import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './user.css';

const UserHome = () => {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchArticles = async () => {
      try {
        const response = await fetch('http://localhost:3000/api/articles');
        const data = await response.json();
        if (data.success) {
          // Only show published articles to normal users
          setArticles(data.articles.filter(a => a.status === 'Published'));
        }
      } catch (error) {
        console.error('Error fetching articles:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchArticles();
  }, []);

  if (loading) return <div className="user-container">Loading articles...</div>;

  return (
    <div className="user-container">
      <header className="user-header">
        <h1>Discover Stories</h1>
      </header>

      {articles.length === 0 ? (
        <p>No articles available yet.</p>
      ) : (
        <div className="articles-grid">
          {articles.map(article => (
            <div key={article.id} className="article-card">
              <div className="article-meta-top">
                <span className="writer-tag">{article.writer_name}</span>
                <span className="date-tag">{new Date(article.created_at).toLocaleDateString()}</span>
              </div>
              <h2>{article.title}</h2>
              <p>
                {article.type === 'pdf'
                  ? 'This is a PDF document. Click read to view.'
                  : (article.content?.substring(0, 120) || 'No content preview available...') + '...'}
              </p>
              <div className="article-footer">
                <span className="type-badge">{article.type.toUpperCase()}</span>
                <Link to={`/user/article/${article.id}`} className="btn-read">
                  Read More
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default UserHome;
