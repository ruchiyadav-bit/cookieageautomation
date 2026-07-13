const router = require("express").Router();
const { authenticate } = require("../middleware/auth.middleware");
const generateController = require("../controllers/generate.controller");

// AI copy/design for cookie + age-verification widgets.
router.post("/", authenticate, generateController.generate);
// Optional blog-style landing wrapper used inside the cookie / age modules.
router.post("/landing", authenticate, generateController.generateLanding);

module.exports = router;
