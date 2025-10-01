import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { Layout } from './components/layout/Layout'
import { Dashboard } from './pages/Dashboard'
import { ComponentsPage } from './pages/ComponentsPage'
import { GraphPage } from './pages/GraphPage'
import { SpecsPage } from './pages/SpecsPage'
import { SettingsPage } from './pages/SettingsPage'

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/components" element={<ComponentsPage />} />
          <Route path="/graph" element={<GraphPage />} />
          <Route path="/specs" element={<SpecsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Routes>
      </Layout>
    </Router>
  )
}

export default App
