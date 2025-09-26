// models/User.js
const userSchema = new mongoose.Schema({
  email: String,
  password: String,
  role: { type: String, enum: ['student','teacher','admin'], default: 'student' }
});
