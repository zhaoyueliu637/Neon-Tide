// Run from the project root with npm run build.
const fs = require("node:fs");
const esbuild = require("esbuild");

// The source files share one lexical scope. Keep the initialization order explicit.
const parts = [
  "core", "forms", "towers", "streets", "avenue", "details", "city",
  "coupe", "rides", "vehicles", "whale", "landscape", "terrain",
  "play", "relay", "garage", "rider", "extras", "wheel",
  "audio", "cockpit", "ui", "run",
];
const read = path => fs.readFileSync(path, "utf8").replace(/\r\n/g, "\n");
const source = parts.map(name => read(`src/${name}.js`)).join("\n");
const result = esbuild.buildSync({
  stdin: { contents: source, resolveDir: process.cwd(), sourcefile: "game.js" },
  bundle: true,
  minify: true,
  write: false,
  target: "chrome100",
});

const script = result.outputFiles[0].text.replace(/<\/script/gi, "<\\/script");
const license = read("node_modules/three/LICENSE");
const page = read("src/index.html")
  .replace("<!--ui-->", () => read("src/ui.html"))
  .replace("/*bundle*/", () => script + "\n/*" + license + "*/");
fs.writeFileSync("index.html", page);
console.log("Built index.html");

