import { Map } from '../components/Map';
import { useProtectedAreas } from '../hooks/useProtectedAreas';

/**
 * MapView page - displays protected areas on an interactive map
 * This is the main landing page of the application
 */
export function MapView() {
  const { data: features, isLoading, error } = useProtectedAreas();

  return (
    <div className="flex h-screen w-full flex-col">
      {/* Header */}
      <header className="bg-green-700 text-white shadow-md">
        <div className="container mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold">Protected Lands GIS</h1>
          <p className="text-sm text-green-100">View and manage protected areas worldwide</p>
        </div>
      </header>

      {/* Main content - map */}
      <main className="relative flex-1">
        {isLoading && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-white bg-opacity-75">
            <div className="text-center">
              <div className="mb-4 inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-green-600 border-r-transparent"></div>
              <p className="text-lg text-gray-700">Loading protected areas...</p>
            </div>
          </div>
        )}

        {error && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-white bg-opacity-90">
            <div className="max-w-md rounded-lg bg-red-50 p-6 text-center shadow-lg">
              <svg
                className="mx-auto mb-4 h-12 w-12 text-red-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <h2 className="mb-2 text-xl font-semibold text-red-900">Error Loading Data</h2>
              <p className="text-red-700">
                {error instanceof Error ? error.message : 'An unknown error occurred'}
              </p>
            </div>
          </div>
        )}

        <Map features={features} />
      </main>

      {/* Footer */}
      <footer className="bg-gray-800 text-white">
        <div className="container mx-auto px-4 py-3 text-center text-sm">
          <p>
            © 2025 Protected Lands GIS | Data from{' '}
            <a
              href="https://www.openstreetmap.org/copyright"
              className="text-green-400 hover:underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              OpenStreetMap
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
