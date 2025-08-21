import { Frameworks } from "../frameworks.js";
import { getOtherFramework } from "../utils.js";
import {
  matchesRemote,
  getGitHubContents,
  getGiteeContents,
} from "../matches/matchesRemote.js";
import type { DetectionResult } from "../types.js";

export async function describeFrameworkRemote(body: any, octokit?: any, user?: any) : Promise<DetectionResult> {
  // 获取带检测项目的根目录
  const rootDir = body.RootDir?.replace(/^(\.|\/)*/, "").replace(/\/*$/, "");
  const retDir =
    body.Provider === "Github"
      ? await getGitHubContents(
          octokit,
          body,
          rootDir,
          ""
        )
      : await getGiteeContents(
          user,
          body,
          rootDir,
          ""
        );
  if (!retDir) {
    return getOtherFramework();
  }

  // 判断是否存在 package.json
  const hasPackageJson = retDir.data.some(
    (f: any) => f.name === "package.json"
  );
  if (!hasPackageJson) {
    return getOtherFramework();
  }

  // 获取 package.json
  const packageJson = body.Provider === "Github" ? await getGitHubContents(
    octokit,
    body,
    rootDir,
    "package.json"
  ) : await getGiteeContents(
    user,
    body,
    rootDir,
    "package.json"
  );

  if (!packageJson) {
    return getOtherFramework();
  }

  // 解析 package.json
  let pkgStr: string;
  try {
    pkgStr = Buffer.from(packageJson.data.content, "base64").toString();
  } catch {
    pkgStr = JSON.stringify({
      dependencies: {},
      devDependencies: {},
    });
  }

  // 逐个匹配框架
  for (const framework of Frameworks) {
    const frameworkInfo = await matchesRemote({
      ...framework,
      body,
      pkgStr,
      rootDir,
      retDir,
      octokit: body.Provider === "Github" ? octokit : null,
      user: body.Provider === "Gitee" ? user : null,
    });
    if (frameworkInfo !== undefined) {
      const result: DetectionResult = {
        ...frameworkInfo,
        BuildCmd: "npm run build",
        InstallCmd: "npm install",
      };
    
      if (retDir.data.some((f: any) => f.name === "pnpm-lock.yaml")) {
        result.InstallCmd = "pnpm install";
        result.BuildCmd = "pnpm run build";
      }
      if (retDir.data.some((f: any) => f.name === "yarn.lock")) {
        result.InstallCmd = "yarn install";
        result.BuildCmd = "yarn build";
      }
      if (retDir.data.some((f: any) => f.name === "bun.lockb")) {
        result.InstallCmd = "bun install";
        result.BuildCmd = "bun run build";
      }
      return result;
    }
  }

  // 如果都没有匹配到，则返回 other
  return getOtherFramework();
}
