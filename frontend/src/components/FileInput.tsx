'use client';

import { useState } from 'react';
import { api } from '@/lib/api';
import { Loader2 } from 'lucide-react';

interface FileInputProps {
    onJobCreated: (jobId: string) => void;
}

export function FileInput({ onJobCreated }: FileInputProps) {
    const [fileUrl, setFileUrl] = useState('');
    const [projectName, setProjectName] = useState('');
    const [featureName, setFeatureName] = useState('home');
    const [figmaToken, setFigmaToken] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setLoading(true);

        // Validation
        if (!figmaToken || figmaToken.trim() === '') {
            setError('Please enter your Figma Personal Access Token. Click the link below the token field for help.');
            setLoading(false);
            return;
        }

        if (!figmaToken.startsWith('figd_')) {
            setError('Invalid Figma token format. Token should start with "figd_"');
            setLoading(false);
            return;
        }

        try {
            console.log('Submitting with data:', {
                fileUrl,
                projectName,
                featureName,
                tokenLength: figmaToken.length,
            });

            // Step 1: Fetch Figma file
            const figmaResponse = await api.fetchFigmaFile({
                fileUrl,
                figmaToken: figmaToken
            });
            const figmaFileId = figmaResponse.data.data.id;

            // Step 2: Create generation job
            const jobResponse = await api.createJob({
                figmaFileId,
                projectName,
                featureName,
            });

            const jobId = jobResponse.data.data.jobId;
            onJobCreated(jobId);
        } catch (err: any) {
            console.error('Full error:', err);
            console.error('Error name:', err.name);
            console.error('Error code:', err.code);
            console.error('Error response:', err.response?.data);

            let errorMessage = 'Failed to start generation';

            // Check for network errors
            if (err.code === 'ERR_NETWORK' || err.message === 'Network Error') {
                errorMessage = 'Cannot connect to backend server. Please ensure the backend is running on http://localhost:3001';
            } else if (err.code === 'ECONNREFUSED') {
                errorMessage = 'Backend server is not running. Please start the backend server first.';
            } else if (err.response?.data?.message) {
                const msg = err.response.data.message;
                errorMessage = Array.isArray(msg) ? msg.join(', ') : msg;

                // Make token error more user-friendly
                if (errorMessage.includes('No active Figma token') || errorMessage.includes('token found')) {
                    errorMessage = 'Invalid or missing Figma token. Please check your token and try again.';
                } else if (errorMessage.includes('401') || errorMessage.includes('Unauthorized')) {
                    errorMessage = 'Figma authentication failed. Please verify your token is correct.';
                } else if (errorMessage.includes('404')) {
                    errorMessage = 'Figma file not found. Please check the URL and make sure you have access to the file.';
                } else if (errorMessage.includes('authenticate')) {
                    errorMessage = 'Please provide a valid Figma Personal Access Token. You can generate one from your Figma account settings.';
                }
            } else if (err.message) {
                errorMessage = err.message;
            }

            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-white rounded-xl shadow-lg p-8 border border-gray-200">
            <h2 className="text-2xl font-bold mb-6">Generate Flutter Project</h2>

            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Figma URL */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Figma File URL or Key
                    </label>
                    <input
                        type="text"
                        value={fileUrl}
                        onChange={(e) => setFileUrl(e.target.value)}
                        placeholder="https://www.figma.com/file/abc123/My-Design"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                        required
                    />
                    <p className="mt-2 text-sm text-gray-500">
                        Paste your Figma file URL or file key
                    </p>
                </div>

                {/* Figma Token */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Figma Personal Access Token
                        <span className="text-red-500 ml-1">*</span>
                    </label>
                    <input
                        type="password"
                        value={figmaToken}
                        onChange={(e) => setFigmaToken(e.target.value)}
                        placeholder="figd_••••••••••••••••••••"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent font-mono text-sm"
                        required
                    />
                    <p className="mt-2 text-sm text-gray-500">
                        Get your token from{' '}
                        <a
                            href="https://www.figma.com/settings"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-purple-600 hover:underline font-medium"
                        >
                            Figma Settings
                        </a>
                        {' '}(must start with "figd_")
                    </p>
                </div>

                {/* Project Name */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Project Name
                    </label>
                    <input
                        type="text"
                        value={projectName}
                        onChange={(e) => setProjectName(e.target.value)}
                        placeholder="my_flutter_app"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                        required
                    />
                    <p className="mt-2 text-sm text-gray-500">
                        Use lowercase with underscores (e.g., my_app)
                    </p>
                </div>

                {/* Feature Name */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Feature Name (Optional)
                    </label>
                    <input
                        type="text"
                        value={featureName}
                        onChange={(e) => setFeatureName(e.target.value)}
                        placeholder="home"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                    />
                    <p className="mt-2 text-sm text-gray-500">
                        Name of the main feature/screen (default: home)
                    </p>
                </div>

                {/* Error Message */}rounded-lg p-4"
                <div className="flex">
                    <div className="flex-shrink-0">
                        <svg
                            className="h-5 w-5 text-red-400"
                            viewBox="0 0 20 20"
                            fill="currentColor"
                        >
                            <path
                                fillRule="evenodd"
                                d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                                clipRule="evenodd"
                            />
                        </svg>
                    </div>
                    <div className="ml-3">
                        <p className="text-sm text-red-800">{error}</p>
                    </div>
                </div>
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                    {error}
                </div>


                {/* Submit Button */}
                <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-purple-600 text-white py-3 rounded-lg font-medium hover:bg-purple-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                >
                    {loading ? (
                        <>
                            <Loader2 className="w-5 h-5 animate-spin" />
                            <span>Processing...</span>
                        </>
                    ) : (
                        <span>Generate Flutter Project</span>
                    )}
                </button>
            </form>
        </div>
    );
}
