const express = require('express');
const {
  getIncidents,
  getIncidentById,
  createIncident,
  updateIncident,
  addTimelineEntry,
  deleteIncident,
} = require('../controllers/incidentController');
const { validateObjectId, validateTimelineEntry } = require('../middleware/validateRequest');

const router = express.Router();

router.route('/').get(getIncidents).post(createIncident);

router
  .route('/:id')
  .get(validateObjectId, getIncidentById)
  .patch(validateObjectId, updateIncident)
  .delete(validateObjectId, deleteIncident);

router.post('/:id/timeline', validateObjectId, validateTimelineEntry, addTimelineEntry);

module.exports = router;
