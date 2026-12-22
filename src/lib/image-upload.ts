import { API_URL } from "@/lib/api";
import { authClient } from "@/lib/auth-client";

export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const MAX_SOURCE_BYTES = 10 * 1024 * 1024; // the biggest file a person may pick
export const MAX_UPLOAD_BYTES = 3 * 1024 * 1024; // the biggest file the server accepts
export const MAX_DIMENSION = 1600;

export type UploadPurpose = "profile" | "listing" | "document";

export class UploadError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "UploadError";
  }
}

// Returns a message for the user, or null when the file is fine to use.
export function validateImageFile(file: { type: string; size: number }): string | null {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) return "Choose a JPEG, PNG or WebP image";
  if (file.size === 0) return "That file is empty";
  if (file.size > MAX_SOURCE_BYTES) return "That image is larger than 10 MB";
  return null;
}

export function fitWithin(width: number, height: number, max = MAX_DIMENSION): { width: number; height: number } {
  const longest = Math.max(width, height);
  if (longest <= max) return { width, height };
  const scale = max / longest;
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new UploadError("We could not read that image"));
    reader.readAsDataURL(blob);
  });
}

// Phone photos are often 5 to 10 MB. We shrink them in the browser and send a small JPEG instead.
export async function prepareImage(file: File): Promise<string> {
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    const { width, height } = fitWithin(bitmap.width, bitmap.height);

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas is not available");

    context.fillStyle = "#ffffff"; // transparent PNGs become white instead of black
    context.fillRect(0, 0, width, height);
    context.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
    if (!blob) throw new Error("Could not encode the image");
    return await blobToDataUrl(blob);
  } catch {
    // The browser could not resize it. Send the original, but only if the server will accept it.
    if (file.size > MAX_UPLOAD_BYTES) {
      throw new UploadError("That image is too large. Try a smaller photo.");
    }
    return blobToDataUrl(file);
  }
}

// The user must be logged in: the server checks the JWT. Returns the public URL of the uploaded image.
export async function uploadImage(file: File, purpose: UploadPurpose = "listing"): Promise<string> {
  const problem = validateImageFile(file);
  if (problem) throw new UploadError(problem);

  const image = await prepareImage(file);

  const { data, error } = await authClient.token();
  if (error || !data?.token) throw new UploadError("Please log in again and retry the upload");

  let response: Response;
  try {
    response = await fetch(`${API_URL}/api/v1/uploads/images`, {
      method: "POST",
      headers: { Authorization: `Bearer ${data.token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ image, purpose }),
    });
  } catch {
    throw new UploadError("We could not reach the server. Check your connection.");
  }

  const body = await response.json().catch(() => null);
  if (!response.ok) {
    throw new UploadError(
      response.status === 413
        ? "That image is too large. Try a smaller photo."
        : (body?.message ?? "The upload failed. Please try again."),
    );
  }

  const url = body?.data?.url;
  if (typeof url !== "string") throw new UploadError("The upload failed. Please try again.");
  return url;
}