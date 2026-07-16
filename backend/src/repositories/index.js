// Stateless build — always backed by in-memory data structures.
// (This is the same seam the full project uses to later swap in a
// database-backed repository without touching controllers/routes.)
const policyholderRepo = require("./inMemory/policyholderRepo");
const policyRepo = require("./inMemory/policyRepo");
const claimRepo = require("./inMemory/claimRepo");

const useDb = false;

module.exports = { policyholderRepo, policyRepo, claimRepo, useDb };
