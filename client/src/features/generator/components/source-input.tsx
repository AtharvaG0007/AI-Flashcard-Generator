import { FileImage, FileText, Globe, Text, Youtube } from "lucide-react";
import { type ChangeEvent } from "react";
import { Tabs, TabsList, TabsTrigger } from "../../../components/ui/tabs";
import { Textarea } from "../../../components/ui/textarea";
import { Input } from "../../../components/ui/input";
import type { GenerateValues } from "../schema";

const sourceOptions = [
  { icon: Text, label: "Text", value: "text" },
  { icon: FileText, label: "PDF", value: "pdf" },
  { icon: FileImage, label: "Image", value: "image" },
  { icon: Globe, label: "Website", value: "website" },
  { icon: Youtube, label: "YouTube", value: "youtube" },
] as const;

interface SourceInputProps {
  content: string;
  file: File | null;
  onContentChange: (content: string) => void;
  onFileChange: (file: File | null) => void;
  onSourceTypeChange: (sourceType: GenerateValues["sourceType"]) => void;
  sourceType: GenerateValues["sourceType"];
}

export function SourceInput({
  content,
  file,
  onContentChange,
  onFileChange,
  onSourceTypeChange,
  sourceType,
}: SourceInputProps) {
  const isFileSource = sourceType === "pdf" || sourceType === "image";
  const placeholder =
    sourceType === "website"
      ? "https://example.com/article"
      : sourceType === "youtube"
        ? "Paste a transcript or YouTube URL"
        : "Paste lecture notes, docs, or any source text";

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    onFileChange(event.target.files?.[0] ?? null);
  }

  return (
    <div className="space-y-4">
      <Tabs
        onValueChange={(value) => onSourceTypeChange(value as GenerateValues["sourceType"])}
        value={sourceType}
      >
        <TabsList className="grid h-auto w-full grid-cols-2 gap-1 sm:grid-cols-5">
          {sourceOptions.map((option) => (
            <TabsTrigger className="gap-2" key={option.value} value={option.value}>
              <option.icon className="h-4 w-4" aria-hidden />
              {option.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      {isFileSource ? (
        <div className="rounded-lg border border-dashed p-6">
          <Input
            accept={sourceType === "pdf" ? "application/pdf" : "image/*"}
            aria-label={`Upload ${sourceType}`}
            onChange={handleFileChange}
            type="file"
          />
          <p className="mt-3 text-sm text-muted-foreground">
            {file ? file.name : "Upload a file and add optional context below."}
          </p>
          <Textarea
            className="mt-4"
            onChange={(event) => onContentChange(event.target.value)}
            placeholder="Optional context, chapter title, or extraction notes"
            value={content}
          />
        </div>
      ) : (
        <Textarea
          onChange={(event) => onContentChange(event.target.value)}
          placeholder={placeholder}
          value={content}
        />
      )}
    </div>
  );
}
