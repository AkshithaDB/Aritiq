import { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import './writer.css';

const Writer = () => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [pdfFile, setPdfFile] = useState(null);
  const fileInputRef = useRef(null);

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

  const handlePublish = async () => {
    if (!title) {
      alert("Please confirm your title.");
      return;
    }
    if (!content && !pdfFile) {
      alert("Please write your article or upload a PDF.");
      return;
    }

    const formData = new FormData();
    formData.append('title', title);
    formData.append('type', pdfFile ? 'pdf' : 'text');

    if (pdfFile) {
      formData.append('file', pdfFile);
    } else {
      formData.append('content', content);
    }

    try {
      console.log("Sending request to http://localhost:3000/api/publish...");
      const response = await fetch('http://localhost:3000/api/publish', {
        method: 'POST',
        body: formData,
      });

      console.log("Response status:", response.status);

      // If response is not OK, read text to see what happened (might be HTML error page or JSON)
      if (!response.ok) {
        const text = await response.text();
        console.error("Server Error Response Body:", text);
        throw new Error(`Server Error (${response.status}): ${text.substring(0, 200)}...`);
      }

      const data = await response.json();

      if (data.success) {
        alert(`Article Published to YugabyteDB! ID: ${data.article.id}`);
        // Reset form
        setTitle('');
        setContent('');
        setPdfFile(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
      } else {
        console.error("API returned success: false", data);
        alert(" Failed to publish: " + (data.error || "Unknown Backend Error"));
      }
    } catch (error) {
      console.error("Publishing Exception:", error);
      alert(`Request Failed!\n\nName: ${error.name}\nMessage: ${error.message}\n\nCheck console for details.`);
    }
  };

  return (
    <div className="writer-container">
      <nav className="writer-nav" style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
        <Link to="/user" className="btn-profile" style={{ background: 'transparent', color: '#666', border: '1px solid #ddd' }}>Reader Feed</Link>
        <Link to="/profile" className="btn-profile">My Articles</Link>
        <button className="btn-publish" onClick={handlePublish}>
          Publish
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

          {!pdfFile && (
            <button className="btn-upload-pdf" onClick={handleBrowseClick}>
              <span></span> Upload PDF instead
            </button>
          )}
        </div>

        {pdfFile ? (
          <div className="pdf-preview-card">
            <div className="pdf-icon">PDF</div>
            <div className="pdf-info">
              <span className="pdf-name">{pdfFile.name}</span>
              <span className="pdf-size">{(pdfFile.size / 1024 / 1024).toFixed(2)} MB</span>
            </div>
            <button className="btn-remove-pdf" onClick={removePdf}>×</button>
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

export default Writer;
