const mongoose = require('mongoose');
const issueSchema = new mongoose.Schema({
  user: {type: mongoose.Schema.Types.ObjectId, ref:'User', required:true},
  book: {type: mongoose.Schema.Types.ObjectId, ref:'Book', required:true},
  issuedAt: {type: Date, default: Date.now},
  dueDate: {type: Date, required:true},
  returnedAt: {type: Date},
  status: {type: String, enum:['issued','returned','overdue','requested'], default:'requested'},
  fine: {type: Number, default:0}
});
module.exports = mongoose.model('Issue', issueSchema);
