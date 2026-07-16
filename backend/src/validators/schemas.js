const Joi = require("joi");

const policyholderSchema = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  email: Joi.string().email().required(),
  phone: Joi.string()
    .pattern(/^[0-9+\-\s]{7,15}$/)
    .required(),
  address: Joi.string().min(5).max(250).required(),
  dateOfBirth: Joi.date().less("now").optional(),
});

const policyholderUpdateSchema = policyholderSchema.fork(
  ["name", "email", "phone", "address"],
  (s) => s.optional()
);

const policySchema = Joi.object({
  policyNumber: Joi.string().min(3).max(30).required(),
  policyholderId: Joi.string().required(),
  type: Joi.string().valid("Life", "Health", "Vehicle", "Property").required(),
  coverageAmount: Joi.number().positive().required(),
  premiumAmount: Joi.number().positive().required(),
  startDate: Joi.date().required(),
  endDate: Joi.date().greater(Joi.ref("startDate")).required(),
  status: Joi.string().valid("Active", "Expired", "Cancelled").optional(),
});

const policyUpdateSchema = policySchema.fork(
  ["policyNumber", "policyholderId", "type", "coverageAmount", "premiumAmount", "startDate", "endDate"],
  (s) => s.optional()
);

const claimSchema = Joi.object({
  claimNumber: Joi.string().min(3).max(30).required(),
  policyId: Joi.string().required(),
  amountClaimed: Joi.number().positive().required(),
  dateOfClaim: Joi.date().optional(),
  description: Joi.string().min(5).max(500).required(),
  status: Joi.string().valid("Pending", "Approved", "Rejected").optional(),
});

const claimUpdateSchema = claimSchema.fork(
  ["claimNumber", "policyId", "amountClaimed", "description"],
  (s) => s.optional()
);

module.exports = {
  policyholderSchema,
  policyholderUpdateSchema,
  policySchema,
  policyUpdateSchema,
  claimSchema,
  claimUpdateSchema,
};
