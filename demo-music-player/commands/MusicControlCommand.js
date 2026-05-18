/**
 * Player/list controls: select track, transport, loop modes, auto-advance on ended.
 * Default loopMode `all`: sequential with wrap (next after last → first).
 */

export default class MusicControlCommand {
  /**
   * @param {Object} context
   * @param {Object} context.payload - { type, index? }
   * @param {Object} context.stores
   */
  async execute({ payload = {}, stores }) {
    const music = stores.music;
    if (!music || !Array.isArray(music.files)) return;

    const { type } = payload;
    const len = music.files.length;
    if (!len && type !== 'cycleLoop') return;

    const clampIndex = (i) => {
      if (len <= 0) return -1;
      let n = i % len;
      if (n < 0) n += len;
      return n;
    };

    const applyTrack = (index) => {
      const i = clampIndex(index);
      const row = music.files[i];
      if (!row || !row.playbackUrl) return;
      music.currentIndex = i;
      music.currentSrc = row.playbackUrl;
    };

    switch (type) {
      case 'selectTrack': {
        const idx = Number(payload.index);
        if (!Number.isFinite(idx) || idx < 0 || idx >= len) return;
        applyTrack(idx);
        music.isPlaying = true;
        break;
      }
      case 'togglePlay': {
        if (music.currentIndex < 0 && len > 0) {
          applyTrack(0);
          music.isPlaying = true;
          break;
        }
        music.isPlaying = !music.isPlaying;
        break;
      }
      case 'next': {
        if (!len) break;
        if (music.currentIndex < 0) {
          applyTrack(0);
        } else {
          applyTrack(music.currentIndex + 1);
        }
        music.isPlaying = true;
        break;
      }
      case 'prev': {
        if (!len) break;
        if (music.currentIndex < 0) {
          applyTrack(len - 1);
        } else {
          applyTrack(music.currentIndex - 1);
        }
        music.isPlaying = true;
        break;
      }
      case 'cycleLoop': {
        const modes = ['all', 'one', 'off'];
        const cur = modes.indexOf(music.loopMode);
        music.loopMode = modes[(cur >= 0 ? cur + 1 : 0) % modes.length];
        break;
      }
      case 'trackEnded': {
        if (!len) break;
        const mode = music.loopMode || 'all';
        if (mode === 'one') {
          music.isPlaying = true;
          music.trackReplayToken = (music.trackReplayToken || 0) + 1;
          break;
        }
        if (music.currentIndex < 0) break;
        const isLast = music.currentIndex >= len - 1;
        if (mode === 'off' && isLast) {
          music.isPlaying = false;
          break;
        }
        applyTrack(music.currentIndex + 1);
        music.isPlaying = true;
        break;
      }
      default:
        break;
    }
  }
}
