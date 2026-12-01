import { pathToFileURL } from 'node:url';
const packageEntry = 'C:\\Program Files\\WindowsApps\\OpenAI.CodexPrimaryRuntime.v26-1123-915-0_26.1123.915.0_x64__3k8sg7r9htsxt\\dependencies\\node\\node_modules\\@oai\\artifact-tool\\dist\\artifact_tool.mjs';
export async function resolve(specifier, context, nextResolve) {
  if (specifier === '@oai/artifact-tool') {
    return nextResolve(pathToFileURL(packageEntry).href, context);
  }
  return nextResolve(specifier, context);
}
