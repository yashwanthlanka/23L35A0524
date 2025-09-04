import React, { useState } from 'react';
import axios from 'axios';
import './styles.css';

function App() {
  const [longUrl, setLongUrl] = useState('');
  const [shortUrl, setShortUrl] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!longUrl) return;
    try {
      const response = await axios.post('http://localhost:5000/api/shorten', { url: longUrl });
      setShortUrl(response.data.shortUrl);
    } catch (error) {
      alert('Error creating short URL');
    }
  };

  return (
    <div className="container">
      <h3>🔗 URL Shortener✨😉</h3>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          value={longUrl}
          onChange={(e) => setLongUrl(e.target.value)}
          placeholder="Enter URL"
          required
        />
        <button type="submit">Shorten</button>
      </form>
      {shortUrl && (
        <div>
          <p>Short URL:</p>
          <a href={shortUrl} target="_blank" rel="noopener noreferrer">{shortUrl}</a>
        </div>
      )}
    </div>
  );
}

export default App;
