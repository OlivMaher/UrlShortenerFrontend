"use client"
import { useEffect, useState, use } from "react"
import { useRouter } from "next/navigation"

type ClickItem = {
    shortCode: string,
    originalUrl: string,
    totalClicks: number
}

export default function AnalyticsPage({ params }: { params: Promise<{ id: string}>}){
    const [analytics, setAnalytics] = useState<ClickItem | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const { id } = use(params)
    const router = useRouter()

    useEffect(() => {
        const token = localStorage.getItem('token')
        if (!token) {
            router.push('/login')
            return
        }
        fetchAnalytics(token)
    }, [router])

    async function fetchAnalytics(token: string){
        try{
            fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/urls/${id}/analytics`, {
                headers: { 'Authorization': `Bearer ${token}`}
            })
            .then(res => res.json())
            .then(data => {
                setAnalytics(data)
                setLoading(false)
            })
        }
        catch(err){
            setError('Something went wrong')
        }
    }

    if (loading) return (
        <div className="min-h-screen bg-black flex items-center justify-center">
            <p className="text-gray-400 text-sm">Loading...</p>
        </div>
    )

    if (error) return (
        <div className="min-h-screen bg-black flex items-center justify-center">
            <p className="text-red-400 text-sm">{error}</p>
        </div>
    )

    return (
        <div className="min-h-screen bg-black text-white px-6 py-10 max-w-2xl mx-auto">
            
            {/* Header */}
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-2xl font-bold">Analytics</h1>
                <button
                    onClick={() => router.push('/dashboard')}
                    className="text-sm text-gray-400 hover:text-white transition-colors"
                >
                    ← Back to Dashboard
                </button>
            </div>

            {/* Stats Card */}
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 mb-6">
                <p className="text-xs text-gray-500 uppercase tracking-widest mb-1">Total Clicks</p>
                <p className="text-3xl font-bold text-white">{analytics?.totalClicks}</p>
            </div>

            {/* URL Details */}
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-4">
                <div>
                    <p className="text-xs text-gray-500 uppercase tracking-widest mb-1">Short Code</p>
                    <a
                        href={`${process.env.NEXT_PUBLIC_API_URL}/${analytics?.shortCode}`}
                        target="_blank"
                        className="text-sm text-gray-300 hover:text-white"
                    >
                        {`${process.env.NEXT_PUBLIC_API_URL}/${analytics?.shortCode}`}
                    </a>
                </div>
                <div className="border-t border-gray-800 pt-4">
                    <p className="text-xs text-gray-500 uppercase tracking-widest mb-1">Original URL</p>
                    <a
                        href={analytics?.originalUrl}
                        target="_blank"
                        className="text-sm text-gray-300 hover:text-white break-all"
                    >
                        {analytics?.originalUrl}
                    </a>
                </div>
            </div>
        </div>
    )
}