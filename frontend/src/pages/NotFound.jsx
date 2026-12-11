const NotFound = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 text-white">
      <div className="text-center">
        <h1 className="text-9xl font-bold text-blue-500 mb-4">404</h1>
        <p className="text-2xl text-slate-400 mb-8">Page not found</p>
        <a href="/" className="bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-lg font-medium transition-colors">
          Go Home
        </a>
      </div>
    </div>
  );
};

export default NotFound;
