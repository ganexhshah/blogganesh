const slugify = require('slugify');

// Create a URL-friendly slug from text
const createSlug = (text, options = {}) => {
  const defaultOptions = {
    lower: true,
    strict: true,
    remove: /[*+~.()'"!:@]/g
  };

  return slugify(text, { ...defaultOptions, ...options });
};

// Create unique slug by checking database
const createUniqueSlug = async (text, Model, field = 'slug') => {
  let baseSlug = createSlug(text);
  let slug = baseSlug;
  let counter = 1;

  // Check if slug exists
  while (await Model.findOne({ [field]: slug })) {
    slug = `${baseSlug}-${counter}`;
    counter++;
  }

  return slug;
};

module.exports = {
  createSlug,
  createUniqueSlug
};