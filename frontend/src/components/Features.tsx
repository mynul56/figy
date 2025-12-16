import { Code2, Palette, Zap, Package, CheckCircle } from 'lucide-react';

export function Features() {
    const features = [
        {
            icon: <Palette className="w-8 h-8 text-purple-600" />,
            title: 'Design Tokens',
            description:
                'Automatically extracts colors, typography, spacing, and border radius from Figma',
        },
        {
            icon: <Code2 className="w-8 h-8 text-blue-600" />,
            title: 'BLoC Pattern',
            description:
                'Generates complete BLoC files with events, states, and scaffolded handlers',
        },
        {
            icon: <Package className="w-8 h-8 text-green-600" />,
            title: 'Clean Architecture',
            description:
                'Follows Flutter best practices with proper folder structure and separation of concerns',
        },
        {
            icon: <Zap className="w-8 h-8 text-yellow-600" />,
            title: 'Production Ready',
            description:
                'Human-readable, editable code that passes flutter analyze and is ready to extend',
        },
    ];

    const guarantees = [
        'No hard-coded values - all widgets reference design tokens',
        'BLoC scaffolding with TODO comments for business logic',
        'Readable, idiomatic Dart code',
        'Complete pubspec.yaml with dependencies',
        'Ready to run with flutter pub get',
    ];

    return (
        <div id="features" className="mt-24">
            <div className="text-center mb-12">
                <h2 className="text-3xl font-bold mb-4">What You Get</h2>
                <p className="text-gray-600">
                    A complete, production-ready Flutter project structure
                </p>
            </div>

            {/* Features Grid */}
            <div className="grid md:grid-cols-2 gap-6 mb-16">
                {features.map((feature, index) => (
                    <div
                        key={index}
                        className="bg-white p-6 rounded-xl shadow-md border border-gray-200 hover:shadow-lg transition"
                    >
                        <div className="mb-4">{feature.icon}</div>
                        <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
                        <p className="text-gray-600">{feature.description}</p>
                    </div>
                ))}
            </div>

            {/* Guarantees */}
            <div className="bg-gradient-to-br from-purple-50 to-blue-50 p-8 rounded-xl border border-purple-200">
                <h3 className="text-2xl font-bold mb-6 text-center">
                    Quality Guarantees
                </h3>
                <div className="grid md:grid-cols-2 gap-4">
                    {guarantees.map((guarantee, index) => (
                        <div key={index} className="flex items-start space-x-3">
                            <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                            <span className="text-gray-700">{guarantee}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* What's NOT Generated */}
            <div className="mt-12 bg-amber-50 p-8 rounded-xl border border-amber-200">
                <h3 className="text-xl font-bold mb-4 text-amber-900">
                    ⚠️ What's NOT Generated
                </h3>
                <p className="text-amber-800 mb-4">
                    This platform generates UI scaffolding, NOT business logic:
                </p>
                <ul className="list-disc list-inside space-y-2 text-amber-800">
                    <li>API calls or network code</li>
                    <li>Form validation logic</li>
                    <li>Authentication/authorization</li>
                    <li>Database queries</li>
                    <li>Business rules and calculations</li>
                </ul>
                <p className="mt-4 text-sm text-amber-700">
                    You'll need to implement these yourself following the BLoC pattern scaffolding.
                </p>
            </div>
        </div>
    );
}
