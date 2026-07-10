import express from "express";
import upload from "./middleware/upload";
import db from "./config/db";
import cors from "cors";

const app = express();
app.use(express.json());
app.use(
  cors({
    origin: "http://localhost:5173",
  })
);

app.use("/uploads", express.static("uploads"));

app.post("/upload", upload.array("files", 100), async (req, res) => {
  try {
    const files = req.files as Express.Multer.File[];

    if (!files || files.length === 0) {
      return res.status(400).json({
        message: "No files uploaded",
      });
    }

    const values = files.map((file) => [
      file.originalname,
      file.filename,
      file.path,
      file.mimetype.split("/")[0],
      file.mimetype,
      file.size,
    ]);

    const sql = `
        INSERT INTO files
        (
          original_name,
          file_name,
          file_path,
          file_type,
          mime_type,
          file_size
        )
        VALUES ?
      `;

    await db.query(sql, [values]);

    res.json({
      message: "Files uploaded successfully",
      count: files.length,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Upload failed",
    });
  }
});

app.get("/files", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM files ORDER BY uploaded_at DESC");

    res.json(rows);
  } catch (error) {
    console.error(error);

    res.status(500).json({ message: "Failed to fetch files." });
  }
});

app.listen(3000, () => {
  console.log("Server running on port 3000");
});
