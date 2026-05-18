/**
 * MetaWeb 简单音乐播放器 — IDFramework wiring.
 *
 * Indexer API (latest 50 audio pins):
 * https://file.metaid.io/metafile-indexer/api/v1/files/extension?extension=.mp3,.wav,.flac&size=50
 *
 * Streams are built from storage_path:
 * https://metafs.oss-cn-beijing.aliyuncs.com/ + storage_path (leading slashes stripped).
 */

window.ServiceLocator = {
  metafile_indexer: 'https://file.metaid.io/metafile-indexer/api',
};

window.addEventListener('alpine:init', () => {
  const initFramework = () => {
    if (window.IDFramework) {
      IDFramework.init({});
    } else {
      setTimeout(initFramework, 10);
    }
  };
  initFramework();
});

window.addEventListener('DOMContentLoaded', async () => {
  await new Promise((resolve) => {
    if (typeof Alpine !== 'undefined') {
      resolve();
      return;
    }
    const t = setInterval(() => {
      if (typeof Alpine !== 'undefined') {
        clearInterval(t);
        resolve();
      }
    }, 50);
    setTimeout(() => {
      clearInterval(t);
      resolve();
    }, 5000);
  });

  if (!window.IDFramework) {
    console.error('IDFramework missing');
    return;
  }

  IDFramework.init({});
  const musicStore = Alpine.store('music');
  if (musicStore) {
    IDFramework.initModels({ music: musicStore });
  }

  IDFramework.IDController.register(
    'fetchMusicList',
    new URL('./commands/FetchMusicListCommand.js', import.meta.url).href,
  );
  IDFramework.IDController.register(
    'musicControl',
    new URL('./commands/MusicControlCommand.js', import.meta.url).href,
  );

  try {
    await IDFramework.dispatch('fetchMusicList');
  } catch (e) {
    console.error(e);
  }
});
