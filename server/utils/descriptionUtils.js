// Server-side description helpers (sanitization + validation)
const stripTags = (text = '') => {
  return String(text)
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/<[^>]+>/g, '');
};

const countWords = (text = '') => {
  const s = stripTags(text).trim();
  if (!s) return 0;
  return s.split(/\s+/).filter(Boolean).length;
};

const validateDescription = (text = '', opts = {}) => {
  const { required = false, maxWords = 150, maxChars = 1500 } = opts;
  const value = String(text || '').trim();
  if (required && !value) return 'Description is required';
  if (!value) return '';
  const words = countWords(value);
  if (words > maxWords) return `Please limit description to ${maxWords} words (current: ${words})`;
  if (value.length > maxChars) return `Description must be ${maxChars} characters or less`;
  return '';
};

const sanitizeDescription = (text = '') => stripTags(text).trim();

module.exports = { stripTags, countWords, validateDescription, sanitizeDescription };
