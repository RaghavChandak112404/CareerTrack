const Application = require('../models/Application');
const {
  PLATFORMS,
  JOB_TYPES,
  APPLICATION_STATUSES,
  PRIORITIES,
} = require('../utils/constants');
const { normalizeText, normalizeUrl } = require('../utils/normalize');

function isValidHttpUrl(value) {
  if (!value) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Validates and normalizes a single raw import record.
 */
function validateAndNormalizeRecord(raw) {
  if (!raw || typeof raw !== 'object') {
    return { valid: false, reason: 'Record must be an object' };
  }

  const company = typeof raw.company === 'string' ? raw.company.trim() : '';
  const jobTitle = typeof raw.jobTitle === 'string' ? raw.jobTitle.trim() : '';

  if (!company) return { valid: false, reason: 'Missing required field: company' };
  if (!jobTitle) return { valid: false, reason: 'Missing required field: jobTitle' };

  const jobUrl = typeof raw.jobUrl === 'string' ? raw.jobUrl.trim() : undefined;
  if (jobUrl && !isValidHttpUrl(jobUrl)) {
    return { valid: false, reason: 'Invalid jobUrl (must be HTTP/HTTPS)' };
  }

  const platform = raw.platform ? String(raw.platform).toUpperCase() : 'OTHER';
  if (!PLATFORMS.includes(platform)) {
    return { valid: false, reason: `Invalid platform: ${raw.platform}` };
  }

  const jobType = raw.jobType ? String(raw.jobType).toUpperCase() : 'FULL_TIME';
  if (!JOB_TYPES.includes(jobType)) {
    return { valid: false, reason: `Invalid jobType: ${raw.jobType}` };
  }

  const status = raw.status ? String(raw.status).toUpperCase() : 'APPLIED';
  if (!APPLICATION_STATUSES.includes(status)) {
    return { valid: false, reason: `Invalid status: ${raw.status}` };
  }

  const priority = raw.priority ? String(raw.priority).toUpperCase() : 'MEDIUM';
  if (!PRIORITIES.includes(priority)) {
    return { valid: false, reason: `Invalid priority: ${raw.priority}` };
  }

  let appliedAt = new Date();
  if (raw.appliedAt) {
    const parsedDate = new Date(raw.appliedAt);
    if (Number.isNaN(parsedDate.getTime())) {
      return { valid: false, reason: 'Invalid appliedAt date' };
    }
    appliedAt = parsedDate;
  }

  const externalApplicationId =
    typeof raw.externalApplicationId === 'string' && raw.externalApplicationId.trim()
      ? raw.externalApplicationId.trim()
      : undefined;

  const normalizedRecord = {
    company,
    jobTitle,
    jobUrl,
    platform,
    location: typeof raw.location === 'string' ? raw.location.trim() : undefined,
    jobType,
    salary: typeof raw.salary === 'string' ? raw.salary.trim() : undefined,
    status,
    priority,
    appliedAt,
    notes: typeof raw.notes === 'string' ? raw.notes.trim() : undefined,
    externalApplicationId,
    source: 'IMPORT',
    _normalizedCompany: normalizeText(company),
    _normalizedJobTitle: normalizeText(jobTitle),
    _normalizedJobUrl: jobUrl ? normalizeUrl(jobUrl) : '',
  };

  return { valid: true, normalizedRecord };
}

/**
 * Checks whether a normalized record matches an existing application or batch entry.
 */
function buildDuplicateKeys(record) {
  const keys = [];
  if (record.externalApplicationId) {
    keys.push(`ext:${record.platform}:${record.externalApplicationId}`);
  }
  keys.push(`norm:${record._normalizedCompany}::${record._normalizedJobTitle}`);
  if (record._normalizedJobUrl) {
    keys.push(`url:${record._normalizedJobUrl}`);
  }
  return keys;
}

/**
 * Evaluates a batch of records for validity and duplicates without persisting.
 */
async function previewImport(userId, records) {
  const existingApps = await Application.find({ userId }).select(
    'platform externalApplicationId normalizedCompany normalizedJobTitle normalizedJobUrl'
  );

  const seenKeys = new Set();
  for (const app of existingApps) {
    if (app.externalApplicationId) {
      seenKeys.add(`ext:${app.platform}:${app.externalApplicationId}`);
    }
    if (app.normalizedCompany && app.normalizedJobTitle) {
      seenKeys.add(`norm:${app.normalizedCompany}::${app.normalizedJobTitle}`);
    }
    if (app.normalizedJobUrl) {
      seenKeys.add(`url:${app.normalizedJobUrl}`);
    }
  }

  let validCount = 0;
  let duplicateCount = 0;
  let invalidCount = 0;

  const items = records.map((raw, index) => {
    const check = validateAndNormalizeRecord(raw);
    if (!check.valid) {
      invalidCount += 1;
      return {
        index,
        status: 'INVALID',
        reason: check.reason,
        raw,
      };
    }

    const keys = buildDuplicateKeys(check.normalizedRecord);
    const isDuplicate = keys.some((key) => seenKeys.has(key));

    if (isDuplicate) {
      duplicateCount += 1;
      return {
        index,
        status: 'DUPLICATE',
        reason: 'Matches an existing application or earlier record in this import',
        record: stripInternalFields(check.normalizedRecord),
      };
    }

    keys.forEach((key) => seenKeys.add(key));
    validCount += 1;
    return {
      index,
      status: 'VALID',
      reason: null,
      record: stripInternalFields(check.normalizedRecord),
    };
  });

  return {
    total: records.length,
    validCount,
    duplicateCount,
    invalidCount,
    items,
  };
}

function stripInternalFields(record) {
  const { _normalizedCompany, _normalizedJobTitle, _normalizedJobUrl, ...clean } = record;
  return clean;
}

/**
 * Imports valid, non-duplicate records into the user's applications.
 */
async function confirmImport(userId, records) {
  const preview = await previewImport(userId, records);

  const createdApplications = [];
  const skipped = [];

  for (const item of preview.items) {
    if (item.status !== 'VALID') {
      skipped.push({
        index: item.index,
        status: item.status,
        reason: item.reason,
      });
      continue;
    }

    try {
      const created = await Application.create({
        ...item.record,
        userId,
      });
      createdApplications.push(created);
    } catch (err) {
      if (err.code === 11000) {
        skipped.push({
          index: item.index,
          status: 'DUPLICATE',
          reason: 'Duplicate application detected during persistence',
        });
      } else {
        throw err;
      }
    }
  }

  return {
    createdCount: createdApplications.length,
    skippedCount: skipped.length,
    createdApplications,
    skipped,
  };
}

module.exports = {
  previewImport,
  confirmImport,
};
