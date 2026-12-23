/**
 * 清大福青社「你在福青社都學什麼？」3D 溫暖玩具風主題遊樂園
 * Stage 5: 主應用控制器、Web Audio 溫暖木琴合成器與無障礙互動整合 (island-ui.js)
 *
 * 資安與工程守則：
 * - 所有動態 DOM 一律透過 createElement + textContent 建構，杜絕 XSS
 * - 完整串聯原生 <dialog> (適性測驗、12 處尋寶圖鑑、四大願景)、<search> 與 <aside> 目錄
 */

(function (global) {
  'use strict';

  const {
    BWY_META,
    BWY_CATEGORIES,
    BWY_CENTRAL_HUB,
    BWY_ZONES,
    BWY_TREASURES,
    BWY_QUIZ_QUESTIONS,
    getBwyLiveStatus,
    filterBwyZones,
    doesBwyTargetMatchQuery,
    getBwyCopyPitch,
    computeQuizRecommendation
  } = global.BWY_DATA;

const DETAIL_SCRIPT_URL = './assets/island/island-data-detail.js?v=stage31';
const ALBUM_CSV_URL = './assets/island/island-data-album.csv?v=stage31';

const STORAGE_KEY_TREASURES = 'bwy_learning_island_treasures_v1';
const STORAGE_KEY_ONBOARDING = 'bwy_learning_island_onboarding_dismissed_v1';

/**
 * 溫暖玩具木琴音效合成器 (Web Audio API，無須外部音檔)
 */
class BwyToyAudio {
  constructor() {
    this.enabled = true;
    this.ctx = null;
  }

  ensureContext() {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playTone(freq = 523.25, duration = 0.16, type = 'sine', delay = 0) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.12, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playSelect() {
    this.playTone(523.25, 0.14, 'triangle', 0);
    this.playTone(659.25, 0.18, 'sine', 0.06);
  }

  playTreasureFound() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      this.playTone(f, 0.2, 'triangle', idx * 0.07);
    });
  }
}

class BwyLearningIslandApp {
  constructor() {
    this.audio = new BwyToyAudio();
    this.selectedCategories = new Set();
    this.searchQuery = '';
    this.activeTargetId = BWY_CENTRAL_HUB.id;
    this.timeOrder = ['night', 'day', 'dusk', 'dawn'];
    this.timeIndex = 0;

    this.liveStatus = getBwyLiveStatus(new Date());
    this.collectedTreasures = this.loadCollectedTreasures();
    this.quizAnswers = BWY_QUIZ_QUESTIONS.map(() => null);
    this.globalClubRegionFilter = 'all';
    this.globalClubSearchQuery = '';
    this.extendedDataPromise = null;
    this.lastLoadingStatusMsg = '';

    this.cacheDom();
    this.initHeaderStatus();
    this.initOnboardingBanner();
    this.syncHudOffset();
    this.renderThemeFilterOptions();
    this.renderDirectoryList();
    this.renderDetailPanel(this.findTargetById(this.activeTargetId));
    this.renderAboutDialog();
    this.renderQuizDialog();
    this.renderTreasureDialog();
    this.renderGlobalClubsDialog();

    // 行動端預設收合左側目錄抽屜與右側詳情面板，保留最大 3D 島嶼可視視野；桌機端預設展開詳情面板
    if (window.innerWidth <= 960) {
      if (this.dom.directoryDrawer) {
        this.dom.directoryDrawer.classList.add('is-collapsed');
        if (this.dom.btnToggleDirectory) {
          this.dom.btnToggleDirectory.setAttribute('aria-expanded', 'false');
        }
      }
      if (this.dom.detailDrawer) {
        this.dom.detailDrawer.classList.remove('is-open');
      }
    } else if (this.dom.detailDrawer) {
      this.dom.detailDrawer.classList.add('is-open');
    }

    this.init3DEngine();
    this.bindUiEvents();
    this.scheduleExtendedDataPreload();
  }

  scheduleExtendedDataPreload() {
    if (global.BWY_DATA.detailLoaded && global.BWY_DATA.albumsLoaded) return;
    const trigger = () => {
      this.ensureExtendedDataLoaded().catch(() => {});
    };
    if (typeof requestIdleCallback === 'function') {
      requestIdleCallback(trigger, { timeout: 1200 });
    } else {
      setTimeout(trigger, 300);
    }
  }

  loadScriptOnce(src) {
    return new Promise((resolve, reject) => {
      const existing = document.querySelector(`script[data-dynamic-src="${src}"]`);
      if (existing) {
        if (existing.dataset.loaded === '1') {
          resolve();
          return;
        }
        existing.addEventListener('load', () => resolve(), { once: true });
        existing.addEventListener('error', (err) => reject(err), { once: true });
        return;
      }
      const s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.dataset.dynamicSrc = src;
      s.addEventListener(
        'load',
        () => {
          s.dataset.loaded = '1';
          resolve();
        },
        { once: true }
      );
      s.addEventListener('error', (err) => reject(err), { once: true });
      document.head.appendChild(s);
    });
  }

  ensureExtendedDataLoaded() {
    const data = global.BWY_DATA;
    if (data.detailLoaded && data.albumsLoaded) return Promise.resolve();
    if (this.extendedDataPromise) return this.extendedDataPromise;

    this.extendedDataPromise = (async () => {
      const detailTask = data.detailLoaded
        ? Promise.resolve()
        : this.loadScriptOnce(DETAIL_SCRIPT_URL).then(() => {
            if (!data.detailLoaded && global.__BWY_DETAIL_PAYLOAD__) {
              data.applyDetailPayload(global.__BWY_DETAIL_PAYLOAD__);
            }
          });

      let albumLoadedFromCsv = data.albumsLoaded;
      const csvTask =
        data.albumsLoaded || window.location.protocol === 'file:'
          ? Promise.resolve()
          : fetch(ALBUM_CSV_URL)
              .then((res) => {
                if (!res.ok) throw new Error(`CSV HTTP ${res.status}`);
                return res.text();
              })
              .then((text) => {
                data.applyAlbumCsv(text);
                albumLoadedFromCsv = true;
              })
              .catch(() => {
                albumLoadedFromCsv = false;
              });

      await Promise.all([detailTask, csvTask]);

      if (!albumLoadedFromCsv && !data.albumsLoaded) {
        const fallbackCsv = global.__BWY_DETAIL_PAYLOAD__ && global.__BWY_DETAIL_PAYLOAD__.albumCsvFallback;
        if (fallbackCsv) {
          data.applyAlbumCsv(fallbackCsv);
        }
      }

      if (this.dom.detailLoadingStatus) {
        this.dom.detailLoadingStatus.textContent = '';
      }
      this.renderDetailPanel(this.findTargetById(this.activeTargetId), { preserveScroll: true });
      if (this.searchQuery.trim()) {
        this.renderDirectoryList();
        this.syncFilterStateTo3D();
      }
      if (this.dom.globalClubsDialog && this.dom.globalClubsDialog.open) {
        this.renderGlobalClubsDialog();
      }
    })();

    return this.extendedDataPromise;
  }

  announceDetailLoading(message) {
    const el = this.dom.detailLoadingStatus;
    if (!el) return;
    let next = message;
    if (next === this.lastLoadingStatusMsg) next += '\u00A0';
    this.lastLoadingStatusMsg = next;
    el.textContent = next;
  }

  setSkeletonState(el, isBusy) {
    if (!el) return;
    if (isBusy) {
      el.classList.add('skeleton');
      el.setAttribute('aria-busy', 'true');
      el.setAttribute('inert', '');
      el.setAttribute('aria-hidden', 'true');
    } else {
      el.classList.remove('skeleton');
      el.removeAttribute('aria-busy');
      el.removeAttribute('inert');
      el.removeAttribute('aria-hidden');
    }
  }

