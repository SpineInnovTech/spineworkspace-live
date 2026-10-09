"use client";

/**
 * Spine Document Viewer
 *
 * Renders documents, images, PDFs, and presentations from the Spine Fabric.
 * Documents are stored in R2 via spine.file table, with metadata in Neon.
 *
 * This component reads from the projection payload's document references
 * and renders them inline. It does NOT fetch documents directly from R2 —
 * documents are served through the governed Spine API.
 */

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  FileText,
  Image as ImageIcon,
  FileSpreadsheet,
  Presentation,
  File,
  Download,
  ExternalLink,
  Eye,
} from "lucide-react";

export interface SpineDocument {
  id: string;
  title: string;
  documentType: string;
  mimeType?: string;
  storageProvider?: string;
  storageKey?: string;
  sourceProvider?: string;
  sourceReference?: string;
  status: "draft" | "active" | "deprecated" | "archived";
  createdAt?: string;
  updatedAt?: string;
}

interface SpineDocumentViewerProps {
  documents: SpineDocument[];
  title?: string;
  maxItems?: number;
}

const DOC_ICONS: Record<string, typeof FileText> = {
  document: FileText,
  pdf: FileText,
  image: ImageIcon,
  spreadsheet: FileSpreadsheet,
  presentation: Presentation,
  report: FileText,
  contract: FileText,
  invoice: FileSpreadsheet,
};

const DOC_COLORS: Record<string, string> = {
  document: "var(--iw-info)",
  pdf: "var(--iw-danger)",
  image: "#10B981",
  spreadsheet: "var(--iw-success)",
  presentation: "var(--iw-warning)",
  report: "#8B5CF6",
  contract: "#06B6D4",
  invoice: "#EC4899",
};

function getDocIcon(type: string): typeof FileText {
  return DOC_ICONS[type.toLowerCase()] ?? File;
}

function getDocColor(type: string): string {
  return DOC_COLORS[type.toLowerCase()] ?? "var(--iw-text-muted)";
}

function formatFileSize(bytes?: number): string {
  if (!bytes) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function SpineDocumentViewer({
  documents,
  title = "Documents",
  maxItems = 20,
}: SpineDocumentViewerProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  if (documents.length === 0) {
    return (
      <Card className="p-6 text-center">
        <FileText className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
        <p className="text-sm text-muted-foreground">
          No documents in this projection. Documents, images, PDFs, and presentations
          appear here when connected sources contribute them through the Loader → Pipeline → Spine.
        </p>
      </Card>
    );
  }

  const displayed = documents.slice(0, maxItems);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold">{title}</h3>
        <Badge variant="secondary">{documents.length}</Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {displayed.map((doc) => {
          const Icon = getDocIcon(doc.documentType);
          const color = getDocColor(doc.documentType);
          const isSelected = selectedId === doc.id;

          return (
            <Card
              key={doc.id}
              className={`p-4 cursor-pointer transition hover:shadow-md ${
                isSelected ? "ring-2 ring-primary" : ""
              }`}
              onClick={() => setSelectedId(isSelected ? null : doc.id)}
            >
              <div className="flex items-start gap-3">
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: `${color}15` }}
                >
                  <Icon className="w-5 h-5" style={{ color }} />
                </div>

                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-sm truncate">{doc.title}</h4>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge variant="outline" className="text-[10px]">
                      {doc.documentType}
                    </Badge>
                    {doc.mimeType && (
                      <span className="text-[10px] text-muted-foreground">
                        {doc.mimeType}
                      </span>
                    )}
                    {doc.sourceProvider && (
                      <span className="text-[10px] text-muted-foreground">
                        via {doc.sourceProvider}
                      </span>
                    )}
                  </div>

                  {isSelected && (
                    <div className="mt-3 pt-3 border-t space-y-2">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span>Status: {doc.status}</span>
                        {doc.createdAt && (
                          <span>• Created: {new Date(doc.createdAt).toLocaleDateString()}</span>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" className="h-7 text-xs">
                          <Eye className="w-3 h-3 mr-1" />
                          View
                        </Button>
                        <Button size="sm" variant="outline" className="h-7 text-xs">
                          <Download className="w-3 h-3 mr-1" />
                          Download
                        </Button>
                        {doc.sourceReference && (
                          <Button size="sm" variant="outline" className="h-7 text-xs" asChild>
                            <a href={doc.sourceReference} target="_blank" rel="noopener noreferrer">
                              <ExternalLink className="w-3 h-3 mr-1" />
                              Source
                            </a>
                          </Button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {documents.length > maxItems && (
        <p className="text-xs text-muted-foreground text-center">
          Showing {maxItems} of {documents.length} documents
        </p>
      )}
    </div>
  );
}
