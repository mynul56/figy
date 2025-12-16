'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Job } from '@/types';
import { CheckCircle2, XCircle, Loader2, Download } from 'lucide-react';

interface JobTrackerProps {
    jobId: string;
}

export function JobTracker({ jobId }: JobTrackerProps) {
    const [job, setJob] = useState<Job | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchJob();
        const interval = setInterval(fetchJob, 2000); // Poll every 2 seconds

        return () => clearInterval(interval);
    }, [jobId]);

    const fetchJob = async () => {
        try {
            const response = await api.getJob(jobId);
            setJob(response.data.data);
            setLoading(false);

            // Stop polling if job is completed or failed
            if (
                response.data.data.status === 'completed' ||
                response.data.data.status === 'failed'
            ) {
                // Keep polling for a bit for user to see final state
            }
        } catch (error) {
            console.error('Failed to fetch job:', error);
            setLoading(false);
        }
    };

    const handleDownload = async () => {
        try {
            const response = await api.downloadJob(jobId);
            const blob = new Blob([response.data], { type: 'application/zip' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${job?.figmaFile?.fileName || 'flutter_project'}.zip`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
        } catch (error) {
            console.error('Failed to download:', error);
        }
    };

    if (loading) {
        return (
            <div className="bg-white rounded-xl shadow-lg p-8 border border-gray-200 flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-purple-600" />
            </div>
        );
    }

    if (!job) {
        return null;
    }

    const getStatusColor = () => {
        switch (job.status) {
            case 'completed':
                return 'text-green-600';
            case 'failed':
                return 'text-red-600';
            case 'processing':
                return 'text-blue-600';
            default:
                return 'text-gray-600';
        }
    };

    const getStatusIcon = () => {
        switch (job.status) {
            case 'completed':
                return <CheckCircle2 className="w-6 h-6 text-green-600" />;
            case 'failed':
                return <XCircle className="w-6 h-6 text-red-600" />;
            case 'processing':
            case 'pending':
                return <Loader2 className="w-6 h-6 animate-spin text-blue-600" />;
        }
    };

    return (
        <div className="bg-white rounded-xl shadow-lg p-8 border border-gray-200">
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold">Generation Status</h2>
                {getStatusIcon()}
            </div>

            {/* Figma File Info */}
            {job.figmaFile && (
                <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-600">Figma File</p>
                    <p className="font-medium">{job.figmaFile.fileName}</p>
                </div>
            )}

            {/* Status */}
            <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">Status</span>
                    <span className={`text-sm font-medium capitalize ${getStatusColor()}`}>
                        {job.status}
                    </span>
                </div>

                {/* Progress Bar */}
                <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                    <div
                        className={`h-full transition-all duration-500 ${job.status === 'completed'
                                ? 'bg-green-600'
                                : job.status === 'failed'
                                    ? 'bg-red-600'
                                    : 'bg-blue-600'
                            }`}
                        style={{ width: `${job.progress}%` }}
                    />
                </div>
                <p className="text-sm text-gray-600 mt-2">{job.progress}% complete</p>
            </div>

            {/* Error Message */}
            {job.status === 'failed' && job.errorMessage && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
                    <p className="font-medium">Error:</p>
                    <p className="text-sm mt-1">{job.errorMessage}</p>
                </div>
            )}

            {/* Success Message */}
            {job.status === 'completed' && (
                <div className="mb-6 p-4 bg-green-50 border border-green-200 text-green-700 rounded-lg">
                    <p className="font-medium">✅ Generation complete!</p>
                    <p className="text-sm mt-1">
                        Your Flutter project is ready to download.
                    </p>
                </div>
            )}

            {/* Download Button */}
            {job.status === 'completed' && (
                <button
                    onClick={handleDownload}
                    className="w-full bg-purple-600 text-white py-3 rounded-lg font-medium hover:bg-purple-700 transition flex items-center justify-center space-x-2"
                >
                    <Download className="w-5 h-5" />
                    <span>Download Flutter Project</span>
                </button>
            )}

            {/* Generation Steps */}
            {job.status === 'processing' && (
                <div className="mt-6 space-y-2">
                    <p className="text-sm font-medium text-gray-700 mb-3">
                        Generation Steps:
                    </p>
                    <div className="space-y-2 text-sm text-gray-600">
                        <div className={job.progress >= 10 ? 'text-green-600' : ''}>
                            {job.progress >= 10 ? '✓' : '○'} Fetching Figma file
                        </div>
                        <div className={job.progress >= 30 ? 'text-green-600' : ''}>
                            {job.progress >= 30 ? '✓' : '○'} Parsing design tokens
                        </div>
                        <div className={job.progress >= 70 ? 'text-green-600' : ''}>
                            {job.progress >= 70 ? '✓' : '○'} Generating Flutter code
                        </div>
                        <div className={job.progress >= 90 ? 'text-green-600' : ''}>
                            {job.progress >= 90 ? '✓' : '○'} Creating ZIP package
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
