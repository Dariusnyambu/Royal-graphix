import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { TOOLS, merge } from '@/lib/tools'

export function useTools() {
  const [tools, setTools] = useState(TOOLS)
  useEffect(() => {
    (async () => {
      try {
        const { data } = await supabase.from('tool_settings').select('*')
        if (data) setTools(merge(data))
      } catch { /* defaults keep the tools working */ }
    })()
  }, [])
  return [tools, setTools]
}
