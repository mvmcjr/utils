import yaml from "js-yaml"

export type ConfigEntry = Record<string, string>

export type InputFormat = "k8s-configmap" | "k8s-deployment" | "launchsettings" | "env-object"

// ----- k8s ConfigMap -----

interface K8sConfigMap {
  apiVersion?: string
  kind?: string
  metadata?: { name?: string; namespace?: string; [key: string]: unknown }
  data?: Record<string, string>
}

function isK8sConfigMap(obj: unknown): obj is K8sConfigMap {
  const o = obj as K8sConfigMap
  return (
    typeof obj === "object" &&
    obj !== null &&
    o.kind === "ConfigMap" &&
    typeof o.data === "object"
  )
}

function parseK8sConfigMap(text: string): ConfigEntry {
  const parsed = yaml.load(text)
  if (!isK8sConfigMap(parsed)) throw new Error("Not a valid k8s ConfigMap YAML")
  return Object.fromEntries(
    Object.entries(parsed.data ?? {}).map(([k, v]) => [k, String(v)])
  )
}

// ----- k8s Deployment -----

interface EnvVar {
  name: string
  value?: string
  valueFrom?: unknown
}

interface Container {
  name?: string
  env?: EnvVar[]
}

interface K8sDeployment {
  kind?: string
  spec?: {
    template?: {
      spec?: {
        containers?: Container[]
        initContainers?: Container[]
      }
    }
  }
}

function isK8sDeployment(obj: unknown): obj is K8sDeployment {
  const o = obj as K8sDeployment
  return typeof obj === "object" && obj !== null && o.kind === "Deployment"
}

function parseK8sDeployment(text: string): ConfigEntry {
  const parsed = yaml.load(text)
  if (!isK8sDeployment(parsed)) throw new Error("Not a valid k8s Deployment YAML")

  const containers = parsed.spec?.template?.spec?.containers ?? []
  const result: ConfigEntry = {}

  for (const container of containers) {
    for (const envVar of container.env ?? []) {
      if (envVar.value !== undefined) {
        result[envVar.name] = String(envVar.value)
      }
      // skip valueFrom (secrets/configMapKeyRef) — no static value
    }
  }

  return result
}

// ----- launchSettings.json -----

interface LaunchProfile {
  commandName?: string
  environmentVariables?: Record<string, string>
  [key: string]: unknown
}

interface LaunchSettings {
  profiles?: Record<string, LaunchProfile>
  [key: string]: unknown
}

function isLaunchSettings(obj: unknown): obj is LaunchSettings {
  const o = obj as LaunchSettings
  return typeof obj === "object" && obj !== null && typeof o.profiles === "object"
}

function parseLaunchSettings(text: string): ConfigEntry {
  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    throw new Error("Not valid JSON")
  }
  if (!isLaunchSettings(parsed)) throw new Error("Not a valid launchSettings.json")

  const merged: ConfigEntry = {}
  for (const profile of Object.values(parsed.profiles ?? {})) {
    for (const [k, v] of Object.entries(profile.environmentVariables ?? {})) {
      merged[k] = String(v)
    }
  }
  return merged
}

// ----- Plain env-var object -----

function isEnvObject(obj: unknown): obj is Record<string, string> {
  return (
    typeof obj === "object" &&
    obj !== null &&
    !Array.isArray(obj) &&
    Object.values(obj as object).every(v => typeof v === "string" || typeof v === "number" || typeof v === "boolean")
  )
}

function parseEnvObject(text: string): ConfigEntry {
  // May be JSON or YAML (when pasted as `"environmentVariables": {...}`)
  let parsed: unknown
  try {
    parsed = text.trim().startsWith("{") ? JSON.parse(text) : yaml.load(text)
  } catch {
    throw new Error("Not valid JSON or YAML")
  }
  if (typeof parsed !== "object" || parsed === null) throw new Error("Not a valid environment variables object")
  const obj = parsed as Record<string, unknown>
  // Flat env object
  if (isEnvObject(obj)) return Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, String(v)]))
  // Wrapped: { environmentVariables: { ... } } or single profile
  const extracted = extractEnvObject(obj)
  if (extracted) return extracted
  throw new Error("Not a valid environment variables object")
}

// ----- Auto-detect & parse -----

function extractEnvObject(obj: Record<string, unknown>): Record<string, string> | null {
  const envVars = obj["environmentVariables"]
  if (typeof envVars === "object" && envVars !== null && isEnvObject(envVars)) {
    return envVars as Record<string, string>
  }
  return null
}

export function detectFormat(text: string): InputFormat {
  const trimmed = text.trim()
  if (trimmed.startsWith("{")) {
    const parsed = JSON.parse(trimmed) as Record<string, unknown>
    if ("profiles" in parsed) return "launchsettings"
    if (isEnvObject(parsed)) return "env-object"
    // Single launchSettings profile: { commandName, environmentVariables, ... }
    if (extractEnvObject(parsed)) return "env-object"
    throw new Error("Unknown JSON format — expected launchSettings.json or a flat env-vars object")
  }
  // Try YAML (also handles `"environmentVariables": { ... }` pasted with the key)
  const doc = yaml.load(trimmed) as Record<string, unknown>
  if (doc && doc["kind"] === "ConfigMap") return "k8s-configmap"
  if (doc && doc["kind"] === "Deployment") return "k8s-deployment"
  if (doc && extractEnvObject(doc)) return "env-object"
  throw new Error(
    "Unknown format — expected k8s ConfigMap/Deployment YAML, launchSettings JSON, or a flat env-vars object"
  )
}

export function parseInput(text: string, format?: InputFormat): ConfigEntry {
  const fmt = format ?? detectFormat(text)
  if (fmt === "k8s-configmap") return parseK8sConfigMap(text)
  if (fmt === "k8s-deployment") return parseK8sDeployment(text)
  if (fmt === "env-object") return parseEnvObject(text)
  return parseLaunchSettings(text)
}
