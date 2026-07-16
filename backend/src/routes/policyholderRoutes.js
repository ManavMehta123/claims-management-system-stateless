const router = require("express").Router();
const controller = require("../controllers/policyholderController");
const validate = require("../validators/validate");
const { policyholderSchema, policyholderUpdateSchema } = require("../validators/schemas");

router.post("/", validate(policyholderSchema), controller.create);
router.get("/", controller.findAll);
router.get("/:id", controller.findOne);
router.put("/:id", validate(policyholderUpdateSchema), controller.update);
router.delete("/:id", controller.remove);

module.exports = router;
