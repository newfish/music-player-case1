/**
 * Branded header — dumb view; app title from requirement.
 */
export default class IDMusicHeader extends HTMLElement {
  connectedCallback() {
    this.attachShadow({ mode: 'open' });
    this.render();
  }

  render() {
    const template = `
<style>
  :host { display: block; }
  .wrap {
    font-family: var(--id-font-sans, ui-sans-serif, system-ui, sans-serif);
    padding: 0.25rem 0 1rem;
    border-bottom: 1px solid var(--id-border-subtle, rgba(56, 189, 248, 0.22));
    margin-bottom: 1rem;
  }
  .title {
    font-size: 1.35rem;
    font-weight: 700;
    letter-spacing: 0.02em;
    color: var(--id-text-main, #e8f1ff);
    margin: 0;
    text-shadow: 0 0 24px var(--id-glow, rgba(34, 211, 238, 0.35));
  }
  .sub {
    margin: 0.35rem 0 0;
    font-size: 0.8rem;
    color: var(--id-text-muted, #8ba4c7);
  }
</style>
<div part="container" class="wrap">
  <h1 class="title">MetaWeb 简单音乐播放器</h1>
  <p class="sub">metafile-indexer · OSS stream · mp3 / wav / flac</p>
</div>`;
    this.shadowRoot.innerHTML = template;
  }
}

if (!customElements.get('id-music-header')) {
  customElements.define('id-music-header', IDMusicHeader);
}
