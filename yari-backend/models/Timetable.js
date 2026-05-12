import mongoose from 'mongoose';

export const DEFAULT_TIMETABLE = [
  ['Monday',    'Data Structures', 'Operating Systems', 'Break', 'DBMS',              'Computer Networks', 'Lab'],
  ['Tuesday',   'Operating Systems','Data Structures',  'Break', 'Computer Networks', 'DBMS',              'Lab'],
  ['Wednesday', 'DBMS',            'Computer Networks', 'Break', 'Data Structures',   'Operating Systems', 'Seminar'],
  ['Thursday',  'Computer Networks','DBMS',             'Break', 'Operating Systems', 'Data Structures',   'Lab'],
  ['Friday',    'Data Structures', 'Operating Systems', 'Break', 'DBMS',              'Computer Networks', 'Project'],
  ['Saturday',  'Tutorial',        'Tutorial',          'Break', 'Sports',            '-',                 '-'],
];

const timetableSchema = new mongoose.Schema({
  data:      { type: [[String]], required: true },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  updatedAt: { type: Date, default: Date.now },
});

// Singleton: only one timetable document ever exists
timetableSchema.statics.getSingleton = async function () {
  const doc = await this.findOne();
  if (doc) return doc;
  return this.create({ data: DEFAULT_TIMETABLE });
};

timetableSchema.set('toJSON', {
  virtuals: true,
  transform: (doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

const Timetable = mongoose.model('Timetable', timetableSchema);
export default Timetable;
