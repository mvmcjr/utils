import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import Layout from "@/components/Layout"
import Conciliator from "@/pages/Conciliator"
import LaunchSettingsConverter from "@/pages/LaunchSettingsConverter"

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Navigate to="/conciliator" replace />} />
          <Route path="/conciliator" element={<Conciliator />} />
          <Route path="/launchsettings-to-k8s" element={<LaunchSettingsConverter />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
