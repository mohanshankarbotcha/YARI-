import mongoose from 'mongoose';

const noticeSchema = new mongoose.Schema({
  title:          { type: String, required: true, maxlength: 200 },
  body:           { type: String, required: true },
  createdAt:      { type: Date, default: Date.now },
  attachment:     { type: String },
  attachmentName: { type: String },
  postedBy:       { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
});

noticeSchema.set('toJSON', {
  virtuals: true,
  transform: (doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

const Notice = mongoose.model('Notice', noticeSchema);
export default Notice;
