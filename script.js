// =========================================================
// 1. WORKSPACE MODE POPUP & STEP-BY-STEP MOBILE BACK SYSTEM
// =========================================================
const modeModal = document.getElementById('modeModal');
const currentModeLabel = document.getElementById('currentModeLabel');
const editorPane = document.getElementById('editorPane');
const previewPane = document.getElementById('previewPane');
const tabEditBtn = document.getElementById('tabEditBtn');
const tabPreviewBtn = document.getElementById('tabPreviewBtn');

let activeMobileTab = 'edit';
let currentMode = 'windows';

// Step 0: Set initial history state when page opens (Modal screen)
window.addEventListener('DOMContentLoaded', () => {
  history.replaceState({ step: 'modal' }, '', '#select-mode');
});

function selectWorkspaceMode(mode, fromPopState = false) {
  currentMode = mode;
  document.body.classList.remove('mode-mobile', 'mode-windows');
  document.body.classList.add(`mode-${mode}`);

  if (mode === 'mobile') {
    currentModeLabel.textContent = '📱 Mobile View';
    switchMobileTab('edit', true); // Open edit tab without duplicate history entry
  } else {
    currentModeLabel.textContent = '💻 Windows View';
  }

  modeModal.classList.add('hidden');
  autoScalePreviewForMobile();

  // Step 1: Push workspace entry so mobile back button returns to popup
  if (!fromPopState) {
    history.pushState({ step: 'workspace', mode: mode, tab: 'edit' }, '', `#${mode}-edit`);
  }
}

function openModeModal(fromPopState = false) {
  modeModal.classList.remove('hidden');
  if (!fromPopState) {
    history.pushState({ step: 'modal' }, '', '#select-mode');
  }
}

function switchMobileTab(tab, skipHistory = false) {
  activeMobileTab = tab;
  if (tab === 'edit') {
    editorPane.classList.add('active-pane');
    previewPane.classList.remove('active-pane');
    tabEditBtn.classList.add('active');
    tabPreviewBtn.classList.remove('active');
  } else {
    previewPane.classList.add('active-pane');
    editorPane.classList.remove('active-pane');
    tabPreviewBtn.classList.add('active');
    tabEditBtn.classList.remove('active');
    autoScalePreviewForMobile();

    // Step 2: Push preview entry so mobile back button returns to Edit tab first
    if (!skipHistory && currentMode === 'mobile') {
      history.pushState({ step: 'workspace', mode: 'mobile', tab: 'preview' }, '', '#mobile-preview');
    }
  }
}

function toggleMobileQuickView() {
  if (activeMobileTab === 'edit') {
    switchMobileTab('preview');
  } else {
    if (history.state && history.state.tab === 'preview') {
      history.back();
    } else {
      switchMobileTab('edit');
    }
  }
}

// Listen to Mobile Back Button / Gesture Back step-by-step
window.addEventListener('popstate', (event) => {
  const state = event.state;

  // Back to Step 0: Show Mode Selection Popup
  if (!state || state.step === 'modal') {
    modeModal.classList.remove('hidden');
    return;
  }

  // Back to Step 1 / Step 2: Restore Workspace Mode & Active Tab
  if (state.step === 'workspace') {
    modeModal.classList.add('hidden');
    document.body.classList.remove('mode-mobile', 'mode-windows');
    document.body.classList.add(`mode-${state.mode}`);
    currentMode = state.mode;

    if (state.mode === 'mobile') {
      currentModeLabel.textContent = '📱 Mobile View';
      switchMobileTab(state.tab || 'edit', true);
    } else {
      currentModeLabel.textContent = '💻 Windows View';
    }
    autoScalePreviewForMobile();
  }
});

// =========================================================
// 2. DEFAULT LOGO ('GM Logo.png'), UPLOAD & SIZE SLIDER
// =========================================================
const DEFAULT_LOGO_PATH = 'GM Logo.png';
const sheetLogoImg = document.getElementById('sheetLogoImg');
const logoUploadInput = document.getElementById('logoUploadInput');
const logoSizeRange = document.getElementById('logoSizeRange');
const logoSizeValue = document.getElementById('logoSizeValue');

