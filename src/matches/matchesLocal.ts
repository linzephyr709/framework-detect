import type {
  Detector,
  FrameworkInfo,
  LocalDetectionParams,
} from "../types";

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
