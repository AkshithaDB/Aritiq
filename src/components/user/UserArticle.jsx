import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import './user.css';

const UserArticle = () => {
  const { id } = useParams();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [challengeReason, setChallengeReason] = useState('');
  const [suggestedFix, setSuggestedFix] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const fetchArticle = async () => {
      try {
        const response = await fetch(`http://localhost:3000/api/articles/${id}`);
        const data = await response.json();
        if (data.success) {
          setArticle(data.article);
        }
      } catch (error) {
        console.error('Error fetching article:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchArticle();
  }, [id]);

  const handleChallenge = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const response = await fetch('http://localhost:3000/api/challenges', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          article_id: id,
          reason: challengeReason,
          suggested_fix: suggestedFix
        })
      });
      const data = await response.json();
      if (data.success) {
        setSubmitted(true);
        setChallengeReason('');
        setSuggestedFix('');
      }
    } catch {
      alert('Failed to submit challenge');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="user-container">Loading...</div>;
  if (!article) return <div className="user-container">Article not found</div>;

  return (
    <div className="user-container">
      <Link to="/user" className="back-link">
        ← Back to Feed
      </Link>

      <div className="user-article">
        <header className="article-header">
          <h1>{article.title}</h1>
          <div className="article-meta">
            <span>By {article.writer_name}</span> •
            <span>{new Date(article.created_at).toLocaleDateString()}</span>
          </div>
        </header>

        <div className="article-body">
          {article.type === 'text' ? (
            <div className="text-content">
              {article.content.split('\n').map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          ) : (
            <div className="pdf-viewer">
              <iframe
                src={`http://localhost:3000/api/articles/${id}/pdf`}
                width="100%"
                height="600px"
                title={article.title}
              />
            </div>
          )}
        </div>

        <section className="challenge-section">
          <h3>Think something is wrong?</h3>
          <p>If you find factual errors or AI-generated hallucinations, challenge the article below.</p>

          {submitted ? (
            <div className="success-message">
              ✨ Your challenge has been submitted for review. Thank you for helping keep our content accurate!
            </div>
          ) : (
            <form className="challenge-form" onSubmit={handleChallenge}>
              <label>What is wrong with this article?</label>
              <textarea
                required
                placeholder="Explain the issue (e.g., factual error, grammar, AI hallucination...)"
                value={challengeReason}
                onChange={(e) => setChallengeReason(e.target.value)}
              />

              <label>Suggested correction (optional)</label>
              <textarea
                placeholder="How should it be fixed?"
                value={suggestedFix}
                onChange={(e) => setSuggestedFix(e.target.value)}
              />

              <button type="submit" className="btn-challenge" disabled={submitting}>
                {submitting ? 'Submitting...' : 'Challenge Content'}
              </button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
};

export default UserArticle;
