const mongoose = require('mongoose');
const bookSchema = new mongoose.Schema({
  title:{type:String, required:true},
  author:{type:String},
  isbn:{type:String, index:true},
  category:{type:String},
  publisher:{type:String},
  year:{type:Number},
  copies:{type:Number, default:1},
  available:{type:Number, default:1},
  type:{type:String, enum:['book','movie'], default:'book'},
  createdAt:{type:Date, default:Date.now}
});
module.exports = mongoose.model('Book', bookSchema);
