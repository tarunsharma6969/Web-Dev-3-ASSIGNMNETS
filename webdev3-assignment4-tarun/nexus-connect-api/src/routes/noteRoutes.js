const express = require("express");
const {
  createNote,
  listNotes,
  getAdminOverview,
  getNoteById,
  updateNote,
  deleteNote
} = require("../controllers/noteController");
const { verifyToken, requireRole } = require("../middleware/authGuard");

const router = express.Router();

router.use(verifyToken);

router.post("/", createNote);
router.get("/", listNotes);
router.get("/admin/overview", requireRole("admin"), getAdminOverview);
router.get("/:id", getNoteById);
router.put("/:id", updateNote);
router.delete("/:id", deleteNote);

module.exports = router;
