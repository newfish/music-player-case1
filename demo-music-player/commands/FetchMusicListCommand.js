/**
 * Fetches the latest audio files from metafile-indexer (extension API).
 * Swagger: https://file.metaid.io/metafile-indexer/swagger/index.html#/Indexer%20File%20Query/get_files_extension
 *
 * Playback URLs use OSS base + storage_path per product requirement:
 * https://metafs.oss-cn-beijing.aliyuncs.com/ + storage_path (no leading slash).
 */

const OSS_BASE = 'https://metafs.oss-cn-beijing.aliyuncs.com/';
const INDEXER_EXTENSIONS_PATH = '/v1/files/extension';

function normalizeStoragePath(storagePath) {
  return String(storagePath || '').replace(/^\/+/, '');
}

export function buildPlaybackUrl(storagePath) {
  const path = normalizeStoragePath(storagePath);
  if (!path) return '';
  return `${OSS_BASE}${path}`;
}

function avatarToCoverUrl(avatar) {
  if (!avatar || typeof avatar !== 'string') return '';
  const a = avatar.trim();
  if (!a) return '';
  if (/^https?:\/\//i.test(a)) return a;
  const pin = a.replace(/^\/content\//, '').replace(/^\//, '');
  if (!pin) return '';
  return `https://file.metaid.io/metafile-indexer/api/v1/files/content/${pin}`;
}

function titleFromFileName(fileName, ext) {
  const base = String(fileName || '');
  const e = String(ext || '');
  if (e && base.toLowerCase().endsWith(e.toLowerCase())) {
    return base.slice(0, -e.length);
  }
  return base.replace(/\.[^/.]+$/, '') || base || '—';
}

export default class FetchMusicListCommand {
  /**
   * @param {Object} context
   * @param {Function} context.delegate - BusinessDelegate
   * @param {Object} context.stores
   */
  async execute({ delegate, stores }) {
    const music = stores.music;
    if (!music) {
      console.error('FetchMusicListCommand: missing music store');
      return;
    }

    music.isLoading = true;
    music.error = null;

    try {
      const query =
        'extension=.mp3,.wav,.flac&size=50';
      const endpoint = `${INDEXER_EXTENSIONS_PATH}?${query}`;
      const raw = await delegate('metafile_indexer', endpoint, { method: 'GET' });

      if (!raw || typeof raw !== 'object') {
        throw new Error('Invalid indexer response');
      }
      if (raw.code !== 0 && raw.code !== undefined) {
        throw new Error(raw.message || `Indexer error code ${raw.code}`);
      }

      const filesRaw = raw.data && Array.isArray(raw.data.files) ? raw.data.files : [];

      music.files = filesRaw.map((item) => {
        const storagePath = item.storage_path;
        return {
          pin_id: item.pin_id,
          file_name: item.file_name,
          file_extension: item.file_extension,
          file_size: item.file_size,
          storage_path: storagePath,
          playbackUrl: buildPlaybackUrl(storagePath),
          coverUrl: avatarToCoverUrl(item.user_info && item.user_info.avatar),
          title: titleFromFileName(item.file_name, item.file_extension),
        };
      });

      if (!music.files.length) {
        music.currentIndex = -1;
        music.currentSrc = '';
        music.isPlaying = false;
      }
    } catch (err) {
      console.error('FetchMusicListCommand:', err);
      music.error = err.message || String(err);
      music.files = [];
    } finally {
      music.isLoading = false;
    }
  }
}
