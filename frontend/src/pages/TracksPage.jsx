import { useEffect, useState } from 'react';
import axios from 'axios';
import { useTrackEvents } from '../hooks/useTrackEvents'; // ✅ single import

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';

export default function TracksPage() {
  const [tracks, setTracks] = useState([]);

  // Fetch existing tracks on mount
  useEffect(() => {
    axios.get(`${API_URL}/api/tracks`).then((res) => setTracks(res.data));
  }, []);

  // Listen for new tracks in real time
  useTrackEvents((newTrack) => {
    setTracks((prev) => [newTrack, ...prev]);
  });

  return (
    <div className="p-6 text-white">
      <h2 className="text-2xl font-bold mb-4">🎶 All Tracks</h2>
      {tracks.length === 0 ? (
        <p>No tracks yet. Add a song to see live updates.</p>
      ) : (
        <ul className="space-y-2">
          {tracks.map((t) => (
            <li
              key={t.id}
              className="p-3 bg-gray-800 rounded-lg hover:bg-gray-700 transition"
            >
              <strong>{t.title}</strong> — <em>{t.artist}</em> ({t.album})
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
