// Tahlil Per Bagian - Application Logic

// --- APPLICATION STATE ---
let flatItems = [];
let currentIndex = 0;
let tasbihCount = 0;

// Settings with defaults, loaded from localStorage
const settings = {
  theme: localStorage.getItem('tahlil-theme') || 'theme-emerald-dark',
  arabicSize: parseInt(localStorage.getItem('tahlil-arabicSize')) || 32,
  showLatin: localStorage.getItem('tahlil-showLatin') !== 'false',
  showTranslation: localStorage.getItem('tahlil-showTranslation') !== 'false',
  soundEnabled: localStorage.getItem('tahlil-soundEnabled') !== 'false',
  vibeEnabled: localStorage.getItem('tahlil-vibeEnabled') !== 'false',
  arwahName: localStorage.getItem('tahlil-arwahName') || ''
};

// Independent floating tasbih state
let floatingCount = 0;
let floatingTarget = 'unlimited';

// --- DOM ELEMENTS ---
const elements = {
  body: document.body,
  btnMenu: document.getElementById('btn-menu'),
  btnSettings: document.getElementById('btn-settings'),
  currentCategory: document.getElementById('current-category'),
  progressBarFill: document.getElementById('progress-bar-fill'),
  progressText: document.getElementById('progress-text'),
  progressPercent: document.getElementById('progress-percent'),
  
  // Arwah
  inputArwah: document.getElementById('input-arwah'),
  btnClearArwah: document.getElementById('btn-clear-arwah'),
  
  // Card
  itemTitle: document.getElementById('item-title'),
  itemRepeatBadge: document.getElementById('item-repeat-badge'),
  textArabic: document.getElementById('text-arabic'),
  textLatin: document.getElementById('text-latin'),
  textLatinContainer: document.getElementById('text-latin-container'),
  textTranslation: document.getElementById('text-translation'),
  textTranslationContainer: document.getElementById('text-translation-container'),
  
  // Interstitial
  interstitialContainer: document.getElementById('interstitial-container'),
  interstitialArabic: document.getElementById('interstitial-arabic'),
  interstitialLatin: document.getElementById('interstitial-latin'),
  interstitialTranslation: document.getElementById('interstitial-translation'),
  
  // Tasbih
  tasbihContainer: document.getElementById('tasbih-container'),
  btnTasbih: document.getElementById('btn-tasbih'),
  tasbihCurrent: document.getElementById('tasbih-current'),
  tasbihTotal: document.getElementById('tasbih-total'),
  btnResetTasbih: document.getElementById('btn-reset-tasbih'),
  
  // Navigation
  btnPrev: document.getElementById('btn-prev'),
  btnNext: document.getElementById('btn-next'),
  btnQuickTasbih: document.getElementById('btn-quick-tasbih'),
  
  // Drawers
  drawerMenu: document.getElementById('drawer-menu'),
  drawerSettings: document.getElementById('drawer-settings'),
  btnCloseMenu: document.getElementById('btn-close-menu'),
  btnCloseSettings: document.getElementById('btn-close-settings'),
  drawerTocList: document.getElementById('drawer-toc-list'),
  
  // Settings Controls
  themeSelectors: document.querySelectorAll('.theme-selector'),
  sliderArabicSize: document.getElementById('slider-arabic-size'),
  labelArabicSize: document.getElementById('label-arabic-size'),
  toggleLatin: document.getElementById('toggle-latin'),
  toggleTranslation: document.getElementById('toggle-translation'),
  toggleSound: document.getElementById('toggle-sound'),
  toggleVibe: document.getElementById('toggle-vibe'),
  
  // Floating Tasbih
  modalFloatingTasbih: document.getElementById('modal-floating-tasbih'),
  btnCloseFloatingTasbih: document.getElementById('btn-close-floating-tasbih'),
  floatingCount: document.getElementById('floating-count'),
  btnFloatingIncrement: document.getElementById('btn-floating-increment'),
  btnFloatingReset: document.getElementById('btn-floating-reset'),
  selectFloatingTarget: document.getElementById('select-floating-target')
};

