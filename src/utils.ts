import { Frameworks } from "./frameworks";
import type { DetectionResult } from "./types";

export function getOtherFramework(): DetectionResult {
  const otherFramework = Frameworks.find((f) => f.name === "Other");
  if (!otherFramework) {
    throw new Error("Other framework not found");
  }
  return {
    ...otherFramework.info,
    BuildCmd: "",
    InstallCmd: "",
  };
}