  cacheDom() {
    this.dom = {
      canvas: document.getElementById('island-canvas'),
      labelsLayer: document.getElementById('labels-layer'),
      hudHeader: document.querySelector('.hud-header'),
      liveStatusBadge: document.getElementById('live-status-badge'),
      seasonBanner: document.getElementById('season-banner'),
      onboardingBanner: document.getElementById('onboarding-banner'),
      btnCloseOnboarding: document.getElementById('btn-close-onboarding'),
      mobileOnboardingSubtitle: document.getElementById('mobile-onboarding-subtitle'),
      searchInput: document.getElementById('zone-search-input'),
      btnThemeFilter: document.getElementById('btn-theme-filter'),
      themeFilterLabel: document.getElementById('theme-filter-label'),
      themeFilterPopover: document.getElementById('theme-filter-popover'),
      directoryDrawer: document.getElementById('directory-drawer'),
      directoryList: document.getElementById('directory-list'),
      btnToggleDirectory: document.getElementById('btn-toggle-directory'),
      btnCloseDirectory: document.getElementById('btn-close-directory'),
      detailDrawer: document.getElementById('detail-drawer'),
      detailScrollBody: document.querySelector('#detail-drawer .detail-scroll-body'),
      detailLoadingStatus: document.getElementById('detail-loading-status'),
      btnCloseDetail: document.getElementById('btn-close-detail'),
      btnPrevZone: document.getElementById('btn-prev-zone'),
      btnNextZone: document.getElementById('btn-next-zone'),
      detailCode: document.getElementById('detail-code'),
      detailCategory: document.getElementById('detail-category'),
      detailTitle: document.getElementById('detail-title'),
      detailMetaphor: document.getElementById('detail-metaphor'),
      detailPitchSection: document.getElementById('detail-pitch-section'),
      detailPitch: document.getElementById('detail-pitch'),
      btnCopyPitch: document.getElementById('btn-copy-pitch'),
      detailMessengerLink: document.getElementById('detail-messenger-link'),
      detailSpecialSection: document.getElementById('detail-special-section'),
      detailSkillsSection: document.getElementById('detail-skills-section'),
      detailSkills: document.getElementById('detail-skills'),
      detailWhySection: document.getElementById('detail-why-section'),
      detailWhyTitle: document.getElementById('detail-why-title'),
      detailWhy: document.getElementById('detail-why'),
      detailDirectionsWrap: document.getElementById('detail-directions-wrap'),
      detailDirectionsTitle: document.getElementById('detail-directions-title'),
      detailDirections: document.getElementById('detail-directions'),
      detailWhyLinkWrap: document.getElementById('detail-why-link-wrap'),
      detailWhyLink: document.getElementById('detail-why-link'),
      detailTimelineWrap: document.getElementById('detail-timeline-wrap'),
      detailTimeline: document.getElementById('detail-timeline'),
      detailHighlights: document.getElementById('detail-highlights'),
      detailExtraLinksWrap: document.getElementById('detail-extra-links-wrap'),
      detailCoursesSection: document.getElementById('detail-courses-section'),
      coursesHeading: document.getElementById('courses-heading'),
      detailCourses: document.getElementById('detail-courses'),
      detailGcmSection: document.getElementById('detail-gcm-section'),
      detailGcmList: document.getElementById('detail-gcm-list'),
      btnOpenGlobalClubs: document.getElementById('btn-open-global-clubs'),
      btnResetView: document.getElementById('btn-reset-view'),
      btnOpenQuiz: document.getElementById('btn-open-quiz'),
      btnHeroMessenger: document.getElementById('btn-hero-messenger'),
      btnOpenTreasures: document.getElementById('btn-open-treasures'),
      btnMobileMore: document.getElementById('btn-mobile-more'),
      hudMoreGroup: document.getElementById('hud-more-group'),
      treasureCounterLabel: document.getElementById('treasure-counter-label'),
      btnCycleTime: document.getElementById('btn-cycle-time'),
      timeIcon: document.getElementById('time-icon'),
      timeLabel: document.getElementById('time-label'),
      btnToggleAudio: document.getElementById('btn-toggle-audio'),
      audioIcon: document.getElementById('audio-icon'),
      btnOpenAbout: document.getElementById('btn-open-about'),
      btnFollowTrain: document.getElementById('btn-follow-train'),
      btnRandomZone: document.getElementById('btn-random-zone'),
      toast: document.getElementById('toast-notification'),
      quizDialog: document.getElementById('quiz-dialog'),
      quizBody: document.getElementById('quiz-body'),
      treasureDialog: document.getElementById('treasure-dialog'),
      treasureGrid: document.getElementById('treasure-grid'),
      aboutDialog: document.getElementById('about-dialog'),
      visionsGrid: document.getElementById('visions-grid'),
      globalClubsDialog: document.getElementById('global-clubs-dialog'),
      globalClubsBody: document.getElementById('global-clubs-body')
    };
  }

