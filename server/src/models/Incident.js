const mongoose = require('mongoose');

const timelineEntrySchema = new mongoose.Schema(
  {
    author: {
      type: String,
      required: [true, 'Timeline author is required'],
      trim: true,
      maxlength: [80, 'Author name cannot exceed 80 characters'],
    },
    message: {
      type: String,
      required: [true, 'Timeline update message is required'],
      trim: true,
      minlength: [2, 'Update message must be at least 2 characters'],
      maxlength: [1000, 'Update message cannot exceed 1000 characters'],
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const incidentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Incident title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [140, 'Title cannot exceed 140 characters'],
    },
    description: {
      type: String,
      required: [true, 'Incident description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters'],
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    service: {
      type: String,
      required: [true, 'Affected service is required'],
      trim: true,
      maxlength: [80, 'Service name cannot exceed 80 characters'],
    },
    severity: {
      type: String,
      enum: {
        values: ['low', 'medium', 'high', 'critical'],
        message: 'Severity must be one of: low, medium, high, critical',
      },
      default: 'medium',
      index: true,
    },
    status: {
      type: String,
      enum: {
        values: ['open', 'investigating', 'mitigated', 'resolved'],
        message: 'Status must be one of: open, investigating, mitigated, resolved',
      },
      default: 'open',
      index: true,
    },
    assignee: {
      type: String,
      trim: true,
      default: 'Unassigned',
      maxlength: [80, 'Assignee name cannot exceed 80 characters'],
    },
    rootCause: {
      type: String,
      trim: true,
      default: '',
      maxlength: [1000, 'Root cause cannot exceed 1000 characters'],
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
    timeline: {
      type: [timelineEntrySchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

incidentSchema.index({ title: 'text', description: 'text', service: 'text', assignee: 'text' });

incidentSchema.pre('save', function (next) {
  if (this.isModified('status')) {
    if (this.status === 'resolved' && !this.resolvedAt) {
      this.resolvedAt = new Date();
    } else if (this.status !== 'resolved') {
      this.resolvedAt = null;
    }
  }
  next();
});

module.exports = mongoose.model('Incident', incidentSchema);
