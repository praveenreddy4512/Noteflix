const mongoose = require('mongoose');
const config = require('../config');
const User = require('../server/models/User');
const Category = require('../server/models/Category');
const Note = require('../server/models/Note');

async function main() {
  await mongoose.connect(config.MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true });
  console.log('Connected to MongoDB');

  // Create or find a test user
  let user = await User.findOne({ email: 'seeduser@example.com' });
  if (!user) {
    user = new User({ name: 'Seed User', email: 'seeduser@example.com', password: 'password123', role: 'student' });
    await user.save();
    console.log('Created seed user:', user._id);
  }

  // Create or find a default category
  let category = await Category.findOne({ name: 'Seed Category' });
  if (!category) {
    category = new Category({ name: 'Seed Category', description: 'Auto-generated category', subject: 'Computer Science', semester: '1st Semester', branch: 'Computer Science' });
    await category.save();
    console.log('Created seed category:', category._id);
  }

  // Create dummy notes
  const notes = [];
  for (let i = 1; i <= 8; i++) {
    notes.push({
      title: `Seed Note ${i}`,
      description: `This is an auto-generated seed note number ${i}. Useful for testing and development.`,
      author: user._id,
      file: {
        filename: `seed-file-${i}.pdf`,
        originalName: `seed-file-${i}.pdf`,
        mimetype: 'application/pdf',
        size: 1024 * 50,
        path: `${config.UPLOAD_PATH}/seed-file-${i}.pdf`
      },
      category: category._id,
      subject: 'Computer Science',
      semester: '1st Semester',
      branch: 'Computer Science',
      tags: ['seed', 'test']
    });
  }

  const created = await Note.insertMany(notes);
  console.log(`Inserted ${created.length} seed notes`);

  // update user and category counts
  await User.findByIdAndUpdate(user._id, { $inc: { notesUploaded: created.length } });
  await Category.findByIdAndUpdate(category._id, { $inc: { notesCount: created.length } });

  console.log('Seeding complete');
  process.exit(0);
}

main().catch(err => {
  console.error('Seeding error:', err);
  process.exit(1);
});
