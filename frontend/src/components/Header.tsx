export function Header() {
    return (
        <header className="border-b bg-white">
            <div className="container mx-auto px-4 py-4 flex items-center justify-between">
                <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 bg-gradient-to-br from-purple-600 to-blue-600 rounded-lg" />
                    <span className="font-bold text-xl">Figma2Flutter</span>
                </div>

                <nav className="hidden md:flex space-x-6">
                    <a href="#features" className="text-gray-600 hover:text-gray-900">
                        Features
                    </a>
                    <a href="#docs" className="text-gray-600 hover:text-gray-900">
                        Documentation
                    </a>
                    <a
                        href="https://github.com"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-gray-600 hover:text-gray-900"
                    >
                        GitHub
                    </a>
                </nav>

                <button className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition">
                    Get Started
                </button>
            </div>
        </header>
    );
}
