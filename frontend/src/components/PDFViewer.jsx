import { useState, useEffect } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';
import LoadingSpinner from './LoadingSpinner';

// Set up PDF.js worker from CDN
// Using unpkg as it's more reliable for specific versions of pdfjs-dist and .mjs modules
pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

const PDFViewer = ({ fileUrl, fileName }) => {
  const [numPages, setNumPages] = useState(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [scale, setScale] = useState(1.0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [fullUrl, setFullUrl] = useState('');
  const [containerWidth, setContainerWidth] = useState(0);
  const [viewMode, setViewMode] = useState('continuous');

  useEffect(() => {
    // Construct the full URL
    const url = fileUrl.startsWith('http') ? fileUrl : `http://localhost:5000${fileUrl}`;
    setFullUrl(url);
  }, [fileUrl]);

  // Handle responsive scaling
  useEffect(() => {
    const updateScale = () => {
      const width = window.innerWidth;
      if (width < 640) {
        setScale(0.7);
        setContainerWidth(width - 48); // padding accounted
      } else if (width < 1024) {
        setScale(1.0);
        setContainerWidth(width - 80);
      } else {
        setScale(1.2);
        setContainerWidth(600);
      }
    };

    updateScale();
    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, []);

  const onDocumentLoadSuccess = ({ numPages }) => {
    console.log('PDF loaded successfully, pages:', numPages);
    setNumPages(numPages);
    setLoading(false);
  };

  const onDocumentLoadError = (error) => {
    console.error('PDF load error:', error);
    setError('Failed to load PDF. Please try downloading instead.');
    setLoading(false);
  };

  const changePage = (offset) => {
    setPageNumber((prevPage) => Math.max(1, Math.min(prevPage + offset, numPages)));
  };

  const zoomIn = () => {
    setScale((prevScale) => Math.min(prevScale + 0.25, 2.0));
  };

  const zoomOut = () => {
    setScale((prevScale) => Math.max(prevScale - 0.25, 0.5));
  };

  const resetZoom = () => {
    const width = window.innerWidth;
    if (width < 640) {
      setScale(0.7);
    } else if (width < 1024) {
      setScale(1.0);
    } else {
      setScale(1.2);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      {/* Toolbar - Mobile Responsive */}
      <div className="bg-gray-50 border-b border-gray-200 px-3 sm:px-4 py-3">
        {/* Top Row - Page Navigation */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-2">
            <button
              onClick={() => changePage(-1)}
              disabled={pageNumber <= 1}
              className="p-2 rounded-lg border border-gray-300 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition"
              title="Previous Page"
            >
              <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>

            <span className="text-xs sm:text-sm font-medium text-gray-700 px-2 sm:px-3 whitespace-nowrap">
              Page {pageNumber} of {numPages || '--'}
            </span>

            <button
              onClick={() => changePage(1)}
              disabled={pageNumber >= numPages}
              className="p-2 rounded-lg border border-gray-300 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition"
              title="Next Page"
            >
              <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>

          {/* Download Button */}
          <a
            href={fullUrl}
            download={fileName}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium text-emerald-600 bg-emerald-50 rounded-lg hover:bg-emerald-100 transition"
          >
            <span className="hidden sm:inline">Open PDF</span>
            <span className="sm:hidden">⬇</span>
          </a>
        </div>

        {/* Bottom Row - Zoom Controls */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <button
              onClick={zoomOut}
              disabled={scale <= 0.5}
              className="p-2 rounded-lg border border-gray-300 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition"
              title="Zoom Out"
            >
              <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
              </svg>
            </button>

            <button
              onClick={resetZoom}
              className="px-2 sm:px-3 py-1.5 text-xs sm:text-sm font-medium text-gray-700 rounded-lg border border-gray-300 hover:bg-gray-100 transition whitespace-nowrap"
            >
              {Math.round(scale * 100)}%
            </button>

            <button
              onClick={zoomIn}
              disabled={scale >= 2.0}
              className="p-2 rounded-lg border border-gray-300 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition"
              title="Zoom In"
            >
              <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            </button>
          </div>

          <button
            onClick={() => setViewMode(viewMode === 'single' ? 'continuous' : 'single')}
            className={`px-3 py-1.5 text-xs sm:text-sm font-medium rounded-lg border transition ${viewMode === 'continuous'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-600'
                : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
              }`}
            title={viewMode === 'single' ? 'Switch to Continuous Scroll' : 'Switch to Single Page'}
          >
            {viewMode === 'single' ? '📄 Single' : '📜 Scroll'}
          </button>
        </div>
      </div>

      <div className="overflow-auto bg-gray-200 p-2 sm:p-4 flex flex-col items-center" style={{ maxHeight: '70vh', minHeight: '400px' }}>
        {loading && (
          <div className="flex items-center justify-center h-48 sm:h-64 translate-y-12">
            <div className="text-center">
              <LoadingSpinner size="large" />
              <p className="text-sm sm:text-base text-gray-600 mt-4">Loading PDF...</p>
            </div>
          </div>
        )}

        {error && (
          <div className="flex items-center justify-center h-48 sm:h-64">
            <div className="text-center px-4">
              <div className="text-5xl sm:text-6xl mb-4">📄</div>
              <p className="text-sm sm:text-base text-red-600 font-medium mb-2">{error}</p>
              <a
                href={fullUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block bg-emerald-500 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-lg hover:bg-emerald-600 transition text-sm sm:text-base"
              >
                Open PDF in New Tab →
              </a>
            </div>
          </div>
        )}

        {!error && fullUrl && (
          <div className={`flex justify-center w-full ${loading ? 'hidden' : ''}`}>
            <Document
              file={fullUrl}
              onLoadSuccess={onDocumentLoadSuccess}
              onLoadError={onDocumentLoadError}
              loading={
                <div className="flex items-center justify-center h-48 sm:h-64">
                  <LoadingSpinner size="large" />
                </div>
              }
              className="max-w-full"
              options={{
                cMapUrl: `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/cmaps/`,
                cMapPacked: true,
                enableXfa: true
              }}
            >
              {numPages > 0 && (
                viewMode === 'continuous' ? (
                  <div className="flex flex-col items-center space-y-6 sm:space-y-8 bg-gray-200 py-4 w-full">
                    {Array.from(new Array(numPages), (el, index) => (
                      <div key={`page_container_${index + 1}`} className="shadow-lg hover:shadow-xl transition-shadow bg-white rounded-sm overflow-hidden border border-gray-300 max-w-full overflow-x-auto">
                        <Page
                          pageNumber={index + 1}
                          scale={scale}
                          width={containerWidth || undefined}
                          renderAnnotationLayer={true}
                          renderTextLayer={true}
                          onRenderError={(err) => console.error(`Page ${index + 1} render error:`, err)}
                        />
                        <div className="bg-white border-t border-gray-100 py-1 text-center text-[10px] sm:text-xs text-gray-400">
                          Page {index + 1} of {numPages}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="shadow-2xl bg-white rounded-sm border border-gray-300 overflow-hidden max-w-full overflow-x-auto">
                    <Page
                      pageNumber={pageNumber}
                      scale={scale}
                      width={containerWidth || undefined}
                      renderAnnotationLayer={true}
                      renderTextLayer={true}
                      className="!border-none"
                      onRenderError={(error) => {
                        console.error('Page render error:', error);
                      }}
                    />
                  </div>
                )
              )}
            </Document>
          </div>
        )}
      </div>
    </div>
  );
};

export default PDFViewer;
