import mongoose from 'mongoose';

const fileSchema = new mongoose.Schema({
  name:         { type: String, required: true },
  subject:      { type: String, default: 'General' },
  category:     { type: String },
  section:      { type: String, enum: ['answer-scripts', 'crt'], required: true },
  uploadedAt:   { type: Date, default: Date.now },
  size:         { type: Number, required: true },
  sizeLabel:    { type: String, required: true },
  type:         { type: String, default: 'pdf' },
  uploadedBy:   { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  filePath:     { type: String, required: true },
  originalName: { type: String, required: true },
});

fileSchema.set('toJSON', {
  virtuals: true,
  transform: (doc, ret) => {
    delete ret.filePath;   // never expose disk path
    delete ret.__v;
    return ret;
  },
});

const File = mongoose.model('File', fileSchema);
export default File;
