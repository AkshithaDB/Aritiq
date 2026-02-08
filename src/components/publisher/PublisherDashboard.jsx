import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './PublisherDashboard.css';

const PublisherDashboard = () => {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewingId, setReviewingId] = useState(null);

  useEffect(() => {
    fetchArticles();
  }, []);

  const fetchArticles = async () => {
    try {
      const response = await fetch('http://localhost:3000/api/articles');
      const data = await response.json();
      if (data.success) {
        setArticles(data.articles);
      }
    } catch (err) {
      console.error("Fetch articles error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleAIReview = async (id) => {
    setReviewingId(id);
    try {
      const response = await fetch(`http://localhost:3000/api/articles/${id}/review`, {
        method: 'POST'
      });
      const data = await response.json();
      if (data.success) {
        alert(`AI Review Complete!\nScore: ${data.score}%\nStatus: ${data.status}`);
        fetchArticles(); // Refresh list to show new status and score
      } else {
        alert("AI Review Failed: " + data.error);
      }
    } catch {
      alert("Error connecting to server for AI review.");
    } finally {
      setReviewingId(null);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) return <div className="pub-dashboard loading">Loading Articles...</div>;

  return (
    <div className="pub-dashboard">
      <header className="pub-header">
        <div className="pub-logo">Publisher Portal <span className="ai-badge">AI Powered</span></div>
        <nav className="pub-nav">
          <Link to="/" className="nav-link">Writer View</Link>
        </nav>
      </header>

      <main className="pub-main">
        <section className="stats-grid">
          <div className="stat-card">
            <h3>To be reviewed</h3>
            <p className="stat-val">{articles.filter(a => a.status === 'To be reviewed').length}</p>
          </div>
          <div className="stat-card pink">
            <h3>Needs Revision</h3>
            <p className="stat-val">{articles.filter(a => a.status === 'Needs Revision').length}</p>
          </div>
          <div className="stat-card green">
            <h3>Published</h3>
            <p className="stat-val">{articles.filter(a => a.status === 'Published').length}</p>
          </div>
        </section>

        <section className="articles-table-container">
          <h2>All Uploaded Articles</h2>
          <table className="articles-table">
            <thead>
              <tr>
                <th>Article Title</th>
                <th>Writer</th>
                <th>Uploaded At</th>
                <th>Type</th>
                <th>AI Score</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {articles.map(article => (
                <tr key={article.id}>
                  <td className="col-title">
                    <Link to={`/article/${article.id}`} className="article-link">{article.title}</Link>
                  </td>
                  <td>{article.writer_name}</td>
                  <td>{formatDate(article.created_at)}</td>
                  <td>
                    <span className={`type-tag ${article.type}`}>{article.type.toUpperCase()}</span>
                  </td>
                  <td>
                    {article.ai_score !== null ? (
                      <div className={`score-ring ${article.ai_score >= 80 ? 'good' : 'bad'}`}>
                        {article.ai_score}%
                      </div>
                    ) : '-'}
                  </td>
                  <td>
                    <span className={`status-pill ${article.status.toLowerCase().replace(/\s/g, '-')}`}>
                      {article.status}
                    </span>
                  </td>
                  <td>
                    <button
                      className={`btn-ai-review ${reviewingId === article.id ? 'loading' : ''}`}
                      onClick={() => handleAIReview(article.id)}
                      disabled={reviewingId !== null}
                    >
                      {reviewingId === article.id ? 'Reviewing...' : 'AI Review'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <ChallengesSection />
      </main>
    </div>
  );
};

const ChallengesSection = () => {
  const [challenges, setChallenges] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchChallenges();
  }, []);

  const fetchChallenges = async () => {
    try {
      const resp = await fetch('http://localhost:3000/api/challenges');
      const data = await resp.json();
      if (data.success) setChallenges(data.challenges);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading challenges...</div>;
  if (challenges.length === 0) return null;

  return (
    <section className="challenges-table-container" style={{ marginTop: '40px' }}>
      <h2 style={{ color: '#9f1239' }}>⚠️ User Challenges</h2>
      <table className="articles-table challenges">
        <thead>
          <tr>
            <th>Article</th>
            <th>Issue Reported</th>
            <th>Suggested Fix</th>
            <th>Status</th>
            <th>Reported At</th>
          </tr>
        </thead>
        <tbody>
          {challenges.map(c => (
            <tr key={c.id}>
              <td>{c.article_title}</td>
              <td style={{ maxWidth: '300px' }}>{c.reason}</td>
              <td style={{ maxWidth: '300px' }}>{c.suggested_fix || '-'}</td>
              <td><span className="status-pill needs-revision">{c.status}</span></td>
              <td>{new Date(c.created_at).toLocaleDateString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
};
export default PublisherDashboard;

