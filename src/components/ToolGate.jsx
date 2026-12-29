import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useTools } from '@/hooks/useTools'

// Sends visitors back to the directory if a tool is switched off
export default function ToolGate() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [tools] = useTools()
  useEffect(() => {
    if (tools.some(t => !t.enabled && pathname === `/tools/${t.slug}`)) navigate('/tools', { replace: true })
  }, [pathname, tools, navigate])
  return null
}
