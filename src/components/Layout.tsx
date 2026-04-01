import { NavLink, Outlet } from "react-router-dom"
import { cn } from "@/lib/utils"
import { GitCompare, ArrowRightLeft, Wrench } from "lucide-react"

const navItems = [
  { to: "/conciliator",           label: "Conciliator",            icon: GitCompare },
  { to: "/launchsettings-to-k8s", label: "launchSettings → K8s",  icon: ArrowRightLeft },
]

export default function Layout() {
  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside className="w-56 shrink-0 border-r bg-muted/30 flex flex-col">
        <div className="px-4 py-4 border-b flex items-center gap-2">
          <Wrench className="size-4 text-muted-foreground" />
          <span className="font-semibold text-sm tracking-tight">utils</span>
        </div>
        <nav className="flex flex-col gap-0.5 flex-1 px-2 py-3">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-2 px-3 py-2 rounded-md text-sm transition-colors",
                  isActive
                    ? "bg-background text-foreground font-medium shadow-sm"
                    : "text-muted-foreground hover:text-foreground hover:bg-background/60"
                )
              }
            >
              <Icon className="size-4 shrink-0" />
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-auto">
        <div className="max-w-5xl mx-auto px-6 py-8">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
