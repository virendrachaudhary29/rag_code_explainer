import { useState, useEffect, useContext } from 'react';
import api from '../api';
import Navbar from '../components/Navbar';
import AuthContext from '../context/AuthContext';

const DashboardPage = () => {
    const { logoutUser } = useContext(AuthContext);
    const [files, setFiles] = useState([]);
    const [question, setQuestion] = useState('');
    const [answer, setAnswer] = useState(null);
    const [loading, setLoading] = useState(false);
    const [uploading, setUploading] = useState(false);

    useEffect(() => {
        fetchFiles();
    }, []);

    const fetchFiles = async () => {
        try {
            const res = await api.get('explainer/files/');
            setFiles(res.data);
        } catch (error) {
            console.error("Error fetching files", error);
        }
    };

    const handleUpload = async (e) => {
        e.preventDefault();
        setUploading(true);
        const formData = new FormData();
        formData.append('file', e.target.file.files[0]);

        try {
            await api.post('explainer/files/upload/', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            fetchFiles(); // Refresh list
            e.target.reset();
        } catch (error) {
            alert('Upload failed');
        } finally {
            setUploading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Delete this file?")) return;
        try {
            await api.delete(`explainer/files/${id}/`);
            fetchFiles();
        } catch (error) {
            alert("Delete failed");
        }
    };

    const handleAsk = async (e) => {
        e.preventDefault();
        if (!question.trim()) return;
        setLoading(true);
        setAnswer(null);
        try {
            const res = await api.post('explainer/qa/', { question });
            setAnswer(res.data.answer);
        } catch (error) {
            setAnswer("Error getting answer. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-900 text-white font-sans">
            <Navbar />
            <div className="container mx-auto px-6 pb-12 grid grid-cols-1 lg:grid-cols-2 gap-8">

                {/* Left Column: Files */}
                <div className="space-y-8">
                    {/* Upload Section */}
                    <div className="glass p-6 rounded-xl">
                        <h2 className="text-xl font-bold mb-4 text-secondary">Upload Code File</h2>
                        <form onSubmit={handleUpload} className="flex gap-4 items-center">
                            <input type="file" name="file" className="block w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-700" required />
                            <button disabled={uploading} type="submit" className="bg-emerald-500 hover:bg-emerald-600 px-6 py-2 rounded-lg font-semibold transition disabled:opacity-50">
                                {uploading ? 'Uploading...' : 'Upload'}
                            </button>
                        </form>
                    </div>

                    {/* File List */}
                    <div className="glass p-6 rounded-xl">
                        <h2 className="text-xl font-bold mb-4 text-blue-400">Your Files</h2>
                        {files.length === 0 ? (
                            <p className="text-gray-500">No files uploaded yet.</p>
                        ) : (
                            <ul className="space-y-3">
                                {files.map(file => (
                                    <li key={file.id} className="flex justify-between items-center bg-gray-800 p-3 rounded-lg border border-gray-700">
                                        <span className="truncate">{file.file.split('/').pop()}</span>
                                        <button onClick={() => handleDelete(file.id)} className="text-red-400 hover:text-red-300 text-sm">Delete</button>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>

                {/* Right Column: Q&A */}
                <div className="glass p-6 rounded-xl flex flex-col h-[600px]">
                    <h2 className="text-xl font-bold mb-4 text-purple-400">Ask about your code</h2>
                    <div className="flex-1 overflow-y-auto mb-4 p-4 bg-gray-800 rounded-lg custom-scrollbar">
                        {answer ? (
                            <div className="prose prose-invert max-w-none">
                                <h3 className="text-lg font-semibold text-emerald-400">Answer:</h3>
                                <div className="whitespace-pre-wrap">{answer}</div>
                            </div>
                        ) : (
                            <p className="text-gray-500 text-center mt-20">Ask a question to get started...</p>
                        )}
                        {loading && <p className="text-blue-400 text-center mt-4 animate-pulse">Thinking...</p>}
                    </div>

                    <form onSubmit={handleAsk} className="mt-auto">
                        <div className="flex gap-2">
                            <input
                                type="text"
                                value={question}
                                onChange={(e) => setQuestion(e.target.value)}
                                placeholder="e.g., What does the login function do?"
                                className="flex-1 bg-gray-700 border border-gray-600 rounded-lg p-3 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                            />
                            <button disabled={loading} type="submit" className="bg-purple-600 hover:bg-purple-700 px-6 rounded-lg font-bold transition disabled:opacity-50">
                                Ask
                            </button>
                        </div>
                    </form>
                </div>

            </div>
        </div>
    );
};

export default DashboardPage;
