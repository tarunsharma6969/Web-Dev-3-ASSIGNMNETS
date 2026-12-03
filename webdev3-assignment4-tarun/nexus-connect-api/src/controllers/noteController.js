const mongoose = require("mongoose");
const Note = require("../models/Note");
const domainEmitter = require("../events/domainEmitter");

const createNote = async (req, res) => {
  try {
    const { title, content, priority, tags } = req.body;
    if (!title || !content) {
      return res.status(400).json({
        success: false,
        message: "Both title and content are required"
      });
    }

    const note = await Note.create({
      title,
      content,
      priority: ["low", "medium", "high"].includes(priority) ? priority : "medium",
      tags: Array.isArray(tags) ? tags : [],
      owner: req.user.id
    });

    domainEmitter.emit("note:saved", {
      title: note.title,
      ownerId: note.owner.toString(),
      priority: note.priority
    });

    return res.status(201).json({
      success: true,
      note
    });
  } catch (error) {
    console.error("[NoteController:createNote]", error.message);
    return res.status(500).json({ success: false, message: "Unable to create note" });
  }
};

const listNotes = async (req, res) => {
  try {
    const query = req.user.role === "admin" ? {} : { owner: req.user.id };
    const notes = await Note.find(query).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: notes.length,
      notes
    });
  } catch (error) {
    console.error("[NoteController:listNotes]", error.message);
    return res.status(500).json({ success: false, message: "Unable to retrieve notes" });
  }
};

const getAdminOverview = async (req, res) => {
  try {
    const notes = await Note.find().populate("owner", "username email role").sort({ createdAt: -1 });
    return res.status(200).json({
      success: true,
      totalNotes: notes.length,
      notes
    });
  } catch (error) {
    console.error("[NoteController:getAdminOverview]", error.message);
    return res.status(500).json({ success: false, message: "Unable to fetch admin overview" });
  }
};

const getNoteById = async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ success: false, message: "Invalid note identifier" });
  }

  const note = await Note.findById(req.params.id);
  if (!note) {
    return res.status(404).json({ success: false, message: "Note not found" });
  }

  if (note.owner.toString() !== req.user.id && req.user.role !== "admin") {
    return res.status(403).json({ success: false, message: "Forbidden: note belongs to another user" });
  }

  return res.status(200).json({ success: true, note });
};

const updateNote = async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ success: false, message: "Invalid note identifier" });
  }

  const note = await Note.findById(req.params.id);
  if (!note) {
    return res.status(404).json({ success: false, message: "Note not found" });
  }

  if (note.owner.toString() !== req.user.id && req.user.role !== "admin") {
    return res.status(403).json({ success: false, message: "Forbidden: note belongs to another user" });
  }

  const { title, content, priority, tags } = req.body;
  if (title !== undefined) note.title = title;
  if (content !== undefined) note.content = content;
  if (priority !== undefined && ["low", "medium", "high"].includes(priority)) {
    note.priority = priority;
  }
  if (Array.isArray(tags)) note.tags = tags;

  await note.save();
  return res.status(200).json({ success: true, note });
};

const deleteNote = async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ success: false, message: "Invalid note identifier" });
  }

  const note = await Note.findById(req.params.id);
  if (!note) {
    return res.status(404).json({ success: false, message: "Note not found" });
  }

  if (note.owner.toString() !== req.user.id && req.user.role !== "admin") {
    return res.status(403).json({ success: false, message: "Forbidden: note belongs to another user" });
  }

  await note.deleteOne();
  domainEmitter.emit("note:removed", {
    noteId: req.params.id,
    actorId: req.user.id
  });

  return res.status(200).json({ success: true, message: "Note deleted successfully" });
};

module.exports = {
  createNote,
  listNotes,
  getAdminOverview,
  getNoteById,
  updateNote,
  deleteNote
};
