import React, { useState, useRef } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      // Check file type
      const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
      if (!validTypes.includes(file.type)) {
        setError('Please upload only PNG, JPG, or GIF images');
        return;
      }
      
      setSelectedFile(file);
      setResult(null);
      setError('');
      
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setError('Please select an image first');
      return;
    }

    setLoading(true);
    setError('');
    
    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      const response = await axios.post('http://localhost:8000/predict', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (response.data.status === 'success') {
        setResult(response.data);
      } else {
        setError(response.data.message || 'Prediction failed');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error connecting to server');
    } finally {
      setLoading(false);
    }
  };

  const handleNewUpload = () => {
    setSelectedFile(null);
    setPreview(null);
    setResult(null);
    setError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>Deepfake Detection App</h1>
        
        <div className="upload-container">
          {!result ? (
            <>
              <div className="upload-box" onClick={() => fileInputRef.current.click()}>
                {preview ? (
                  <img src={preview} alt="Preview" className="preview-image" />
                ) : (
                  <div className="upload-placeholder">
                    <span>📁</span>
                    <p>Upload Image</p>
                    <p className="file-types">(PNG, JPG, GIF only)</p>
                  </div>
                )}
                <input
                  ref={fileInputRef}
                  id="file-input"
                  type="file"
                  accept=".png,.jpg,.jpeg,.gif"
                  onChange={handleFileSelect}
                  style={{ display: 'none' }}
                />
              </div>

              {selectedFile && (
                <div className="file-info">
                  <p>Selected: {selectedFile.name}</p>
                  <button 
                    onClick={handleUpload} 
                    disabled={loading}
                    className="detect-button"
                  >
                    {loading ? 'Analyzing...' : 'Detect Deepfake'}
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="result-view">
              <div className="result-card">
                <h2 className={`result-title ${result.prediction.toLowerCase()}`}>
                  {result.prediction}
                </h2>
                
                <div className="probability-grid">
                  <div className="probability-item real">
                    <div className="probability-label">Real Probability</div>
                    <div className="probability-value">
                      {result.real_probability}%
                    </div>
                  </div>
                  
                  <div className="probability-item fake">
                    <div className="probability-label">Fake Probability</div>
                    <div className="probability-value">
                      {result.fake_probability}%
                    </div>
                  </div>
                </div>

                <button 
                  onClick={handleNewUpload}
                  className="new-upload-button"
                >
                  Upload New Image
                </button>
              </div>
            </div>
          )}

          {error && (
            <div className="error-message">
              ❌ {error}
            </div>
          )}
        </div>

        <div className="info-text">
          Upload an image to check if it's real or AI-generated
        </div>
      </header>
    </div>
  );
}

export default App;