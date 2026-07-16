const router = require("express").Router();
const controller = require("../controllers/claimController");
const validate = require("../validators/validate");
const { claimSchema, claimUpdateSchema } = require("../validators/schemas");

router.post("/", validate(claimSchema), controller.create);
router.get("/", controller.findAll); // supports ?policyId=
router.get("/:id", controller.findOne);
router.put("/:id", validate(claimUpdateSchema), controller.update);
router.delete("/:id", controller.remove);

module.exports = router;