// --- SOUND SYNTHESIZER (Web Audio API) ---
function playTick() {
  if (!settings.soundEnabled) return;
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1200, ctx.currentTime); // Sharp high tick
    gain.gain.setValueAtTime(0.04, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.00001, ctx.currentTime + 0.04);
    
    osc.start();
    osc.stop(ctx.currentTime + 0.05);
  } catch (e) {
    console.warn("AudioContext tick sound failed:", e);
  }
}

function playSuccessChime() {
  if (!settings.soundEnabled) return;
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioContext();
    
    // Play a beautiful metallic double chime (gold resonance)
    const playNote = (freq, startTime, duration) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);
      gain.gain.setValueAtTime(0.06, startTime);
      gain.gain.exponentialRampToValueAtTime(0.00001, startTime + duration);
      osc.start(startTime);
      osc.stop(startTime + duration + 0.05);
    };
    
    // C6 then E6 chord notes
    playNote(1046.50, ctx.currentTime, 0.35);
    playNote(1318.51, ctx.currentTime + 0.08, 0.4);
  } catch (e) {
    console.warn("AudioContext success chime failed:", e);
  }
}

// --- HAPTIC FEEDBACK ---
function triggerVibe(pattern) {
  if (!settings.vibeEnabled) return;
  if ('vibrate' in navigator) {
    try {
      navigator.vibrate(pattern);
    } catch (e) {
      console.warn("Vibration failed:", e);
    }
  }
}

// --- INITIALIZE APPLICATION ---
function init() {
  // 1. Flatten Data
  flatItems = [];
  tahlilData.forEach((cat, catIndex) => {
    cat.items.forEach((item, itemIndex) => {
      flatItems.push({
        ...item,
        categoryName: cat.category,
        categoryDesc: cat.desc,
        catIndex: catIndex,
        itemIndex: itemIndex
      });
    });
  });

  // 2. Load Saved Preferences & Sync UI Toggles
  applyTheme(settings.theme);
  
  elements.inputArwah.value = settings.arwahName;
  toggleClearArwahBtn();
  
  elements.sliderArabicSize.value = settings.arabicSize;
  elements.labelArabicSize.textContent = settings.arabicSize + 'px';
  elements.textArabic.style.fontSize = settings.arabicSize + 'px';
  elements.interstitialArabic.style.fontSize = (settings.arabicSize * 0.8) + 'px';
  
  elements.toggleLatin.checked = settings.showLatin;
  toggleElementVisibility(elements.textLatinContainer, settings.showLatin);
  
  elements.toggleTranslation.checked = settings.showTranslation;
  toggleElementVisibility(elements.textTranslationContainer, settings.showTranslation);
  
  elements.toggleSound.checked = settings.soundEnabled;
  elements.toggleVibe.checked = settings.vibeEnabled;

  // 3. Render Table of Contents
  renderTOC();

  // 4. Render Current Step
  renderCurrentStep();

  // 5. Setup Listeners
  setupListeners();
}

