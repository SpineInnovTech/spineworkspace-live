import { useState } from "react";
import { Image, Search, Upload, Grid3x3, List, FileImage, FileVideo, File } from "lucide-react";

interface MediaItem {
  id: string;
  name: string;
  type: "image" | "video" | "document";
  size: string;
}

const mediaItems: MediaItem[] = [
  { id: "m1", name: "hero-banner-apac.jpg", type: "image", size: "2.4 MB" },
  { id: "m2", name: "product-demo.mp4", type: "video", size: "48 MB" },
  { id: "m3", name: "case-study-techserve.pdf", type: "document", size: "3.2 MB" },
];

const typeIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  image: FileImage,
  video: FileVideo,
  document: File,
};

export function MediaView() {
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const filtered = mediaItems.filter((m) => m.name.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <div className="p-6 space-y-6 overflow-y-auto h-full">
      <div className="flex items-center justify-between">
        <div>
          <h2>Media Library</h2>
          <p className="text-sm text-muted-foreground mt-1">Manage images, videos, and files</p>
        </div>
        <div className="flex gap-2">
          <div className="flex p-0.5 bg-secondary rounded-md">
            <button onClick={() => setViewMode("grid")} className={`px-3 py-1 rounded ${viewMode === "grid" ? "bg-card" : "text-muted-foreground"}`}><Grid3x3 className="w-3.5 h-3.5" /></button>
            <button onClick={() => setViewMode("list")} className={`px-3 py-1 rounded ${viewMode === "list" ? "bg-card" : "text-muted-foreground"}`}><List className="w-3.5 h-3.5" /></button>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm"><Upload className="w-4 h-4" /> Upload</button>
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input type="text" placeholder="Search media files..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full pl-9 pr-3 py-2 bg-secondary rounded-md text-sm border-none outline-none" />
      </div>

      {viewMode === "grid" ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {filtered.map((item) => {
            const TypeIcon = typeIcons[item.type];
            return (
              <div key={item.id} className="bg-card border border-border rounded-lg p-3">
                <div className="aspect-square rounded-md bg-secondary/50 flex items-center justify-center mb-2">
                  <TypeIcon className="w-8 h-8 text-muted-foreground" />
                </div>
                <div className="text-xs font-medium truncate">{item.name}</div>
                <div className="text-[10px] text-muted-foreground">{item.size}</div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-card border border-border rounded-lg overflow-hidden">
          {filtered.map((item) => {
            const TypeIcon = typeIcons[item.type];
            return (
              <div key={item.id} className="flex items-center gap-3 p-3 border-b border-border/50">
                <TypeIcon className="w-4 h-4 text-muted-foreground" />
                <div className="flex-1 text-xs">{item.name}</div>
                <div className="text-[10px] text-muted-foreground">{item.size}</div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
