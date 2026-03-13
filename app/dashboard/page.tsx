"use client"
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
type UrlItem = {
  id: number
  shortCode: string
  originalUrl: string
  createdAt: string
  active: boolean
}

export default function DashboardPage(){
    const [urls, setUrls] = useState<UrlItem[]>([])
    const [newUrl, setNewUrl] = useState('')
    const [loading, setLoading] = useState(true)
    const [shortening, setShortening] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const router = useRouter()

    useEffect(() => {
        const token = localStorage.getItem('token')
        if (!token) {
            router.push('/login')
            return
        }
        fetchUrls(token)
    }, [router])

    async function fetchUrls(token: string){
        try{
            fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/urls`, {
            headers: { 'Authorization': `Bearer ${token}` }
        })
         .then(res => res.json())
         .then(data => {
            setUrls(data)
            setLoading(false)
        })
        }
        catch(err){
            setError('Something went wrong')
        }
    }

    async function handleShorten(){
        const token = localStorage.getItem('token')
        if(!token) return
        setShortening(true)
        setError(null)
        try{
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/urls/shorten`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ originalUrl: newUrl})
            })
            if(response.ok){
                setNewUrl('')
                await fetchUrls(token)
            }
            else{
                const data = await response.json()
                setError(data.message || 'Failed to shorten URL')
            }
        }
        catch(err){
            setError('Something went wrong')
        }
        finally{
            setShortening(false)
        }
    }

    async function handleDelete(id: number){
        const token = localStorage.getItem('token')
        if(!token) return
        try{
            await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/urls/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}`}
            })
            await fetchUrls(token)
        }
        catch(err){
            setError('Something went wrong')
        }
    }

    if(loading) return <p>Loading...</p>

    return(    
    <div className="min-h-screen bg-black text-white px-6 py-10 max-w-4xl mx-auto">
        
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
            <h1 className="text-2xl font-bold">My URLs</h1>
            <button
                onClick={() => { localStorage.removeItem('token'); router.push('/login') }}
                className="text-sm text-gray-400 hover:text-white transition-colors">
                Logout
            </button>
        </div>

        {/* Shorten Form */}
        <div className="flex gap-2 mb-6">
            <input
                value={newUrl}
                onChange={(e) => setNewUrl(e.target.value)}
                placeholder="https://example.com/"
                className="flex-1 bg-gray-900 border border-gray-700 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gray-500"
            />
            <button
                onClick={handleShorten}
                disabled={shortening}
                className="bg-gray-700 hover:bg-gray-600 disabled:bg-gray-800 text-white text-sm font-semibold px-4 py-2.5 rounded-lg transition-colors"
            >
                {shortening ? 'Shortening...' : 'Shorten'}
            </button>
        </div>

        {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-lg px-4 py-3 mb-6">
                {error}
            </div>
        )}

        {/* URL List */}
        <div className="space-y-3">
            {urls.length === 0 && <p className="text-gray-500 text-sm">No URLs yet. Shorten one above.</p>}
            {urls.filter(url => url.active).map(url => (
                <div key={url.id} className="bg-gray-900 border border-gray-800 rounded-xl px-4 py-3 flex justify-between items-center gap-4">
                    <div className="min-w-0">
                        <p className="text-sm font-medium text-white truncate">{url.originalUrl}</p>
                        <a
                            href={`${process.env.NEXT_PUBLIC_API_URL}/${url.shortCode}`}
                            target="_blank"
                            className="text-xs text-gray-400 hover:text-white">
                            {`${process.env.NEXT_PUBLIC_API_URL}/${url.shortCode}`}
                        </a>
                    </div>

                    <div className="flex gap-2 shrink-0">
                    <button
                        onClick={() => router.push(`/analytics/${url.id}`)}
                        className="text-xs text-gray-400 hover:text-white"
                    >
                        Analytics
                    </button>
                    <button
                        onClick={() => handleDelete(url.id)}
                        className="text-xs text-red-400 hover:text-red-300"
                    >
                        Delete
                    </button>
</div>
                </div>
            ))}
        </div>
    </div>
    )
}