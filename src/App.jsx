import { Navigate, Route, Routes } from "react-router-dom"

function Dashboard() {
  return <h1>Dashboard</h1>
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/dashboard" element={<Dashboard />} />
    </Routes>
  )
}

export default App