'use client';

import { useState } from 'react';
import { FileInput } from '@/components/FileInput';
import { JobTracker } from '@/components/JobTracker';
import { Header } from '@/components/Header';
import { Features } from '@/components/Features';

export default function Home() {
    const [currentJobId, setCurrentJobId] = useState<string | null>(null);

    const handleJobCreated = (jobId: string) => {
        setCurrentJobId(jobId);
    };

    return (
        <main className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
            <Header />

            <div className="container mx-auto px-4 py-12">
                {/* Hero Section */}
                <div className="text-center mb-16">
                    <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                        Figma → Flutter (BLoC) Generator
                    </h1>
                    <p className="text-xl text-gray-600 mb-2">
                        Transform Figma designs into production-ready Flutter projects
                    </p>
                    <p className="text-sm text-gray-500">
                        with Clean Architecture and BLoC state management
                    </p>
                </div>

                {/* Main Content */}
                <div className="max-w-4xl mx-auto">
                    <FileInput onJobCreated={handleJobCreated} />

                    {currentJobId && (
                        <div className="mt-8">
                            <JobTracker jobId={currentJobId} />
                        </div>
                    )}
                </div>

                {/* Features Section */}
                <Features />
            </div>
        </main>
    );
}
