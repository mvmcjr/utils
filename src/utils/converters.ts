import yaml from "js-yaml"
import { parseInput, type ConfigEntry } from "./parsers"

// ----- ConfigMap YAML output -----

export function toK8sConfigMapYaml(
  data: ConfigEntry,
  name = "app-config",
  namespace?: string
): string {
  const configMap: Record<string, unknown> = {
    apiVersion: "v1",
    kind: "ConfigMap",
    metadata: namespace
      ? { name, namespace }
      : { name },
    data,
  }
  return yaml.dump(configMap, { lineWidth: -1, quotingType: '"', forceQuotes: false })
}

// ----- launchSettings → ConfigMap -----

export function launchSettingsToConfigMap(
  launchSettingsText: string,
  configMapName = "app-config",
  namespace?: string
): string {
  const entries = parseInput(launchSettingsText, "launchsettings")
  return toK8sConfigMapYaml(entries, configMapName, namespace)
}

// ----- Diff / Conciliation -----

export type DiffStatus = "equal" | "added" | "removed" | "changed"

export interface DiffEntry {
  key: string
  baseValue: string | undefined
  comparisonValue: string | undefined
  status: DiffStatus
}

export function diffConfigs(base: ConfigEntry, comparison: ConfigEntry): DiffEntry[] {
  const allKeys = new Set([...Object.keys(base), ...Object.keys(comparison)])
  const entries: DiffEntry[] = []

  for (const key of [...allKeys].sort()) {
    const bv = base[key]
    const cv = comparison[key]

    let status: DiffStatus
    if (bv === undefined) status = "added"
    else if (cv === undefined) status = "removed"
    else if (bv === cv) status = "equal"
    else status = "changed"

    entries.push({ key, baseValue: bv, comparisonValue: cv, status })
  }

  return entries
}