  loadCollectedTreasures() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_TREASURES);
      if (!raw) return new Set();
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? new Set(parsed) : new Set();
    } catch {
      return new Set();
    }
  }

  saveCollectedTreasures() {
    try {
      localStorage.setItem(STORAGE_KEY_TREASURES, JSON.stringify([...this.collectedTreasures]));
    } catch {
      // 忽略無痕模式寫入限制
    }
  }

  initHeaderStatus() {
    if (this.dom.liveStatusBadge) {
      this.dom.liveStatusBadge.textContent = this.liveStatus.statusBadge;
    }
    const heroLine =
      BWY_META.heroSubtitle ||
      '每週三一起學習成為帶給世界溫暖與希望的人 · 18:30 共餐 · 19:00 社課，可私訊小編確認近期社課';
    if (this.dom.seasonBanner) {
      this.dom.seasonBanner.textContent = heroLine;
    }
    if (this.dom.mobileOnboardingSubtitle) {
      this.dom.mobileOnboardingSubtitle.textContent = heroLine;
    }
    this.updateTreasureCounterUI();
  }

  initOnboardingBanner() {
    if (!this.dom.onboardingBanner) return;
    let dismissed = false;
    try {
      dismissed = localStorage.getItem(STORAGE_KEY_ONBOARDING) === '1';
    } catch {
      dismissed = false;
    }
    this.dom.onboardingBanner.hidden = dismissed;
  }

  dismissOnboardingBanner() {
    if (!this.dom.onboardingBanner) return;
    this.dom.onboardingBanner.hidden = true;
    try {
      localStorage.setItem(STORAGE_KEY_ONBOARDING, '1');
    } catch {
      // 忽略無痕模式寫入限制
    }
    this.syncHudOffset();
  }

  init3DEngine() {
    if (this.engine3D || typeof window.BwyIsland3DEngine !== 'function') return;
    try {
      this.engine3D = new window.BwyIsland3DEngine({
        canvas: this.dom.canvas,
        labelsLayer: this.dom.labelsLayer,
        hubData: BWY_CENTRAL_HUB,
        zonesData: BWY_ZONES,
        treasuresData: BWY_TREASURES,
        onSelectTarget: (targetId) => this.selectTargetById(targetId, true, 'map_label'),
        onCollectTreasure: (treasureId) => this.collectTreasure(treasureId, true),
        onBuildComplete: () => {
          this.collectedTreasures.forEach((tid) => {
            if (this.engine3D) this.engine3D.markTreasureCollectedVisual(tid, true);
          });
          this.syncFilterStateTo3D();
        }
      });

      this.collectedTreasures.forEach((tid) => {
        this.engine3D.markTreasureCollectedVisual(tid, true);
      });
      this.syncFilterStateTo3D();
    } catch (err) {
      console.warn('WebGL 初始化降級為純文字導覽模式:', err);
    }
  }

  getAllTargets() {
    return [BWY_CENTRAL_HUB, ...BWY_ZONES];
  }

  findTargetById(id) {
    if (id === BWY_CENTRAL_HUB.id) return BWY_CENTRAL_HUB;
    return BWY_ZONES.find((z) => z.id === id) || BWY_CENTRAL_HUB;
  }

  getZoneAnalyticsId(target) {
    if (!target) return 'HUB';
    return target.code || target.id || 'HUB';
  }

  pushDataLayerEvent(eventName, payload = {}) {
    if (typeof window === 'undefined') return;
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: eventName, ...payload });
  }

  selectTargetById(targetId, flyCamera = true, openMethod = null) {
    const target = this.findTargetById(targetId);
    this.activeTargetId = target.id;
    this.audio.playSelect();

    if (openMethod) {
      this.pushDataLayerEvent('open_zone', {
        zone_id: this.getZoneAnalyticsId(target),
        open_method: openMethod
      });
    }

    this.renderDetailPanel(target);
    this.dom.detailDrawer.classList.add('is-open');
    if (!global.BWY_DATA.detailLoaded || !global.BWY_DATA.albumsLoaded) {
      this.ensureExtendedDataLoaded().catch(() => {});
    }

    if (window.innerWidth <= 960 && this.dom.directoryDrawer) {
      this.dom.directoryDrawer.classList.add('is-collapsed');
      this.dom.btnToggleDirectory.setAttribute('aria-expanded', 'false');
    }

    if (flyCamera && this.engine3D) {
      this.dom.btnFollowTrain.setAttribute('aria-pressed', 'false');
      this.engine3D.flyToTarget(target);
    }

    this.syncDirectoryActiveState();
    this.syncFilterStateTo3D();
  }

  syncHudOffset() {
    if (!this.dom.hudHeader || window.innerWidth <= 960) return;
    const rect = this.dom.hudHeader.getBoundingClientRect();
    if (rect.bottom > 0) {
      document.documentElement.style.setProperty('--hud-bottom-offset', `${Math.ceil(rect.bottom + 10)}px`);
    }
  }

  updateThemeFilterButtonLabel() {
    if (!this.dom.btnThemeFilter || !this.dom.themeFilterLabel) return;
    const count = this.selectedCategories.size;
    this.dom.themeFilterLabel.textContent = count > 0 ? `主題篩選 (${count})` : '主題篩選';
    this.dom.btnThemeFilter.classList.toggle('has-selection', count > 0);
  }

  renderThemeFilterOptions() {
    const popover = this.dom.themeFilterPopover;
    if (!popover) return;
    popover.textContent = '';

    BWY_CATEGORIES.filter((cat) => cat.id !== 'all').forEach((cat) => {
      const label = document.createElement('label');
      label.className = 'theme-option-item';

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.value = cat.id;
      checkbox.checked = this.selectedCategories.has(cat.id);
      checkbox.addEventListener('change', () => {
        if (checkbox.checked) {
          this.selectedCategories.add(cat.id);
        } else {
          this.selectedCategories.delete(cat.id);
        }
        this.updateThemeFilterButtonLabel();
        this.renderDirectoryList();
        this.syncFilterStateTo3D();
      });

      const dot = document.createElement('span');
      dot.className = 'theme-option-dot';
      dot.style.backgroundColor = cat.color;

      const text = document.createElement('span');
      text.textContent = cat.label;

      label.append(checkbox, dot, text);
      popover.appendChild(label);
    });

    const clearBtn = document.createElement('button');
    clearBtn.type = 'button';
    clearBtn.className = 'theme-option-clear';
    clearBtn.textContent = '顯示全部主題 (重設)';
    clearBtn.addEventListener('click', () => {
      this.selectedCategories.clear();
      this.renderThemeFilterOptions();
      this.renderDirectoryList();
      this.syncFilterStateTo3D();
    });
    popover.appendChild(clearBtn);

    this.updateThemeFilterButtonLabel();
  }

  renderDirectoryList() {
    const list = this.dom.directoryList;
    list.textContent = '';

    const filteredZones = filterBwyZones(this.selectedCategories, this.searchQuery);
    const hasQuery = Boolean(this.searchQuery.trim());
    const hasCategoryFilter = this.selectedCategories.size > 0 && !this.selectedCategories.has('all');

    let includeHub = true;
    if (hasCategoryFilter) {
      includeHub = false;
    } else if (hasQuery) {
      const hubMatch = doesBwyTargetMatchQuery(BWY_CENTRAL_HUB, this.searchQuery);
      includeHub = hubMatch.score >= 2 || (filteredZones.length === 0 && hubMatch.matched);
    }

    const items = includeHub ? [BWY_CENTRAL_HUB, ...filteredZones] : filteredZones;
    if (items.length === 0) {
      const emptyNote = document.createElement('p');
      emptyNote.className = 'dir-empty-note';
      emptyNote.textContent = '找不到符合條件的園區，試著清除搜尋字詞或切換主題篩選。';
      list.appendChild(emptyNote);
      return;
    }

    items.forEach((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `directory-item-btn${item.id === this.activeTargetId ? ' is-active' : ''}`;
      btn.dataset.targetId = item.id;
      btn.setAttribute('role', 'listitem');

      const dot = document.createElement('span');
      dot.className = 'dir-dot';
      dot.style.backgroundColor = item.color;

      const textWrap = document.createElement('span');
      textWrap.className = 'dir-text-wrap';

      const nameSpan = document.createElement('span');
      nameSpan.className = 'dir-item-name';

      const codePill = document.createElement('span');
      codePill.className = 'dir-code-pill';
      codePill.textContent = item.code;

      const nameText = document.createElement('span');
      nameText.className = 'dir-name-text';
      const isFeatured = item.id === this.liveStatus.featuredZoneId;
      nameText.textContent = `${item.name}${isFeatured ? ' ★' : ''}`;

      nameSpan.append(codePill, nameText);

      const subSpan = document.createElement('span');
      subSpan.className = 'dir-item-sub';
      subSpan.textContent = item.subtitle || item.categoryLabel;

      textWrap.append(nameSpan, subSpan);
      btn.append(dot, textWrap);

      btn.addEventListener('click', () => {
        const method = this.searchQuery.trim() ? 'search' : 'list';
        this.selectTargetById(item.id, true, method);
      });

      list.appendChild(btn);
    });
  }

  syncDirectoryActiveState() {
    const buttons = this.dom.directoryList.querySelectorAll('.directory-item-btn');
    buttons.forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.targetId === this.activeTargetId);
    });
  }

  syncFilterStateTo3D() {
    if (!this.engine3D) return;
    const visibleZones = filterBwyZones(this.selectedCategories, this.searchQuery);
    const visibleIds = new Set(visibleZones.map((z) => z.id));
    this.engine3D.syncLabelStates(visibleIds, this.activeTargetId, this.liveStatus.featuredZoneId);
  }

  /**
   * 渲染右側／底部「你在福青社都學什麼？」詳情抽屜
   */
  renderDetailPanel(target, opts = {}) {
    const prevScroll = opts.preserveScroll && this.dom.detailScrollBody ? this.dom.detailScrollBody.scrollTop : 0;
    if (this.dom.detailScrollBody && !opts.preserveScroll) {
      this.dom.detailScrollBody.scrollTop = 0;
    }
    const detailReady = Boolean(global.BWY_DATA.detailLoaded);
    const albumsReady = Boolean(global.BWY_DATA.albumsLoaded);

    this.dom.detailCode.textContent = target.code;
    this.dom.detailCode.style.backgroundColor = target.color;
    this.dom.detailCategory.textContent = target.categoryLabel;
    this.dom.detailTitle.textContent = target.name;
    this.dom.detailMetaphor.textContent = `🎠 3D 樂園場景：${target.metaphor}`;
    this.dom.detailPitch.textContent = target.elevatorPitch;

    if (!detailReady || !albumsReady) {
      this.announceDetailLoading('正在載入園區詳細介紹與歷年社課紀錄…');
    } else if (this.dom.detailLoadingStatus && this.dom.detailLoadingStatus.textContent) {
      this.dom.detailLoadingStatus.textContent = '';
    }

    // 依園區動態調整專屬區塊位置（Z09 置於能力與為什麼之後；其餘維持於介紹卡後）
    if (this.dom.detailSpecialSection && this.dom.detailPitchSection && this.dom.detailWhySection) {
      if (target.isGlobalMarina) {
        this.dom.detailWhySection.after(this.dom.detailSpecialSection);
      } else {
        this.dom.detailPitchSection.after(this.dom.detailSpecialSection);
      }
    }

    // 渲染遊艇碼頭「全球福智青年社一覽表」或「天空之城蔬食浮島連動」專屬區塊
    this.renderSpecialSection(target);

    // 核心能力標籤（無標籤項目時自動隱藏該區塊，如 Z10）
    this.dom.detailSkills.textContent = '';
    if (!detailReady) {
      if (this.dom.detailSkillsSection) {
        this.dom.detailSkillsSection.hidden = false;
        this.setSkeletonState(this.dom.detailSkillsSection, true);
      }
      ['學習主題載入中', '能力標籤載入中', '活動特色載入中'].forEach((label) => {
        const chip = document.createElement('span');
        chip.className = 'skill-badge';
        chip.textContent = label;
        this.dom.detailSkills.appendChild(chip);
      });
    } else {
      if (this.dom.detailSkillsSection) {
        this.setSkeletonState(this.dom.detailSkillsSection, false);
      }
      const coreSkills = Array.isArray(target.coreSkills) ? target.coreSkills : [];
      if (this.dom.detailSkillsSection) {
        this.dom.detailSkillsSection.hidden = coreSkills.length === 0;
      }
      coreSkills.forEach((skill) => {
        const chip = document.createElement('span');
        chip.className = 'skill-badge';
        chip.textContent = `# ${skill}`;
        this.dom.detailSkills.appendChild(chip);
      });
    }

    // 為什麼我們學這個 + 亮點清單
    if (!detailReady) {
      this.setSkeletonState(this.dom.detailWhySection, true);
      if (this.dom.detailWhyTitle) this.dom.detailWhyTitle.textContent = '為什麼我們一起學這個？';
      this.dom.detailWhy.textContent = '';
      for (let i = 0; i < 2; i++) {
        const p = document.createElement('p');
        p.className = 'detail-paragraph';
        p.textContent = '正在載入詳細介紹文字內容…';
        this.dom.detailWhy.appendChild(p);
      }
      if (this.dom.detailDirectionsWrap) this.dom.detailDirectionsWrap.hidden = true;
      if (this.dom.detailWhyLinkWrap) this.dom.detailWhyLinkWrap.hidden = true;
      if (this.dom.detailTimelineWrap) this.dom.detailTimelineWrap.hidden = true;
      this.dom.detailHighlights.textContent = '';
      if (this.dom.detailExtraLinksWrap) this.dom.detailExtraLinksWrap.hidden = true;
    } else {
      this.setSkeletonState(this.dom.detailWhySection, false);
      if (this.dom.detailWhyTitle) {
        this.dom.detailWhyTitle.textContent = target.whyTitle || '為什麼我們一起學這個？';
      }
      this.dom.detailWhy.textContent = '';
      String(target.whyWeLearn || '')
        .split(/\n{2,}/)
        .map((para) => para.trim())
        .filter(Boolean)
        .forEach((para) => {
          const p = document.createElement('p');
          p.className = 'detail-paragraph';
          p.textContent = para;
          this.dom.detailWhy.appendChild(p);
        });
      if (this.dom.detailDirectionsWrap && this.dom.detailDirections) {
        this.dom.detailDirections.textContent = '';
        const dirItems = Array.isArray(target.whyDirections) ? target.whyDirections : [];
        if (dirItems.length > 0) {
          if (this.dom.detailDirectionsTitle) {
            this.dom.detailDirectionsTitle.textContent = target.whyDirectionsTitle || '';
          }
          dirItems.forEach((entry) => {
            const li = document.createElement('li');
            li.textContent = entry;
            this.dom.detailDirections.appendChild(li);
          });
          this.dom.detailDirectionsWrap.hidden = false;
        } else {
          this.dom.detailDirectionsWrap.hidden = true;
        }
      }
      if (this.dom.detailWhyLinkWrap && this.dom.detailWhyLink) {
        if (target.whyLink && target.whyLink.url && target.whyLink.label) {
          this.dom.detailWhyLink.href = target.whyLink.url;
          this.dom.detailWhyLink.textContent = target.whyLink.label;
          this.dom.detailWhyLinkWrap.hidden = false;
        } else {
          this.dom.detailWhyLink.removeAttribute('href');
          this.dom.detailWhyLink.textContent = '';
          this.dom.detailWhyLinkWrap.hidden = true;
        }
      }
      if (this.dom.detailTimelineWrap && this.dom.detailTimeline) {
        this.dom.detailTimeline.textContent = '';
        const timelineItems = Array.isArray(target.timeline) ? target.timeline : [];
        if (timelineItems.length > 0) {
          timelineItems.forEach((entry) => {
            const li = document.createElement('li');
            li.textContent = entry;
            this.dom.detailTimeline.appendChild(li);
          });
          this.dom.detailTimelineWrap.hidden = false;
        } else {
          this.dom.detailTimelineWrap.hidden = true;
        }
      }
      this.dom.detailHighlights.textContent = '';
      (target.highlights || []).forEach((hl) => {
        const li = document.createElement('li');
        li.textContent = hl;
        this.dom.detailHighlights.appendChild(li);
      });

      if (this.dom.detailExtraLinksWrap) {
        this.dom.detailExtraLinksWrap.textContent = '';
        const extraLinks = Array.isArray(target.extraLinks) ? target.extraLinks : [];
        if (extraLinks.length > 0) {
          extraLinks.forEach((entry) => {
            if (!entry || !entry.url || !entry.label) return;
            const link = document.createElement('a');
            link.className = 'course-album-link';
            link.href = entry.url;
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
            link.textContent = entry.label;
            this.dom.detailExtraLinksWrap.appendChild(link);
          });
          this.dom.detailExtraLinksWrap.hidden = this.dom.detailExtraLinksWrap.childElementCount === 0;
        } else {
          this.dom.detailExtraLinksWrap.hidden = true;
        }
      }
    }

    if (this.dom.coursesHeading) {
      this.dom.coursesHeading.textContent = target.isGlobalMarina
        ? '🌏 全球據點與跨校交流'
        : target.isSkyIslandPortal
          ? '🗺️ 姊妹企劃與開發紀錄'
          : '📸 清大福青歷年真實社課與活動相簿';
    }

    // 歷年清大福青真實社課與公開相簿時間軸（預設顯示 113 學年起之紀錄，112 學年及更早紀錄收合於「查看更早紀錄」）
    this.dom.detailCourses.textContent = '';
    if (!albumsReady) {
      this.setSkeletonState(this.dom.detailCoursesSection, true);
      for (let i = 0; i < 2; i++) {
        const card = document.createElement('article');
        card.className = 'course-card';
        const h4 = document.createElement('h4');
        h4.className = 'course-title';
        h4.textContent = '歷年社課活動標題載入中';
        const p = document.createElement('p');
        p.className = 'course-summary';
        p.textContent = '正在載入活動日期、地點與簡介內容…';
        card.append(h4, p);
        this.dom.detailCourses.appendChild(card);
      }
      this.renderGcmSection(target);
      if (opts.preserveScroll && this.dom.detailScrollBody) {
        this.dom.detailScrollBody.scrollTop = prevScroll;
      }
      return;
    }
    this.setSkeletonState(this.dom.detailCoursesSection, false);
    const courses = Array.isArray(target.courses) ? [...target.courses] : [];

    const buildCourseCard = (course) => {
      const card = document.createElement('article');
      card.className = 'course-card';

      const meta = document.createElement('div');
      meta.className = 'course-meta';

      const semBadge = document.createElement('span');
      semBadge.className = 'course-sem-badge';
      const semRaw = String(course.semester || '').trim();
      const semPrefix = /^\d{3}-[12]$/.test(semRaw) ? `${semRaw} 學期` : semRaw || '常設';
      semBadge.textContent = course.date ? `${semPrefix} · ${course.date}` : semPrefix;

      const placeSpan = document.createElement('span');
      placeSpan.className = 'course-place-pill';
      placeSpan.textContent = `📍 ${course.place}`;

      meta.append(semBadge, placeSpan);

      const title = document.createElement('h4');
      title.className = 'course-title';
      title.textContent = course.title;

      const summary = document.createElement('p');
      summary.className = 'course-summary';
      summary.textContent = course.summary;

      card.append(meta, title, summary);

      if (course.albumUrl) {
        const link = document.createElement('a');
        link.className = 'course-album-link';
        link.href = course.albumUrl;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = course.linkLabel
          ? course.linkLabel
          : target.isSkyIslandPortal
          ? '🚀 開啟連動專案 / 開發紀錄'
          : target.isGlobalMarina
          ? '🌐 查看福智文教基金會官方公告'
          : '📷 查看活動公開相簿';
        card.appendChild(link);
      }

      return card;
    };

    const visibleCourses = [];
    const earlierCourses = [];
    courses.forEach((course) => {
      const semRaw = String(course.semester || '').trim();
      const match = /^(\d{3})-[12]$/.exec(semRaw);
      const isEarlierThan113 = Boolean(match && parseInt(match[1], 10) <= 112);
      if (!isEarlierThan113) {
        visibleCourses.push(course);
      } else {
        earlierCourses.push(course);
      }
    });

    visibleCourses.forEach((course) => {
      this.dom.detailCourses.appendChild(buildCourseCard(course));
    });

    if (earlierCourses.length > 0) {
      const earlierWrap = document.createElement('div');
      earlierWrap.id = 'courses-earlier-wrap';
      earlierWrap.className = 'courses-earlier-wrap';
      earlierWrap.hidden = true;

      earlierCourses.forEach((course) => {
        earlierWrap.appendChild(buildCourseCard(course));
      });

      const toggleBtn = document.createElement('button');
      toggleBtn.type = 'button';
      toggleBtn.className = 'courses-toggle-btn';
      toggleBtn.setAttribute('aria-expanded', 'false');
      toggleBtn.setAttribute('aria-controls', 'courses-earlier-wrap');
      toggleBtn.textContent = `查看更早紀錄（${earlierCourses.length} 筆）`;

      toggleBtn.addEventListener('click', () => {
        const willExpand = earlierWrap.hidden;
        earlierWrap.hidden = !willExpand;
        toggleBtn.setAttribute('aria-expanded', String(willExpand));
        toggleBtn.textContent = willExpand
          ? `收合更早紀錄（${earlierCourses.length} 筆）`
          : `查看更早紀錄（${earlierCourses.length} 筆）`;
      });

      this.dom.detailCourses.append(toggleBtn, earlierWrap);
    }

    this.renderGcmSection(target);
    if (opts.preserveScroll && this.dom.detailScrollBody) {
      this.dom.detailScrollBody.scrollTop = prevScroll;
    }
  }

  /**
   * 渲染 Z07「福智青年讚頌團（GCM）近年演出資訊」區塊（置於相簿區塊下方）
   */
  renderGcmSection(target) {
    const sec = this.dom.detailGcmSection;
    const list = this.dom.detailGcmList;
    if (!sec || !list) return;
    list.textContent = '';

    const items = Array.isArray(target.gcmPerformances) ? target.gcmPerformances : [];
    const sc = target.gcmSoundCloud || null;
    if (items.length === 0 && !sc) {
      sec.hidden = true;
      return;
    }
    sec.hidden = false;

    if (sc && sc.embedUrl) {
      const audioCard = document.createElement('article');
      audioCard.className = 'course-card gcm-audio-card';

      const meta = document.createElement('div');
      meta.className = 'course-meta';

      const badge = document.createElement('span');
      badge.className = 'course-sem-badge';
      badge.textContent = '線上試聽 · SoundCloud';

      const placeSpan = document.createElement('span');
      placeSpan.className = 'course-place-pill';
      placeSpan.textContent = `🎵 ${sc.artist || 'GCM official'}`;

      meta.append(badge, placeSpan);

      const title = document.createElement('h4');
      title.className = 'course-title';
      title.textContent = sc.title || '2026大專營供燈祈福音樂會';

      const slot = document.createElement('div');
      slot.className = 'gcm-soundcloud-slot';

      const loadBtn = document.createElement('button');
      loadBtn.type = 'button';
      loadBtn.className = 'gcm-soundcloud-load-btn';
      loadBtn.textContent = '▶️ 載入 SoundCloud 音樂播放器（點擊後載入）';
      loadBtn.addEventListener('click', () => {
        const iframe = document.createElement('iframe');
        iframe.className = 'gcm-soundcloud-iframe';
        iframe.width = '100%';
        iframe.height = String(sc.height || 240);
        iframe.setAttribute('scrolling', 'no');
        iframe.setAttribute('frameborder', 'no');
        iframe.setAttribute('loading', 'lazy');
        iframe.setAttribute('allow', 'autoplay; encrypted-media');
        iframe.title = `${sc.artist || 'GCM official'}：${sc.title || '2026大專營供燈祈福音樂會'} SoundCloud 播放清單`;
        iframe.src = sc.embedUrl;
        slot.textContent = '';
        slot.appendChild(iframe);
      });
      slot.appendChild(loadBtn);

      const credit = document.createElement('div');
      credit.className = 'gcm-soundcloud-credit';

      const artistLink = document.createElement('a');
      artistLink.href = sc.artistUrl || 'https://soundcloud.com/gcm_official';
      artistLink.target = '_blank';
      artistLink.rel = 'noopener noreferrer';
      artistLink.textContent = sc.artist || 'GCM official';

      const sep = document.createTextNode(' · ');

      const setLink = document.createElement('a');
      setLink.href = sc.playlistUrl || 'https://soundcloud.com/gcm_official/sets/2026a1';
      setLink.target = '_blank';
      setLink.rel = 'noopener noreferrer';
      setLink.textContent = sc.title || '2026大專營供燈祈福音樂會';

      credit.append(artistLink, sep, setLink);
      audioCard.append(meta, title, slot, credit);
      list.appendChild(audioCard);
    }

    items.forEach((item) => {
      const card = document.createElement('article');
      card.className = 'course-card';

      const meta = document.createElement('div');
      meta.className = 'course-meta';

      const badge = document.createElement('span');
      badge.className = 'course-sem-badge';
      badge.textContent = item.badge || 'GCM 資訊';

      const placeSpan = document.createElement('span');
      placeSpan.className = 'course-place-pill';
      placeSpan.textContent = `📍 ${item.place || '福智青年讚頌團'}`;

      meta.append(badge, placeSpan);

      const title = document.createElement('h4');
      title.className = 'course-title';
      title.textContent = item.title;

      const summary = document.createElement('p');
      summary.className = 'course-summary';
      summary.textContent = item.summary;

      card.append(meta, title, summary);

      const links = Array.isArray(item.links) ? item.links : [];
      if (links.length > 0) {
        const linkWrap = document.createElement('div');
        linkWrap.className = 'detail-extra-links-wrap';
        links.forEach((entry) => {
          if (!entry || !entry.url || !entry.label) return;
          const a = document.createElement('a');
          a.className = 'course-album-link';
          a.href = entry.url;
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
          a.textContent = entry.label;
          linkWrap.appendChild(a);
        });
        if (linkWrap.childElementCount > 0) {
          card.appendChild(linkWrap);
        }
      }

      list.appendChild(card);
    });
  }

  /**
   * 渲染 Z09 遊艇碼頭（全球福智青年社一覽表）或 Z10 天空蔬食驛站（姊妹作天空之城連動）專屬面板
   */
  renderSpecialSection(target) {
    const sec = this.dom.detailSpecialSection;
    if (!sec) return;
    sec.textContent = '';
    const globalClubs = global.BWY_DATA.BWY_GLOBAL_CLUBS;
    const skyIslandLink = global.BWY_DATA.BWY_SKY_ISLAND_LINK;

    if (target.isGlobalMarina && globalClubs) {
      sec.hidden = false;

      const headerRow = document.createElement('div');
      headerRow.className = 'special-section-header';

      const h3 = document.createElement('h3');
      h3.className = 'section-subtitle';
      h3.textContent = `⛵ ${globalClubs.title}（10 大區域 · 61 校）`;

      const openModalBtn = document.createElement('button');
      openModalBtn.type = 'button';
      openModalBtn.className = 'copy-chip-btn';
      openModalBtn.textContent = '🔍 全螢幕分區檢索';
      openModalBtn.addEventListener('click', () => {
        this.audio.playSelect();
        this.renderGlobalClubsDialog();
        this.dom.globalClubsDialog?.showModal();
      });

      headerRow.append(h3, openModalBtn);
      sec.appendChild(headerRow);

      const noteP = document.createElement('p');
      noteP.className = 'special-note-text';
      noteP.textContent = globalClubs.note;
      sec.appendChild(noteP);

      const regionStack = document.createElement('div');
      regionStack.className = 'global-region-drawer-stack';

      globalClubs.regions.forEach((reg) => {
        const card = document.createElement('div');
        card.className = 'global-region-card';

        const rHead = document.createElement('div');
        rHead.className = 'global-region-head';

        const badge = document.createElement('span');
        badge.className = 'global-region-badge';
        badge.style.backgroundColor = reg.badgeColor;
        badge.textContent = `${reg.areaGroup}｜${reg.name} (${reg.schools.length})`;

        rHead.appendChild(badge);
        card.appendChild(rHead);

        const chipsWrap = document.createElement('div');
        chipsWrap.className = 'global-school-chips';

        reg.schools.forEach((sc) => {
          const pill = document.createElement('span');
          pill.className = `school-pill${sc.isHome ? ' is-home' : ''}${sc.type === 'study-group' ? ' is-study' : ''}`;
          pill.textContent = sc.enName ? `${sc.name} (${sc.enName})` : sc.note ? `${sc.name}（${sc.note}）` : sc.name;
          chipsWrap.appendChild(pill);
        });

        card.appendChild(chipsWrap);
        regionStack.appendChild(card);
      });

      sec.appendChild(regionStack);
      return;
    }

    if (target.isSkyIslandPortal && skyIslandLink) {
      sec.hidden = false;

      const h3 = document.createElement('h3');
      h3.className = 'section-subtitle sky-portal-heading';
      h3.textContent = '🏝️ 雙島連動：《2026 清大福青社蔬食地圖》';
      sec.appendChild(h3);

      const portalBtns = document.createElement('div');
      portalBtns.className = 'sky-portal-btn-group';

      const linkMain = document.createElement('a');
      linkMain.className = 'hud-btn hud-btn-primary sky-portal-link';
      linkMain.href = skyIslandLink.localEntryUrl;
      linkMain.target = '_blank';
      linkMain.rel = 'noopener noreferrer';
      linkMain.textContent = '🚁 傳送至《天空之城蔬食地圖》3D 浮島';

      const linkFullMap = document.createElement('a');
      linkFullMap.className = 'hud-btn sky-portal-link';
      linkFullMap.href = skyIslandLink.fullVeggieMapUrl;
      linkFullMap.target = '_blank';
      linkFullMap.rel = 'noopener noreferrer';
      linkFullMap.textContent = '🗺️ 完整校外蔬食地圖';

      portalBtns.append(linkMain, linkFullMap);
      sec.appendChild(portalBtns);

      const storeSub = document.createElement('h4');
      storeSub.className = 'sky-sub-heading';
      storeSub.textContent = '🍜 天空之城 TOP 10 必吃蔬食餐廳浮島（內環步行圈 × 外環單車圈）';
      sec.appendChild(storeSub);

      const storeGrid = document.createElement('div');
      storeGrid.className = 'sky-store-grid';
      skyIslandLink.top10Stores.forEach((st, idx) => {
        const pill = document.createElement('div');
        pill.className = 'sky-store-card';
        const nameRow = document.createElement('div');
        nameRow.className = 'sky-store-name';
        nameRow.textContent = `#${idx + 1} ${st.name}（${st.walk}）`;
        const dishRow = document.createElement('div');
        dishRow.className = 'sky-store-dish';
        dishRow.textContent = `${st.ring}｜招牌：${st.dish}`;
        pill.append(nameRow, dishRow);
        storeGrid.appendChild(pill);
      });
      sec.appendChild(storeGrid);
      return;
    }

    sec.hidden = true;
  }

  /**
   * 收集微縮彩蛋並更新圖鑑與 Toast
   */
  collectTreasure(treasureId, flyIfFromDialog = false) {
    const treasure = BWY_TREASURES.find((t) => t.id === treasureId);
    if (!treasure) return;

    const isNew = !this.collectedTreasures.has(treasureId);
    this.collectedTreasures.add(treasureId);
    this.saveCollectedTreasures();

    if (this.engine3D) {
      this.engine3D.markTreasureCollectedVisual(treasureId, true);
      if (flyIfFromDialog) {
        const parentTarget = this.findTargetById(treasure.zoneId);
        this.selectTargetById(parentTarget.id, true);
      }
    }

    this.audio.playTreasureFound();
    this.updateTreasureCounterUI();
    this.renderTreasureDialog();

    const prefix = isNew ? '🎉 發現福青溫暖彩蛋' : '✨ 已收集信物';
    this.showToast(`${prefix}：【${treasure.name}】${treasure.meaning}`);
  }

  updateTreasureCounterUI() {
    if (this.dom.treasureCounterLabel) {
      this.dom.treasureCounterLabel.textContent = `尋寶 (${this.collectedTreasures.size}/${BWY_TREASURES.length})`;
    }
  }

  showToast(message) {
    const el = this.dom.toast;
    if (!el) return;
    el.textContent = message;
    el.hidden = false;
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      el.hidden = true;
    }, 4200);
  }

  /**
   * 渲染 30 秒適性推薦測驗 (<dialog>)
   */
  renderQuizDialog() {
    const container = this.dom.quizBody;
    container.textContent = '';

    const intro = document.createElement('p');
    intro.className = 'dialog-intro';
    intro.textContent = '回答以下 3 個日常情境，立即測出最適合你第一個參加的清大福青社活動與主題園區！';
    container.appendChild(intro);

    BWY_QUIZ_QUESTIONS.forEach((q, qIdx) => {
      const block = document.createElement('div');
      block.className = 'quiz-question-block';

      const qTitle = document.createElement('h3');
      qTitle.className = 'quiz-q-title';
      qTitle.textContent = q.question;
      block.appendChild(qTitle);

      const optList = document.createElement('div');
      optList.className = 'quiz-options-list';

      q.options.forEach((opt, optIdx) => {
        const isSelected = this.quizAnswers[qIdx] === optIdx;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `quiz-opt-btn${isSelected ? ' is-selected' : ''}`;
        btn.setAttribute('aria-pressed', String(isSelected));
        btn.textContent = opt.label;
        btn.addEventListener('click', () => {
          this.quizAnswers[qIdx] = optIdx;
          this.audio.playSelect();
          this.renderQuizDialog();
        });
        optList.appendChild(btn);
      });

      block.appendChild(optList);
      container.appendChild(block);
    });

    const answeredCount = this.quizAnswers.filter((ans) => ans !== null && ans !== undefined).length;
    if (answeredCount < BWY_QUIZ_QUESTIONS.length) {
      const pendingCard = document.createElement('div');
      pendingCard.className = 'quiz-pending-card';

      const pHeading = document.createElement('p');
      pHeading.className = 'quiz-pending-text';
      pHeading.textContent = `請完成上方全部 3 道情境題，即可解鎖專屬園區推薦（目前進度：${answeredCount} / ${BWY_QUIZ_QUESTIONS.length}）。`;
      pendingCard.appendChild(pHeading);
      container.appendChild(pendingCard);
      return;
    }

    // 全部作答完成後計算推薦結果
    const rec = computeQuizRecommendation(this.quizAnswers);
    const resultCard = document.createElement('div');
    resultCard.className = 'quiz-result-card';

    const rHeading = document.createElement('h3');
    rHeading.className = 'section-subtitle';
    rHeading.textContent = `🎯 最推薦你的起點：${rec.topZone.code}｜${rec.topZone.name}`;

    const rDesc = document.createElement('p');
    rDesc.className = 'detail-paragraph';
    rDesc.textContent = rec.topZone.elevatorPitch;

    const rRunner = document.createElement('p');
    rRunner.className = 'detail-paragraph';
    rRunner.textContent = `💡 次要推薦園區：${rec.runnerUp.name}（${rec.runnerUp.subtitle}）`;

    const actions = document.createElement('div');
    actions.className = 'quiz-result-actions';

    const flyBtn = document.createElement('button');
    flyBtn.type = 'button';
    flyBtn.className = 'hud-btn hud-btn-primary';
    flyBtn.textContent = `🚀 立即飛往「${rec.topZone.shortName}」`;
    flyBtn.addEventListener('click', () => {
      this.dom.quizDialog.close();
      this.selectTargetById(rec.topZone.id, true, 'quiz');
    });

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'hud-btn';
    copyBtn.textContent = '📋 複製測驗結果分享給朋友';
    copyBtn.addEventListener('click', () => {
      navigator.clipboard?.writeText(rec.shareText).catch(() => {});
      this.showToast('✅ 已複製測驗推薦文案！快貼給問你「在福青社學什麼」的朋友吧！');
    });

    actions.append(flyBtn, copyBtn);
    resultCard.append(rHeading, rDesc, rRunner, actions);
    container.appendChild(resultCard);
  }

  /**
   * 渲染 12 處微縮尋寶圖鑑 (<dialog>)
   */
  renderTreasureDialog() {
    const grid = this.dom.treasureGrid;
    if (!grid) return;
    grid.textContent = '';

    BWY_TREASURES.forEach((t, idx) => {
      const isCollected = this.collectedTreasures.has(t.id);
      const card = document.createElement('div');
      card.className = `treasure-card${isCollected ? ' is-collected' : ''}`;

      const head = document.createElement('div');
      head.className = 'treasure-head';

      const name = document.createElement('span');
      name.className = 'treasure-name';
      name.textContent = `#${String(idx + 1).padStart(2, '0')} ${t.name}`;

      const status = document.createElement('span');
      status.className = 'treasure-status';
      status.textContent = isCollected ? '✅ 已尋獲' : '🔒 未尋獲';

      head.append(name, status);

      const desc = document.createElement('p');
      desc.className = 'treasure-desc';
      desc.textContent = isCollected ? `${t.meaning}（位於：${t.zoneName}）` : `線索：${t.hint}`;

      const locateBtn = document.createElement('button');
      locateBtn.type = 'button';
      locateBtn.className = 'copy-chip-btn';
      locateBtn.textContent = isCollected ? '🎈 飛往查看' : '🔍 飛往尋找並點亮';
      locateBtn.addEventListener('click', () => {
        this.dom.treasureDialog.close();
        this.collectTreasure(t.id, true);
      });

      card.append(head, desc, locateBtn);
      grid.appendChild(card);
    });
  }

  /**
   * 渲染關於福青社與四大願景 (<dialog>)
   */
  renderAboutDialog() {
    const grid = this.dom.visionsGrid;
    if (!grid) return;
    grid.textContent = '';

    BWY_META.fourVisions.forEach((v) => {
      const card = document.createElement('div');
      card.className = 'vision-card';

      const h4 = document.createElement('h4');
      h4.textContent = v.title;

      const p = document.createElement('p');
      p.textContent = v.desc;

      card.append(h4, p);
      grid.appendChild(card);
    });
  }

  /**
   * 渲染遊艇碼頭「全球福智青年社一覽表」互動對話框 (<dialog>)
   */
  renderGlobalClubsDialog() {
    const body = this.dom.globalClubsBody;
    const globalClubs = global.BWY_DATA.BWY_GLOBAL_CLUBS;
    if (!body) return;
    body.textContent = '';
    if (!globalClubs) {
      const loadingNote = document.createElement('p');
      loadingNote.className = 'dialog-intro';
      loadingNote.textContent = '正在載入全球福智青年社一覽表…';
      body.appendChild(loadingNote);
      return;
    }

    const intro = document.createElement('p');
    intro.className = 'dialog-intro';
    intro.textContent = `${globalClubs.subtitle}（${globalClubs.note}）`;
    body.appendChild(intro);

    // 搜尋與區域篩選控制列
    const filterWrap = document.createElement('div');
    filterWrap.className = 'global-dialog-controls';

    const searchInput = document.createElement('input');
    searchInput.type = 'search';
    searchInput.className = 'search-input';
    searchInput.placeholder = '搜尋校名或地區：清華、交通、台大、成大、USC、Columbia、SFU...';
    searchInput.value = this.globalClubSearchQuery;
    searchInput.addEventListener('input', (e) => {
      this.globalClubSearchQuery = e.target.value;
      this.renderGlobalClubsGridOnly(gridContainer);
    });
    filterWrap.appendChild(searchInput);

    const tabsRow = document.createElement('div');
    tabsRow.className = 'category-pills';

    const allTab = document.createElement('button');
    allTab.type = 'button';
    allTab.className = `category-chip${this.globalClubRegionFilter === 'all' ? ' is-active' : ''}`;
    allTab.textContent = '全部地區 (61)';
    allTab.addEventListener('click', () => {
      this.globalClubRegionFilter = 'all';
      this.renderGlobalClubsDialog();
    });
    tabsRow.appendChild(allTab);

    globalClubs.regions.forEach((reg) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `category-chip${this.globalClubRegionFilter === reg.id ? ' is-active' : ''}`;
      btn.textContent = `${reg.name} (${reg.schools.length})`;
      btn.addEventListener('click', () => {
        this.globalClubRegionFilter = reg.id;
        this.renderGlobalClubsDialog();
      });
      tabsRow.appendChild(btn);
    });

    filterWrap.appendChild(tabsRow);
    body.appendChild(filterWrap);

    const gridContainer = document.createElement('div');
    gridContainer.className = 'global-regions-modal-grid';
    this.renderGlobalClubsGridOnly(gridContainer);
    body.appendChild(gridContainer);

    // 底部智者語錄與官方連結
    const quoteBox = document.createElement('div');
    quoteBox.className = 'about-info-box global-quotes-box';
    const qHeading = document.createElement('h3');
    qHeading.textContent = '✨ 全球福智青年社・師長勉勵語錄';
    quoteBox.appendChild(qHeading);

    const qList = document.createElement('ul');
    globalClubs.quotes.forEach((qt) => {
      const li = document.createElement('li');
      li.textContent = `「${qt.text}」—— ${qt.author}`;
      qList.appendChild(li);
    });
    quoteBox.appendChild(qList);

    const officialLink = document.createElement('a');
    officialLink.className = 'course-album-link';
    officialLink.href = globalClubs.sourceUrl;
    officialLink.target = '_blank';
    officialLink.rel = 'noopener noreferrer';
    officialLink.textContent = '🌐 開啟福智文教基金會「全球福智青年社一覽表」官方原頁';
    quoteBox.appendChild(officialLink);

    body.appendChild(quoteBox);
  }

  renderGlobalClubsGridOnly(container) {
    container.textContent = '';
    const globalClubs = global.BWY_DATA.BWY_GLOBAL_CLUBS;
    if (!globalClubs) return;
    const q = String(this.globalClubSearchQuery || '').trim().toLowerCase();

    globalClubs.regions.forEach((reg) => {
      if (this.globalClubRegionFilter !== 'all' && this.globalClubRegionFilter !== reg.id) return;

      const matchedSchools = reg.schools.filter((sc) => {
        if (!q) return true;
        const hay = `${reg.name} ${reg.areaGroup} ${sc.name} ${sc.enName || ''} ${sc.note || ''}`.toLowerCase();
        return hay.includes(q);
      });

      if (matchedSchools.length === 0) return;

      const card = document.createElement('div');
      card.className = 'global-region-card';

      const head = document.createElement('div');
      head.className = 'global-region-head';

      const badge = document.createElement('span');
      badge.className = 'global-region-badge';
      badge.style.backgroundColor = reg.badgeColor;
      badge.textContent = `${reg.areaGroup}｜${reg.name}（${matchedSchools.length} 校）`;

      head.appendChild(badge);
      card.appendChild(head);

      const chips = document.createElement('div');
      chips.className = 'global-school-chips';

      matchedSchools.forEach((sc) => {
        const pill = document.createElement('span');
        pill.className = `school-pill${sc.isHome ? ' is-home' : ''}${sc.type === 'study-group' ? ' is-study' : ''}`;
        pill.textContent = sc.enName
          ? `${sc.name} · ${sc.enName}`
          : sc.note
          ? `${sc.name}（${sc.note}）`
          : sc.name;
        chips.appendChild(pill);
      });

      card.appendChild(chips);
      container.appendChild(card);
    });
  }

  bindUiEvents() {
    // 搜尋框即時篩選與主題複選下拉選單
    if (this.dom.searchInput) {
      this.dom.searchInput.addEventListener('input', (e) => {
        this.searchQuery = e.target.value;
        if (this.searchQuery.trim() && (!global.BWY_DATA.detailLoaded || !global.BWY_DATA.albumsLoaded)) {
          this.ensureExtendedDataLoaded().catch(() => {});
        }
        this.renderDirectoryList();
        this.syncFilterStateTo3D();
      });
    }

    if (this.dom.btnThemeFilter && this.dom.themeFilterPopover) {
      this.dom.btnThemeFilter.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = !this.dom.themeFilterPopover.hidden;
        this.dom.themeFilterPopover.hidden = isOpen;
        this.dom.btnThemeFilter.setAttribute('aria-expanded', String(!isOpen));
      });

      this.dom.themeFilterPopover.addEventListener('click', (e) => {
        e.stopPropagation();
      });

      document.addEventListener('click', () => {
        if (!this.dom.themeFilterPopover.hidden) {
          this.dom.themeFilterPopover.hidden = true;
          this.dom.btnThemeFilter.setAttribute('aria-expanded', 'false');
        }
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !this.dom.themeFilterPopover.hidden) {
          this.dom.themeFilterPopover.hidden = true;
          this.dom.btnThemeFilter.setAttribute('aria-expanded', 'false');
        }
      });
    }

    window.addEventListener('resize', () => this.syncHudOffset());
    if (typeof ResizeObserver === 'function' && this.dom.hudHeader) {
      new ResizeObserver(() => this.syncHudOffset()).observe(this.dom.hudHeader);
    }

    // 新手引導橫幅關閉
    if (this.dom.btnCloseOnboarding) {
      this.dom.btnCloseOnboarding.addEventListener('click', () => {
        this.audio.playSelect();
        this.dismissOnboardingBanner();
      });
    }

    // 左側目錄抽屜開關（手機重新開啟時自動回頂部）
    this.dom.btnToggleDirectory.addEventListener('click', () => {
      const collapsed = this.dom.directoryDrawer.classList.toggle('is-collapsed');
      this.dom.btnToggleDirectory.setAttribute('aria-expanded', String(!collapsed));
      if (!collapsed && window.innerWidth <= 960 && this.dom.directoryList) {
        this.dom.directoryList.scrollTop = 0;
        requestAnimationFrame(() => {
          if (this.dom.directoryList) this.dom.directoryList.scrollTop = 0;
        });
      }
    });

    this.dom.btnCloseDirectory.addEventListener('click', () => {
      this.dom.directoryDrawer.classList.add('is-collapsed');
      this.dom.btnToggleDirectory.setAttribute('aria-expanded', 'false');
    });

    // 右側／手機底部詳情抽屜收合、下拉關閉手勢與上下區切換
    const closeDetailDrawer = ({ resetMobileOverview = true } = {}) => {
      if (!this.dom.detailDrawer) return;
      this.dom.detailDrawer.classList.remove('is-open');
      this.dom.detailDrawer.style.transform = '';
      this.dom.detailDrawer.style.transition = '';
      if (resetMobileOverview && window.innerWidth <= 960 && this.engine3D) {
        this.engine3D.resetOverview();
        if (this.dom.btnFollowTrain) {
          this.dom.btnFollowTrain.setAttribute('aria-pressed', 'false');
        }
        if (this.dom.labelsLayer) {
          this.dom.labelsLayer.hidden = false;
        }
        this.syncFilterStateTo3D();
      }
    };

    this.dom.btnCloseDetail.addEventListener('click', () => {
      closeDetailDrawer({ resetMobileOverview: true });
    });

    if (this.dom.detailDrawer) {
      let swipeStartY = 0;
      let swipeStartX = 0;
      let swipeDeltaY = 0;
      let canSwipeDismiss = false;
      let isSwipingDrawer = false;

      this.dom.detailDrawer.addEventListener(
        'touchstart',
        (e) => {
          if (window.innerWidth > 960 || !this.dom.detailDrawer.classList.contains('is-open')) return;
          if (!e.touches || e.touches.length !== 1) return;
          const touch = e.touches[0];
          swipeStartX = touch.clientX;
          swipeStartY = touch.clientY;
          swipeDeltaY = 0;
          isSwipingDrawer = false;
          const inTopbar = Boolean(e.target.closest('.detail-topbar'));
          const scrollAtTop = !this.dom.detailScrollBody || this.dom.detailScrollBody.scrollTop <= 2;
          canSwipeDismiss = inTopbar || scrollAtTop;
        },
        { passive: true }
      );

      this.dom.detailDrawer.addEventListener(
        'touchmove',
        (e) => {
          if (!canSwipeDismiss || window.innerWidth > 960 || !this.dom.detailDrawer.classList.contains('is-open')) {
            return;
          }
          if (!e.touches || e.touches.length !== 1) return;
          const touch = e.touches[0];
          const dy = touch.clientY - swipeStartY;
          const dx = Math.abs(touch.clientX - swipeStartX);
          if (!isSwipingDrawer) {
            if (dy > 10 && dy > dx * 1.25) {
              isSwipingDrawer = true;
              this.dom.detailDrawer.style.transition = 'none';
            } else if (dy < -6 || dx > 12) {
              canSwipeDismiss = false;
              return;
            }
          }
          if (isSwipingDrawer) {
            e.preventDefault();
            swipeDeltaY = Math.max(0, Math.min(dy, 260));
            this.dom.detailDrawer.style.transform = `translateY(${Math.round(swipeDeltaY)}px)`;
          }
        },
        { passive: false }
      );

      const finishDrawerSwipe = () => {
        if (!isSwipingDrawer) {
          canSwipeDismiss = false;
          return;
        }
        const shouldClose = swipeDeltaY >= 68;
        isSwipingDrawer = false;
        canSwipeDismiss = false;
        this.dom.detailDrawer.style.transition = '';
        this.dom.detailDrawer.style.transform = '';
        if (shouldClose) {
          closeDetailDrawer({ resetMobileOverview: true });
        }
        swipeDeltaY = 0;
      };

      this.dom.detailDrawer.addEventListener('touchend', finishDrawerSwipe, { passive: true });
      this.dom.detailDrawer.addEventListener('touchcancel', finishDrawerSwipe, { passive: true });
    }

    this.dom.btnPrevZone.addEventListener('click', () => this.stepTarget(-1));
    this.dom.btnNextZone.addEventListener('click', () => this.stepTarget(1));

    // 複製「你在福青社都學什麼？」回答（轉為第一人稱「我在學……」）
    this.dom.btnCopyPitch.addEventListener('click', () => {
      const target = this.findTargetById(this.activeTargetId);
      const copyPitch = getBwyCopyPitch(target);
      const text = `【${target.name}】${copyPitch}`;
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard
          .writeText(text)
          .then(() => {
            this.pushDataLayerEvent('copy_pitch', {
              zone_id: this.getZoneAnalyticsId(target)
            });
            this.showToast('📋 已複製這段介紹詞！可以直接貼到 LINE 或 IG 回覆朋友囉！');
          })
          .catch(() => {
            this.showToast('⚠️ 無法存取剪貼簿，請手動選取文字複製。');
          });
      } else {
        this.showToast('⚠️ 目前瀏覽器不支援一鍵複製，請手動選取文字。');
      }
    });

    // 私訊小編與外部連結點擊追蹤
    if (this.dom.detailDrawer) {
      this.dom.detailDrawer.addEventListener('click', (e) => {
        const link = e.target.closest('a[href]');
        if (!link) return;
        const target = this.findTargetById(this.activeTargetId);
        const zoneId = this.getZoneAnalyticsId(target);
        if (link.id === 'detail-messenger-link') {
          this.pushDataLayerEvent('click_contact', { zone_id: zoneId });
          return;
        }
        if (link.target === '_blank') {
          let linkDomain = '';
          try {
            linkDomain = new URL(link.href, window.location.href).hostname;
          } catch {
            linkDomain = '';
          }
          this.pushDataLayerEvent('click_external', {
            zone_id: zoneId,
            link_label: (link.textContent || '').trim(),
            link_domain: linkDomain
          });
        }
      });
    }

    // 頂部工具列與手機版更多選單
    if (this.dom.btnMobileMore && this.dom.hudMoreGroup) {
      const closeMoreMenu = () => {
        this.dom.hudMoreGroup.classList.remove('is-open');
        this.dom.btnMobileMore.setAttribute('aria-expanded', 'false');
      };

      this.dom.btnMobileMore.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = this.dom.hudMoreGroup.classList.toggle('is-open');
        this.dom.btnMobileMore.setAttribute('aria-expanded', String(isOpen));
      });

      this.dom.hudMoreGroup.addEventListener('click', (e) => {
        e.stopPropagation();
        if (e.target.closest('#btn-open-about, #btn-open-global-clubs')) {
          closeMoreMenu();
        }
      });

      document.addEventListener('click', () => {
        if (this.dom.hudMoreGroup.classList.contains('is-open')) {
          closeMoreMenu();
        }
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && this.dom.hudMoreGroup.classList.contains('is-open')) {
          closeMoreMenu();
        }
      });
    }

    if (this.dom.btnHeroMessenger) {
      this.dom.btnHeroMessenger.addEventListener('click', () => {
        this.pushDataLayerEvent('click_contact', { zone_id: 'HERO' });
      });
    }

    if (this.dom.btnOpenGlobalClubs) {
      this.dom.btnOpenGlobalClubs.addEventListener('click', () => {
        this.selectTargetById('zone-yacht-marina', true);
        this.ensureExtendedDataLoaded().catch(() => {});
        this.renderGlobalClubsDialog();
        this.dom.globalClubsDialog?.showModal();
      });
    }

    this.dom.btnResetView.addEventListener('click', () => {
      this.audio.playSelect();
      if (this.engine3D) this.engine3D.resetOverview();
    });

    this.dom.btnCycleTime.addEventListener('click', () => {
      this.timeIndex = (this.timeIndex + 1) % this.timeOrder.length;
      const mode = this.timeOrder[this.timeIndex];
      document.documentElement.dataset.theme = mode;
      if (this.engine3D) this.engine3D.setTimeOfDay(mode);

      const metaMap = {
        night: { icon: '🎆', label: '星光煙火夜' },
        day: { icon: '☀️', label: '暖陽日' },
        dusk: { icon: '🌇', label: '黃昏燈' },
        dawn: { icon: '🌅', label: '晨曦光' }
      };
      this.dom.timeIcon.textContent = metaMap[mode].icon;
      this.dom.timeLabel.textContent = metaMap[mode].label;
      this.audio.playSelect();
    });

    this.dom.btnToggleAudio.addEventListener('click', () => {
      this.audio.enabled = !this.audio.enabled;
      this.dom.btnToggleAudio.setAttribute('aria-pressed', String(this.audio.enabled));
      this.dom.audioIcon.textContent = this.audio.enabled ? '🔔' : '🔕';
      if (this.audio.enabled) this.audio.playSelect();
    });

    // 底部小火車跟隨與隨機逛園區
    this.dom.btnFollowTrain.addEventListener('click', () => {
      if (!this.engine3D) return;
      const nextState = !this.engine3D.animated.followTrain;
      this.engine3D.animated.followTrain = nextState;
      this.dom.btnFollowTrain.setAttribute('aria-pressed', String(nextState));
      if (nextState) {
        if (window.innerWidth <= 960 && this.dom.detailDrawer?.classList.contains('is-open')) {
          this.dom.detailDrawer.classList.remove('is-open');
        }
        this.showToast('🚂 已登上福青希望遊園小火車！拖曳畫面或點擊任一園區即可下車。');
      } else {
        this.engine3D.resetOverview();
        if (this.dom.labelsLayer) {
          this.dom.labelsLayer.hidden = false;
        }
        this.syncFilterStateTo3D();
      }
    });

    this.dom.btnRandomZone.addEventListener('click', () => {
      const candidates = BWY_ZONES.filter((z) => z.id !== this.activeTargetId);
      const pick = candidates[Math.floor(Math.random() * candidates.length)] || BWY_ZONES[0];
      this.selectTargetById(pick.id, true);
    });

    // 原生 <dialog> 開關與背景點擊關閉
    this.dom.btnOpenQuiz.addEventListener('click', () => {
      this.audio.playSelect();
      this.dom.quizDialog.showModal();
    });

    this.dom.btnOpenTreasures.addEventListener('click', () => {
      this.audio.playSelect();
      this.renderTreasureDialog();
      this.dom.treasureDialog.showModal();
    });

    this.dom.btnOpenAbout.addEventListener('click', () => {
      this.audio.playSelect();
      this.dom.aboutDialog.showModal();
    });

    document.querySelectorAll('[data-close-dialog]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const dialogId = btn.getAttribute('data-close-dialog');
        const dlg = document.getElementById(dialogId);
        if (dlg && dlg.open) dlg.close();
      });
    });

    [this.dom.quizDialog, this.dom.treasureDialog, this.dom.aboutDialog, this.dom.globalClubsDialog].forEach((dlg) => {
      if (!dlg) return;
      dlg.addEventListener('click', (e) => {
        if (e.target === dlg) dlg.close();
      });
    });
  }

  stepTarget(delta) {
    const all = this.getAllTargets();
    const idx = all.findIndex((item) => item.id === this.activeTargetId);
    const nextIdx = (idx + delta + all.length) % all.length;
    this.selectTargetById(all[nextIdx].id, true, 'prev_next');
  }
}

  function bootBwyLearningIsland() {
    if (!global.__BWY_ISLAND_APP__) {
      global.__BWY_ISLAND_APP__ = new BwyLearningIslandApp();
    } else {
      global.__BWY_ISLAND_APP__.init3DEngine();
    }
  }

  global.bootBwyLearningIsland = bootBwyLearningIsland;
  if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', bootBwyLearningIsland);
  } else {
    bootBwyLearningIsland();
  }
})(window);
