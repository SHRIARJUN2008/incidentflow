const Incident = require('../models/Incident');
const { AppError } = require('../middleware/errorHandler');

const getIncidents = async (req, res, next) => {
  try {
    const { status, severity, search, sort = '-createdAt' } = req.query;
    const filter = {};

    if (status && status !== 'all') {
      filter.status = status;
    }
    if (severity && severity !== 'all') {
      filter.severity = severity;
    }
    if (search && search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { title: regex },
        { description: regex },
        { service: regex },
        { assignee: regex },
      ];
    }

    const allowedSorts = ['-createdAt', 'createdAt', '-updatedAt', 'severity'];
    const sortOption = allowedSorts.includes(sort) ? sort : '-createdAt';

    const incidents = await Incident.find(filter).sort(sortOption).lean();

    const statsAgg = await Incident.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          open: {
            $sum: { $cond: [{ $in: ['$status', ['open', 'investigating', 'mitigated']] }, 1, 0] },
          },
          critical: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $eq: ['$severity', 'critical'] },
                    { $ne: ['$status', 'resolved'] },
                  ],
                },
                1,
                0,
              ],
            },
          },
          resolved: {
            $sum: { $cond: [{ $eq: ['$status', 'resolved'] }, 1, 0] },
          },
        },
      },
    ]);

    const stats = statsAgg[0] || { total: 0, open: 0, critical: 0, resolved: 0 };
    delete stats._id;

    res.json({
      success: true,
      data: incidents,
      stats,
    });
  } catch (err) {
    next(err);
  }
};

const getIncidentById = async (req, res, next) => {
  try {
    const incident = await Incident.findById(req.params.id);
    if (!incident) {
      return next(new AppError('Incident not found', 404));
    }
    res.json({ success: true, data: incident });
  } catch (err) {
    next(err);
  }
};

const createIncident = async (req, res, next) => {
  try {
    const { title, description, service, severity, status, assignee, rootCause } = req.body;

    const incident = new Incident({
      title,
      description,
      service,
      severity,
      status,
      assignee: assignee && assignee.trim() ? assignee.trim() : 'Unassigned',
      rootCause,
      timeline: [
        {
          author: assignee && assignee.trim() ? assignee.trim() : 'System',
          message: `Incident created with ${severity || 'medium'} severity.`,
        },
      ],
    });

    await incident.save();
    res.status(201).json({ success: true, data: incident });
  } catch (err) {
    next(err);
  }
};

const updateIncident = async (req, res, next) => {
  try {
    const incident = await Incident.findById(req.params.id);
    if (!incident) {
      return next(new AppError('Incident not found', 404));
    }

    const previousStatus = incident.status;
    const updatableFields = ['title', 'description', 'service', 'severity', 'status', 'assignee', 'rootCause'];

    updatableFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        incident[field] = req.body[field];
      }
    });

    if (req.body.status && req.body.status !== previousStatus) {
      incident.timeline.push({
        author: req.body.updatedBy?.trim() || incident.assignee || 'System',
        message: `Status changed from "${previousStatus}" to "${req.body.status}".`,
      });
    }

    await incident.save();
    res.json({ success: true, data: incident });
  } catch (err) {
    next(err);
  }
};

const addTimelineEntry = async (req, res, next) => {
  try {
    const incident = await Incident.findById(req.params.id);
    if (!incident) {
      return next(new AppError('Incident not found', 404));
    }

    incident.timeline.push({
      author: req.body.author.trim(),
      message: req.body.message.trim(),
    });

    await incident.save();
    res.status(201).json({ success: true, data: incident });
  } catch (err) {
    next(err);
  }
};

const deleteIncident = async (req, res, next) => {
  try {
    const incident = await Incident.findByIdAndDelete(req.params.id);
    if (!incident) {
      return next(new AppError('Incident not found', 404));
    }
    res.json({ success: true, message: 'Incident deleted successfully' });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getIncidents,
  getIncidentById,
  createIncident,
  updateIncident,
  addTimelineEntry,
  deleteIncident,
};