// --- RENDER DYNAMIC READING ITEM ---
function renderCurrentStep() {
  const item = flatItems[currentIndex];
  if (!item) return;

  // Reset Tasbih Count for the new page
  tasbihCount = 0;
  elements.btnTasbih.classList.remove('completed');

  // Category Banner
  elements.currentCategory.textContent = item.categoryName;

  // Title & Repeat Badge
  elements.itemTitle.textContent = item.title;
  if (item.repeat > 1) {
    elements.itemRepeatBadge.textContent = `${item.repeat} Kali`;
    elements.itemRepeatBadge.style.display = 'inline-block';
    
    // Set up Tasbih
    elements.tasbihContainer.style.display = 'flex';
    elements.tasbihCurrent.textContent = '0';
    elements.tasbihTotal.textContent = item.repeat;
  } else {
    elements.itemRepeatBadge.style.display = 'none';
    elements.tasbihContainer.style.display = 'none';
  }

  // Set Arabic, Latin, and Translation texts with dynamic Arwah replacement
  let arabic = item.arabic;
  let latin = item.latin;
  let translation = item.translation;

  if (item.isDynamicArwah) {
    const replacement = settings.arwahName.trim() || '... (nama arwah)';
    arabic = arabic.replace(/\[ARWAH\]/g, replacement);
    latin = latin.replace(/\[ARWAH\]/g, replacement);
    translation = translation.replace(/\[ARWAH\]/g, replacement);
  }

  elements.textArabic.innerHTML = arabic.replace(/\n/g, '<br><br>');
  elements.textLatin.innerHTML = latin.replace(/\n/g, '<br><br>');
  elements.textTranslation.innerHTML = translation.replace(/\n/g, '<br><br>');

  // Handle Interstitial (Takbir selingan)
  if (item.interstitial) {
    elements.interstitialArabic.textContent = item.interstitial.arabic;
    elements.interstitialLatin.textContent = item.interstitial.latin;
    elements.interstitialTranslation.textContent = item.interstitial.translation;
    elements.interstitialContainer.style.display = 'flex';
  } else {
    elements.interstitialContainer.style.display = 'none';
  }

  // Navigation Button States
  elements.btnPrev.disabled = currentIndex === 0;
  if (currentIndex === flatItems.length - 1) {
    elements.btnNext.innerHTML = '<span>Selesai</span> <i class="fa-solid fa-circle-check"></i>';
  } else {
    elements.btnNext.innerHTML = '<span>Lanjut</span> <i class="fa-solid fa-chevron-right"></i>';
  }

  // Update Progress Details
  updateProgress();
  
  // Highlight active TOC item
  document.querySelectorAll('.toc-item').forEach(btn => {
    btn.classList.remove('active');
    if (parseInt(btn.dataset.index) === currentIndex) {
      btn.classList.add('active');
      btn.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  });

  // Scroll to top of card content
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// --- UPDATE PROGRESS BAR ---
function updateProgress() {
  const total = flatItems.length;
  const progressPercent = Math.round((currentIndex / (total - 1)) * 100);
  
  elements.progressBarFill.style.width = progressPercent + '%';
  elements.progressText.textContent = `Bagian ${currentIndex + 1} dari ${total}`;
  elements.progressPercent.textContent = progressPercent + '%';
}

// --- RENDER TABLE OF CONTENTS ---
function renderTOC() {
  elements.drawerTocList.innerHTML = '';
  
  let currentCatName = '';
  let categoryBox = null;
  
  flatItems.forEach((item, index) => {
    if (item.categoryName !== currentCatName) {
      currentCatName = item.categoryName;
      
      // Create category container box
      categoryBox = document.createElement('div');
      categoryBox.className = 'toc-category-box';
      
      const title = document.createElement('div');
      title.className = 'toc-category-title';
      title.textContent = currentCatName;
      categoryBox.appendChild(title);
      
      elements.drawerTocList.appendChild(categoryBox);
    }
    
    // Create item button
    const btn = document.createElement('button');
    btn.className = `toc-item ${index === currentIndex ? 'active' : ''}`;
    btn.dataset.index = index;
    
    const label = document.createElement('span');
    label.textContent = item.title;
    btn.appendChild(label);
    
    if (item.repeat > 1) {
      const rBadge = document.createElement('span');
      rBadge.className = 'toc-item-repeat';
      rBadge.textContent = `${item.repeat}x`;
      btn.appendChild(rBadge);
    }
    
    btn.addEventListener('click', () => {
      currentIndex = index;
      renderCurrentStep();
      toggleDrawer(elements.drawerMenu, false);
      triggerVibe(15);
    });
    
    categoryBox.appendChild(btn);
  });
}

// --- EVENT LISTENERS REGISTRATION ---
function setupListeners() {
  // Navigation
  elements.btnPrev.addEventListener('click', () => {
    if (currentIndex > 0) {
      currentIndex--;
      renderCurrentStep();
      triggerVibe(20);
    }
  });

  elements.btnNext.addEventListener('click', () => {
    if (currentIndex < flatItems.length - 1) {
      // Check if they skipped tasbih
      const item = flatItems[currentIndex];
      if (item.repeat > 1 && tasbihCount < item.repeat) {
        triggerVibe([40, 50, 40]);
      } else {
        triggerVibe(20);
      }
      currentIndex++;
      renderCurrentStep();
    } else {
      // Completed last page
      playSuccessChime();
      triggerVibe([100, 50, 100, 50, 200]);
      alert("Alhamdulillah, pembacaan Tahlil telah selesai. Semoga amal ibadah kita diterima oleh Allah SWT.");
      currentIndex = 0;
      renderCurrentStep();
    }
  });

  // Drawers Toggle
  elements.btnMenu.addEventListener('click', () => toggleDrawer(elements.drawerMenu, true));
  elements.btnCloseMenu.addEventListener('click', () => toggleDrawer(elements.drawerMenu, false));
  elements.drawerMenu.querySelector('.drawer-overlay').addEventListener('click', () => toggleDrawer(elements.drawerMenu, false));
  
  elements.btnSettings.addEventListener('click', () => toggleDrawer(elements.drawerSettings, true));
  elements.btnCloseSettings.addEventListener('click', () => toggleDrawer(elements.drawerSettings, false));
  elements.drawerSettings.querySelector('.drawer-overlay').addEventListener('click', () => toggleDrawer(elements.drawerSettings, false));

  // Dynamic Arwah input
  elements.inputArwah.addEventListener('input', (e) => {
    const val = e.target.value;
    settings.arwahName = val;
    localStorage.setItem('tahlil-arwahName', val);
    toggleClearArwahBtn();
    
    // Refresh texts immediately on input
    const item = flatItems[currentIndex];
    if (item.isDynamicArwah) {
      const replacement = val.trim() || '... (nama arwah)';
      let arabic = item.arabic.replace(/\[ARWAH\]/g, replacement);
      let latin = item.latin.replace(/\[ARWAH\]/g, replacement);
      let translation = item.translation.replace(/\[ARWAH\]/g, replacement);
      
      elements.textArabic.innerHTML = arabic.replace(/\n/g, '<br><br>');
      elements.textLatin.innerHTML = latin.replace(/\n/g, '<br><br>');
      elements.textTranslation.innerHTML = translation.replace(/\n/g, '<br><br>');
    }
  });

  elements.btnClearArwah.addEventListener('click', () => {
    elements.inputArwah.value = '';
    settings.arwahName = '';
    localStorage.removeItem('tahlil-arwahName');
    toggleClearArwahBtn();
    
    // Refresh reading view
    renderCurrentStep();
    triggerVibe(15);
  });

  // Interactive Tasbih Counter
  elements.btnTasbih.addEventListener('click', () => {
    const target = flatItems[currentIndex].repeat;
    if (tasbihCount < target) {
      tasbihCount++;
      elements.tasbihCurrent.textContent = tasbihCount;
      
      if (tasbihCount === target) {
        // Complete
        elements.btnTasbih.classList.add('completed');
        playSuccessChime();
        triggerVibe([40, 30, 40, 30, 100]);
      } else {
        // Normal click
        playTick();
        triggerVibe(35);
      }
    } else {
      // Completed, reset count
      tasbihCount = 1;
      elements.btnTasbih.classList.remove('completed');
      elements.tasbihCurrent.textContent = tasbihCount;
      playTick();
      triggerVibe(35);
    }
  });

  elements.btnResetTasbih.addEventListener('click', () => {
    tasbihCount = 0;
    elements.tasbihCurrent.textContent = '0';
    elements.btnTasbih.classList.remove('completed');
    triggerVibe(15);
  });

  // --- SETTINGS LISTENERS ---
  // Themes
  elements.themeSelectors.forEach(btn => {
    btn.addEventListener('click', () => {
      elements.themeSelectors.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      const theme = btn.dataset.theme;
      applyTheme(theme);
      settings.theme = theme;
      localStorage.setItem('tahlil-theme', theme);
      triggerVibe(15);
    });
  });

  // Arabic Font size range
  elements.sliderArabicSize.addEventListener('input', (e) => {
    const val = parseInt(e.target.value);
    settings.arabicSize = val;
    localStorage.setItem('tahlil-arabicSize', val);
    
    elements.labelArabicSize.textContent = val + 'px';
    elements.textArabic.style.fontSize = val + 'px';
    elements.interstitialArabic.style.fontSize = (val * 0.8) + 'px';
  });

  // Toggles
  elements.toggleLatin.addEventListener('change', (e) => {
    const checked = e.target.checked;
    settings.showLatin = checked;
    localStorage.setItem('tahlil-showLatin', checked);
    toggleElementVisibility(elements.textLatinContainer, checked);
    triggerVibe(15);
  });

  elements.toggleTranslation.addEventListener('change', (e) => {
    const checked = e.target.checked;
    settings.showTranslation = checked;
    localStorage.setItem('tahlil-showTranslation', checked);
    toggleElementVisibility(elements.textTranslationContainer, checked);
    triggerVibe(15);
  });

  elements.toggleSound.addEventListener('change', (e) => {
    settings.soundEnabled = e.target.checked;
    localStorage.setItem('tahlil-soundEnabled', e.target.checked);
    triggerVibe(15);
  });

  elements.toggleVibe.addEventListener('change', (e) => {
    settings.vibeEnabled = e.target.checked;
    localStorage.setItem('tahlil-vibeEnabled', e.target.checked);
    triggerVibe(15);
  });

  // --- FLOATING TASBIH MODAL LISTENERS ---
  elements.btnQuickTasbih.addEventListener('click', () => {
    elements.modalFloatingTasbih.classList.remove('hidden');
    triggerVibe(20);
  });

  elements.btnCloseFloatingTasbih.addEventListener('click', () => {
    elements.modalFloatingTasbih.classList.add('hidden');
    triggerVibe(15);
  });
  
  elements.modalFloatingTasbih.querySelector('.modal-overlay').addEventListener('click', () => {
    elements.modalFloatingTasbih.classList.add('hidden');
  });

  // Floating counter increment
  elements.btnFloatingIncrement.addEventListener('click', () => {
    floatingCount++;
    elements.floatingCount.textContent = floatingCount;
    
    const target = elements.selectFloatingTarget.value;
    if (target !== 'unlimited') {
      const targetNum = parseInt(target);
      if (floatingCount === targetNum) {
        playSuccessChime();
        triggerVibe([50, 40, 50, 40, 200]);
        elements.floatingCount.style.color = 'var(--primary)';
      } else if (floatingCount > targetNum) {
        floatingCount = 1;
        elements.floatingCount.textContent = floatingCount;
        elements.floatingCount.style.color = 'var(--accent-gold)';
        playTick();
        triggerVibe(35);
      } else {
        playTick();
        triggerVibe(35);
      }
    } else {
      playTick();
      triggerVibe(35);
    }
  });

  // Floating counter reset
  elements.btnFloatingReset.addEventListener('click', () => {
    floatingCount = 0;
    elements.floatingCount.textContent = '0';
    elements.floatingCount.style.color = 'var(--accent-gold)';
    triggerVibe(15);
  });

  elements.selectFloatingTarget.addEventListener('change', () => {
    floatingCount = 0;
    elements.floatingCount.textContent = '0';
    elements.floatingCount.style.color = 'var(--accent-gold)';
    triggerVibe(15);
  });
}

// --- UTILITY METHODS ---
function toggleDrawer(drawerElement, state) {
  if (state) {
    drawerElement.classList.add('active');
  } else {
    drawerElement.classList.remove('active');
  }
}

function toggleElementVisibility(element, isVisible) {
  element.style.display = isVisible ? 'block' : 'none';
}

function toggleClearArwahBtn() {
  elements.btnClearArwah.style.display = settings.arwahName ? 'block' : 'none';
}

function applyTheme(themeName) {
  elements.body.className = ''; // Reset body classes
  elements.body.classList.add(themeName);
  
  // Sync checkbox UI active state in settings panel
  elements.themeSelectors.forEach(btn => {
    if (btn.dataset.theme === themeName) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });
}

// Start application
document.addEventListener('DOMContentLoaded', init);
