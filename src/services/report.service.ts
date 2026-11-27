import { api, endpoint } from "./api";
import { ENDPOINTS } from "./endpoints";
import type { MedicalReport } from "@/types";

export const ALLOWED_REPORT_TYPES = ["application/pdf", "image/png", "image/jpeg"];
export const MAX_REPORT_BYTES = 10 * 1024 * 1024;

export function validateReport(file: File): string | null {
  if (!ALLOWED_REPORT_TYPES.includes(file.type)) return "Only PDF, PNG or JPG files are supported.";
  if (file.size > MAX_REPORT_BYTES) return "Files must be 10 MB or smaller.";
  return null;
}

export const reportService = {
  async list(): Promise<MedicalReport[]> {
    const { data } = await api.get(endpoint(ENDPOINTS.reports.list, "Medical reports"));
    return data;
  },
  async upload(file: File, category: string, onProgress: (pct: number) => void): Promise<MedicalReport> {
    const url = endpoint(ENDPOINTS.reports.upload, "Report upload");
    const form = new FormData();
    form.append("file", file);
    form.append("category", category);
    const { data } = await api.post(url, form, {
      onUploadProgress: (e) => e.total && onProgress(Math.round((e.loaded / e.total) * 100)),
    });
    return data;
  },
};
