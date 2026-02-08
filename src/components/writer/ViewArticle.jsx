import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import ReadingStats from './ReadingStats';
import './ViewArticle.css';

const ViewArticle = () => {
  const { id } = useParams();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchArticle = async () => {
      try {
        const response = await fetch(`http://localhost:3000/api/articles/${id}`);
        const data = await response.json();
        if (data.success) {
          setArticle(data.article);
        } else {
          setError(data.error);
        }
      } catch {
        setError('Failed to connect to server');
      } finally {
        setLoading(false);
      }
    };

    fetchArticle();
  }, [id]);

  if (loading) {
    return <div className="view-container loading">Loading article...</div>;
  }

  if (error || !article) {
    return (
      <div className="view-container error">
        <h2>Error</h2>
        <p>{error || 'Article not found'}</p>
        <Link to="/profile">Back to Profile</Link>
      </div>
    );
  }

  return (
    <div className="view-container">
      <nav className="view-nav">
        <Link to="/profile" className="btn-back">← Back to Profile</Link>
        <div className="nav-actions">
          {article.status === 'Needs Revision' && (
            <Link to={`/edit/${id}`} className="btn-edit-inline">Edit Article</Link>
          )}
          <div className="view-status-badge">{article.status}</div>
        </div>
      </nav>

      <article className="full-article">
        <header className="article-header">
          <h1 className="article-title">{article.title}</h1>
          <div className="article-meta">
            <span className="article-date">
              {new Date(article.created_at).toLocaleDateString('en-US', {
                month: 'long',
                day: 'numeric',
                year: 'numeric'
              })}
            </span>
            <span className="article-type-label">{article.type.toUpperCase()}</span>
            <span className="article-writer">Uploaded by: {article.writer_name}</span>
          </div>
          <ReadingStats articleId={id} />
        </header>

        {article.ai_score !== null && (
          <section className={`ai-review-block ${article.ai_score >= 80 ? 'passed' : 'failed'}`}>
            <div className="ai-score-top">
              <h3>AI Review Feedback</h3>
              <div className="round-score">{article.ai_score}%</div>
            </div>
            <div className="ai-suggestions">
              <strong>Suggestions for changes:</strong>
              <p>{article.ai_suggestions || "No specific changes suggested."}</p>
            </div>
            {article.ai_score < 80 && (
              <div className="revision-notice">
                ⚠️ Your content accuracy/grammar score is below 80%. Please review the suggestions and re-upload.
              </div>
            )}
          </section>
        )}

        <div className="article-body">
          {article.type === 'text' ? (
            <div className="text-content">
              {article.content.split('\n').map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
          ) : (
            <div className="pdf-viewer-wrapper">
              <div className="pdf-controls">
                <p>Viewing PDF Document</p>
                <a
                  href={`http://localhost:3000/api/articles/${id}/pdf`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-download-pdf"
                >
                  Open in New Tab / Download
                </a>
              </div>
              <iframe
                src={`http://localhost:3000/api/articles/${id}/pdf`}
                title={article.title}
                className="pdf-iframe"
              />
            </div>
          )}
        </div>
      </article>
    </div>
  );
};

export default ViewArticle;