function handleLogoFallback(imgElement) {
  if (imgElement.dataset.fallbackApplied === 'true') return;
  imgElement.dataset.fallbackApplied = 'true';
  const fallbackSvg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 220">
      <circle cx="110" cy="110" r="102" fill="#ffffff" stroke="#0c2340" stroke-width="4"/>
      <circle cx="110" cy="110" r="76" fill="#0c2340"/>
      <circle cx="110" cy="110" r="24" fill="#ffffff"/>
      <text x="110" y="30" text-anchor="middle" fill="#b91c1c" font-size="11" font-weight="bold" font-family="Arial">GANGADHAR MEHER UNIVERSITY</text>
      <text x="110" y="200" text-anchor="middle" fill="#b91c1c" font-size="10" font-weight="bold" font-family="Arial">SAMBALPUR, ODISHA</text>
    </svg>`;
  imgElement.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(fallbackSvg);
}

logoUploadInput.addEventListener('change', function (e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function (event) {
    sheetLogoImg.dataset.fallbackApplied = 'false';
    sheetLogoImg.src = event.target.result;
  };
  reader.readAsDataURL(file);
});

function resetDefaultLogo() {
  sheetLogoImg.dataset.fallbackApplied = 'false';
  sheetLogoImg.src = DEFAULT_LOGO_PATH;
  logoUploadInput.value = '';
  logoSizeRange.value = 115;
  updateLogoSize(115);
}

function updateLogoSize(sizePx) {
  document.documentElement.style.setProperty('--logo-size', `${sizePx}px`);
  logoSizeValue.textContent = `${sizePx} px`;
}

logoSizeRange.addEventListener('input', function () {
  updateLogoSize(this.value);
});

// =========================================================
// 3. BOX COLOR & OUTLINE CUSTOMIZATION
// =========================================================
const primaryColorInput = document.getElementById('primaryColorInput');
const accentColorInput = document.getElementById('accentColorInput');
const boxBgColorInput = document.getElementById('boxBgColorInput');

function updateThemeColors(primary, accent, boxBg) {
  document.documentElement.style.setProperty('--sheet-primary', primary);
  document.documentElement.style.setProperty('--sheet-text-dark', primary);
  document.documentElement.style.setProperty('--sheet-accent', accent);
  document.documentElement.style.setProperty('--sheet-box-bg', boxBg);

  primaryColorInput.value = primary;
  accentColorInput.value = accent;
  boxBgColorInput.value = boxBg;
}

function applyPreset(primary, accent, boxBg, btnEl) {
  updateThemeColors(primary, accent, boxBg);
  document.querySelectorAll('.preset-chip').forEach(chip => chip.classList.remove('active'));
  if (btnEl) btnEl.classList.add('active');
}

primaryColorInput.addEventListener('input', () => {
  updateThemeColors(primaryColorInput.value, accentColorInput.value, boxBgColorInput.value);
});
accentColorInput.addEventListener('input', () => {
  updateThemeColors(primaryColorInput.value, accentColorInput.value, boxBgColorInput.value);
});
boxBgColorInput.addEventListener('input', () => {
  updateThemeColors(primaryColorInput.value, accentColorInput.value, boxBgColorInput.value);
});

// =========================================================
// 4. LIVE TEXT BINDING (INPUTS -> A4 COVER SHEET)
// =========================================================
const textBindings = [
  ['inputSchool', 'outSchool'],
  ['inputPaper', 'outPaper'],
  ['inputTopic', 'outTopic'],
  ['inputSubtopic', 'outSubtopic'],
  ['inputStudentName', 'outStudentName'],
  ['inputRollNo', 'outRollNo'],
  ['inputProgramme', 'outProgramme'],
  ['inputSemester', 'outSemester'],
  ['inputFacultyName', 'outFacultyName'],
  ['inputDesignation', 'outDesignation'],
  ['inputDepartment', 'outDepartment'],
  ['inputUniversitySub', 'outUniversitySub'],
  ['inputSession', 'outSession']
];

textBindings.forEach(([inputId, outputId]) => {
  const inputEl = document.getElementById(inputId);
  const outputEl = document.getElementById(outputId);
  if (inputEl && outputEl) {
    inputEl.addEventListener('input', () => {
      outputEl.textContent = inputEl.value;
    });
  }
});

// =========================================================
// 5. RESPONSIVE A4 PREVIEW SCALING, CLEAN PRINT & EXACT PDF
// =========================================================
function autoScalePreviewForMobile() {
  const sheet = document.getElementById('a4CoverSheet');
  const wrapper = document.getElementById('a4ScrollWrapper');
  if (!sheet || !wrapper) return;

  const availableWidth = wrapper.clientWidth - 16;
  const sheetWidthPx = 794; // 210mm at 96dpi

  if (availableWidth < sheetWidthPx && availableWidth > 200) {
    const scale = availableWidth / sheetWidthPx;
    sheet.style.transform = `scale(${scale})`;
    sheet.style.transformOrigin = 'top center';
    wrapper.style.height = `${1123 * scale + 20}px`;
  } else {
    sheet.style.transform = 'none';
    wrapper.style.height = 'auto';
  }
}

window.addEventListener('resize', autoScalePreviewForMobile);

// Clean Print Function (Resets transform before opening print dialog)
function printA4Sheet() {
  const sheet = document.getElementById('a4CoverSheet');
  const prevTransform = sheet.style.transform;
  sheet.style.transform = 'none';

  setTimeout(() => {
    window.print();
    sheet.style.transform = prevTransform;
  }, 100);
}

// Exact 1:1 A4 PDF Export via Off-screen Unscaled Clone
async function downloadA4PDF() {
  const originalSheet = document.getElementById('a4CoverSheet');
  const studentName = (document.getElementById('inputStudentName').value || 'GMU_Student')
    .trim()
    .replace(/\s+/g, '_');

  const topBtn = document.getElementById('topDownloadBtn');
  const mobBtn = document.getElementById('mobDownloadBtn');
  if (topBtn) {
    topBtn.disabled = true;
    topBtn.textContent = '⏳ Generating A4 PDF...';
  }
  if (mobBtn) {
    mobBtn.disabled = true;
    mobBtn.textContent = '⏳ Generating...';
  }

  // Create an unscaled off-screen container at exact 794px x 1122px (A4 at 96 DPI)
  const sandbox = document.createElement('div');
  sandbox.style.position = 'fixed';
  sandbox.style.left = '-10000px';
  sandbox.style.top = '0';
  sandbox.style.width = '794px';
  sandbox.style.height = '1122px';
  sandbox.style.overflow = 'hidden';
  sandbox.style.background = '#ffffff';
  sandbox.style.zIndex = '-1';

  const clonedSheet = originalSheet.cloneNode(true);
  clonedSheet.style.transform = 'none';
  clonedSheet.style.width = '794px';
  clonedSheet.style.height = '1122px';
  clonedSheet.style.minWidth = '794px';
  clonedSheet.style.minHeight = '1122px';
  clonedSheet.style.maxWidth = '794px';
  clonedSheet.style.maxHeight = '1122px';
  clonedSheet.style.margin = '0';
  clonedSheet.style.boxShadow = 'none';

  sandbox.appendChild(clonedSheet);
  document.body.appendChild(sandbox);

  const opt = {
    margin: 0,
    filename: `${studentName}_GMU_Assignment_Cover.pdf`,
    image: { type: 'jpeg', quality: 0.99 },
    html2canvas: {
      scale: 2,
      useCORS: true,
      width: 794,
      height: 1122,
      windowWidth: 794,
      windowHeight: 1122,
      scrollX: 0,
      scrollY: 0
    },
    jsPDF: { unit: 'px', format: [794, 1122], orientation: 'portrait' }
  };

  try {
    await html2pdf().set(opt).from(clonedSheet).save();
  } catch (err) {
    console.error('PDF Export Error:', err);
    alert('PDF export failed. Please try the Print A4 button and choose "Save as PDF".');
  } finally {
    document.body.removeChild(sandbox);
    if (topBtn) {
      topBtn.disabled = false;
      topBtn.textContent = '⬇ Download A4 PDF';
    }
    if (mobBtn) {
      mobBtn.disabled = false;
      mobBtn.textContent = '⬇ Save A4 PDF';
    }
  }
}
