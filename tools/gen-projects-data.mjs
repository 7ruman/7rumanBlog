// 把 projects.json 转成 projects-data.js（给 file:// 双击打开时用）
// 用法：node tools/gen-projects-data.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, "..");
const src = path.join(repo, "projects.json");
const out = path.join(repo, "projects-data.js");

const data = JSON.parse(fs.readFileSync(src, "utf8"));
const js = "window.__PROJECTS__ = " + JSON.stringify(data, null, 2) + ";\n";
fs.writeFileSync(out, js, "utf8");
console.log(`已生成 ${path.basename(out)}：${data.length} 个项目，${js.length} 字节`);
