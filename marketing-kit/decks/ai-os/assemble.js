const pptxgen = require("pptxgenjs");
const fs = require("fs"),
  path = require("path");
const manifest = JSON.parse(
  fs.readFileSync(path.join(__dirname, "spineworkspace-ai-os.slides", "manifest.json"), "utf8")
);
const p = new pptxgen();
p.layout = "LAYOUT_WIDE";
p.author = "Nirmal";
p.company = "SpineWorkspace";
p.title = "SpineWorkspace AI OS";
p.subject = "AI OS presentation (skill template, canon-adapted)";
manifest.playlist.forEach((f) => {
  const img = path.join(__dirname, "render", f.replace(".html", ".png"));
  const s = p.addSlide();
  s.background = { color: "FFFFFF" };
  s.addImage({ path: img, x: 0, y: 0, w: 13.333, h: 7.5 });
});
p.writeFile({ fileName: "spineworkspace-ai-os.pptx" }).then(() =>
  console.log("WROTE spineworkspace-ai-os.pptx")
);
