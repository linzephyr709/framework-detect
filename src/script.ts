// 新增：本地目录检测框架
import * as fs from "node:fs";
import * as pathModule from "node:path";
import { Frameworks } from "./frameworks.js";
import type {
  FrameworkInfo,
  DirFile,
  LocalDetectionParams,
  DetectionResult,
  Detector,
} from "./types.js";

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
    const otherFramework = Frameworks.find((f) => f.name === "Other");
    if (!otherFramework) {
      throw new Error("Other framework not found"); 
    }
    return infoToResult(otherFramework.info, projectRoot);
  }

  // 检查 package.json 是否存在
  const hasPackageJson = dirFiles.some((f) => f.name === "package.json");
  if (!hasPackageJson) {
    const otherFramework = Frameworks.find((f) => f.name === "Other");
    if (!otherFramework) {
      throw new Error("Other framework not found");
    }
    return infoToResult(otherFramework.info, projectRoot);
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
      return infoToResult(frameworkInfo, projectRoot);
    }
  }

  const otherFramework = Frameworks.find((f) => f.name === "Other");
  if (!otherFramework) {
    throw new Error("Other framework not found");
  }

  return infoToResult(otherFramework.info, projectRoot);
}

export async function matchesLocal({
  name,
  detectors,
  info,
  dirFiles,
  pkgStr,
  getFileContent,
}: LocalDetectionParams): Promise<FrameworkInfo | undefined> {
  if (!detectors) return undefined;
  const { every, some } = detectors;
  if (every !== undefined && !Array.isArray(every)) return undefined;
  if (some !== undefined && !Array.isArray(some)) return undefined;

  const result: (FrameworkInfo | undefined)[] = [];

  if (every) {
    // 所有条件都得通过
    const everyResult = await Promise.all(every.map((item) => check(item)));
    result.push(...everyResult);
  }

  if (some) {
    let someResult: FrameworkInfo | undefined;
    // 至少一个条件通过
    for (const item of some) {
      const itemResult = await check(item);
      if (itemResult) {
        someResult = itemResult;
        break;
      }
    }
    if (someResult) {
      result.push(someResult);
    }
  }

  if (!result.every((res) => !!res)) return undefined;
  return result[0];

  async function check({
    path,
    matchContent,
    matchPackage,
  }: Detector): Promise<FrameworkInfo | undefined> {
    if (matchPackage && matchContent) {
      throw new Error(
        `Cannot specify "matchPackage" and "matchContent" in the same detector for "${name}"`
      );
    }
    if (matchPackage && path) {
      throw new Error(
        `Cannot specify "matchPackage" and "path" in the same detector for "${name}" because "path" is assumed to be "package.json".`
      );
    }
    if (!path && !matchPackage) {
      throw new Error(
        `Must specify either "path" or "matchPackage" in detector for "${name}".`
      );
    }
    if (matchPackage) {
      matchContent = `"(dev)?(d|D)ependencies":\\s*{[^}]*\"${matchPackage}\":\\s*\"(.+?)\"[^}]*}`;
    }

    // content 为带检测文件的内容，默认检测 package.json
    let content = pkgStr;

    if (path) {
      // 检查文件是否存在
      if (!dirFiles.some((f) => f.name === path)) return undefined;
      // 读取文件内容
      const fileContent = await getFileContent(path);
      if (fileContent === null) return undefined;
      content = fileContent;
    }

    if (matchContent) {
      const regex = new RegExp(matchContent, "m");
      const match = content.match(regex);
      if (!match) {
        return undefined;
      }
    }

    return {
      ...info,
    };
  }
}

function infoToResult(info: FrameworkInfo, projectRoot: string): DetectionResult {
  const result: DetectionResult = {
    ...info,
    BuildCmd: "npm run build",
    InstallCmd: "npm install"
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