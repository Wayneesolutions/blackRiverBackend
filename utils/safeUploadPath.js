import path from "path";

/**
 * Resolve a user-supplied file name inside a fixed folder.
 *
 * Returns the absolute path when the name is a plain file name that stays inside
 * `baseDir`, or null when it could reach outside it (for example "../../.env",
 * an absolute path, or a name with a folder separator in it).
 */
export const resolveInsideDir = (baseDir, fileName) => {
  if (typeof fileName !== "string" || fileName.length === 0) return null;
  if (fileName.includes("\0")) return null;
  // Only plain file names are allowed: no folders, no "." or ".."
  if (fileName !== path.basename(fileName) || fileName.includes("\\")) return null;
  if (fileName === "." || fileName === "..") return null;

  const root = path.resolve(baseDir);
  const resolved = path.resolve(root, fileName);
  if (!resolved.startsWith(root + path.sep)) return null;
  return resolved;
};
