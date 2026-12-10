'use client';

import React, { useEffect, useRef, useState } from 'react';

type EditionKey = 'standard' | 'gesture';

interface EditionInfo {
  file: string;
  size: string;
  hash: string;
  url: string;
}

const DEFAULT_VERSION = '1.8.3';

const DEFAULT_EDITIONS: Record<EditionKey, EditionInfo> = {
  standard: {
    file: '1210M14R10-win-Setup.exe',
    size: '73.1 MB (76,699,915 バイト)',
    hash: 'fef4b11cb19462145323cb34e1ce3578e71e475f7e79c3f57de8a3fb28dbf03e',
    url: 'https://github.com/seisuma2-sketch/1210M14R10/releases/latest/download/1210M14R10-win-Setup.exe',
  },
  gesture: {
    file: '1210M14R10-win-gesture-Setup.exe',
    size: '178.4 MB (187,043,369 バイト)',
    hash: 'c96f3ce6bee937a8894776fa41cba6ad0c9c759ce79242257fbdc4841b95dc2d',
    url: 'https://github.com/seisuma2-sketch/1210M14R10/releases/latest/download/1210M14R10-win-gesture-Setup.exe',
  },
};

const ORB_THEMES = [
  { id: 'emerald', label: 'エメラルドグリーン' },
  { id: 'cyan', label: 'シアンブルー' },
  { id: 'crimson', label: 'クリムゾンレッド' },
  { id: 'violet', label: 'バイオレットパープル' },
  { id: 'sunset', label: 'サンセットオレンジ' },
  { id: 'pink', label: 'ホットピンク' },
  { id: 'amber', label: 'アンバーゴールド' },
  { id: 'lime', label: 'ライムネオン' },
  { id: 'azure', label: 'ディープアズール' },
  { id: 'platinum', label: 'プラチナホワイト' },
] as const;

const ORB_BUBBLES = [
  { x: '22%', s: '4.0px', d: '0.00s', t: '1.60s' },
  { x: '38%', s: '3.0px', d: '0.35s', t: '1.30s' },
  { x: '55%', s: '5.0px', d: '0.70s', t: '1.90s' },
  { x: '70%', s: '3.4px', d: '0.15s', t: '1.40s' },
  { x: '30%', s: '2.6px', d: '1.00s', t: '1.20s' },
  { x: '62%', s: '4.2px', d: '1.25s', t: '1.70s' },
  { x: '46%', s: '3.0px', d: '0.50s', t: '1.50s' },
  { x: '78%', s: '2.6px', d: '0.90s', t: '1.25s' },
  { x: '16%', s: '3.2px', d: '1.40s', t: '1.60s' },
  { x: '50%', s: '2.4px', d: '1.60s', t: '1.10s' },
  { x: '35%', s: '4.6px', d: '1.80s', t: '2.00s' },
  { x: '66%', s: '2.8px', d: '2.00s', t: '1.35s' },
];

const NAV_ITEMS = [
  { id: 'highlights', label: '概要' },
  { id: 'gesture', label: 'ジェスチャー' },
  { id: 'connect', label: '接続' },
  { id: 'compact', label: '常駐表示' },
  { id: 'power', label: '省電力' },
  { id: 'specs', label: '仕様' },
  { id: 'faq', label: 'FAQ' },
];

function formatSize(bytes: number): string {
  const mb = (bytes / 1048576).toFixed(1);
  return `${mb} MB (${bytes.toLocaleString('ja-JP')} バイト)`;
}

