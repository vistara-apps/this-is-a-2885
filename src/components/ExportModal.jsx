import React, { useState } from 'react';
import { X, Download, Check, Music, FileText, Settings, AlertCircle } from 'lucide-react';
import { useProjects } from '../hooks/useProjects';

function ExportModal({ isOpen, onClose, project }) {
  const [name, setName] = useState(`${project?.projectName || 'Export'} - ${new Date().toLocaleDateString()}`);
  const [format, setFormat] = useState('mp3');
  const [quality, setQuality] = useState('high');
  const [includeMetadata, setIncludeMetadata] = useState(true);
  const [exportStatus, setExportStatus] = useState(null);
  const [exportedVersion, setExportedVersion] = useState(null);
  
  const { exportProject, loading, error } = useProjects();
  
  if (!isOpen) return null;
  
  // Handle export
  const handleExport = async (e) => {
    e.preventDefault();
    
    setExportStatus('processing');
    
    const exportOptions = {
      name,
      format,
      quality,
      includeMetadata
    };
    
    const result = await exportProject(project.projectId, exportOptions);
    
    if (result) {
      setExportedVersion(result);
      setExportStatus('success');
    } else {
      setExportStatus('error');
    }
  };
  
  // Handle download
  const handleDownload = () => {
    if (!exportedVersion) return;
    
    // Create a temporary anchor element
    const link = document.createElement('a');
    link.href = exportedVersion.downloadUrl;
    link.download = `${name}.${format}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-dark-surface rounded-lg max-w-md w-full">
        <div className="flex items-center justify-between p-4 border-b border-dark-border">
          <h3 className="text-xl font-bold text-white">Export Project</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        
        {exportStatus === 'success' ? (
          <div className="p-6">
            <div className="text-center py-6">
              <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Check className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Export Successful!</h3>
              <p className="text-gray-300 mb-6">Your project has been exported successfully.</p>
              
              <div className="bg-dark-bg rounded-lg p-4 mb-6 text-left">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center">
                    <Music className="w-5 h-5 text-primary mr-2" />
                    <span className="text-white font-medium">{exportedVersion.name}</span>
                  </div>
                  <span className="text-xs px-2 py-1 bg-green-500 bg-opacity-20 text-green-400 rounded-full">
                    {exportedVersion.format.toUpperCase()}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs text-gray-400">
                  <div>Size: {(exportedVersion.fileSize / (1024 * 1024)).toFixed(2)} MB</div>
                  <div>Quality: {exportedVersion.quality}</div>
                  <div>Duration: {Math.floor(exportedVersion.duration / 60)}:{(exportedVersion.duration % 60).toString().padStart(2, '0')}</div>
                  <div>Created: {new Date(exportedVersion.createdAt).toLocaleDateString()}</div>
                </div>
              </div>
              
              <button
                onClick={handleDownload}
                className="bg-primary hover:bg-blue-600 text-white px-6 py-3 rounded-lg inline-flex items-center space-x-2 transition-colors"
              >
                <Download className="w-5 h-5" />
                <span>Download File</span>
              </button>
            </div>
          </div>
        ) : exportStatus === 'error' ? (
          <div className="p-6">
            <div className="text-center py-6">
              <div className="w-16 h-16 bg-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertCircle className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Export Failed</h3>
              <p className="text-gray-300 mb-6">There was an error exporting your project.</p>
              <p className="text-red-400 mb-6">{error}</p>
              
              <div className="flex space-x-3 justify-center">
                <button
                  onClick={() => setExportStatus(null)}
                  className="bg-primary hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition-colors"
                >
                  Try Again
                </button>
                <button
                  onClick={onClose}
                  className="bg-dark-bg hover:bg-dark-border text-white px-4 py-2 rounded-lg transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        ) : exportStatus === 'processing' ? (
          <div className="p-6">
            <div className="text-center py-6">
              <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <h3 className="text-xl font-bold text-white mb-2">Processing Export</h3>
              <p className="text-gray-300">Please wait while we process your export...</p>
              <p className="text-gray-400 text-sm mt-4">This may take a few moments depending on the project size.</p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleExport} className="p-6">
            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-sm text-gray-400 mb-1">Export Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-dark-bg border border-dark-border rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm text-gray-400 mb-1">Format</label>
                <div className="grid grid-cols-3 gap-3">
                  {['mp3', 'wav', 'ogg'].map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setFormat(f)}
                      className={`px-4 py-2 rounded-lg text-center transition-colors ${
                        format === f
                          ? 'bg-primary text-white'
                          : 'bg-dark-bg text-gray-400 hover:text-white'
                      }`}
                    >
                      {f.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>
              
              <div>
                <label className="block text-sm text-gray-400 mb-1">Quality</label>
                <div className="grid grid-cols-3 gap-3">
                  {['low', 'medium', 'high'].map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => setQuality(q)}
                      className={`px-4 py-2 rounded-lg text-center capitalize transition-colors ${
                        quality === q
                          ? 'bg-primary text-white'
                          : 'bg-dark-bg text-gray-400 hover:text-white'
                      }`}
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
              
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="includeMetadata"
                  checked={includeMetadata}
                  onChange={(e) => setIncludeMetadata(e.target.checked)}
                  className="mr-2"
                />
                <label htmlFor="includeMetadata" className="text-sm text-gray-300">
                  Include project metadata (BPM, key, etc.)
                </label>
              </div>
            </div>
            
            <div className="bg-dark-bg rounded-lg p-4 mb-6">
              <div className="flex items-center space-x-2 mb-3">
                <Settings className="w-5 h-5 text-gray-400" />
                <h4 className="text-white font-medium">Export Settings</h4>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs text-gray-400">
                <div>Project: {project?.projectName}</div>
                <div>BPM: {project?.bpm}</div>
                <div>Format: {format.toUpperCase()}</div>
                <div>Quality: {quality}</div>
                {format === 'mp3' && (
                  <>
                    <div>Bitrate: {quality === 'high' ? '320 kbps' : quality === 'medium' ? '192 kbps' : '128 kbps'}</div>
                    <div>Sample Rate: 44.1 kHz</div>
                  </>
                )}
                {format === 'wav' && (
                  <>
                    <div>Bit Depth: {quality === 'high' ? '24-bit' : '16-bit'}</div>
                    <div>Sample Rate: {quality === 'high' ? '48 kHz' : '44.1 kHz'}</div>
                  </>
                )}
              </div>
            </div>
            
            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 bg-dark-bg text-white rounded-lg hover:bg-dark-border transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-primary hover:bg-blue-600 text-white rounded-lg transition-colors flex items-center space-x-2"
                disabled={loading}
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <Download className="w-5 h-5" />
                    <span>Export</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default ExportModal;

