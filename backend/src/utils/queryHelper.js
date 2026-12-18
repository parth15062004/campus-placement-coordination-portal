import mongoose from 'mongoose';

/**
 * Builds a safe MongoDB identifier query condition.
 * Avoids CastError on _id when matching legacy alphanumeric strings (e.g. 'drive_01', 'std_01').
 */
export function buildIdQuery(id, extraFields = []) {
  if (!id) return {};
  const strId = String(id).trim();
  const conditions = [];

  if (mongoose.isValidObjectId(strId)) {
    conditions.push({ _id: strId });
  }

  conditions.push({ legacyId: strId });

  for (const field of extraFields) {
    conditions.push({ [field]: strId });
  }

  return conditions.length === 1 ? conditions[0] : { $or: conditions };
}
