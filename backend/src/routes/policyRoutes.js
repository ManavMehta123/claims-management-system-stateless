const router = require("express").Router();
const controller = require("../controllers/policyController");
const validate = require("../validators/validate");
const { policySchema, policyUpdateSchema } = require("../validators/schemas");

router.post("/", validate(policySchema), controller.create);
router.get("/", controller.findAll); // supports ?policyholderId=
router.get("/:id", controller.findOne);
router.put("/:id", validate(policyUpdateSchema), controller.update);
router.delete("/:id", controller.remove);

module.exports = router;
