const Page = require("../models/Page");
const archiver = require("archiver");

exports.getAll = async (req, res) => {
  try {
    const rows = await Page.find({ user_id: req.user.id })
      .select("user_id type domain created_at updated_at")
      .sort({ created_at: -1 });
    res.json(rows);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.getById = async (req, res) => {
  try {
    const page = await Page.findOne({ _id: req.params.id, user_id: req.user.id });
    if (!page) return res.status(404).json({ message: "Page not found" });
    res.json(page);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.create = async (req, res) => {
  try {
    const { type, domain, html_content } = req.body;
    // One save slot per project: a project is identified by (user, type, domain).
    // Re-saving the same project overrides the existing record instead of
    // creating a duplicate in page history.
    if (domain) {
      const existing = await Page.findOne({ user_id: req.user.id, type, domain });
      if (existing) {
        existing.html_content = html_content;
        await existing.save();
        return res.status(200).json({ id: existing._id, type, domain, updated: true });
      }
    }
    const page = await Page.create({
      user_id: req.user.id,
      type,
      domain: domain || null,
      html_content
    });
    res.status(201).json({ id: page._id, type, domain });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.update = async (req, res) => {
  try {
    const { type, domain, html_content } = req.body;
    const update = { type, domain: domain || null, html_content };
    const page = await Page.findOneAndUpdate(
      { _id: req.params.id, user_id: req.user.id },
      update
    );
    if (!page) return res.status(404).json({ message: "Page not found" });
    res.json({ message: "Updated" });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.remove = async (req, res) => {
  try {
    const page = await Page.findOneAndDelete({ _id: req.params.id, user_id: req.user.id });
    if (!page) return res.status(404).json({ message: "Page not found" });
    res.json({ message: "Deleted" });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// ZIP download
exports.download = async (req, res) => {
  try {
    const page = await Page.findOne({ _id: req.params.id, user_id: req.user.id });
    if (!page) return res.status(404).json({ message: "Page not found" });
    const filename = `${page.type}-${page._id}`;

    res.setHeader("Content-Type", "application/zip");
    res.setHeader("Content-Disposition", `attachment; filename="${filename}.zip"`);

    const archive = archiver("zip", { zlib: { level: 9 } });
    archive.pipe(res);
    archive.append(page.html_content, { name: "index.html" });
    await archive.finalize();
  } catch (err) { res.status(500).json({ message: err.message }); }
};
