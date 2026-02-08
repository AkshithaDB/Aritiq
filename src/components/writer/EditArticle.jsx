import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import './writer.css';

const EditArticle = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [pdfFile, setPdfFile] = useState(null);
  const [originalType, setOriginalType] = useState('text');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    const fetchArticle = async () => {
      try {
        const response = await fetch(`http://localhost:3000/api/articles/${id}`);
        const data = await response.json();
        if (data.success) {
          setTitle(data.article.title);
          setContent(data.article.content || '');
          setOriginalType(data.article.type);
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

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file && file.type === 'application/pdf') {
      setPdfFile(file);
      setContent('');
    } else {
      alert("Please upload a valid PDF file.");
    }
  };

  const handleBrowseClick = () => {
    fileInputRef.current.click();
  };

  const removePdf = () => {
    setPdfFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleUpdate = async () => {
    if (!title) {
      alert("Please enter a title.");
      return;
    }
    if (!content && !pdfFile && originalType === 'text') {
      alert("Please write your article.");
      return;
    }

    const formData = new FormData();
    formData.append('title', title);
    formData.append('type', pdfFile ? 'pdf' : (originalType === 'pdf' ? 'pdf' : 'text'));

    if (pdfFile) {
      formData.append('file', pdfFile);
    } else {
      formData.append('content', content);
    }

    try {
      const response = await fetch(`http://localhost:3000/api/articles/${id}`, {
        method: 'PUT',
        body: formData,
      });

      const data = await response.json();

      if (data.success) {
        alert("✅ Article updated and re-submitted for review!");
        navigate(`/article/${id}`);
      } else {
        alert("❌ Failed to update: " + data.error);
      }
    } catch (error) {
      console.error("Update Error:", error);
      alert("❌ Request Failed! Check console for details.");
    }
  };

  if (loading) return <div className="writer-container loading">Loading...</div>;
  if (error) return <div className="writer-container error"><p>{error}</p><Link to="/profile">Back to Profile</Link></div>;

  return (
    <div className="writer-container">
      <nav className="writer-nav">
        <Link to={`/article/${id}`} className="btn-profile">Cancel</Link>
        <button className="btn-publish" onClick={handleUpdate}>
          Re-Submit
        </button>
      </nav>

      <div className="editor-wrapper">
        <input
          type="text"
          className="input-title"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <div className="input-choice-divider">
          <input
            type="file"
            ref={fileInputRef}
            className="file-input"
            accept="application/pdf"
            onChange={handleFileChange}
          />

          {!pdfFile && originalType === 'pdf' && (
            <button className="btn-upload-pdf" onClick={handleBrowseClick}>
              <span>🔄</span> Replace PDF
            </button>
          )}

          {originalType === 'text' && !pdfFile && (
            <button className="btn-upload-pdf" onClick={handleBrowseClick}>
              <span>📄</span> Switch to PDF instead
            </button>
          )}
        </div>

        {pdfFile ? (
          <div className="pdf-preview-card">
            <div className="pdf-icon">PDF</div>
            <div className="pdf-info">
              <span className="pdf-name">{pdfFile.name} (New)</span>
              <span className="pdf-size">{(pdfFile.size / 1024 / 1024).toFixed(2)} MB</span>
            </div>
            <button className="btn-remove-pdf" onClick={removePdf}>×</button>
          </div>
        ) : originalType === 'pdf' ? (
          <div className="pdf-preview-card">
            <div className="pdf-icon">PDF</div>
            <div className="pdf-info">
              <span className="pdf-name">Existing PDF Document</span>
              <span className="pdf-size">Click 'Replace PDF' to upload a new version</span>
            </div>
          </div>
        ) : (
          <textarea
            className="content-area"
            placeholder="Tell your story..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
        )}
      </div>
    </div>
  );
};

export default EditArticle;
