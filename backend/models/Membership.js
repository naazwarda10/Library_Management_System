const mongoose = require('mongoose');
const membershipSchema = new mongoose.Schema({
  user: {type: mongoose.Schema.Types.ObjectId, ref:'User'},
  membershipNumber: {type: String, required:true, unique:true},
  startDate: {type: Date, default: Date.now},
  endDate: {type: Date},
  active: {type: Boolean, default:true}
});
module.exports = mongoose.model('Membership', membershipSchema);
