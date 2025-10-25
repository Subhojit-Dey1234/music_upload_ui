import { useState, useEffect } from 'react';
import { Music, Play, Pause, Download, User, Search, Loader, RefreshCw } from 'lucide-react';

export default function MusicListByUser() {
    const [musicData, setMusicData] = useState([]);
    const [filteredData, setFilteredData] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedUserId, setSelectedUserId] = useState('');
    const [currentPlaying, setCurrentPlaying] = useState(null);

    // Fetch music data from API
    const fetchMusicData = async () => {
        setIsLoading(true);
        setError(null);

        try {
            // Replace with your actual API endpoint
            const response = await fetch('http://localhost:8080/api/musics/all/');

            if (!response.ok) {
                throw new Error(`Error: ${response.status}`);
            }

            const data = await response.json();
            setMusicData(data);
            setFilteredData(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchMusicData();
    }, []);

    // Filter music by user ID and search query
    useEffect(() => {
        let filtered = musicData;

        if (selectedUserId) {
            filtered = filtered.filter(music => music.userId.toString() === selectedUserId);
        }

        if (searchQuery) {
            filtered = filtered.filter(music =>
                music.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                music.userName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                music.fileName?.toLowerCase().includes(searchQuery.toLowerCase())
            );
        }

        setFilteredData(filtered);
    }, [searchQuery, selectedUserId, musicData]);

    // Group music by user
    const groupedByUser = filteredData.reduce((acc, music) => {
        const userId = music.userId;
        if (!acc[userId]) {
            acc[userId] = {
                userId: userId,
                userName: music.userName,
                tracks: []
            };
        }
        acc[userId].tracks.push(music);
        return acc;
    }, {});

    const users = Object.values(groupedByUser);
    const uniqueUserIds = [...new Set(musicData.map(m => m.userId))];

    const handlePlayPause = (musicId) => {
        if (currentPlaying === musicId) {
            setCurrentPlaying(null);
        } else {
            setCurrentPlaying(musicId);
        }
    };

    const handleDownload = (music) => {
        // Implement download logic
        console.log('Downloading:', music.fileName);
        alert(`Download started: ${music.fileName}`);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 p-6">
            <div className="max-w-6xl mx-auto">
                {/* Header */}
                <div className="text-center mb-8">
                    <div className="flex items-center justify-center mb-4">
                        <Music className="w-12 h-12 text-purple-600" />
                    </div>
                    <h1 className="text-4xl font-bold text-gray-800 mb-2">
                        Music Library
                    </h1>
                    <p className="text-gray-600">
                        Browse music by user
                    </p>
                </div>

                {/* Search and Filter Section */}
                <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
                    <div className="grid md:grid-cols-3 gap-4">
                        {/* Search */}
                        <div className="md:col-span-2">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Search by music name, user, or file name..."
                                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                />
                            </div>
                        </div>

                        {/* User Filter */}
                        <div>
                            <select
                                value={selectedUserId}
                                onChange={(e) => setSelectedUserId(e.target.value)}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                            >
                                <option value="">All Users</option>
                                {uniqueUserIds.map(userId => (
                                    <option key={userId} value={userId}>
                                        User ID: {userId}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Refresh Button */}
                    <div className="mt-4 flex justify-end">
                        <button
                            onClick={fetchMusicData}
                            disabled={isLoading}
                            className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50"
                        >
                            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
                            Refresh
                        </button>
                    </div>
                </div>

                {/* Loading State */}
                {isLoading && (
                    <div className="flex justify-center items-center py-12">
                        <Loader className="w-8 h-8 text-purple-600 animate-spin" />
                        <span className="ml-3 text-gray-600">Loading music...</span>
                    </div>
                )}

                {/* Error State */}
                {error && !isLoading && (
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
                        <p className="text-yellow-800">
                            <strong>Note:</strong> Could not connect to API. Showing sample data for demonstration.
                        </p>
                    </div>
                )}

                {/* Music List by User */}
                {!isLoading && users.length === 0 && (
                    <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
                        <Music className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <h3 className="text-xl font-semibold text-gray-600 mb-2">No Music Found</h3>
                        <p className="text-gray-500">Try adjusting your search or filters</p>
                    </div>
                )}

                {!isLoading && users.map(user => (
                    <div key={user.userId} className="bg-white rounded-2xl shadow-lg p-6 mb-6">
                        {/* User Header */}
                        <div className="flex items-center gap-3 mb-4 pb-4 border-b border-gray-200">
                            <div className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-full p-3">
                                <User className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold text-gray-800">{user.userName}</h2>
                                <p className="text-gray-500 text-sm">User ID: {user.userId} • {user.tracks.length} {user.tracks.length === 1 ? 'track' : 'tracks'}</p>
                            </div>
                        </div>

                        {/* Music Tracks */}
                        <div className="space-y-3">
                            {user.tracks.map(music => (
                                <div
                                    key={music.id}
                                    className="flex items-center justify-between p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg hover:shadow-md transition-all"
                                >
                                    <div className="flex items-center gap-4 flex-1 min-w-0">
                                        {/* Play Button */}
                                        <button
                                            onClick={() => handlePlayPause(music.id)}
                                            className="flex-shrink-0 w-12 h-12 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full flex items-center justify-center hover:from-purple-700 hover:to-pink-700 transition-all"
                                        >
                                            {currentPlaying === music.id ? (
                                                <Pause className="w-5 h-5 text-white" />
                                            ) : (
                                                <Play className="w-5 h-5 text-white ml-0.5" />
                                            )}
                                        </button>

                                        {/* Music Info */}
                                        <div className="flex-1 min-w-0">
                                            <h3 className="font-semibold text-gray-800 truncate">
                                                {music.name || music.fileName}
                                            </h3>
                                            <p className="text-sm text-gray-500">
                                                {music.documents.name} • {`${music.documents.size/1000} MB`}
                                            </p>
                                        </div>

                                        {/* Upload Date */}
                                        <div className="hidden md:block text-sm text-gray-500">
                                            {new Date(music.createdAt).toLocaleDateString()}
                                        </div>
                                    </div>

                                    {/* Download Button */}
                                    <button
                                        onClick={() => handleDownload(music)}
                                        className="ml-4 p-2 hover:bg-purple-100 rounded-full transition-colors flex-shrink-0"
                                    >
                                        <Download className="w-5 h-5 text-purple-600" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}

                {/* Stats Footer */}
                {!isLoading && filteredData.length > 0 && (
                    <div className="bg-white rounded-2xl shadow-lg p-6 text-center">
                        <p className="text-gray-600">
                            Showing <span className="font-bold text-purple-600">{filteredData.length}</span> tracks from{' '}
                            <span className="font-bold text-purple-600">{users.length}</span> {users.length === 1 ? 'user' : 'users'}
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}