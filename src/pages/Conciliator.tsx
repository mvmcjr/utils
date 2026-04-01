import { useState } from "react"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { parseInput, type ConfigEntry } from "@/utils/parsers"
import { diffConfigs, type DiffEntry, type DiffStatus } from "@/utils/converters"
import { GitCompare, AlertCircle } from "lucide-react"
import { cn } from "@/lib/utils"

const STATUS_STYLES: Record<DiffStatus, { row: string; badge: string; label: string }> = {
  equal:   { row: "",                                badge: "bg-muted text-muted-foreground",                                                  label: "equal"   },
  added:   { row: "bg-green-50 dark:bg-green-950/30",  badge: "bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300",   label: "added"   },
  removed: { row: "bg-red-50 dark:bg-red-950/30",      badge: "bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300",           label: "removed" },
  changed: { row: "bg-yellow-50 dark:bg-yellow-950/30",badge: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300",label: "changed" },
}

function parseSafe(text: string): { data: ConfigEntry | null; error: string | null } {
  if (!text.trim()) return { data: null, error: null }
  try {
    return { data: parseInput(text), error: null }
  } catch (e) {
    return { data: null, error: (e as Error).message }
  }
}

function DiffRow({ entry }: { entry: DiffEntry }) {
  const styles = STATUS_STYLES[entry.status]
  return (
    <tr className={`border-b last:border-0 ${styles.row}`}>
      <td className="px-3 py-2 font-mono text-xs font-medium text-foreground max-w-[200px] break-all">{entry.key}</td>
      <td className="px-3 py-2 font-mono text-xs text-muted-foreground max-w-[240px] break-all">
        {entry.baseValue ?? <span className="italic opacity-50">—</span>}
      </td>
      <td className="px-3 py-2 font-mono text-xs text-muted-foreground max-w-[240px] break-all">
        {entry.comparisonValue ?? <span className="italic opacity-50">—</span>}
      </td>
      <td className="px-3 py-2 text-right">
        <Badge className={styles.badge}>{styles.label}</Badge>
      </td>
    </tr>
  )
}

export default function Conciliator() {
  const [base, setBase] = useState("")
  const [comparison, setComparison] = useState("")
  const [diff, setDiff] = useState<DiffEntry[] | null>(null)
  const [baseError, setBaseError] = useState<string | null>(null)
  const [compError, setCompError] = useState<string | null>(null)
  const [activeFilter, setActiveFilter] = useState<DiffStatus | null>(null)

  function run() {
    const b = parseSafe(base)
    const c = parseSafe(comparison)
    setBaseError(b.error)
    setCompError(c.error)
    if (b.data && c.data) {
      setDiff(diffConfigs(b.data, c.data))
      setActiveFilter(null)
    }
  }

  function reset() {
    setBase("")
    setComparison("")
    setDiff(null)
    setBaseError(null)
    setCompError(null)
    setActiveFilter(null)
  }

  function toggleFilter(status: DiffStatus) {
    setActiveFilter(prev => prev === status ? null : status)
  }

  const counts = diff
    ? {
        added:   diff.filter(d => d.status === "added").length,
        removed: diff.filter(d => d.status === "removed").length,
        changed: diff.filter(d => d.status === "changed").length,
        equal:   diff.filter(d => d.status === "equal").length,
      }
    : null

  const visibleDiff = diff && activeFilter ? diff.filter(d => d.status === activeFilter) : diff

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight flex items-center gap-2">
          <GitCompare className="size-6" />
          ConfigMap Conciliator
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Compare two configs — k8s ConfigMap YAML or C# launchSettings JSON.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <Label htmlFor="base">Base</Label>
          <Textarea
            id="base"
            placeholder="Paste k8s ConfigMap YAML or launchSettings.json..."
            className="font-mono text-xs min-h-64 resize-y"
            value={base}
            onChange={e => setBase(e.target.value)}
          />
          {baseError && (
            <p className="flex items-center gap-1 text-xs text-destructive">
              <AlertCircle className="size-3" /> {baseError}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="comparison">Comparison</Label>
          <Textarea
            id="comparison"
            placeholder="Paste k8s ConfigMap YAML or launchSettings.json..."
            className="font-mono text-xs min-h-64 resize-y"
            value={comparison}
            onChange={e => setComparison(e.target.value)}
          />
          {compError && (
            <p className="flex items-center gap-1 text-xs text-destructive">
              <AlertCircle className="size-3" /> {compError}
            </p>
          )}
        </div>
      </div>

      <div className="flex gap-2">
        <Button onClick={run}>Compare</Button>
        {diff && <Button variant="outline" onClick={reset}>Reset</Button>}
      </div>

      {diff && counts && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex flex-wrap items-center gap-2">
              Results
              {counts.changed > 0 && (
                <Badge
                  className={cn(
                    "cursor-pointer transition-opacity",
                    "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300",
                    activeFilter && activeFilter !== "changed" && "opacity-30"
                  )}
                  onClick={() => toggleFilter("changed")}
                >
                  {counts.changed} changed
                </Badge>
              )}
              {counts.added > 0 && (
                <Badge
                  className={cn(
                    "cursor-pointer transition-opacity",
                    "bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300",
                    activeFilter && activeFilter !== "added" && "opacity-30"
                  )}
                  onClick={() => toggleFilter("added")}
                >
                  {counts.added} added
                </Badge>
              )}
              {counts.removed > 0 && (
                <Badge
                  className={cn(
                    "cursor-pointer transition-opacity",
                    "bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300",
                    activeFilter && activeFilter !== "removed" && "opacity-30"
                  )}
                  onClick={() => toggleFilter("removed")}
                >
                  {counts.removed} removed
                </Badge>
              )}
              {counts.equal > 0 && (
                <Badge
                  variant="secondary"
                  className={cn(
                    "cursor-pointer transition-opacity",
                    activeFilter && activeFilter !== "equal" && "opacity-30"
                  )}
                  onClick={() => toggleFilter("equal")}
                >
                  {counts.equal} equal
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50 text-muted-foreground text-xs uppercase tracking-wide">
                    <th className="px-3 py-2 text-left font-medium">Key</th>
                    <th className="px-3 py-2 text-left font-medium">Base</th>
                    <th className="px-3 py-2 text-left font-medium">Comparison</th>
                    <th className="px-3 py-2 text-right font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleDiff!.map(entry => (
                    <DiffRow key={entry.key} entry={entry} />
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
