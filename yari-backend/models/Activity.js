import mongoose from 'mongoose';
import { formatDistanceToNow } from 'date-fns';

const activitySchema = new mongoose.Schema({
  action:      { type: String, required: true },
  section:     { type: String, required: true },
  icon:        { type: String, default: '📄' },
  performedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdAt:   { type: Date, default: Date.now },
});

// Virtual "id" returning _id as string
activitySchema.virtual('id').get(function () {
  return this._id.toString();
});

// Virtual "timestamp" returning relative time string
activitySchema.virtual('timestamp').get(function () {
  return formatDistanceToNow(this.createdAt, { addSuffix: true });
});

activitySchema.set('toJSON', {
  virtuals: true,
  transform: (doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

const Activity = mongoose.model('Activity', activitySchema);
export default Activity;
