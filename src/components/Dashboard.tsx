"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, Sparkles, Send, CheckCircle, Clock, Download } from "lucide-react";

type Post = {
    id: string;
    content: string;
    imageUrl: string;
    status: "Draft" | "Scheduled" | "Published";
};

export default function Dashboard() {
    const [niche, setNiche] = useState("");
    const [isGenerating, setIsGenerating] = useState(false);
    const [posts, setPosts] = useState<Post[]>([]);
    const [selectedPost, setSelectedPost] = useState<Post | null>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [editedContent, setEditedContent] = useState("");

    const handleGenerate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!niche.trim()) return;

        setIsGenerating(true);
        try {
            const res = await fetch('/api/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ niche })
            });
            
            if (!res.ok) {
                throw new Error(`API error: ${res.status}`);
            }

            const data = await res.json();
            if (data.posts) {
                setPosts(data.posts);
            } else {
                console.error("No posts returned", data);
                alert(data.error || "Failed to generate posts.");
            }
        } catch (error) {
            console.error("Generation error", error);
            alert("An error occurred during generation. Please check console.");
        } finally {
            setIsGenerating(false);
        }
    };

    const handleSchedule = (id: string) => {
        setPosts(current =>
            current.map(post =>
                post.id === id ? { ...post, status: "Scheduled" } : post
            )
        );
        if (selectedPost?.id === id) {
            setSelectedPost(prev => prev ? { ...prev, status: "Scheduled" } : null);
        }
    };

    const handleOpenPost = (post: Post) => {
        setSelectedPost(post);
        setEditedContent(post.content);
        setIsEditing(false);
    };

    const downloadImage = async (url: string, id: string) => {
        try {
            const response = await fetch(url);
            const blob = await response.blob();
            const blobUrl = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = blobUrl;
            link.download = `agent-post-${id}.png`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(blobUrl);
        } catch (error) {
            console.error("Download error:", error);
            // Fallback for CORS issues
            window.open(url, '_blank');
        }
    };

    const handleSaveEdit = () => {
        if (!selectedPost) return;
        setPosts(current =>
            current.map(post =>
                post.id === selectedPost.id ? { ...post, content: editedContent } : post
            )
        );
        setSelectedPost(prev => prev ? { ...prev, content: editedContent } : null);
        setIsEditing(false);
    };

    return (
        <div className="max-w-6xl mx-auto px-4 py-12">
            {/* Header section */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center mb-16"
            >
                <div className="inline-flex items-center justify-center space-x-2 glass px-4 py-2 rounded-full mb-6 text-sm font-medium text-purple-300">
                    <Sparkles className="w-4 h-4" />
                    <span>Multi-Agent AI Content Pipeline</span>
                </div>
                <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6">
                    Scale your <span className="text-gradient">Content Engine</span>
                </h1>
                <p className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto">
                    Input your niche, and watch as our Researcher, Editor, and Designer agents create viral, ready-to-publish assets.
                </p>
            </motion.div>

            {/* Input section */}
            <motion.form
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.1 }}
                onSubmit={handleGenerate}
                className="max-w-2xl mx-auto mb-16 relative"
            >
                <div className="glass p-2 rounded-2xl flex items-center shadow-2xl">
                    <input
                        type="text"
                        value={niche}
                        onChange={(e) => setNiche(e.target.value)}
                        placeholder="e.g. AI Automation, SaaS Growth, FinTech..."
                        className="flex-1 bg-transparent border-none outline-none px-6 py-4 text-lg text-white placeholder-slate-500"
                        disabled={isGenerating}
                    />
                    <button
                        type="submit"
                        disabled={isGenerating || !niche.trim()}
                        className="bg-purple-600 hover:bg-purple-500 text-white px-8 py-4 rounded-xl font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                    >
                        {isGenerating ? (
                            <>
                                <Loader2 className="w-5 h-5 animate-spin" />
                                <span>Agents Working...</span>
                            </>
                        ) : (
                            <>
                                <span>Generate</span>
                                <Send className="w-5 h-5 ml-2" />
                            </>
                        )}
                    </button>
                </div>

                {/* Decorative elements */}
                {isGenerating && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="absolute -bottom-10 left-0 right-0 text-center text-sm text-purple-400 flex items-center justify-center space-x-2"
                    >
                        <div className="w-2 h-2 rounded-full bg-purple-500 animate-pulse-slow font-mono"></div>
                        <span>Researcher is gathering trends...</span>
                    </motion.div>
                )}
            </motion.form>

            {/* Results Matrix */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                <AnimatePresence>
                    {posts.map((post, index) => (
                        <motion.div
                            key={post.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className="glass rounded-2xl overflow-hidden flex flex-col glass-hover transition-all duration-300 transform hover:-translate-y-1"
                        >
                            {/* Image Header */}
                            <div className="relative h-48 w-full overflow-hidden bg-slate-800">
                                <img
                                    src={post.imageUrl}
                                    alt="Generated Asset"
                                    className="w-full h-full object-cover opacity-80 hover:opacity-100 transition-opacity"
                                />
                                <div className="absolute top-4 right-4 flex items-center space-x-2">
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            downloadImage(post.imageUrl, post.id);
                                        }}
                                        className="glass p-1.5 rounded-full text-white/70 hover:text-white transition-colors backdrop-blur-md"
                                        title="Download Image"
                                    >
                                        <Download className="w-4 h-4" />
                                    </button>
                                    <div className="glass px-3 py-1 rounded-full text-xs font-medium flex items-center space-x-1 backdrop-blur-md">
                                        {post.status === "Draft" ? (
                                            <><Clock className="w-3 h-3 text-yellow-400" /><span className="text-yellow-400">Draft</span></>
                                        ) : (
                                            <><CheckCircle className="w-3 h-3 text-green-400" /><span className="text-green-400">Scheduled</span></>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Content Body */}
                            <div className="p-6 flex-1 flex flex-col">
                                <p className="text-slate-300 text-sm leading-relaxed mb-6 font-medium line-clamp-3">
                                    {post.content}
                                </p>
                                <div className="mt-auto space-y-3">
                                    <button
                                        onClick={() => handleOpenPost(post)}
                                        className="w-full py-2.5 rounded-xl font-medium bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 transition-all border border-purple-500/20"
                                    >
                                        Review & Edit
                                    </button>
                                    <button
                                        onClick={() => handleSchedule(post.id)}
                                        disabled={post.status !== "Draft"}
                                        className={`w-full py-2.5 rounded-xl font-medium flex items-center justify-center space-x-2 transition-all ${post.status === 'Draft'
                                                ? 'bg-white/10 hover:bg-white/20 text-white cursor-pointer'
                                                : 'bg-green-500/20 text-green-300 cursor-not-allowed border border-green-500/30'
                                            }`}
                                    >
                                        {post.status === "Draft" ? (
                                            <>
                                                <Clock className="w-4 h-4" />
                                                <span>Schedule Post</span>
                                            </>
                                        ) : (
                                            <>
                                                <CheckCircle className="w-4 h-4" />
                                                <span>Scheduled</span>
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>

            {/* Post Detail Modal */}
            <AnimatePresence>
                {selectedPost && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            className="glass w-full max-w-4xl max-h-[90vh] overflow-hidden rounded-3xl flex flex-col md:flex-row shadow-2xl"
                        >
                            {/* Modal Image Side */}
                            <div className="md:w-1/2 bg-slate-900 flex flex-col items-center justify-center h-64 md:h-auto relative group">
                                <img
                                    src={selectedPost.imageUrl}
                                    alt="Full Preview"
                                    className="w-full h-full object-cover"
                                />
                                <button
                                    onClick={() => downloadImage(selectedPost.imageUrl, selectedPost.id)}
                                    className="absolute bottom-4 right-4 glass p-3 rounded-full text-white/70 hover:text-white transition-all backdrop-blur-xl opacity-0 group-hover:opacity-100 shadow-xl"
                                    title="Download Image"
                                >
                                    <Download className="w-6 h-6" />
                                </button>
                            </div>

                            {/* Modal Content Side */}
                            <div className="md:w-1/2 p-8 flex flex-col overflow-y-auto">
                                <div className="flex justify-between items-center mb-6">
                                    <h2 className="text-2xl font-bold text-white">Review Post</h2>
                                    <button
                                        onClick={() => setSelectedPost(null)}
                                        className="text-slate-400 hover:text-white transition-colors"
                                    >
                                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                    </button>
                                </div>

                                <div className="flex-1 mb-8">
                                    <label className="block text-sm font-medium text-slate-400 mb-2">Content Draft</label>
                                    {isEditing ? (
                                        <textarea
                                            value={editedContent}
                                            onChange={(e) => setEditedContent(e.target.value)}
                                            className="w-full h-48 bg-slate-800/50 border border-purple-500/30 rounded-xl p-4 text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all resize-none"
                                        />
                                    ) : (
                                        <div 
                                            onClick={() => setIsEditing(true)}
                                            className="w-full min-h-[12rem] bg-slate-800/30 border border-slate-700/50 rounded-xl p-4 text-slate-200 cursor-text hover:bg-slate-800/50 transition-all"
                                        >
                                            {selectedPost.content}
                                        </div>
                                    )}
                                </div>

                                <div className="flex items-center space-x-4">
                                    {isEditing ? (
                                        <button
                                            onClick={handleSaveEdit}
                                            className="flex-1 bg-purple-600 hover:bg-purple-500 text-white py-3 rounded-xl font-semibold transition-all"
                                        >
                                            Save Changes
                                        </button>
                                    ) : (
                                        <button
                                            onClick={() => handleSchedule(selectedPost.id)}
                                            disabled={selectedPost.status !== "Draft"}
                                            className={`flex-1 py-3 rounded-xl font-semibold flex items-center justify-center space-x-2 transition-all ${
                                                selectedPost.status === 'Draft'
                                                ? 'bg-white/10 hover:bg-white/20 text-white'
                                                : 'bg-green-500/20 text-green-300 cursor-not-allowed'
                                            }`}
                                        >
                                            {selectedPost.status === "Draft" ? (
                                                <>
                                                    <Clock className="w-5 h-5" />
                                                    <span>Schedule Now</span>
                                                </>
                                            ) : (
                                                <>
                                                    <CheckCircle className="w-5 h-5" />
                                                    <span>Scheduled</span>
                                                </>
                                            )}
                                        </button>
                                    )}
                                </div>
                                <p className="text-center text-xs text-slate-500 mt-4">
                                    Editing changes are saved locally for this session.
                                </p>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div >
    );
}
