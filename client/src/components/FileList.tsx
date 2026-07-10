import { useEffect, useState } from "react";
import { FileIcon, Inbox, Loader2 } from "lucide-react";

interface FileData {
  id: number;
  original_name: string;
  file_name: string;
  file_path: string;
  file_type: string;
  mime_type: string;
  file_size: number;
  uploaded_at: string;
}

export default function FileList() {
  const [files, setFiles] = useState<FileData[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchFiles = async () => {
    try {
      const response = await fetch("http://localhost:3000/files");
      const data = await response.json();
      setFiles(data);
    } catch (error) {
      console.error("Failed to load files:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFiles();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[200px] w-full items-center justify-center">
        <div className="flex items-center gap-2 text-sm text-neutral-400 dark:text-neutral-500">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading files...
        </div>
      </div>
    );
  }

  return (
    <section>
      {/* Header */}
      <div className="mb-6 flex items-center justify-between border-b border-neutral-200 pb-4 dark:border-neutral-800">
        <div>
          <h2 className="text-lg font-medium text-neutral-900 dark:text-neutral-100">
            Uploaded Files
          </h2>
          <p className="mt-1 text-sm text-neutral-500">Manage files stored in your bucket</p>
        </div>
        <span className="rounded-full border border-neutral-200 bg-neutral-100 px-3 py-1 text-xs font-medium text-neutral-700 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300">
          {files.length} {files.length === 1 ? "file" : "files"}
        </span>
      </div>

      {/* Empty state */}
      {files.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-neutral-200 bg-neutral-50 py-20 dark:border-neutral-800 dark:bg-neutral-900/40">
          <Inbox className="mb-3 h-8 w-8 text-neutral-400 dark:text-neutral-600" />
          <p className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
            No files uploaded
          </p>
          <p className="mt-1 text-sm text-neutral-500">Files you upload will appear here</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {files.map((file) => (
            <div
              key={file.id}
              className="group overflow-hidden rounded-lg border border-neutral-200 bg-white transition-colors hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-900 dark:hover:border-neutral-700"
            >
              {/* Preview */}
              <div className="flex aspect-video items-center justify-center overflow-hidden border-b border-neutral-200 bg-neutral-100 dark:border-neutral-800 dark:bg-neutral-950">
                {file.file_type === "image" && (
                  <img
                    src={`http://localhost:3000/uploads/${file.file_name}`}
                    alt={file.original_name}
                    className="h-full w-full object-cover"
                  />
                )}

                {file.file_type === "video" && (
                  <video controls className="h-full w-full object-cover">
                    <source
                      src={`http://localhost:3000/uploads/${file.file_name}`}
                      type={file.mime_type}
                    />
                  </video>
                )}

                {file.file_type !== "image" && file.file_type !== "video" && (
                  <a
                    href={`http://localhost:3000/uploads/${file.file_name}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex flex-col items-center gap-2 text-neutral-400 transition-colors hover:text-emerald-600 dark:text-neutral-500 dark:hover:text-emerald-400"
                  >
                    <FileIcon className="h-8 w-8" />
                    <span className="text-xs font-medium">Open file</span>
                  </a>
                )}
              </div>

              {/* Details */}
              <div className="p-4">
                <div className="mb-2 flex items-start justify-between gap-2">
                  <p
                    className="truncate text-sm font-medium text-neutral-900 dark:text-neutral-100"
                    title={file.original_name}
                  >
                    {file.original_name}
                  </p>
                  <span className="shrink-0 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-400">
                    {file.file_type}
                  </span>
                </div>

                <div className="space-y-1 text-xs text-neutral-500">
                  <p className="truncate font-mono">{file.mime_type}</p>
                  <div className="flex items-center justify-between">
                    <span>{(file.file_size / 1024 / 1024).toFixed(2)} MB</span>
                    <span>{new Date(file.uploaded_at).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
