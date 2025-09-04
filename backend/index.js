const express = require('express');
const shortid = require('shortid');
const cors = require('cors');
const bodyParser = require('body-parser');
const logger = require('./logger');

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(logger); // Custom logging middleware

const urlDatabase = {};

function validateShortcode(code) {
  return typeof code === 'string' && /^[A-Za-z0-9_-]{4,16}$/.test(code);
}

function isExpired(createdAt, validityMin) {
  const now = Date.now();
  return now > (createdAt + validityMin * 60 * 1000);
}

app.post('/api/shorten', (req, res) => {
  const { url, customCode, validity } = req.body;
  let validityMin = parseInt(validity, 10);

  if (!url || typeof url !== 'string') {
    return res.status(400).json({ error: 'Invalid URL input.' });
  }

  if (customCode && !validateShortcode(customCode)) {
    return res.status(400).json({ error: 'Invalid custom shortcode. Use 4-16 alphanumerics/underscore/hyphen.' });
  }

  if (!validityMin || isNaN(validityMin) || validityMin <= 0) validityMin = 30;

  let code = customCode;
  if (code) {
    if (urlDatabase[code] && !isExpired(urlDatabase[code].createdAt, urlDatabase[code].validityMin)) {
      return res.status(409).json({ error: 'Custom shortcode already taken.' });
    }
  } else {
    do {
      code = shortid.generate();
    } while (urlDatabase[code] && !isExpired(urlDatabase[code].createdAt, urlDatabase[code].validityMin));
  }

  urlDatabase[code] = {
    url,
    createdAt: Date.now(),
    validityMin,
  };

  return res.status(201).json({
    shortUrl: `http://localhost:5000/${code}`,
    code,
    expiresIn: validityMin
  });
});

app.get('/:shortcode', (req, res) => {
  const { shortcode } = req.params;
  const entry = urlDatabase[shortcode];
  if (!entry) {
    return res.status(404).json({ error: 'Shortcode does not exist.' });
  }
  if (isExpired(entry.createdAt, entry.validityMin)) {
    delete urlDatabase[shortcode];
    return res.status(410).json({ error: 'Shortcode has expired.' });
  }
  return res.redirect(entry.url);
});

app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found.' });
});

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
