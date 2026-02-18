// Lightweight description utilities for client-side validation
export const stripTags = (text = '') => {
  // remove script tags first
  return String(text)
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/<[^>]+>/g, '');
};

export const countWords = (text = '') => {
  const s = stripTags(text).trim();
  if (!s) return 0;
  // split on any whitespace sequence
  const parts = s.split(/\s+/).filter(Boolean);
  return parts.length;
};

export const validateDescription = (text = '', opts = {}) => {
  const { required = false, maxWords = 150, maxChars = 1500 } = opts;
  const value = String(text || '').trim();

  if (required && !value) return 'Description is required';
  if (!value) return '';

  const words = countWords(value);
  if (words > maxWords) return `Please limit description to ${maxWords} words (current: ${words})`;
  if (value.length > maxChars) return `Description must be ${maxChars} characters or less`;

  return '';
};

export const sanitizeDescription = (text = '') => {
  // Keep it simple: strip scripts & HTML and trim. Server will re-sanitize.
  return stripTags(text).trim();
};

// no default export needed; use named imports
