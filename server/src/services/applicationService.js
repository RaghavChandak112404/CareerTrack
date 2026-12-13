const mongoose = require('mongoose');
const Application = require('../models/Application');
const Interview = require('../models/Interview');
const AppError = require('../utils/AppError');

const ALLOWED_FIELDS = [
  'company',
  'jobTitle',
  'jobUrl',
  'platform',
  'location',
  'jobType',
  'salary',
  'status',
  'priority',
  'appliedAt',
  'notes',
  'externalApplicationId',
  'source',
];

function pickAllowedFields(payload) {
  const data = {};
  for (const field of ALLOWED_FIELDS) {
    if (payload[field] !== undefined) {
      data[field] = payload[field];
    }
  }
  return data;
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Creates a new job application scoped to the authenticated user.
 */
async function createApplication(userId, payload) {
  const data = pickAllowedFields(payload);
  data.userId = userId;

  try {
    const application = await Application.create(data);
    return application;
  } catch (err) {
    if (err.code === 11000) {
      throw new AppError(
        'An application with this externalApplicationId already exists for this platform',
        409,
        'DUPLICATE_APPLICATION'
      );
    }
    throw err;
  }
}

/**
 * Retrieves paginated, filtered, and sorted applications for a user.
 */
async function getApplications(userId, query = {}) {
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || 10, 1), 100);
  const skip = (page - 1) * limit;

  const filter = { userId };

  if (query.status) filter.status = query.status;
  if (query.platform) filter.platform = query.platform;
  if (query.priority) filter.priority = query.priority;
  if (query.jobType) filter.jobType = query.jobType;

  if (query.search && query.search.trim()) {
    const regex = new RegExp(escapeRegex(query.search.trim()), 'i');
    filter.$or = [{ company: regex }, { jobTitle: regex }];
  }

  const sortField = query.sortBy === 'appliedAt' ? 'appliedAt' : 'createdAt';
  const sortDirection = query.sortOrder === 'asc' ? 1 : -1;

  const [applications, total] = await Promise.all([
    Application.find(filter)
      .sort({ [sortField]: sortDirection })
      .skip(skip)
      .limit(limit),
    Application.countDocuments(filter),
  ]);

  return {
    applications,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
}

/**
 * Retrieves a single application owned by the user.
 */
async function getApplicationById(userId, applicationId) {
  const application = await Application.findOne({ _id: applicationId, userId });
  if (!application) {
    throw new AppError('Application not found', 404, 'APPLICATION_NOT_FOUND');
  }
  return application;
}

/**
 * Updates an application owned by the user.
 */
async function updateApplication(userId, applicationId, payload) {
  const application = await Application.findOne({ _id: applicationId, userId });
  if (!application) {
    throw new AppError('Application not found', 404, 'APPLICATION_NOT_FOUND');
  }

  const updates = pickAllowedFields(payload);
  // Do not allow changing externalApplicationId or source arbitrarily unless provided
  Object.assign(application, updates);

  try {
    await application.save();
    return application;
  } catch (err) {
    if (err.code === 11000) {
      throw new AppError(
        'An application with this externalApplicationId already exists for this platform',
        409,
        'DUPLICATE_APPLICATION'
      );
    }
    throw err;
  }
}

/**
 * Deletes an application owned by the user and its associated interviews.
 */
async function deleteApplication(userId, applicationId) {
  const application = await Application.findOneAndDelete({ _id: applicationId, userId });
  if (!application) {
    throw new AppError('Application not found', 404, 'APPLICATION_NOT_FOUND');
  }

  await Interview.deleteMany({ applicationId, userId });
  return application;
}

/**
 * Computes aggregated statistics for the user's applications.
 */
async function getApplicationStats(userId) {
  const objectUserId = new mongoose.Types.ObjectId(userId);

  const [stats] = await Application.aggregate([
    { $match: { userId: objectUserId } },
    {
      $facet: {
        totalCount: [{ $count: 'count' }],
        byStatus: [{ $group: { _id: '$status', count: { $sum: 1 } } }],
        byPlatform: [{ $group: { _id: '$platform', count: { $sum: 1 } } }],
        byPriority: [{ $group: { _id: '$priority', count: { $sum: 1 } } }],
        byJobType: [{ $group: { _id: '$jobType', count: { $sum: 1 } } }],
      },
    },
  ]);

  const toMap = (arr) =>
    arr.reduce((acc, item) => {
      acc[item._id] = item.count;
      return acc;
    }, {});

  return {
    total: stats.totalCount[0]?.count || 0,
    byStatus: toMap(stats.byStatus),
    byPlatform: toMap(stats.byPlatform),
    byPriority: toMap(stats.byPriority),
    byJobType: toMap(stats.byJobType),
  };
}

module.exports = {
  createApplication,
  getApplications,
  getApplicationById,
  updateApplication,
  deleteApplication,
  getApplicationStats,
};
