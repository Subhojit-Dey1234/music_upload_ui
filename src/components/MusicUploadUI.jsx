import { useState } from 'react';
import { Music, Upload, X, FileAudio, Loader } from 'lucide-react';

export default function MusicUploadUI() {
    const [uploadedFiles, setUploadedFiles] = useState([]);
    const [isDragging, setIsDragging] = useState(false);
    const [musicName, setMusicName] = useState('');
    const [userId, setUserId] = useState('');
    const [isUploading, setIsUploading] = useState(false);
    const [uploadStatus, setUploadStatus] = useState(null);

    const handleDragOver = (e) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (e) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragging(false);

        const files = Array.from(e.dataTransfer.files);
        handleFiles(files);
    };

    const handleFileInput = (e) => {
        const files = Array.from(e.target.files);
        handleFiles(files);
    };

    const handleFiles = (files) => {
        const musicFiles = files.filter(file =>
            file.type.startsWith('audio/') ||
            file.name.match(/\.(mp3|wav|ogg|m4a|flac)$/i)
        );

        const newFiles = musicFiles.map(file => ({
            id: Date.now() + Math.random(),
            name: file.name,
            size: (file.size / (1024 * 1024)).toFixed(2),
            type: file.type || 'audio/unknown',
            file: file
        }));

        setUploadedFiles(prev => [...prev, ...newFiles]);
    };

    const removeFile = (id) => {
        setUploadedFiles(prev => prev.filter(file => file.id !== id));
    };

    const clearAll = () => {
        setUploadedFiles([]);
        setMusicName('');
        setUploadStatus(null);
    };

    const handleUpload = async () => {
        if (!userId) {
            setUploadStatus({ type: 'error', message: 'Please enter User ID' });
            return;
        }

        if (uploadedFiles.length === 0) {
            setUploadStatus({ type: 'error', message: 'Please select at least one file' });
            return;
        }

        setIsUploading(true);
        setUploadStatus(null);

        try {
            const formData = new FormData();

            // Append all files
            uploadedFiles.forEach(fileObj => {
                formData.append('documents', fileObj.file);
            });

            // Append userId
            formData.append('userId', userId);

            // Append musicName if provided
            if (musicName.trim()) {
                formData.append('musicName', musicName.trim());
            }

            // Replace with your actual API endpoint
            const response = await fetch('http://localhost:8080/api/musics/', {
                method: 'POST',
                body: formData,
                // Add headers if needed (e.g., authentication)
                // headers: {
                //   'Authorization': 'Bearer YOUR_TOKEN'
                // }
            });

            if (response.ok) {
                const data = await response.json();
                setUploadStatus({
                    type: 'success',
                    message: 'Files uploaded successfully!'
                });
                // Clear form after successful upload
                setTimeout(() => {
                    setUploadedFiles([]);
                    setMusicName('');
                }, 2000);
            } else {
                const errorData = await response.json().catch(() => ({}));
                setUploadStatus({
                    type: 'error',
                    message: errorData.message || `Upload failed: ${response.status}`
                });
            }
        } catch (error) {
            setUploadStatus({
                type: 'error',
                message: `Upload error: ${error.message}`
            });
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 p-6">
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="text-center mb-8">
                    <div className="flex items-center justify-center mb-4">
                        <Music className="w-12 h-12 text-purple-600" />
                    </div>
                    <h1 className="text-4xl font-bold text-gray-800 mb-2">
                        Music Upload
                    </h1>
                    <p className="text-gray-600">
                        Upload your music files to get started
                    </p>
                </div>

                {/* Input Fields */}
                <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                User ID <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="number"
                                value={userId}
                                onChange={(e) => setUserId(e.target.value)}
                                placeholder="Enter your user ID"
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Music Name <span className="text-gray-400 text-xs">(Optional)</span>
                            </label>
                            <input
                                type="text"
                                value={musicName}
                                onChange={(e) => setMusicName(e.target.value)}
                                placeholder="Enter music name"
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                            />
                        </div>
                    </div>
                </div>

                {/* Upload Area */}
                <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    className={`bg-white rounded-2xl shadow-lg p-8 mb-6 transition-all duration-200 ${
                        isDragging ? 'border-4 border-purple-500 scale-105' : 'border-2 border-dashed border-gray-300'
                    }`}
                >
                    <div className="text-center">
                        <Upload className={`w-16 h-16 mx-auto mb-4 ${isDragging ? 'text-purple-600' : 'text-gray-400'}`} />
                        <h3 className="text-xl font-semibold text-gray-800 mb-2">
                            {isDragging ? 'Drop your files here' : 'Drag & Drop your music files'}
                        </h3>
                        <p className="text-gray-500 mb-4">
                            or click to browse
                        </p>
                        <label className="inline-block">
                            <input
                                type="file"
                                multiple
                                accept="audio/*,.mp3,.wav,.ogg,.m4a,.flac"
                                onChange={handleFileInput}
                                className="hidden"
                            />
                            <span className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-3 rounded-lg font-semibold cursor-pointer hover:from-purple-700 hover:to-pink-700 transition-all inline-block">
                Browse Files
              </span>
                        </label>
                        <p className="text-sm text-gray-400 mt-4">
                            Supported formats: MP3, WAV, OGG, M4A, FLAC
                        </p>
                    </div>
                </div>

                {/* Status Message */}
                {uploadStatus && (
                    <div className={`mb-6 p-4 rounded-lg ${
                        uploadStatus.type === 'success'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                    }`}>
                        <p className="font-semibold">{uploadStatus.message}</p>
                    </div>
                )}

                {/* Uploaded Files List */}
                {uploadedFiles.length > 0 && (
                    <div className="bg-white rounded-2xl shadow-lg p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-2xl font-bold text-gray-800">
                                Uploaded Files ({uploadedFiles.length})
                            </h2>
                            <button
                                onClick={clearAll}
                                className="text-red-500 hover:text-red-700 font-semibold text-sm"
                                disabled={isUploading}
                            >
                                Clear All
                            </button>
                        </div>

                        <div className="space-y-3">
                            {uploadedFiles.map(file => (
                                <div
                                    key={file.id}
                                    className="flex items-center justify-between p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg hover:shadow-md transition-shadow"
                                >
                                    <div className="flex items-center gap-3 flex-1">
                                        <FileAudio className="w-10 h-10 text-purple-600 flex-shrink-0" />
                                        <div className="min-w-0 flex-1">
                                            <p className="font-semibold text-gray-800 truncate">
                                                {file.name}
                                            </p>
                                            <p className="text-sm text-gray-500">
                                                {file.size} MB
                                            </p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => removeFile(file.id)}
                                        className="ml-4 p-2 hover:bg-red-100 rounded-full transition-colors flex-shrink-0"
                                        disabled={isUploading}
                                    >
                                        <X className="w-5 h-5 text-red-500" />
                                    </button>
                                </div>
                            ))}
                        </div>

                        <div className="mt-6 pt-6 border-t border-gray-200">
                            <button
                                onClick={handleUpload}
                                disabled={isUploading || !userId}
                                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 rounded-lg font-semibold hover:from-purple-700 hover:to-pink-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                            >
                                {isUploading ? (
                                    <>
                                        <Loader className="w-5 h-5 animate-spin" />
                                        Uploading...
                                    </>
                                ) : (
                                    <>Upload {uploadedFiles.length} {uploadedFiles.length === 1 ? 'File' : 'Files'}</>
                                )}
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}