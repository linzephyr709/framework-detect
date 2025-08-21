// 新增：本地目录检测框架
import * as fs from "node:fs";
import * as pathModule from "node:path";
import { Frameworks } from "../frameworks.js";
import type { DirFile, DetectionResult } from "../types.js";
import { getOtherFramework } from "../utils.js";
import { matchesLocal } from "../matches/matchesLocal.js";

/**
 * 本地检测项目框架
 * @param projectRoot 本地项目根目录
 * @returns 框架信息
 */
export async function describeFramework(
  projectRoot: string
): Promise<DetectionResult> {
  // 读取根目录文件列表
  let dirFiles: DirFile[] = [];
  try {
    dirFiles = fs.readdirSync(projectRoot).map((name) => ({ name }));
  } catch {
    return getOtherFramework();
  }

  // 检查 package.json 是否存在
  const hasPackageJson = dirFiles.some((f) => f.name === "package.json");
  if (!hasPackageJson) {
    return getOtherFramework();
  }

  // 读取 package.json 内容
  let pkgStr = "";
  try {
    const pkgPath = pathModule.join(projectRoot, "package.json");
    pkgStr = fs.readFileSync(pkgPath, "utf-8");
  } catch {
    pkgStr = JSON.stringify({ dependencies: {}, devDependencies: {} });
  }

  // 本地读取文件内容的辅助函数
  async function getFileContent(filePath: string): Promise<string | null> {
    try {
      return fs.readFileSync(pathModule.join(projectRoot, filePath), "utf-8");
    } catch {
      return null;
    }
  }

  // 适配 matches 的参数
  for (const framework of Frameworks) {
    const frameworkInfo = await matchesLocal({
      ...framework,
      dirFiles,
      pkgStr,
      getFileContent,
    });
    if (frameworkInfo !== undefined) {
      const result: DetectionResult = {
        ...frameworkInfo,
        BuildCmd: "npm run build",
        InstallCmd: "npm install",
      };
    
      if (fs.existsSync(pathModule.join(projectRoot, "yarn.lock"))) {
        result.BuildCmd = "yarn build";
        result.InstallCmd = "yarn install";
      }
    
      if (fs.existsSync(pathModule.join(projectRoot, "pnpm-lock.yaml"))) {
        result.BuildCmd = "pnpm run build";
        result.InstallCmd = "pnpm install";
      }
    
      if (fs.existsSync(pathModule.join(projectRoot, "bun.lockb"))) {
        result.BuildCmd = "bun run build";
        result.InstallCmd = "bun install";
      }

      return result;
    }
  }

  return getOtherFramework();
}
