import { useRef, useState } from "react";
import type { ChangeEvent, DragEvent } from "react";
import { toast } from "react-hot-toast";
import { UploadCloud, X, File as FileIcon, Loader2 } from "lucide-react";

export default function FileUpload() {
  const [files, setFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const addFiles = (incoming: FileList | null) => {
    if (!incoming) return;
    setFiles((prev) => [...prev, ...Array.from(incoming)]);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    addFiles(e.target.files);
  };

  const handleDrop = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setIsDragging(false);

    if (uploading) return;

    addFiles(e.dataTransfer.files);
  };
  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const uploadFiles = () => {
    if (files.length === 0 || uploading) return;

    const formData = new FormData();
    files.forEach((file) => {
      formData.append("files", file);
    });

    setUploading(true);
    setProgress(0);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", "http://localhost:3000/upload");

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        setProgress(Math.round((event.loaded / event.total) * 100));
      }
    };

    xhr.onload = () => {
      setUploading(false);

      if (xhr.status >= 200 && xhr.status < 300) {
        let message = "Files uploaded successfully";
        try {
          const data = JSON.parse(xhr.responseText);
          message = data.message ?? message;
        } catch {
          // response wasn't JSON — fall back to default message
        }
        toast.success(message);
        setFiles([]);
        setProgress(0);
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
      } else {
        setProgress(0);
        toast.error("Upload failed");
      }
    };

    xhr.onerror = () => {
      setUploading(false);
      setProgress(0);
      toast.error("Upload failed");
    };

    xhr.send(formData);
  };

  return (
    <section>
      {/* Header */}
      <div className="mb-6 border-b border-neutral-200 pb-4 dark:border-neutral-800">
        <h2 className="text-lg font-medium text-neutral-900 dark:text-neutral-100">
          Bulk Upload Files
        </h2>
        <p className="mt-1 text-sm text-neutral-500">
          Drag and drop files, or browse from your device
        </p>
      </div>

      {/* Dropzone */}
      <label
        htmlFor="file-upload-input"
        onDragOver={(e) => {
          e.preventDefault();
          if (!uploading) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`flex flex-col items-center justify-center rounded-lg border border-dashed px-6 py-12 text-center transition-colors ${
          uploading ? "cursor-not-allowed opacity-60" : "cursor-pointer"
        } ${
          isDragging
            ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/20"
            : "border-neutral-200 bg-neutral-50 hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-900/40 dark:hover:border-neutral-700"
        }`}
      >
        <UploadCloud
          className={`mb-3 h-8 w-8 ${
            isDragging
              ? "text-emerald-600 dark:text-emerald-400"
              : "text-neutral-400 dark:text-neutral-600"
          }`}
        />
        <p className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
          <span className="text-emerald-600 dark:text-emerald-400">Click to upload</span> or drag
          and drop
        </p>
        <p className="mt-1 text-xs text-neutral-500">Any file type, multiple files supported</p>
        <input
          id="file-upload-input"
          ref={fileInputRef}
          type="file"
          multiple
          disabled={uploading}
          onChange={handleChange}
          className="hidden"
        />
      </label>

      {/* Upload progress */}
      {uploading && (
        <div className="mt-4">
          <div className="mb-1.5 flex items-center justify-between text-xs text-neutral-500">
            <span className="flex items-center gap-1.5">
              <Loader2 className="h-3 w-3 animate-spin" />
              Uploading {files.length} {files.length === 1 ? "file" : "files"}
              ...
            </span>
            <span className="font-medium text-neutral-700 dark:text-neutral-300">{progress}%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800">
            <div
              className="h-full rounded-full bg-emerald-500 transition-[width] duration-150 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {/* Selected files */}
      {files.length > 0 && (
        <div className="mt-4 space-y-2">
          {files.map((file, index) => (
            <div
              key={`${file.name}-${index}`}
              className="flex items-center justify-between rounded-lg border border-neutral-200 bg-white px-4 py-3 dark:border-neutral-800 dark:bg-neutral-900"
            >
              <div className="flex min-w-0 items-center gap-3">
                <FileIcon className="h-4 w-4 shrink-0 text-neutral-400 dark:text-neutral-500" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-neutral-900 dark:text-neutral-200">
                    {file.name}
                  </p>
                  <p className="text-xs text-neutral-500">
                    {(file.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
              </div>
              <button
                onClick={() => removeFile(index)}
                disabled={uploading}
                className="shrink-0 rounded-md p-1 text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-700 disabled:pointer-events-none disabled:opacity-50 dark:text-neutral-500 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
                aria-label={`Remove ${file.name}`}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Footer / actions */}
      <div className="mt-6 flex items-center justify-between border-t border-neutral-200 pt-4 dark:border-neutral-800">
        <span className="text-xs text-neutral-500">
          {files.length > 0
            ? `${files.length} file${files.length > 1 ? "s" : ""} selected`
            : "No files selected"}
        </span>
        <button
          onClick={uploadFiles}
          disabled={files.length === 0 || uploading}
          className="flex items-center gap-2 rounded-md bg-emerald-500 px-4 py-2 text-sm font-medium text-neutral-950 transition-colors hover:bg-emerald-400 disabled:cursor-not-allowed disabled:bg-neutral-200 disabled:text-neutral-400 dark:disabled:bg-neutral-800 dark:disabled:text-neutral-500"
        >
          {uploading && <Loader2 className="h-4 w-4 animate-spin" />}
          {uploading ? "Uploading..." : "Upload"}
        </button>
      </div>
    </section>
  );
}
