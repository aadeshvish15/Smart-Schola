import mongoose from 'mongoose';

const summarySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  document: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Document',
    required: true,
    unique: true
  },
  content: {
    type: String,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

summarySchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

const Summary = mongoose.model('Summary', summarySchema);

export default Summary;