export default function LandingPage() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('');
  const [orbTheme, setOrbTheme] = useState<string>('emerald');
  const [orbThemeLabel, setOrbThemeLabel] = useState<string>('エメラルドグリーン');
  const [orbIsFizz, setOrbIsFizz] = useState(false);
  const [orbIsLit, setOrbIsLit] = useState(false);
  const [orbPct, setOrbPct] = useState('');
  const [version, setVersion] = useState(DEFAULT_VERSION);
  const [editions, setEditions] = useState<Record<EditionKey, EditionInfo>>(DEFAULT_EDITIONS);
  const [retryVisible, setRetryVisible] = useState<Record<EditionKey, boolean>>({
    standard: false,
    gesture: false,
  });
  const [year, setYear] = useState(2026);

  const galleryRef = useRef<HTMLDivElement>(null);
  const orbRef = useRef<HTMLButtonElement>(null);

  // スクロール連動ナビ・リビール・現在セクションハイライト
  useEffect(() => {
    document.documentElement.classList.add('js');
    setYear(new Date().getFullYear());

    const onScroll = () => setIsScrolled(window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const hasIO = 'IntersectionObserver' in window;
    const reveals = document.querySelectorAll('.reveal');
    let revealIO: IntersectionObserver | null = null;
    if (hasIO) {
      revealIO = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            if (e.isIntersecting) {
              e.target.classList.add('is-in');
              revealIO?.unobserve(e.target);
            }
          });
        },
        { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
      );
      reveals.forEach((el) => revealIO?.observe(el));
    } else {
      reveals.forEach((el) => el.classList.add('is-in'));
    }

    let sectionIO: IntersectionObserver | null = null;
    if (hasIO) {
      sectionIO = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            if (e.isIntersecting) {
              setActiveSection(e.target.id);
            }
          });
        },
        { rootMargin: '-45% 0px -50% 0px' }
      );
      NAV_ITEMS.forEach(({ id }) => {
        const s = document.getElementById(id);
        if (s) sectionIO?.observe(s);
      });
    }

    return () => {
      window.removeEventListener('scroll', onScroll);
      revealIO?.disconnect();
      sectionIO?.disconnect();
    };
  }, []);

  // フローティングオーブの自動デモ制御
  const fizzTickRef = useRef<number>(0);
  const fizzEndRef = useRef<number>(0);
  const autoTimerRef = useRef<number>(0);
  const orbVisibleRef = useRef<boolean>(false);

  const stopFizz = () => {
    window.clearInterval(fizzTickRef.current);
    window.clearTimeout(fizzEndRef.current);
    fizzTickRef.current = 0;
    fizzEndRef.current = 0;
    setOrbIsFizz(false);
    setOrbPct('');
  };

  const runFizz = () => {
    if (fizzTickRef.current) return;
    const FIZZ_MS = 2600;
    const start = Date.now();
    setOrbIsFizz(true);
    setOrbPct('0%');
    fizzTickRef.current = window.setInterval(() => {
      const p = Math.min(100, Math.round(((Date.now() - start) / FIZZ_MS) * 100));
      setOrbPct(`${p}%`);
      if (p >= 100) {
        window.clearInterval(fizzTickRef.current);
        fizzEndRef.current = window.setTimeout(stopFizz, 700);
      }
    }, 100);
  };

  const scheduleAuto = () => {
    window.clearTimeout(autoTimerRef.current);
    autoTimerRef.current = 0;
    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion || !orbVisibleRef.current) return;
    autoTimerRef.current = window.setTimeout(() => {
      runFizz();
      scheduleAuto();
    }, 7000);
  };

  useEffect(() => {
    const orbEl = orbRef.current;
    if (!orbEl || !('IntersectionObserver' in window)) return;
    const reduceMotion =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const io = new IntersectionObserver(
      (entries) => {
        orbVisibleRef.current = entries[0].isIntersecting;
        if (orbVisibleRef.current) {
          if (!reduceMotion) runFizz();
          scheduleAuto();
        } else {
          window.clearTimeout(autoTimerRef.current);
          autoTimerRef.current = 0;
          stopFizz();
        }
      },
      { threshold: 0.5 }
    );
    io.observe(orbEl);

    return () => {
      io.disconnect();
      window.clearTimeout(autoTimerRef.current);
      stopFizz();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // GitHub Releases API から最新リリース情報を取得
  useEffect(() => {
    const RELEASE_API = 'https://api.github.com/repos/seisuma2-sketch/1210M14R10/releases/latest';
    fetch(RELEASE_API, { headers: { Accept: 'application/vnd.github+json' } })
      .then((res) => (res.ok ? res.json() : null))
      .then((release) => {
        if (!release || !Array.isArray(release.assets)) return;
        const assets: Array<{
          name: string;
          size?: number;
          digest?: string;
          browser_download_url?: string;
        }> = release.assets;

        let matchedAny = false;
        const nextEditions: Record<EditionKey, EditionInfo> = {
          standard: { ...DEFAULT_EDITIONS.standard },
          gesture: { ...DEFAULT_EDITIONS.gesture },
        };

        (['standard', 'gesture'] as EditionKey[]).forEach((key) => {
          const targetName = DEFAULT_EDITIONS[key].file;
          const asset = assets.find((a) => a.name === targetName);
          if (!asset) return;
          matchedAny = true;
          nextEditions[key] = {
            file: asset.name,
            size: typeof asset.size === 'number' ? formatSize(asset.size) : nextEditions[key].size,
            hash:
              typeof asset.digest === 'string' && asset.digest.startsWith('sha256:')
                ? asset.digest.slice(7)
                : nextEditions[key].hash,
            url: asset.browser_download_url || nextEditions[key].url,
          };
        });

        if (!matchedAny) return;
        setEditions(nextEditions);
        const tag = String(release.tag_name || '').replace(/^v/, '');
        if (tag) setVersion(tag);
      })
      .catch(() => {
        // オフラインまたはレート制限時は初期値を維持
      });
  }, []);

  const handleGalleryScroll = (dir: number) => {
    const track = galleryRef.current;
    if (!track) return;
    const card = track.querySelector('.card');
    const step = card ? card.getBoundingClientRect().width + 20 : 360;
    track.scrollBy({ left: step * dir, behavior: 'smooth' });
  };

  const handleDownloadClick = (key: EditionKey) => {
    window.setTimeout(() => {
      setRetryVisible((prev) => ({ ...prev, [key]: true }));
    }, 1500);
  };

  return (
    <>
      <a className="skip" href="#main">
        本文へ移動
      </a>

      <header className={`nav${isScrolled ? ' is-scrolled' : ''}`} id="nav">
        <div className="nav-inner">
          <a className="nav-brand" href="#top">
            <img src="assets/favicon-64.png" alt="" width={22} height={22} />
            <span>1210M14R10</span>
          </a>
          <nav className="nav-links" aria-label="ページ内">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={activeSection === item.id ? 'is-active' : undefined}
              >
                {item.label}
              </a>
            ))}
          </nav>
          <a className="pill pill-sm" href="#download">
            ダウンロード
          </a>
        </div>
      </header>

      <main id="main">
        {/* 1. Hero */}
        <section className="hero dark" id="top">
          <div className="hero-glow" aria-hidden="true" />
          <div className="hero-inner">
            <p className="eyebrow reveal">1210M14R10 for Windows</p>
            <h1 className="hero-title reveal">
              手のひとふりで、
              <br />
              隣の PC へ。
            </h1>
            <p className="hero-sub reveal">
              掴んで、溜めて、解放。
              <br className="br-sp" />
              Web カメラが手の動きを読み取り、
              <br />
              写真もファイルも、近くの PC へそのまま届けます。
            </p>
            <div className="hero-icon reveal" aria-hidden="true">
              <div className="orbit orbit-1" />
              <div className="orbit orbit-2" />
              <img src="assets/icon-512.png" alt="" width={240} height={240} />
            </div>
            <div className="cta reveal">
              <a className="pill" href="#download">
                ダウンロード
              </a>
              <a className="link" href="#specs">
                仕様を見る{' '}
                <svg className="chev" viewBox="0 0 8 14" aria-hidden="true">
                  <path d="M1 1l6 6-6 6" />
                </svg>
              </a>
            </div>
            <p className="hero-meta reveal">
              Windows 10 (2004 以降) / Windows 11 | 64 ビット | バージョン{' '}
              <span className="mono">{version}</span>
            </p>
          </div>
        </section>

        {/* 2. Highlights */}
        <section className="section light" id="highlights">
          <div className="wrap">
            <h2 className="h2 reveal">
              4 つのことを、
              <br />
              驚くほど静かに。
            </h2>
          </div>
          <div className="gallery reveal">
            <div className="gallery-track" id="gallery" ref={galleryRef}>
              <article className="card card-dark">
                <p className="card-kicker">THROW DECK &amp; ジェスチャー</p>
                <h3 className="card-title">
                  手をかざして、
                  <br />
                  押し出すだけ。
                </h3>
                <p className="card-text">
                  写真やファイルをつまんで溜め、前へ押し出す動作で隣の PC へ空間スロー送信。手を払えば仮想デスクトップも切り替わります。
                </p>
                <div className="card-art art-deck" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </div>
              </article>
              <article className="card card-light">
                <p className="card-kicker">信頼済み PC 自動リンク &amp; E2EE</p>
                <h3 className="card-title">
                  一度つなげば、
                  <br />
                  近づくだけで暗号化接続。
                </h3>
                <p className="card-text">
                  承認は最初の 1 回だけ。次からは近づくだけで自動でつながり、Wi-Fi Direct の転送はエンドツーエンドで暗号化されます。
                </p>
                <div className="card-art art-secure" aria-hidden="true">
                  <svg viewBox="0 0 220 160">
                    <rect className="sec-pc" x="10" y="52" width="52" height="38" rx="5" />
                    <path className="sec-stand" d="M4 100h64" />
                    <rect className="sec-pc" x="158" y="52" width="52" height="38" rx="5" />
                    <path className="sec-stand" d="M152 100h64" />
                    <path className="sec-link" d="M70 71H150" />
                    <circle className="sec-halo" cx="110" cy="70" r="34" />
                    <path className="sec-shackle" d="M98 64v-9a12 12 0 0 1 24 0v9" />
                    <rect className="sec-body" x="92" y="63" width="36" height="28" rx="6" />
                    <circle className="sec-key" cx="110" cy="75" r="3.6" />
                    <path className="sec-key-line" d="M110 78v6" />
                  </svg>
                </div>
              </article>
              <article className="card card-dark">
                <p className="card-kicker">1 等星フローティングオーブ</p>
                <h3 className="card-title">
                  邪魔をせず、
                  <br />
                  触れた瞬間に輝く。
                </h3>
                <p className="card-text">
                  デスクトップに小さく常駐。ファイルを落とせば装填、背景透過や圧縮もそのまま変換して送れます。
                </p>
                <div className="card-art art-orb" data-theme="emerald" aria-hidden="true">
                  <svg viewBox="0 0 200 200">
                    <path
                      className="spike-2"
                      d="M100 100L36 36L100 96.6L164 36L103.4 100L164 164L100 103.4L36 164L96.6 100Z"
                    />
                    <path
                      className="spike-1"
                      d="M100 2L103.4 96.6L198 100L103.4 103.4L100 198L96.6 103.4L2 100L96.6 96.6Z"
                    />
                  </svg>
                  <span />
                </div>
              </article>
              <article className="card card-light">
                <p className="card-kicker">極限省電力</p>
                <h3 className="card-title">
                  <span className="mono lime-ink">0.02 W</span>
                  <br />
                  で待機。
                </h3>
                <p className="card-text">
                  待機時の CPU 使用率は 0.00%。手が写っていない間はカメラを物理的に切断し、バッテリーを減らしません。
                </p>
                <div className="card-art art-power" aria-hidden="true">
                  <span />
                </div>
              </article>
            </div>
            <div className="gallery-ctrl">
              <button
                className="round"
                type="button"
                aria-label="前のカード"
                onClick={() => handleGalleryScroll(-1)}
              >
                <svg viewBox="0 0 8 14" aria-hidden="true">
                  <path d="M7 1L1 7l6 6" />
                </svg>
              </button>
              <button
                className="round"
                type="button"
                aria-label="次のカード"
                onClick={() => handleGalleryScroll(1)}
              >
                <svg viewBox="0 0 8 14" aria-hidden="true">
                  <path d="M1 1l6 6-6 6" />
                </svg>
              </button>
            </div>
          </div>
        </section>

        {/* 3. Gesture */}
        <section className="section dark" id="gesture">
          <div className="wrap center">
            <p className="eyebrow reveal">空間ハンドジェスチャー</p>
            <h2 className="h1 reveal">掴んで、溜めて、解放。</h2>
            <p className="lead reveal">
              21 の関節を毎秒最大 15 回読み取り、指先のわずかな動きを意図として理解します。マウスに手を伸ばす必要はもうありません。
            </p>
          </div>
          <div className="hand-stage reveal" aria-hidden="true">
            <svg className="hand" viewBox="0 0 400 400">
              <g className="bones">
                <polyline points="200,340 160,315 128,285 108,255 95,228" />
                <polyline points="200,340 165,215 155,165 150,130 147,100" />
                <polyline points="165,215 200,205 235,212 268,228" />
                <polyline points="200,205 200,150 200,112 200,80" />
                <polyline points="235,212 243,162 248,128 252,100" />
                <polyline points="200,340 268,228 285,190 295,165 303,142" />
              </g>
              <g className="joints">
                <circle cx="200" cy="340" r="6" />
                <circle cx="160" cy="315" r="5" />
                <circle cx="128" cy="285" r="5" />
                <circle cx="108" cy="255" r="5" />
                <circle className="tip" cx="95" cy="228" r="7" />
                <circle cx="165" cy="215" r="5" />
                <circle cx="155" cy="165" r="5" />
                <circle cx="150" cy="130" r="5" />
                <circle className="tip" cx="147" cy="100" r="7" />
                <circle cx="200" cy="205" r="5" />
                <circle cx="200" cy="150" r="5" />
                <circle cx="200" cy="112" r="5" />
                <circle cx="200" cy="80" r="5" />
                <circle cx="235" cy="212" r="5" />
                <circle cx="243" cy="162" r="5" />
                <circle cx="248" cy="128" r="5" />
                <circle cx="252" cy="100" r="5" />
                <circle cx="268" cy="228" r="5" />
                <circle cx="285" cy="190" r="5" />
                <circle cx="295" cy="165" r="5" />
                <circle cx="303" cy="142" r="5" />
              </g>
              <circle className="pinch-ring" cx="121" cy="164" r="18" />
            </svg>
            <div className="thrown">
              <span />
              <span />
              <span />
            </div>
          </div>
          <div className="wrap">
            <ol className="steps">
              <li className="reveal">
                <span className="step-no mono">01</span>
                <h3>つまむ</h3>
                <p>親指と人差し指で画面上の写真やファイルをつまみ、デッキへ取り込みます。</p>
              </li>
              <li className="reveal">
                <span className="step-no mono">02</span>
                <h3>溜める</h3>
                <p>手を握ってチャージ。送りたいものをいくつでも重ねておけます。</p>
              </li>
              <li className="reveal">
                <span className="step-no mono">03</span>
                <h3>解放</h3>
                <p>前へ押し出すように手を開くと、接続中の PC へ一斉に送信されます。</p>
              </li>
            </ol>
            <p className="note reveal">
              カメラの映像はこの PC の中だけで処理され、保存も外部送信もされません。ドラッグ &amp; ドロップでの送信にも対応しています。
            </p>
          </div>
        </section>

        {/* 4. Connect */}
        <section className="section light" id="connect">
          <div className="wrap center">
            <p className="eyebrow eyebrow-ink reveal">近接 P2P 転送</p>
            <h2 className="h1 reveal">
              ケーブルも、
              <br className="br-sp" />
              ルーターも、要らない。
            </h2>
            <p className="lead lead-ink reveal">
              Bluetooth で近くの PC を見つけて承認したら、あとは最速の経路を自動で選びます。学内 Wi-Fi のような端末どうしが通信できない環境でも、PC と PC を直接つなぎます。
            </p>
          </div>
          <div className="wrap">
            <div className="link-diagram reveal">
              <div className="pc">
                <svg viewBox="0 0 64 48" aria-hidden="true">
                  <rect x="8" y="4" width="48" height="32" rx="3" />
                  <path d="M2 42h60" />
                </svg>
                <span>この PC</span>
              </div>
              <div className="lanes">
                <div className="lane">
                  <span className="lane-tag">探す</span>
                  <span className="lane-line" />
                  <span className="lane-name">Bluetooth LE</span>
                </div>
                <div className="lane">
                  <span className="lane-tag">つなぐ</span>
                  <span className="lane-line" />
                  <span className="lane-name">Bluetooth RFCOMM</span>
                </div>
                <div className="lane lane-fast">
                  <span className="lane-tag">送る</span>
                  <span className="lane-line" />
                  <span className="lane-name">Wi-Fi Direct</span>
                </div>
              </div>
              <div className="pc">
                <svg viewBox="0 0 64 48" aria-hidden="true">
                  <rect x="8" y="4" width="48" height="32" rx="3" />
                  <path d="M2 42h60" />
                </svg>
                <span>隣の PC</span>
              </div>
            </div>
            <div className="trio">
              <div className="reveal">
                <h3>いつでも高速に</h3>
                <p>
                  接続すると、すぐに Wi-Fi Direct へ切り替えて切断までつないだまま。送るたびに待たされません。相手と名前が完全に一致した機器にしか接続しません。
                </p>
              </div>
              <div className="reveal">
                <h3>途切れない</h3>
                <p>
                  Wi-Fi Direct が途切れても接続は Bluetooth で保ち、次に送る前につなぎ直します。つなげない時は時間のかかる Bluetooth で無理に送らず、すぐに知らせてバッテリーを守ります。
                </p>
              </div>
              <div className="reveal">
                <h3>何でも送れる</h3>
                <p>
                  写真、ファイル、フォルダ丸ごと。エクスプローラーの右クリック「送る」からも送れます。設定画面でクリップボード共有を ON にすると、コピーした文字や画像も、ボタンかショートカットを押した時だけ相手へ届けます (初期設定は OFF)。
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Compact views */}
        <section className="section dark" id="compact">
          <div className="wrap center">
            <p className="eyebrow reveal">常駐表示</p>
            <h2 className="h1 reveal">
              画面のすみで、
              <br className="br-sp" />
              ひと目でわかる。
            </h2>
            <p className="lead reveal">
              普段は 1 行のカプセル、必要な時は 3 つのリング、ピン留めを外せばデスクトップの 1 等星。接続・ファイル・手の認識を、短い日本語と色だけで伝えます。状態が変わった瞬間だけ描き直すので、表示中も電力はほとんど増えません。
            </p>
          </div>
          <div className="wrap">
            <div className="capsule-demo reveal" aria-hidden="true">
              <div className="cap">
                <span className="chip chip-on">
                  <b className="led" />
                  <span className="chip-name">負け犬</span>
                  <svg className="chip-chev" viewBox="0 0 8 5">
                    <path d="M1 1l3 3 3-3" />
                  </svg>
                </span>
                <span className="chip">
                  <b className="led" />
                  認識中
                </span>
                <span className="chip chip-xfer">
                  送信 <span className="mono">45% (12MB/s)</span>
                </span>
                <span className="chip mono">0.02W</span>
                <span className="cap-sep" />
                <span className="cap-btn" />
                <span className="cap-btn" />
                <span className="cap-btn cap-pin" />
                <span className="cap-bar">
                  <span />
                </span>
              </div>
              <div className="cap-list">
                <p className="cap-list-title">周辺の PC (押すと接続を要求)</p>
                <div className="cap-row">
                  <span>負け犬</span>
                  <span className="mono lime">[ 接続済 ]</span>
                </div>
                <div className="cap-row">
                  <span>金のなる木</span>
                  <span className="mono">[ 接続 ]</span>
                </div>
              </div>
            </div>

            <div className="rings-demo reveal" aria-hidden="true">
              <figure>
                <svg viewBox="0 0 100 100">
                  <circle className="r-track" cx="50" cy="50" r="40" />
                  <circle className="r-glow" cx="50" cy="50" r="40" />
                  <circle className="r-val" cx="50" cy="50" r="40" />
                  <text x="50" y="47">
                    負け犬
                  </text>
                  <text className="r-sub" x="50" y="62">
                    接続中の相手
                  </text>
                </svg>
                <figcaption>
                  <span>【 通 信 】</span>接続完了
                </figcaption>
              </figure>
              <figure>
                <svg viewBox="0 0 100 100">
                  <circle className="r-track r-lit" cx="50" cy="50" r="40" />
                  <circle className="r-val r-arc" cx="50" cy="50" r="40" />
                  <text className="mono" x="50" y="55">
                    45%
                  </text>
                </svg>
                <figcaption>
                  <span>【 ファイル 】</span>送信中
                </figcaption>
              </figure>
              <figure>
                <svg viewBox="0 0 100 100">
                  <circle className="r-track" cx="50" cy="50" r="40" />
                  <circle className="r-glow" cx="50" cy="50" r="40" />
                  <circle className="r-val" cx="50" cy="50" r="40" />
                  <text x="50" y="55">
                    認識中
                  </text>
                </svg>
                <figcaption>
                  <span>【 手認識 】</span>カメラ良好 (15fps)
                </figcaption>
              </figure>
            </div>

            <div className="orb-demo">
              <div className="orb-stage reveal">
                <div className="orb-desk" aria-hidden="true">
                  <span />
                  <span />
                </div>
                <button
                  ref={orbRef}
                  className={`orb${orbIsFizz ? ' is-fizz' : ''}${orbIsLit ? ' is-lit' : ''}`}
                  id="orbDemo"
                  type="button"
                  data-theme={orbTheme}
                  aria-describedby="orbHint"
                  onClick={() => {
                    runFizz();
                    scheduleAuto();
                  }}
                  onFocus={(e) => {
                    let visible = true;
                    try {
                      visible = e.currentTarget.matches(':focus-visible');
                    } catch {
                      visible = true;
                    }
                    if (visible) setOrbIsLit(true);
                  }}
                  onBlur={() => setOrbIsLit(false)}
                >
                  <span className="visually-hidden">
                    フローティングオーブのデモ: 押すと送受信の演出を再生します
                  </span>
                  <svg className="orb-spikes" viewBox="0 0 200 200" aria-hidden="true">
                    <path
                      className="spike-2"
                      d="M100 100L36 36L100 96.6L164 36L103.4 100L164 164L100 103.4L36 164L96.6 100Z"
                    />
                    <path
                      className="spike-1"
                      d="M100 2L103.4 96.6L198 100L103.4 103.4L100 198L96.6 103.4L2 100L96.6 96.6Z"
                    />
                  </svg>
                  <span className="orb-body" aria-hidden="true">
                    <span className="orb-fizz">
                      {ORB_BUBBLES.map((b, idx) => (
                        <i
                          key={idx}
                          style={
                            {
                              '--x': b.x,
                              '--s': b.s,
                              '--d': b.d,
                              '--t': b.t,
                            } as React.CSSProperties
                          }
                        />
                      ))}
                    </span>
                    <span className="orb-core" />
                    <span className="orb-pct mono" id="orbPct">
                      {orbPct}
                    </span>
                  </span>
                  <span className="orb-ring" aria-hidden="true" />
                </button>
                <p className="orb-hint" id="orbHint">
                  マウスを重ねると 1 等星に。押すと送受信の演出。
                </p>
              </div>
              <div className="orb-copy">
                <p className="eyebrow reveal">フローティングオーブ</p>
                <h3 className="orb-title reveal">
                  ピン留めを外せば、
                  <br />
                  デスクトップの 1 等星へ。
                </h3>
                <p className="orb-lead reveal">
                  邪魔にならず、触れた瞬間に輝く。直径 78 px の星が、画面のすみで静かに待ちます。
                </p>
                <ul className="orb-points reveal">
                  <li>
                    <b>2 等星から 1 等星へ</b>
                    不透明な正円で、普段は控えめな 2 等星として待機。マウスが触れると 8 方向の光条が輝く 1 等星になります。
                  </li>
                  <li>
                    <b>シュワっと送受信</b>
                    転送中は星の中を光の気泡が立ち昇り、中央に進み具合を表示します。
                  </li>
                  <li>
                    <b>落とすだけで変換</b>
                    ファイルを落とすと装填。Shift を押しながら落とせばその場で変換メニュー (背景透過・縮小圧縮・ZIP など) が開き、オーブ上でホイールを回せば直近 3 件の履歴からすぐに再装填できます。
                  </li>
                </ul>
                <div className="orb-themes reveal" role="group" aria-label="カラーテーマ (13 色のうち 10 色)">
                  {ORB_THEMES.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      data-theme={t.id}
                      aria-label={t.label}
                      aria-pressed={orbTheme === t.id}
                      onClick={() => {
                        setOrbTheme(t.id);
                        setOrbThemeLabel(t.label);
                      }}
                    />
                  ))}
                </div>
                <p className="orb-theme-name mono reveal" id="orbThemeName" aria-live="polite">
                  {orbThemeLabel}
                </p>
              </div>
            </div>

            <div className="trio trio-dark">
              <div className="reveal">
                <h3>チップでひと目で</h3>
                <p>
                  「未接続」「待機中」「3件」「0.02W」。記号ではなく日本語で示し、状態ごとに色が変わります。相手の PC 名が長い時は、カプセルが少しだけ広がります。
                </p>
              </div>
              <div className="reveal">
                <h3>ワンクリックで接続</h3>
                <p>
                  カプセルの接続チップを押すと、見つかった PC の一覧がその場で開きます。大きな画面に戻らずに接続を始められます。
                </p>
              </div>
              <div className="reveal">
                <h3>使わない時は、消える</h3>
                <p>
                  マウスを離すと画面から完全に隠れ、ブラウザのタブ操作も邪魔しません。画面の上端の中央に触れれば、どのモニターでもすぐに現れます。受け取ったファイルはサムネイル付きのカードで知らせ、ワンクリックで開けます。
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 6. Power */}
        <section className="section dark" id="power">
          <div className="wrap center">
            <p className="eyebrow reveal">極限省電力設計</p>
            <h2 className="h-giant reveal">
              <span className="mono">0.02</span> W
            </h2>
            <p className="lead reveal">
              常駐しているのに、ほとんど電気を使わない。
              <br />
              必要な瞬間だけ目を覚まし、終われば即座に眠ります。
              <br />
              画面が消えたら、カメラも Bluetooth の探索も一緒に眠ります。
            </p>
          </div>
          <div className="wrap">
            <div className="stats">
              <div className="stat reveal">
                <p className="stat-num mono">
                  0.02<small>W</small>
                </p>
                <p className="stat-label">待機時の推定消費電力</p>
              </div>
              <div className="stat reveal">
                <p className="stat-num mono">
                  0.7<small>W</small>
                </p>
                <p className="stat-label">ジェスチャー認識中の上限</p>
              </div>
              <div className="stat reveal">
                <p className="stat-num mono">
                  0.00<small>%</small>
                </p>
                <p className="stat-label">待機時の CPU 使用率</p>
              </div>
            </div>
            <div className="trio trio-dark">
              <div className="reveal">
                <h3>効率モードを二重に</h3>
                <p>
                  Windows 11 の EcoQoS をアプリ本体とビジョンエンジンの両方に適用し、CPU を省電力の速度で動かします。
                </p>
              </div>
              <div className="reveal">
                <h3>高効率コアだけで</h3>
                <p>ハイブリッド CPU では E コアだけで処理し、P コアを眠らせたままにします。</p>
              </div>
              <div className="reveal">
                <h3>カメラを本当に止める</h3>
                <p>
                  手が写らなくなるとカメラを物理的に切断。USB の給電とセンサーの発熱まで止めます。
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 7. Privacy */}
        <section className="section light" id="privacy">
          <div className="wrap center">
            <h2 className="h1 reveal">
              すべて、
              <br className="br-sp" />
              この部屋の中で。
            </h2>
            <p className="lead lead-ink reveal">
              クラウドも、アカウント登録も、インターネット接続も要りません。データは近くの PC どうしで直接やり取りされ、どこにも残りません。
            </p>
            <ul className="badges reveal">
              <li>クラウド不要</li>
              <li>アカウント不要</li>
              <li>オフラインで動作</li>
              <li>Python 同梱</li>
            </ul>
          </div>
        </section>

        {/* 8. Specs */}
        <section className="section white" id="specs">
          <div className="wrap">
            <h2 className="h2 reveal">技術仕様</h2>
            <dl className="spec">
              <div className="reveal">
                <dt>対応 OS</dt>
                <dd>
                  Windows 10 バージョン 2004 (ビルド 19041) 以降
                  <br />
                  Windows 11
                </dd>
              </div>
              <div className="reveal">
                <dt>アーキテクチャ</dt>
                <dd>64 ビット (x64)</dd>
              </div>
              <div className="reveal">
                <dt>カメラ</dt>
                <dd>
                  Web カメラ (内蔵 / USB)
                  <br />
                  320 x 240、最大 15 FPS で認識
                </dd>
              </div>
              <div className="reveal">
                <dt>ジェスチャー</dt>
                <dd>
                  21 関節ハンドランドマーク
                  <br />
                  つまむ / 握る / 解放 / 水平スワイプ
                </dd>
              </div>
              <div className="reveal">
                <dt>探索</dt>
                <dd>Bluetooth Low Energy (Bluetooth 4.0 以降)</dd>
              </div>
              <div className="reveal">
                <dt>接続と転送</dt>
                <dd>
                  Bluetooth RFCOMM で接続・承認
                  <br />
                  ファイルは常に Wi-Fi Direct で高速転送 (接続直後に切り替えて切断まで維持。Wi-Fi Direct が使えない時は送信を中止してお知らせ)
                  <br />
                  設定画面の「通信経路と転送速度」で「省電力」(大きいファイルの時だけ Wi-Fi Direct) や「Bluetooth のみ」も選べます
                </dd>
              </div>
              <div className="reveal">
                <dt>遠隔共有 (オプション)</dt>
                <dd>
                  パソコン版 Google ドライブ等の共有フォルダを介した暗号化送受信 (初期設定は OFF)
                  <br />
                  設定画面で共有フォルダと共通の合言葉を設定すると、離れた別ネットワークの PC ともやり取りできます (相手がオフラインの間に置いておくことも可能)
                  <br />
                  <span className="muted">
                    送信前に AES-256-GCM で暗号化してからフォルダへ置くため、クラウド側にファイルの中身は読まれません。
                  </span>
                </dd>
              </div>
              <div className="reveal">
                <dt>常駐表示</dt>
                <dd>
                  ミニカプセル 430 - 470 x 44 / 3 連リング 330 x 175 / フローティングオーブ (直径 78 px)
                  <br />
                  画面の上端・下端へスナップ配置、位置を記憶 (オーブはドラッグ移動と画面端への吸着)
                  <br />
                  完全自動隠蔽: 使わない時は完全に隠れ、画面の上端に触れると表示 (マルチモニター対応)
                  <br />
                  カラーテーマ 13 色
                </dd>
              </div>
              <div className="reveal">
                <dt>セキュリティ</dt>
                <dd>
                  ECDH (NIST P-256) 鍵交換 + AES-256-GCM のエンドツーエンド暗号化 (Wi-Fi Direct の転送。Bluetooth の接続要求やファイル名などのヘッダーも同じ方式で暗号化)
                  <br />
                  SHA-256 による完全性の検証
                  <br />
                  信頼済み PC の自動リンク (最初の 1 回だけ相手の PC で承認)
                </dd>
              </div>
              <div className="reveal">
                <dt>ツール機能</dt>
                <dd>
                  ドロップ・オートアクション: スマート背景透過 / 軽量リサイズ圧縮 (長辺 1920 px、JPEG) / PNG・JPEG 変換 / ZIP 化
                  <br />
                  3 連スマート・スタック (直近 3 件の装填・コピー履歴から再装填)
                  <br />
                  <span className="muted">変換は PC の中だけで行い、元のファイルは書き換えません。</span>
                </dd>
              </div>
              <div className="reveal">
                <dt>クリップボード共有</dt>
                <dd>
                  テキスト / 画像をオンデマンドで送信 (設定画面で ON にした時だけ。初期設定はプライバシー保護のため OFF)
                  <br />
                  <span className="muted">
                    ON の時も自動では同期せず、ボタンか Ctrl + Alt + Shift + C を押した時だけ送ります。
                  </span>
                </dd>
              </div>
              <div className="reveal">
                <dt>Windows 連携</dt>
                <dd>
                  エクスプローラーの「送る」メニュー
                  <br />
                  Windows 起動時にミニカプセルで自動起動 (設定画面から)
                </dd>
              </div>
              <div className="reveal">
                <dt>消費電力</dt>
                <dd>
                  待機 0.02 W / ミニカプセル 0.03 W / 稼働 0.47 - 0.70 W
                  <br />
                  <span className="muted">アプリ単体の推定値。PC 全体の消費とは異なります。</span>
                </dd>
              </div>
              <div className="reveal">
                <dt>インストール</dt>
                <dd>
                  ユーザー単位 (管理者権限は不要)
                  <br />
                  Standard 版 (カメラなし・軽量) / Gesture 版 (Python ランタイム &amp; モデル同梱) の 2 種類から選択可能
                </dd>
              </div>
              <div className="reveal">
                <dt>更新</dt>
                <dd>
                  Velopack による差分更新 (Standard 版・Gesture 版それぞれ専用チャンネルで自動更新)
                </dd>
              </div>
            </dl>
          </div>
        </section>

        {/* 9. Download */}
        <section className="section dark" id="download">
          <div className="wrap center">
            <img
              className="dl-icon reveal"
              src="assets/icon-512.png"
              alt="1210M14R10 のアイコン"
              width={144}
              height={144}
            />
            <h2 className="h1 reveal">今すぐ、はじめよう。</h2>
            <p className="lead reveal">
              用途に合わせて 2 つのエディションから選べます。
              <br />
              送る側と受け取る側、両方の PC にインストールしてください (Standard 版と Gesture 版どうしでも通信できます)。
            </p>
            <div className="dl-grid reveal">
              {/* Standard Edition */}
              <article className="dl-box dl-card dl-card-featured">
                <span className="dl-badge dl-badge-primary">おすすめ・軽量</span>
                <h3 className="dl-card-title">Standard 版</h3>
                <p className="dl-card-desc">
                  カメラ・ジェスチャー関連の UI を省いた軽量版。ファイル・写真の高速共有をすっきり使いたい方に最適です。
                </p>
                <a
                  className="pill pill-lg"
                  data-download="standard"
                  href={editions.standard.url}
                  download
                  onClick={() => handleDownloadClick('standard')}
                >
                  <svg className="dl-glyph" viewBox="0 0 16 16" aria-hidden="true">
                    <path d="M8 1v9M4 6.5L8 10.5 12 6.5M2 14h12" />
                  </svg>
                  Standard 版をダウンロード
                </a>
                <p className="dl-retry" id="dlRetryStandard" hidden={!retryVisible.standard}>
                  ダウンロードが始まらない場合は{' '}
                  <a data-download="standard" href={editions.standard.url}>
                    こちら
                  </a>
                </p>
                <dl className="dl-meta">
                  <div>
                    <dt>ファイル</dt>
                    <dd className="mono" id="dlFileStandard">
                      {editions.standard.file}
                    </dd>
                  </div>
                  <div>
                    <dt>バージョン</dt>
                    <dd className="mono">{version}</dd>
                  </div>
                  <div>
                    <dt>サイズ</dt>
                    <dd className="mono" id="dlSizeStandard">
                      {editions.standard.size}
                    </dd>
                  </div>
                  <div>
                    <dt>SHA-256</dt>
                    <dd className="mono hash" id="dlHashStandard">
                      {editions.standard.hash}
                    </dd>
                  </div>
                </dl>
              </article>

              {/* Gesture Edition */}
              <article className="dl-box dl-card">
                <span className="dl-badge">カメラ・ジェスチャー同梱</span>
                <h3 className="dl-card-title">Gesture 版</h3>
                <p className="dl-card-desc">
                  Web カメラの空間ハンドジェスチャー操作に対応したフル版。Python ランタイムと認識モデルを同梱し、すぐ使えます。
                </p>
                <a
                  className="pill pill-lg pill-outline"
                  data-download="gesture"
                  href={editions.gesture.url}
                  download
                  onClick={() => handleDownloadClick('gesture')}
                >
                  <svg className="dl-glyph" viewBox="0 0 16 16" aria-hidden="true">
                    <path d="M8 1v9M4 6.5L8 10.5 12 6.5M2 14h12" />
                  </svg>
                  Gesture 版をダウンロード
                </a>
                <p className="dl-retry" id="dlRetryGesture" hidden={!retryVisible.gesture}>
                  ダウンロードが始まらない場合は{' '}
                  <a data-download="gesture" href={editions.gesture.url}>
                    こちら
                  </a>
                </p>
                <dl className="dl-meta">
                  <div>
                    <dt>ファイル</dt>
                    <dd className="mono" id="dlFileGesture">
                      {editions.gesture.file}
                    </dd>
                  </div>
                  <div>
                    <dt>バージョン</dt>
                    <dd className="mono">{version}</dd>
                  </div>
                  <div>
                    <dt>サイズ</dt>
                    <dd className="mono" id="dlSizeGesture">
                      {editions.gesture.size}
                    </dd>
                  </div>
                  <div>
                    <dt>SHA-256</dt>
                    <dd className="mono hash" id="dlHashGesture">
                      {editions.gesture.hash}
                    </dd>
                  </div>
                </dl>
              </article>
            </div>
            <ol className="install">
              <li className="reveal">
                <span className="mono">1</span>
                <p>
                  <b>ダウンロード</b>上のボタンから Setup.exe を保存します。
                </p>
              </li>
              <li className="reveal">
                <span className="mono">2</span>
                <p>
                  <b>開く</b>保存した Setup.exe をダブルクリックします。
                </p>
              </li>
              <li className="reveal">
                <span className="mono">3</span>
                <p>
                  <b>完了</b>数秒でインストールされ、自動で起動します。
                </p>
              </li>
            </ol>
            <div className="notice reveal">
              <p className="notice-title">
                [ INFO ] 「Windows によって PC が保護されました」と表示されたら
              </p>
              <p>
                このインストーラーにはまだコード署名がないため、初回に Microsoft Defender SmartScreen の確認画面が出ることがあります。「詳細情報」を押し、「実行」を選ぶとインストールが始まります。
              </p>
            </div>
          </div>
        </section>

        {/* 10. Release Notes */}
        <section className="section white" id="releases">
          <div className="wrap narrow">
            <h2 className="h2 reveal">リリースノート</h2>
            <div className="faq">
              <details className="reveal" open>
                <summary>
                  v1.8.3 (2026-12-10) — 3連リングHUD・ミニカプセルのテーマカラー連動グラデーションUI刷新・Copilotキー誤反応の解消
                </summary>
                <p>
                  ・3連リングHUDのUIを刷新し、テーマカラーに連動する深いグラデーション背景・二重リング＆グラス円盤・角丸グラス調アイコンボタン・ヒントバーを採用しました (待機電力 0.02W 維持)。
                  <br />
                  ・ミニカプセルの背景および操作ピルも、選択中のカラーテーマに連動したグラデーションとグラス調ピルへ刷新しました。
                  <br />
                  ・Copilot キー (Win + Shift + F23) を押した際に 3 連リング HUD が反応しないように修正しました。
                </p>
              </details>
              <details className="reveal">
                <summary>
                  v1.8.2 (2026-12-09) — 送信デッキ・イベントログ・システム稼働ステータスの日本語 / 日英ハイブリッド / 英語表示切り替えを追加
                </summary>
                <p>
                  ・送信デッキ、イベントログ、システム稼働ステータスの表示を分かりやすい日本語に対応しました。
                  <br />
                  ・設定画面の「外観と表示」に「詳細・ログの表示言語」を追加し、「日本語 (既定)」「ハイブリッド (日英)」「英語 (詳細)」の 3 モードをリアルタイムに切り替えできるようにしました。
                </p>
              </details>
              <details className="reveal">
                <summary>
                  v1.8.1 (2026-12-09) — Wi-Fi Direct 昇格完了までの送信ガード・待機ローディング・接続相手切り替えの安定化
                </summary>
                <p>
                  ・接続してから Wi-Fi Direct 等の高速経路へ昇格して安定するまでファイル送信をガードし、早すぎる送信による失敗を防止しました。
                  <br />
                  ・昇格待機中および接続相手の切り替え中に軽量ローディングアニメーションを表示します (完了と同時に自動停止、待機電力への影響なし)。
                  <br />
                  ・別の相手へ切り替える処理を直列化 (切断完了・整定待ち・セッション世代管理・連打防止) し、相手切り替え時の接続安定性を大幅に向上しました。
                </p>
              </details>
              <details className="reveal">
                <summary>
                  v1.8.0 (2026-12-07) — ZIP 解凍ローディングアニメーション・設定画面の横断検索 (検索例・候補表示) 追加
                </summary>
                <p>
                  ・ZIP 解凍中に回転リング・展開ファイル数・進捗バーを表示する軽量ローディングウィンドウを追加しました (解凍終了と同時に自動停止、待機電力への影響なし)。
                  <br />
                  ・設定画面の「外観と表示」から ZIP 解凍ローディング表示の ON / OFF を切り替えられるようにしました。
                  <br />
                  ・設定画面に全カテゴリ横断のリアルタイム検索 (Ctrl + F 対応)、未入力時の検索例チップ、入力中の設定候補 (最大 4 件・ひらがな等の表記ゆれ対応) を追加しました。
                </p>
              </details>
              <details className="reveal">
                <summary>
                  v1.7.9 (2026-12-07) — 自動 ZIP 判定送信・受信 ZIP 解凍ボタン・通知自動消去・Wi-Fi Direct 転送安定化
                </summary>
                <p>
                  ・送信時の自動 ZIP 化判定を追加し、フォルダ・多数ファイル・圧縮効果の高いファイルは自動で ZIP 化、圧縮済み画像/動画や小ファイルはそのまま送信するようにしました。
                  <br />
                  ・ZIP 受信時にワンクリックで安全に展開してフォルダを開く「解凍 / 解凍して開く」ボタンを受信カードへ追加しました。
                  <br />
                  ・受信通知やフォトビューアーからファイル・フォルダを開いたら通知を自動で閉じるように改善しました。
                  <br />
                  ・Wi-Fi Direct 大容量転送時の既存 Wi-Fi 一時退避ガード、ストリーム本数/バッファ最適化、転送残り時間 (ETA) 表示、アプリ起動中 PC のみの探索精度向上を行いました。
                </p>
              </details>
              <details className="reveal">
                <summary>
                  v1.7.8 (2026-12-05) — Google 4色オーロラ背景・専用カラーテーマ 2 種 (全 15 テーマ) 追加
                </summary>
                <p>
                  ・設定画面に「Google 4色オーロラ背景」ON / OFF 切替を追加し、青・赤・黄・緑の 4 色が四隅から柔らかく溶け合うメッシュ背景を適用できるようにしました。
                  <br />
                  ・専用カラーテーマ「Google 4色オーロラ」と「Gemini オーロラ」を追加し、全 15 テーマへ拡張しました。Freeze 済みキャッシュにより負荷・消費電力増はありません。
                </p>
              </details>
              <details className="reveal">
                <summary>
                  v1.7.7 (2026-12-05) — グラデーション強化・設定や画面切替の大幅高速化
                </summary>
                <p>
                  ・静止グラデーションの配色を強化し、カード下地をわずかに透かすことで、負荷・消費電力ゼロ増のままグラデーションがはっきり美しく見えるようにしました。
                  <br />
                  ・設定保存の非同期化、設定画面の初回描画後ロード分離、オーブクリック展開の待ち時間短縮 (500ms → 220ms)、モード切替描画の優先度引き上げにより、操作の反応速度を大幅に高速化しました。
                </p>
              </details>
              <details className="reveal">
                <summary>v1.7.6 (2026-12-05) — 13色テーマ連動の超軽量静止グラデーション背景</summary>
                <p>
                  ・フル画面の背景に、13 色のカラーテーマと 3 つの UI テーマ (ダーク / ライト / ミュートスレート) に連動する静止グラデーション背景を追加しました。
                  <br />
                  ・Freeze 済みのキャッシュを再利用するため、描画負荷や待機電力 (0.02W) を増やさずに質感を向上しています。
                </p>
              </details>
              <details className="reveal">
                <summary>
                  v1.7.5 (2026-12-05) — 設定ボタンが開けない不具合の修正・信頼済みPC保存の改善
                </summary>
                <p>
                  ・タイトルバー上の通常クリック時にマウスキャプチャが解除されて設定ボタン (⚙) 等が開けなくなるバグを修正し、クリックとドラッグ並び替えの両方が安定して動くようにしました。
                  <br />
                  ・信頼済み PC 一覧 (trusted_peers.json) の読み込みと保存の競合によるアクセス拒否エラーを解消しました。
                </p>
              </details>
              <details className="reveal">
                <summary>
                  v1.7.4 (2026-12-05) — 右クリックメニューに「アプリを再起動」を追加
                </summary>
                <p>
                  ・ミニカプセル / フローティングオーブ / 3連リングの右クリックメニューに「アプリを再起動」を追加しました。
                  <br />
                  ・タイトルバーのドラッグ誤判定しきい値を緩和し、実際に順番が入れ替わった時だけクリックを抑止するよう改善しました。
                </p>
              </details>
              <details className="reveal">
                <summary>
                  v1.7.3 (2026-12-05) — 高速並列転送・学校 Wi-Fi 対策・セキュリティ強化・タイトルバー並び替え
                </summary>
                <p>
                  ・4 本並列マルチストリーム TCP 転送と TCP レジューム、Wi-Fi Direct 15 秒キープアライブ、5GHz 誘導により転送速度と安定性を大幅に向上しました。
                  <br />
                  ・学校などの AP 分離 Wi-Fi 環境でも待たされないスマート LAN 探索 (500ms＋AP 分離キャッシュ＋即座の Wi-Fi Direct フォールバック) を導入しました。
                  <br />
                  ・初回ペアリング時の 6 桁確認コード (SAS) 照合、SharedBox の DPAPI 暗号化と承認ガード、RFCOMM ファイル転送の E2EE と SHA-256 検証を実装しました。
                  <br />
                  ・タイトルバーの設定ボタンを歯車アイコン (⚙) に変更し、左ドラッグでの並び替えと日本語リリースノート画面を追加しました。
                </p>
              </details>
              <details className="reveal">
                <summary>
                  v1.7.2 / v1.7.1 (2026-12-04) — 設定画面の2ペイン化・共有フォルダ連携
                </summary>
                <p>
                  ・基本設定を「左でカテゴリを選び、右に設定を表示する 2 ペイン構成」へ刷新し、タイトルバー右上のボタンを個別に追加できるようにしました。
                  <br />
                  ・パソコン版 Google ドライブ等の共有フォルダを介して離れた PC 同士でも AES-256-GCM 暗号化送受信できる「共有フォルダ連携」を追加しました。
                </p>
              </details>
            </div>
            <p className="reveal" style={{ marginTop: 20, textAlign: 'center' }}>
              <a
                href="https://github.com/seisuma2-sketch/1210M14R10/releases"
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub Releases ですべてのリリースノートを見る →
              </a>
            </p>
          </div>
        </section>

        {/* 11. FAQ */}
        <section className="section light" id="faq">
          <div className="wrap narrow">
            <h2 className="h2 reveal">よくある質問</h2>
            <div className="faq">
              <details className="reveal">
                <summary>インターネット接続は必要ですか</summary>
                <p>
                  ダウンロードと更新の確認の時以外は必要ありません。PC どうしは Bluetooth と Wi-Fi Direct で直接つながり、クラウドもルーターも経由しません (初期設定では、同じルーターの Wi-Fi / LAN につながっていてもその経路は使いません)。
                </p>
              </details>
              <details className="reveal">
                <summary>離れた場所 (別ネットワーク) の PC にも送れますか</summary>
                <p>
                  はい、設定画面の「共有フォルダ連携」を使うことで可能です (初期設定は OFF)。パソコン版 Google ドライブなどの同期共有フォルダと共通の合言葉を指定すると、離れた PC 同士でも安全に送受信できます。ファイルはこの PC の中で AES-256-GCM 暗号化をしてからフォルダへ置くため、クラウド側に中身を読まれることはありません。相手が PC を閉じている間に送っておき、相手が次に PC を開いた時に自動で受け取ることもできます。
                </p>
              </details>
              <details className="reveal">
                <summary>相手の PC にもインストールが必要ですか</summary>
                <p>
                  はい。送る側と受け取る側の両方に 1210M14R10 をインストールし、Bluetooth を有効にしてください。受け取る側の PC ではカメラは起動しません。
                </p>
              </details>
              <details className="reveal">
                <summary>Web カメラがなくても使えますか</summary>
                <p>
                  はい。Web カメラを使わない方向けに、カメラ関連の UI をすべて省いた軽量な「Standard 版」(約 73 MB) をご用意しています。ファイルのドラッグ &amp; ドロップやエクスプローラーの「送る」メニューから快適に送信でき、Gesture 版の PC ともそのまま通信できます。
                </p>
              </details>
              <details className="reveal">
                <summary>Wi-Fi Direct に対応していない PC では</summary>
                <p>
                  初期設定ではファイルを Wi-Fi Direct で送るため、使えない時は送らずに中止し、画面でお知らせします。設定画面の「通信経路と転送速度」で「Bluetooth のみ」を選ぶと、すべてのファイルを Bluetooth だけで送れます (Wi-Fi Direct より大幅に遅くなります)。「省電力」を選ぶと、1 MB 未満の小さなファイルは Bluetooth で送ります。Wi-Fi が OFF になっているだけなら、アプリが自動で ON にしてから接続します。
                </p>
              </details>
              <details className="reveal">
                <summary>クリップボードの共有はできますか</summary>
                <p>
                  できます。初期設定ではプライバシー保護のため OFF になっているので、設定画面の「クリップボード共有」を ON にしてください。ON の時も自動では同期せず、接続中に「クリップボード送信」ボタンか Ctrl + Alt + Shift + C を押した時だけ、その時にコピーしていた文字や画像が相手の PC のクリップボードへ届きます。
                </p>
              </details>
              <details className="reveal">
                <summary>受け取ったファイルはどこに保存されますか</summary>
                <p>
                  通常のファイルは Windows の「ダウンロード」フォルダ、写真・画像は「ピクチャ\1210M14R10」フォルダに自動で振り分けて保存されます (設定画面 (全画面表示の [ 設定 ]) から好きなフォルダへ変更できます)。受け取った時に出るカードの [ フォルダ ] からも開けます。
                </p>
              </details>
              <details className="reveal">
                <summary>デスクトップの丸 (オーブ) は作業の邪魔になりませんか</summary>
                <p>
                  オーブは不透明な正円 (不透明度 1.0 固定) で、普段は控えめな 2 等星として待機し、作業を邪魔しません。マウスが触れると 8 方向の光条が輝く 1 等星になり、好きな位置へドラッグ移動や画面端への吸着も可能です。右クリックの「動作設定」で「常に最前面に表示」を外すと、他のアプリを使っている間はその下に沈みます。
                </p>
              </details>
              <details className="reveal">
                <summary>カメラの映像は保存・送信されますか</summary>
                <p>
                  いいえ。映像はこの PC の中で手の関節位置を求めるためだけに使われ、保存も外部への送信もされません。
                </p>
              </details>
              <details className="reveal">
                <summary>Python を別に入れる必要はありますか</summary>
                <p>
                  ありません。「Gesture 版」にはビジョンエンジン用の Python ランタイムと必要なライブラリ・モデルが最初から同梱されています。「Standard 版」では Python 自体を使用しません。
                </p>
              </details>
              <details className="reveal">
                <summary>ファイアウォールの確認が表示されました</summary>
                <p>
                  PC どうしの転送に通信ポートを使うため、初回に Windows のファイアウォールの許可を求められることがあります。Wi-Fi Direct の接続は Windows ではパブリック ネットワークとして扱われるため、受け取る側の PC では「パブリック」でも許可してください。許可していないと、大きなファイルを Wi-Fi Direct で受け取れません (1.1.1 からは、ブロックされている時にアプリが画面で知らせます)。後から直す場合は、アプリのフォルダにある firewall_allow.bat を実行してください (1.1.2 から同梱。管理者の確認が出ます)。手動で直す場合は、Windows セキュリティの「ファイアウォールによるアプリケーションの許可」で 1210M14R10 の「パブリック」にチェックを入れます。
                </p>
              </details>
              <details className="reveal">
                <summary>アンインストールするには</summary>
                <p>
                  Windows の「設定」から「アプリ」、「インストールされているアプリ」を開き、1210M14R10 の「アンインストール」を選んでください。
                </p>
              </details>
            </div>
          </div>
        </section>

        {/* 12. 1210 series */}
        <section className="section dark series" id="series" aria-labelledby="seriesTitle">
          <div className="wrap center">
            <p className="eyebrow reveal">1210 シリーズ</p>
            <h2 className="h2 series-heading reveal" id="seriesTitle">
              もう 1 台の PC も、
              <br className="br-sp" />
              手元のように。
            </h2>
          </div>
          <div className="wrap">
            <article className="series-card reveal">
              <div className="series-art" aria-hidden="true">
                <svg viewBox="0 0 200 120">
                  <rect className="sa-screen" x="6" y="18" width="80" height="54" rx="6" />
                  <path className="sa-stand" d="M34 88h24M46 72v16" />
                  <rect className="sa-screen" x="114" y="18" width="80" height="54" rx="6" />
                  <path className="sa-stand" d="M142 88h24M154 72v16" />
                  <path className="sa-link" d="M90 45H110" />
                  <path className="sa-cursor" d="M124 30l0 22l6 -6l4 9l4 -2l-4 -9l8 0z" />
                  <rect className="sa-key" x="24" y="98" width="44" height="12" rx="3" />
                  <rect className="sa-key" x="132" y="98" width="44" height="12" rx="3" />
                </svg>
              </div>
              <div className="series-copy">
                <p className="series-name mono">1210-CrossCursor</p>
                <h3 className="series-title">
                  マウスもキーボードも、
                  <br />
                  2 台の PC をまたいで。
                </h3>
                <p className="series-text">
                  2 台の Windows PC の間で、マウス・キーボード・クリップボードを共有する仮想 KVM コンパニオンです。6 桁の PIN と HMAC-SHA256 で通信を認証し、1210M14R10 が起動していれば、画面の端へファイルを落とすだけで転送とカーソルの移動が連動します。
                </p>
                <p className="series-meta">
                  Windows 10 / 11 (x64) | ポータブル版 (インストール不要) | 1210M14R10 とは別のアプリです
                </p>
                <a
                  className="link series-link"
                  href="https://seisuma2-sketch.github.io/1210-CrossCursor/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  1210-CrossCursor のページを見る{' '}
                  <svg className="chev" viewBox="0 0 8 14" aria-hidden="true">
                    <path d="M1 1l6 6-6 6" />
                  </svg>
                  <span className="visually-hidden"> (新しいタブで開きます)</span>
                </a>
              </div>
            </article>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="wrap">
          <div className="footer-top">
            <a className="nav-brand nav-brand-ink" href="#top">
              <img src="assets/favicon-64.png" alt="" width={22} height={22} />
              <span>1210M14R10</span>
            </a>
            <div className="footer-links">
              <a
                className="link link-ink"
                href="https://seisuma2-sketch.github.io/1210-CrossCursor/"
                target="_blank"
                rel="noopener noreferrer"
              >
                1210-CrossCursor{' '}
                <svg className="chev" viewBox="0 0 8 14" aria-hidden="true">
                  <path d="M1 1l6 6-6 6" />
                </svg>
                <span className="visually-hidden"> (姉妹ツールのページを新しいタブで開きます)</span>
              </a>
              <a className="link link-ink" href="#download">
                ダウンロード{' '}
                <svg className="chev" viewBox="0 0 8 14" aria-hidden="true">
                  <path d="M1 1l6 6-6 6" />
                </svg>
              </a>
            </div>
          </div>
          <p className="footer-note">
            消費電力はアプリ単体の推定値で、PC の構成や使い方によって異なります。Windows は Microsoft Corporation の商標です。同梱コンポーネントのライセンスはインストール先の THIRD_PARTY_NOTICES.txt を参照してください。
          </p>
          <p className="footer-copy">
            Copyright <span id="year">{year}</span> 1210M14R10. All rights reserved.
          </p>
        </div>
      </footer>
    </>
  );
}
