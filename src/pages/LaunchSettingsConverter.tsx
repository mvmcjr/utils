import { useState } from "react"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { launchSettingsToConfigMap } from "@/utils/converters"
import { ArrowRightLeft, Copy, Check, AlertCircle } from "lucide-react"

export default function LaunchSettingsConverter() {
  const [input, setInput] = useState("")
  const [configMapName, setConfigMapName] = useState("app-config")
  const [namespace, setNamespace] = useState("")
  const [output, setOutput] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  function convert() {
    setError(null)
    setOutput("")
    try {
      const yaml = launchSettingsToConfigMap(input, configMapName || "app-config", namespace || undefined)
      setOutput(yaml)
    } catch (e) {
      setError((e as Error).message)
    }
  }

  function copy() {
    void navigator.clipboard.writeText(output)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight flex items-center gap-2">
          <ArrowRightLeft className="size-6" />
          launchSettings → ConfigMap
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Convert a C# launchSettings.json to a Kubernetes ConfigMap YAML.
        </p>
      </div>

      <div className="flex gap-3 flex-wrap">
        <div className="flex flex-col gap-1">
          <Label htmlFor="cm-name" className="text-xs">ConfigMap name</Label>
          <Input
            id="cm-name"
            className="h-8 text-xs font-mono w-44"
            value={configMapName}
            onChange={e => setConfigMapName(e.target.value)}
            placeholder="app-config"
          />
        </div>
        <div className="flex flex-col gap-1">
          <Label htmlFor="namespace" className="text-xs">Namespace <span className="opacity-50">(optional)</span></Label>
          <Input
            id="namespace"
            className="h-8 text-xs font-mono w-44"
            value={namespace}
            onChange={e => setNamespace(e.target.value)}
            placeholder="default"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <Label htmlFor="launch-input">launchSettings.json</Label>
          <Textarea
            id="launch-input"
            placeholder='{"profiles": {"MyApp": {"environmentVariables": {...}}}}'
            className="font-mono text-xs min-h-72 resize-y"
            value={input}
            onChange={e => setInput(e.target.value)}
          />
          {error && (
            <p className="flex items-center gap-1 text-xs text-destructive">
              <AlertCircle className="size-3" /> {error}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <Label>ConfigMap YAML</Label>
            {output && (
              <Button variant="ghost" size="sm" className="h-6 px-2 text-xs" onClick={copy}>
                {copied
                  ? <><Check data-icon="inline-start" /> Copied</>
                  : <><Copy data-icon="inline-start" /> Copy</>}
              </Button>
            )}
          </div>
          {output ? (
            <Card className="p-0 overflow-hidden">
              <CardContent className="p-0">
                <pre className="font-mono text-xs p-4 overflow-auto min-h-72 bg-muted/30 text-foreground">{output}</pre>
              </CardContent>
            </Card>
          ) : (
            <div className="min-h-72 rounded-md border border-dashed flex items-center justify-center text-xs text-muted-foreground">
              Output will appear here
            </div>
          )}
        </div>
      </div>

      <Button onClick={convert}>Convert</Button>
    </div>
  )
}
