import { createClient } from '@/lib/supabase/client'

export async function sendChatMessage(message) {
  try {
    const supabase = createClient()
    const { data: { session } } = await supabase.auth.getSession()
    
    if (!session) {
      throw new Error('No active session')
    }

    const response = await fetch('http://127.0.0.1:8000/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${session.access_token}`
      },
      body: JSON.stringify({ query: message }) 
    })

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('Unauthorized - please sign in again')
      }
      throw new Error(`API request failed with status ${response.status}`)
    }

    const data = await response.json()
    
    // if (!data.success) {
    //   throw new Error('API returned unsuccessful response')
    // }

    return data
  } catch (error) {
    console.error('API Error:', error)
    throw error
  }
}
