// backend/src/index.js
import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import { prisma } from '../lib/db.js';

import http from 'http';
import { Server } from 'socket.io';

const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || 'http://localhost:5173';
const PORT = process.env.PORT || 5001;

const app = express();

// --- Core middlewares ---
app.use(cors({ origin: FRONTEND_ORIGIN, credentials: true }));
app.use(express.json());

// --- Health & optional analytics stub ---
app.get('/', (_req, res) => res.send('API is up (Postgres + Prisma)'));
app.get('/api/analytics', (_req, res) => res.status(204).end());

// --- Create HTTP server and attach Socket.IO *before* routes ---
const server = http.createServer(app);
export const io = new Server(server, {
  cors: { origin: FRONTEND_ORIGIN, methods: ['GET', 'POST'], credentials: true },
  // Optional tuning:
  transports: ['websocket', 'polling'],
  pingTimeout: 25000,
  pingInterval: 20000,
});

io.on('connection', (socket) => {
  console.log('✅ socket connected:', socket.id);
  socket.on('disconnect', (reason) => console.log('❌ socket disconnected:', reason));
});

/* ------------------------ helpers ------------------------ */
async function findOrCreateArtistByName(name) {
  let artist = await prisma.artist.findFirst({ where: { name } });
  if (!artist) artist = await prisma.artist.create({ data: { name } });
  return artist;
}

async function findOrCreateAlbumByTitleAndArtist(title, artistId) {
  let album = await prisma.album.findFirst({ where: { title, artistId } });
  if (!album) album = await prisma.album.create({ data: { title, artistId } });
  return album;
}

/* ------------------------- Albums ------------------------ */

app.get('/api/albums', async (_req, res) => {
  try {
    const rows = await prisma.album.findMany({
      include: { artist: true, tracks: true },
      orderBy: [{ title: 'asc' }],
    });

    const albums = rows.map(a => ({
      id: a.id,
      title: a.title,
      artist: a.artist?.name ?? 'Unknown',
      trackCount: a.tracks.length,
    }));

    res.json(albums);
  } catch (e) {
    console.error('GET /api/albums error:', e);
    res.status(500).json({ error: e.message });
  }
});

app.post('/api/albums', async (req, res) => {
  try {
    const { title, artistName } = req.body ?? {};
    if (!title || !artistName) {
      return res.status(400).json({ error: 'Both "title" and "artistName" are required' });
    }

    const artist = await findOrCreateArtistByName(artistName);
    const album  = await findOrCreateAlbumByTitleAndArtist(title, artist.id);

    res.status(201).json(album);
  } catch (e) {
    console.error('POST /api/albums error:', e);
    res.status(500).json({ error: e.message });
  }
});

/* ------------------------- Tracks ------------------------ */

app.get('/api/tracks', async (_req, res) => {
  try {
    const rows = await prisma.track.findMany({
      include: { artist: true, album: true },
      orderBy: [{ title: 'asc' }],
    });

    const tracks = rows.map(t => ({
      id: t.id,
      title: t.title,
      duration: t.duration,
      artist: t.artist?.name ?? 'Unknown',
      album: t.album?.title ?? 'Single',
      albumId: t.albumId,
    }));

    res.json(tracks);
  } catch (e) {
    console.error('GET /api/tracks error:', e);
    res.status(500).json({ error: e.message });
  }
});

app.post('/api/tracks', async (req, res) => {
  try {
    let { title, duration, artistId, albumId, artistName, albumTitle } = req.body ?? {};
    if (!title) return res.status(400).json({ error: 'title is required' });

    // normalize duration
    duration = Number.isFinite(+duration) ? +duration : 0;

    // Resolve IDs from names if IDs not provided
    if (!artistId || !albumId) {
      if (!artistName || !albumTitle) {
        return res.status(400).json({
          error: 'Provide either (artistId & albumId) OR (artistName & albumTitle)',
        });
      }
      const artist = await findOrCreateArtistByName(artistName);
      const album  = await findOrCreateAlbumByTitleAndArtist(albumTitle, artist.id);
      artistId = artist.id;
      albumId  = album.id;
    } else {
      const [artist, album] = await Promise.all([
        prisma.artist.findUnique({ where: { id: artistId } }),
        prisma.album.findUnique({ where: { id: albumId } }),
      ]);
      if (!artist) return res.status(400).json({ error: 'artistId not found' });
      if (!album)  return res.status(400).json({ error: 'albumId not found' });
    }

    const track = await prisma.track.create({
      data: { title, duration, artistId, albumId },
      include: { artist: true, album: true },
    });

    // ✅ Real-time broadcast (now safely available)
    io.emit('track:created', {
      id: track.id,
      title: track.title,
      duration: track.duration,
      artist: track.artist?.name,
      album: track.album?.title,
      albumId: track.albumId,
    });

    res.status(201).json(track);
  } catch (e) {
    console.error('POST /api/tracks error:', e);
    res.status(500).json({ error: e.message });
  }
});

/* ------------------------- Start ------------------------- */

server.listen(PORT, () => {
  console.log(`✅ API + WS running on ${PORT} (CORS: ${FRONTEND_ORIGIN})`);
});
