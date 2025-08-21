import axios from "axios";

/**
 * 匹配框架
 * @param name 框架名称
 * @param detectors 检测器，every 表示所有检测器都通过，some 表示至少一个检测器通过
 * @param info 框架信息
 * @param body 请求体
 * @param pkgStr package.json 内容
 * @param rootDir 项目的根目录
 * @param retDir 返回的项目目录
 * @param octokit octokit 实例
 * @returns 如果匹配到的框架，则返回对应框架信息，否则返回 undefined
 */
export async function matchesRemote({
  name,
  detectors,
  info,
  body,
  pkgStr,
  rootDir,
  retDir,
  octokit,
  user,
}: any) {
  if (!detectors) {
    return;
  }

  const { every, some } = detectors;
  if (every !== undefined && !Array.isArray(every)) return;
  if (some !== undefined && !Array.isArray(some)) return;

  const result = [];

  if (every) {
    // 所有条件都得通过
    const everyResult = await Promise.all(
      every.map((item: any) => check(item))
    );
    result.push(...everyResult);
  }

  if (some) {
    let someResult: string | undefined;
    // 至少一个条件通过
    for (const item of some) {
      const itemResult = await check(item);
      if (itemResult) {
        someResult = itemResult;
        break;
      }
    }
    result.push(someResult);
  }

  if (!result.every((res: any) => !!res)) return;

  return result[0];

  async function check({
    path,
    matchContent,
    matchPackage,
  }: {
    path: string;
    matchContent: string;
    matchPackage: string;
  }) {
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
      matchContent = `"(dev)?(d|D)ependencies":\\s*{[^}]*"${matchPackage}":\\s*"(.+?)"[^}]*}`;
    }

    // content 为带检测文件的内容，默认检测 package.json
    let content = pkgStr;

    if (path) {
      // 如果 path 不为空，则检测别的文件，比如 vite.config.js
      if (retDir.data.some((f: any) => f.name === path) === false) return;

      let retPackage = null;
      if (body.Provider === "Github") {
        retPackage = await getGitHubContents(
          octokit,
          body,
          rootDir,
          path
        );
      }
      if (body.Provider === "Gitee") {
        retPackage = await getGiteeContents(
          user,
          body,
          rootDir,
          path
        );
      }

      if (retPackage === null) return;

      content = Buffer.from(retPackage.data.content, "base64").toString();
    }

    if (matchContent) {
      const regex = new RegExp(matchContent, "m");
      const match = content.match(regex);
      if (!match) {
        return;
      }
    }

    return {
      ...info,
    };
  }
}

/**
 * 获取 GitHub 仓库内容中指定目录或文件的内容
 * @param octokit octokit 实例
 * @param namespace 仓库所属 namespace
 * @param repoName 仓库名称
 * @param rootDir 项目的根目录，如果为空，则表示获取仓库根目录
 * @param path 文件路径，如果为空，则表示获取仓库根目录
 */
export async function getGitHubContents(
  octokit: any,
  body: any,
  rootDir: string,
  path: string
) {
  return await octokit
    .request("GET /repos/{owner}/{repo}/contents/{path}", {
      owner: body.Namespace,
      repo: body.RepoName,
      path: rootDir ? (path ? rootDir + "/" + path : rootDir) : path,
      headers: {
        "X-GitHub-Api-Version": "2022-11-28",
        Accept: "application/vnd.github+json",
      },
    })
    .catch(() => null);
}

/**
 * 获取 Gitee 仓库内容中指定目录或文件的内容
 * @param httpService http 服务
 * @param body 请求体
 * @param user 用户
 * @param rootDir 项目的根目录，如果为空，则表示获取仓库根目录
 * @param path 文件路径，如果为空，则表示获取仓库根目录
 */
export async function getGiteeContents(
  user: any,
  body: any,
  rootDir: string,
  path: string
) {
  const segment = rootDir ? (path ? rootDir + "/" + path : rootDir) : path;

  try {
    const response = await axios.get(
      `https://gitee.com/api/v5/repos/${body.Namespace}/${body.RepoName}/contents/${segment}`,
      {
        params: {
          access_token: user.Token,
          owner: body.Namespace,
          repo: body.RepoName,
          path: segment,
        },
      }
    );
    return response;
  } catch {
    return null;
  }
}
