import React, { useState } from 'react';
import { useAudio } from '../contexts/AudioContext';
import { userUploadStorage } from '../services/userUploadStorage';
import { Upload, Music, Play, Pause, Trash2, HardDrive, CheckCircle2, AlertCircle } from 'lucide-react';
import { cn } from '../lib/utils';

export const UploadsView: React.FC = () => {
  const { userUploads, refreshUploads, deleteUpload, playTrack, currentTrack, state } = useAudio();
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // Metadata form for incoming uploads
  const [customTitle, setCustomTitle] = useState('');
  const [customArtist, setCustomArtist] = useState('');
  const [customAlbum, setCustomAlbum] = useState('');
  const [customCover, setCustomCover] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleFileSelection = (file: File) => {
    if (!file.type.startsWith('audio/')) {
      setMessage({ text: 'Please select a valid audio file (MP3, WAV, AAC, M4A, OGG)', type: 'error' });
      return;
    }

    setSelectedFile(file);
    const cleanName = file.name.replace(/\.[^/.]+$/, '');
    setCustomTitle(cleanName);
    setCustomArtist('My Uploads');
    setCustomAlbum('Local Collection');
    setCustomCover('https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&q=80&w=400');
    setMessage(null);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelection(e.dataTransfer.files[0]);
    }
  };

  const handleSaveUpload = async () => {
    if (!selectedFile) return;

    setIsProcessing(true);
    try {
      // Calculate audio duration
      const audio = new Audio(URL.createObjectURL(selectedFile));
      const duration = await new Promise<number>((resolve) => {
        audio.onloadedmetadata = () => resolve(Math.floor(audio.duration || 180));
        audio.onerror = () => resolve(180);
      });

      await userUploadStorage.saveTrack({
        id: `upload-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        title: customTitle || selectedFile.name,
        artist: customArtist || 'Local Artist',
        album: customAlbum || 'My Collection',
        duration,
        coverUrl: customCover || 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&q=80&w=400',
        audioBlob: selectedFile,
      });

      await refreshUploads();
      setSelectedFile(null);
      setMessage({ text: `"${customTitle}" successfully stored in your local library!`, type: 'success' });
    } catch {
      setMessage({ text: 'Failed to save audio file to IndexedDB', type: 'error' });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="flex-1 h-full overflow-y-auto custom-scrollbar p-6 xl:p-8 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2.5">
          <HardDrive className="w-6 h-6 text-[#587bf8]" />
          <span>Local User Audio Uploads</span>
        </h1>
        <p className="text-xs text-[#8e95a5] mt-1 max-w-xl">
          Upload audio tracks you own or have the rights to use. Tracks are saved safely in your browser's persistent IndexedDB storage.
        </p>
      </div>

      {/* Upload Box */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div 
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={cn(
            "lg:col-span-6 rounded-2xl border-2 border-dashed p-8 flex flex-col items-center justify-center text-center transition-all",
            isDragging ? "border-[#587bf8] bg-[#587bf8]/10" : "border-[#1e222d] bg-[#14161d] hover:border-[#272b38]"
          )}
        >
          <div className="w-14 h-14 rounded-full bg-[#181b22] flex items-center justify-center text-[#587bf8] mb-3">
            <Upload className="w-6 h-6" />
          </div>
          <h4 className="text-sm font-bold text-white mb-1">Drag and drop audio files</h4>
          <p className="text-xs text-[#8e95a5] mb-4">Supported formats: MP3, WAV, AAC, M4A, OGG</p>

          <label className="px-5 py-2 rounded-full bg-[#1e222d] hover:bg-[#272b38] text-white text-xs font-semibold cursor-pointer transition-colors">
            Browse files
            <input 
              type="file" 
              accept="audio/*" 
              className="hidden" 
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) handleFileSelection(e.target.files[0]);
              }}
            />
          </label>
        </div>

        {/* Metadata Editor Form when a file is chosen */}
        {selectedFile && (
          <div className="lg:col-span-6 bg-[#14161d] border border-[#1e222d] rounded-2xl p-6 flex flex-col justify-between">
            <h3 className="text-xs font-bold uppercase tracking-widest text-[#587bf8] mb-4">
              Edit Track Details
            </h3>

            <div className="space-y-3">
              <div>
                <label className="text-[10px] text-[#8e95a5] font-semibold uppercase block mb-1">Title</label>
                <input 
                  type="text"
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  className="w-full bg-[#121418] border border-[#1e222d] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#587bf8]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] text-[#8e95a5] font-semibold uppercase block mb-1">Artist</label>
                  <input 
                    type="text"
                    value={customArtist}
                    onChange={(e) => setCustomArtist(e.target.value)}
                    className="w-full bg-[#121418] border border-[#1e222d] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#587bf8]"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-[#8e95a5] font-semibold uppercase block mb-1">Album</label>
                  <input 
                    type="text"
                    value={customAlbum}
                    onChange={(e) => setCustomAlbum(e.target.value)}
                    className="w-full bg-[#121418] border border-[#1e222d] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#587bf8]"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] text-[#8e95a5] font-semibold uppercase block mb-1">Cover Image URL (Optional)</label>
                <input 
                  type="text"
                  value={customCover}
                  onChange={(e) => setCustomCover(e.target.value)}
                  className="w-full bg-[#121418] border border-[#1e222d] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#587bf8]"
                />
              </div>
            </div>

            <div className="flex items-center gap-3 mt-5">
              <button
                onClick={handleSaveUpload}
                disabled={isProcessing}
                className="flex-1 py-2.5 rounded-xl bg-[#587bf8] hover:bg-[#4a6ee8] disabled:opacity-50 text-white text-xs font-semibold transition-all shadow-md"
              >
                {isProcessing ? 'Saving...' : 'Save to Library'}
              </button>
              <button
                onClick={() => setSelectedFile(null)}
                className="px-4 py-2.5 rounded-xl bg-[#1e222d] text-[#8e95a5] hover:text-white text-xs font-semibold transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Status banner */}
      {message && (
        <div className={cn(
          "p-3.5 rounded-xl flex items-center gap-2.5 text-xs font-medium",
          message.type === 'success' ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400" : "bg-red-500/10 border border-red-500/20 text-red-400"
        )}>
          {message.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          <span>{message.text}</span>
        </div>
      )}

      {/* Uploaded Tracks List */}
      <div className="bg-[#14161d] border border-[#1e222d] rounded-2xl p-5 shadow-sm">
        <h3 className="text-sm font-bold text-white tracking-wide mb-4">
          Stored Tracks ({userUploads.length})
        </h3>

        {userUploads.length === 0 ? (
          <div className="py-12 text-center text-[#8e95a5]">
            <Music className="w-10 h-10 mx-auto mb-2 text-[#525968]" />
            <p className="text-xs font-semibold text-white">No uploaded tracks yet</p>
            <p className="text-[11px] text-[#525968] mt-1">Upload your own audio tracks to stream them anytime.</p>
          </div>
        ) : (
          <div className="space-y-1">
            {userUploads.map((track, idx) => {
              const isCurrent = currentTrack.id === track.id;
              const isPlaying = isCurrent && state.status === 'playing';

              return (
                <div
                  key={track.id}
                  onClick={() => playTrack(track, userUploads)}
                  className={cn(
                    "flex items-center gap-3.5 px-3 py-2 rounded-xl transition-all group cursor-pointer border border-transparent",
                    isCurrent ? "bg-[#191c26] border-[#272b38]" : "hover:bg-[#181b24] hover:border-[#1e222d]"
                  )}
                >
                  <span className="text-[11px] font-mono text-[#525968] w-5 text-center shrink-0">
                    {(idx + 1).toString().padStart(2, '0')}
                  </span>

                  <div className="relative w-9 h-9 rounded-lg overflow-hidden shrink-0 border border-white/5">
                    <img src={track.coverUrl} alt={track.title} className="w-full h-full object-cover" />
                    {isCurrent && (
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                        {isPlaying ? <Pause className="w-3 h-3 text-white fill-current" /> : <Play className="w-3 h-3 text-white fill-current" />}
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <h5 className={cn("text-xs font-semibold truncate", isCurrent ? "text-[#587bf8]" : "text-white group-hover:text-[#587bf8]")}>
                      {track.title}
                    </h5>
                    <p className="text-[10px] text-[#8e95a5] truncate">
                      {track.artist} • {track.album}
                    </p>
                  </div>

                  <span className="text-[11px] font-mono text-[#525968] shrink-0">
                    {Math.floor(track.duration / 60)}:{(track.duration % 60).toString().padStart(2, '0')}
                  </span>

                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={(e) => { e.stopPropagation(); deleteUpload(track.id); }}
                      className="p-1.5 text-red-400/60 hover:text-red-400 transition-colors"
                      title="Delete upload"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
