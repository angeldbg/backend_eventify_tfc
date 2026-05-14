import { Router } from 'express';
import {
    createAlbum,
    createArtist,
    createSong,
    deleteAlbum,
    deleteArtist,
    deleteSong,
    getArtist,
    getArtists,
    updateAlbum,
    updateArtist,
    updateSong
} from '../controllers/artist.controller.js';
import { authMiddleware, requireAdmin } from '../middleware/auth.middleware.js';

const router = Router();

router.get('/', getArtists);
router.get('/:id', getArtist);

router.post('/', authMiddleware, requireAdmin, createArtist);
router.put('/:id', authMiddleware, requireAdmin, updateArtist);
router.delete('/:id', authMiddleware, requireAdmin, deleteArtist);

router.post('/:artistId/albums', authMiddleware, requireAdmin, createAlbum);
router.put('/albums/:albumId', authMiddleware, requireAdmin, updateAlbum);
router.delete('/albums/:albumId', authMiddleware, requireAdmin, deleteAlbum);

router.post('/albums/:albumId/songs', authMiddleware, requireAdmin, createSong);
router.put('/songs/:songId', authMiddleware, requireAdmin, updateSong);
router.delete('/songs/:songId', authMiddleware, requireAdmin, deleteSong);

export default router;
