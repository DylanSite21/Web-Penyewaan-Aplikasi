import { writeFile, mkdir } from "fs/promises";
import path from "path";

export async function saveThumbnail(file: File) {
  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  const uploadDir = path.join(
    process.cwd(),
    "public",
    "uploads",
    "applications"
  );

  await mkdir(uploadDir, {
    recursive: true,
  });

  const fileName =
    Date.now() +
    "-" +
    file.name.replace(/\s+/g, "-");

  const filePath = path.join(
    uploadDir,
    fileName
  );

  await writeFile(filePath, buffer);

  return `/uploads/applications/${fileName}`;
}