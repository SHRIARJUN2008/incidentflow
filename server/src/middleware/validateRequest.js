const mongoose = require('mongoose');
const { AppError } = require('./errorHandler');

const validateObjectId = (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return next(new AppError('Invalid incident ID format', 400));
  }
  next();
};

const validateTimelineEntry = (req, res, next) => {
  const { author, message } = req.body;
  const errors = [];

  if (!author || typeof author !== 'string' || author.trim().length < 1) {
    errors.push({ field: 'author', message: 'Author is required' });
  }
  if (!message || typeof message !== 'string' || message.trim().length < 2) {
    errors.push({ field: 'message', message: 'Message must be at least 2 characters' });
  }

  if (errors.length > 0) {
    return next(new AppError('Validation failed', 400, errors));
  }
  next();
};

module.exports = {
  validateObjectId,
  validateTimelineEntry,
};
