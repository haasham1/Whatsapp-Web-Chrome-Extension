console.log('🔥 CONTENT SCRIPT LOADED - WhatsApp Web Chat Extractor');
const FEATURES = {
  floatingIcon: false, // disable blue floating UI for now
  floatingPrivacyModal: false
};
if (!window.location.href.includes('web.whatsapp.com')) {
  console.log('❌ Not on WhatsApp Web, exiting');
} else {
  console.log('✅ On WhatsApp Web, initializing...');
  console.log('📍 Current URL:', window.location.href);


  if (document.readyState === 'loading') {
    console.log('⏳ Document still loading, waiting for DOMContentLoaded...');
    document.addEventListener('DOMContentLoaded', initialize);
  } else {
    console.log('✅ Document ready, initializing immediately...');
    initialize();
  }
}

function initialize() {
  console.log('🚀 WhatsApp Web Chat Extractor initialized');

  // Signal that content script is ready
  window.whatsappExtractorReady = true;

  // Wait for WhatsApp to load
  const checkWhatsAppReady = setInterval(() => {
    const chatList = document.querySelector('[data-testid="chat-list"]');
    const sidePane = document.querySelector('#pane-side');
    const mainDiv = document.querySelector('div[data-tab="1"]');

    console.log('🔍 Checking WhatsApp elements:', {
      chatList: !!chatList,
      sidePane: !!sidePane,
      mainDiv: !!mainDiv
    });

    if (chatList || sidePane || mainDiv) {
      console.log('✅ WhatsApp interface detected!');
      clearInterval(checkWhatsAppReady);
      window.whatsappInterfaceReady = true;

      // Test IndexedDB access immediately
      testIndexedDBAccess();

      // Floating UI disabled via feature flag
      if (FEATURES.floatingIcon) {
      addSidebarIcon();
      }
    }
  }, 1000);

  // Stop checking after 30 seconds
  setTimeout(() => {
    clearInterval(checkWhatsAppReady);
    if (!window.whatsappInterfaceReady) {
      console.log('❌ WhatsApp interface not detected within 30 seconds');
    }
  }, 30000);
}

// Function to add sidebar extension icon
function addSidebarIcon() {
  console.log('🎨 Adding sidebar extension icon...');

  // Check if icon already exists
  if (document.getElementById('whatsapp-extractor-sidebar-icon')) {
    console.log('✅ Sidebar icon already exists');
    return;
  }

  // Clear any stale data when icon is added (page refresh/reload)
  console.log('🔄 Clearing stale extraction data...');
  localStorage.removeItem('whatsapp-extractor-contacts-cache');
  localStorage.removeItem('whatsapp-extractor-groups-cache');
  localStorage.removeItem('whatsapp-extractor-messages-cache');

  // Find WhatsApp sidebar
  const sidebar = document.querySelector('#pane-side') ||
                 document.querySelector('[data-testid="sidebar"]') ||
                 document.querySelector('div[data-tab="1"]');

  if (!sidebar) {
    console.log('❌ Could not find WhatsApp sidebar');
    return;
  }

  // Create floating extension icon
  const extensionIcon = document.createElement('div');
  extensionIcon.id = 'whatsapp-extractor-sidebar-icon';
  extensionIcon.innerHTML = `
    <div class="extractor-floating-icon">
      <div class="extractor-icon-container">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.465 3.516" fill="currentColor"/>
        </svg>
        <div class="extractor-pulse"></div>
      </div>
      <div class="extractor-tooltip">WhatsApp Extractor</div>
    </div>
  `;

  // Add CSS styles
  const styles = document.createElement('style');
  styles.textContent = `
    .extractor-floating-icon {
      position: fixed;
      top: 120px;
      left: 20px;
      z-index: 9999;
      user-select: none;
      pointer-events: auto;
    }

    .extractor-icon-container {
      width: 56px;
      height: 56px;
      background: linear-gradient(135deg, #25D366 0%, #128C7E 100%);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      box-shadow: 0 4px 20px rgba(37, 211, 102, 0.3);
      transition: all 0.3s ease;
      position: relative;
      overflow: hidden;
    }

    .extractor-icon-container:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 30px rgba(37, 211, 102, 0.4);
    }

    .extractor-icon-container:active {
      transform: translateY(0);
    }

    .extractor-icon-container.dragging {
      transform: scale(1.1);
      box-shadow: 0 8px 30px rgba(37, 211, 102, 0.5);
      cursor: grabbing;
      z-index: 10001;
    }

    .extractor-icon-container {
      cursor: grab;
    }

    .extractor-pulse {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.3);
      animation: extractorPulse 2s infinite;
      pointer-events: none;
    }

    @keyframes extractorPulse {
      0% {
        transform: scale(1);
        opacity: 1;
      }
      100% {
        transform: scale(1.4);
        opacity: 0;
      }
    }

    .extractor-tooltip {
      position: absolute;
      left: 70px;
      top: 50%;
      transform: translateY(-50%);
      background: rgba(0, 0, 0, 0.8);
      color: white;
      padding: 8px 12px;
      border-radius: 6px;
      font-size: 14px;
      font-weight: 500;
      white-space: nowrap;
      opacity: 0;
      visibility: hidden;
      transition: all 0.3s ease;
      pointer-events: none;
    }

    .extractor-tooltip::before {
      content: '';
      position: absolute;
      left: -5px;
      top: 50%;
      transform: translateY(-50%);
      border: 5px solid transparent;
      border-right-color: rgba(0, 0, 0, 0.8);
    }

    .extractor-floating-icon:hover .extractor-tooltip {
      opacity: 1;
      visibility: visible;
    }

    @media (max-width: 768px) {
      .extractor-floating-icon {
        top: 80px;
        left: 10px;
      }

      .extractor-icon-container {
        width: 48px;
        height: 48px;
      }

      .extractor-tooltip {
        display: none;
      }
    }
  `;

  // Add styles to head
  document.head.appendChild(styles);

  // Add icon to body (not sidebar to avoid WhatsApp's layout changes)
  document.body.appendChild(extensionIcon);

  // Add drag functionality
  let isDragging = false;
  let dragOffset = { x: 0, y: 0 };
  let iconPosition = { x: 20, y: 120 };

  // Load saved position from localStorage
  const savedPosition = localStorage.getItem('whatsapp-extractor-icon-position');
  if (savedPosition) {
    iconPosition = JSON.parse(savedPosition);
    const iconElement = extensionIcon.querySelector('.extractor-floating-icon');
    iconElement.style.left = iconPosition.x + 'px';
    iconElement.style.top = iconPosition.y + 'px';
  }

  const iconElement = extensionIcon.querySelector('.extractor-floating-icon');
  const iconContainer = extensionIcon.querySelector('.extractor-icon-container');

  // Mouse down - start dragging
  iconElement.addEventListener('mousedown', function(e) {
    e.preventDefault();
    e.stopPropagation();
    isDragging = true;

    const rect = iconElement.getBoundingClientRect();
    dragOffset.x = e.clientX - rect.left;
    dragOffset.y = e.clientY - rect.top;

    // Add dragging class for visual feedback
    iconContainer.classList.add('dragging');
    document.body.style.userSelect = 'none';

    console.log('🎯 Started dragging icon');
  });

  // Mouse move - drag the icon
  document.addEventListener('mousemove', function(e) {
    if (!isDragging) return;

    e.preventDefault();
    e.stopPropagation();

    // Calculate new position
    let newX = e.clientX - dragOffset.x;
    let newY = e.clientY - dragOffset.y;

    // Constrain to viewport
    const maxX = window.innerWidth - 56;
    const maxY = window.innerHeight - 56;

    newX = Math.max(0, Math.min(newX, maxX));
    newY = Math.max(0, Math.min(newY, maxY));

    // Update position
    iconElement.style.left = newX + 'px';
    iconElement.style.top = newY + 'px';

    iconPosition.x = newX;
    iconPosition.y = newY;
  });

  // Mouse up - stop dragging
  document.addEventListener('mouseup', function(e) {
    if (!isDragging) return;

    isDragging = false;
    iconContainer.classList.remove('dragging');
    document.body.style.userSelect = '';

    // Save position to localStorage
    localStorage.setItem('whatsapp-extractor-icon-position', JSON.stringify(iconPosition));

    console.log('🎯 Stopped dragging icon at:', iconPosition);

    // Check if this was a click (minimal movement)
    const rect = iconElement.getBoundingClientRect();
    const clickThreshold = 5;
    const moveDistance = Math.sqrt(
      Math.pow(e.clientX - (rect.left + dragOffset.x), 2) +
      Math.pow(e.clientY - (rect.top + dragOffset.y), 2)
    );

    if (moveDistance < clickThreshold) {
      console.log('🎯 Icon clicked - opening quick extractor');
      showQuickExtractor();
    }
  });

  // Touch events for mobile
  iconElement.addEventListener('touchstart', function(e) {
    e.preventDefault();
    e.stopPropagation();
    const touch = e.touches[0];
    isDragging = true;

    const rect = iconElement.getBoundingClientRect();
    dragOffset.x = touch.clientX - rect.left;
    dragOffset.y = touch.clientY - rect.top;

    iconContainer.classList.add('dragging');
  });

  document.addEventListener('touchmove', function(e) {
    if (!isDragging) return;

    e.preventDefault();
    e.stopPropagation();
    const touch = e.touches[0];

    let newX = touch.clientX - dragOffset.x;
    let newY = touch.clientY - dragOffset.y;

    const maxX = window.innerWidth - 56;
    const maxY = window.innerHeight - 56;

    newX = Math.max(0, Math.min(newX, maxX));
    newY = Math.max(0, Math.min(newY, maxY));

    iconElement.style.left = newX + 'px';
    iconElement.style.top = newY + 'px';

    iconPosition.x = newX;
    iconPosition.y = newY;
  });

  document.addEventListener('touchend', function(e) {
    if (!isDragging) return;

    isDragging = false;
    iconContainer.classList.remove('dragging');

    localStorage.setItem('whatsapp-extractor-icon-position', JSON.stringify(iconPosition));

    // Handle tap vs drag
    const touch = e.changedTouches[0];
    const rect = iconElement.getBoundingClientRect();
    const moveDistance = Math.sqrt(
      Math.pow(touch.clientX - (rect.left + dragOffset.x), 2) +
      Math.pow(touch.clientY - (rect.top + dragOffset.y), 2)
    );

    if (moveDistance < 10) {
      showQuickExtractor();
    }
  });

  console.log('✅ Sidebar extension icon added successfully with drag functionality');
}

// Function to show floating privacy modal
function showFloatingPrivacyModal() {
  if (!FEATURES.floatingPrivacyModal) return;
  // Check if modal already exists
  if (document.getElementById('floating-privacy-modal')) {
    document.getElementById('floating-privacy-modal').style.display = 'flex';
    return;
  }

  // Create floating privacy modal (similar to popup but for content script)
  const floatingPrivacyModal = document.createElement('div');
  floatingPrivacyModal.id = 'floating-privacy-modal';
  floatingPrivacyModal.innerHTML = `
    <div class="floating-privacy-overlay">
      <div class="floating-privacy-content">
        <div class="floating-privacy-header">
          <h3>Privacy Settings</h3>
          <button class="floating-privacy-close">&times;</button>
        </div>
        <div class="floating-privacy-body">
          <p class="floating-privacy-description">Blur sensitive information on WhatsApp Web</p>

          <div class="floating-privacy-options">
            <div class="floating-privacy-option">
              <label class="floating-privacy-toggle">
                <input type="checkbox" id="floating-blur-contact-name">
                <span class="floating-privacy-slider"></span>
              </label>
              <div class="floating-privacy-option-info">
                <h4>Blur Contact Names</h4>
                <p>Hide contact names in chat list</p>
              </div>
            </div>

            <div class="floating-privacy-option">
              <label class="floating-privacy-toggle">
                <input type="checkbox" id="floating-blur-contact-photo">
                <span class="floating-privacy-slider"></span>
              </label>
              <div class="floating-privacy-option-info">
                <h4>Blur Contact Photos</h4>
                <p>Hide profile pictures</p>
              </div>
            </div>

            <div class="floating-privacy-option">
              <label class="floating-privacy-toggle">
                <input type="checkbox" id="floating-blur-recent-message">
                <span class="floating-privacy-slider"></span>
              </label>
              <div class="floating-privacy-option-info">
                <h4>Blur Recent Messages</h4>
                <p>Hide message previews</p>
              </div>
            </div>

            <div class="floating-privacy-option">
              <label class="floating-privacy-toggle">
                <input type="checkbox" id="floating-blur-left-side">
                <span class="floating-privacy-slider"></span>
              </label>
              <div class="floating-privacy-option-info">
                <h4>Blur Entire Left Side</h4>
                <p>Hide complete chat list</p>
              </div>
            </div>

            <div class="floating-privacy-option">
              <label class="floating-privacy-toggle">
                <input type="checkbox" id="floating-blur-conversation">
                <span class="floating-privacy-slider"></span>
              </label>
              <div class="floating-privacy-option-info">
                <h4>Blur Conversation View</h4>
                <p>Hide chat conversation area</p>
              </div>
            </div>
          </div>

          <div class="floating-privacy-actions">
            <button class="floating-privacy-btn-apply">Apply</button>
            <button class="floating-privacy-btn-reset">Reset</button>
          </div>
        </div>
      </div>
    </div>
  `;

  // Add floating privacy modal styles
  const floatingPrivacyStyles = document.createElement('style');
  floatingPrivacyStyles.textContent = `
    .floating-privacy-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.6);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 10002;
      backdrop-filter: blur(5px);
    }

    .floating-privacy-content {
      background: white;
      border-radius: 16px;
      width: 420px;
      max-width: 95vw;
      max-height: 90vh;
      overflow-y: auto;
      box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
    }

    .floating-privacy-header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 16px 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-radius: 16px 16px 0 0;
    }

    .floating-privacy-header h3 {
      margin: 0;
      font-size: 16px;
      font-weight: 600;
    }

    .floating-privacy-close {
      background: none;
      border: none;
      color: white;
      font-size: 20px;
      cursor: pointer;
      padding: 0;
      width: 28px;
      height: 28px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 50%;
      transition: background 0.2s ease;
    }

    .floating-privacy-close:hover {
      background: rgba(255, 255, 255, 0.2);
    }

    .floating-privacy-body {
      padding: 20px;
    }

    .floating-privacy-description {
      color: #666;
      margin-bottom: 20px;
      font-size: 13px;
      line-height: 1.4;
    }

    .floating-privacy-options {
      display: flex;
      flex-direction: column;
      gap: 16px;
      margin-bottom: 20px;
    }

    .floating-privacy-option {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px;
      border: 2px solid #f0f0f0;
      border-radius: 10px;
      transition: all 0.2s ease;
    }

    .floating-privacy-option:hover {
      border-color: #667eea;
      background: rgba(102, 126, 234, 0.05);
    }

    .floating-privacy-toggle {
      position: relative;
      display: inline-block;
      width: 44px;
      height: 24px;
      flex-shrink: 0;
    }

    .floating-privacy-toggle input {
      opacity: 0;
      width: 0;
      height: 0;
    }

    .floating-privacy-slider {
      position: absolute;
      cursor: pointer;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background-color: #ccc;
      transition: 0.3s;
      border-radius: 24px;
    }

    .floating-privacy-slider:before {
      position: absolute;
      content: "";
      height: 18px;
      width: 18px;
      left: 3px;
      bottom: 3px;
      background-color: white;
      transition: 0.3s;
      border-radius: 50%;
    }

    input:checked + .floating-privacy-slider {
      background-color: #667eea;
    }

    input:checked + .floating-privacy-slider:before {
      transform: translateX(20px);
    }

    .floating-privacy-option-info h4 {
      margin: 0 0 2px 0;
      font-size: 14px;
      font-weight: 600;
      color: #333;
    }

    .floating-privacy-option-info p {
      margin: 0;
      font-size: 12px;
      color: #666;
      line-height: 1.3;
    }

    .floating-privacy-actions {
      display: flex;
      gap: 10px;
      justify-content: flex-end;
    }

    .floating-privacy-btn-apply, .floating-privacy-btn-reset {
      padding: 10px 20px;
      border: none;
      border-radius: 8px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s ease;
      font-size: 14px;
    }

    .floating-privacy-btn-apply {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
    }

    .floating-privacy-btn-apply:hover {
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
    }

    .floating-privacy-btn-reset {
      background: #f5f5f5;
      color: #666;
    }

    .floating-privacy-btn-reset:hover {
      background: #e0e0e0;
    }
  `;

  document.head.appendChild(floatingPrivacyStyles);
  document.body.appendChild(floatingPrivacyModal);

  // Load saved settings
  loadFloatingPrivacySettings();

  // Add event listeners
  floatingPrivacyModal.querySelector('.floating-privacy-close').addEventListener('click', () => {
    floatingPrivacyModal.style.display = 'none';
  });

  floatingPrivacyModal.querySelector('.floating-privacy-overlay').addEventListener('click', (e) => {
    if (e.target === floatingPrivacyModal.querySelector('.floating-privacy-overlay')) {
      floatingPrivacyModal.style.display = 'none';
    }
  });

  floatingPrivacyModal.querySelector('.floating-privacy-btn-apply').addEventListener('click', function() {
  const settings = {
    blurContactName: document.getElementById('floating-blur-contact-name').checked,
    blurContactPhoto: document.getElementById('floating-blur-contact-photo').checked,
    blurRecentMessage: document.getElementById('floating-blur-recent-message').checked,
    blurLeftSide: document.getElementById('floating-blur-left-side').checked,
    blurConversation: document.getElementById('floating-blur-conversation').checked
  };

  // Save to localStorage
  localStorage.setItem('whatsapp-privacy-settings', JSON.stringify(settings));

  // Apply blur effects immediately
  applyPrivacyBlurEffects(settings);

  document.getElementById('floating-privacy-modal').style.display = 'none';
  console.log('🔒 Privacy settings applied:', settings);
  });
  floatingPrivacyModal.querySelector('.floating-privacy-btn-reset').addEventListener('click', function() {
    document.getElementById('floating-blur-contact-name').checked = false;
    document.getElementById('floating-blur-contact-photo').checked = false;
    document.getElementById('floating-blur-recent-message').checked = false;
    document.getElementById('floating-blur-left-side').checked = false;
    document.getElementById('floating-blur-conversation').checked = false;

    // Clear from localStorage
    localStorage.removeItem('whatsapp-privacy-settings');

    // Remove blur effects
    removePrivacyBlurEffects();

    console.log('🔒 Privacy settings reset');
  });
}

// Load floating privacy settings
function loadFloatingPrivacySettings() {
  const settings = JSON.parse(localStorage.getItem('whatsapp-privacy-settings') || '{}');

  document.getElementById('floating-blur-contact-name').checked = settings.blurContactName || false;
  document.getElementById('floating-blur-contact-photo').checked = settings.blurContactPhoto || false;
  document.getElementById('floating-blur-recent-message').checked = settings.blurRecentMessage || false;
  document.getElementById('floating-blur-left-side').checked = settings.blurLeftSide || false;
  document.getElementById('floating-blur-conversation').checked = settings.blurConversation || false;
}

// // Apply floating privacy settings
// function applyFloatingPrivacySettings() {
//   const settings = {
//     blurContactName: document.getElementById('floating-blur-contact-name').checked,
//     blurContactPhoto: document.getElementById('floating-blur-contact-photo').checked,
//     blurRecentMessage: document.getElementById('floating-blur-recent-message').checked,
//     blurLeftSide: document.getElementById('floating-blur-left-side').checked,
//     blurConversation: document.getElementById('floating-blur-conversation').checked
//   };

//   // Save to localStorage
//   localStorage.setItem('whatsapp-privacy-settings', JSON.stringify(settings));

//   // Apply blur effects immediately
//   applyPrivacyBlurEffects(settings);

//   document.getElementById('floating-privacy-modal').style.display = 'none';
//   console.log('🔒 Privacy settings applied:', settings);
// }

// Reset floating privacy settings
function resetFloatingPrivacySettings() {
  document.getElementById('floating-blur-contact-name').checked = false;
  document.getElementById('floating-blur-contact-photo').checked = false;
  document.getElementById('floating-blur-recent-message').checked = false;
  document.getElementById('floating-blur-left-side').checked = false;
  document.getElementById('floating-blur-conversation').checked = false;

  // Clear from localStorage
  localStorage.removeItem('whatsapp-privacy-settings');

  // Remove blur effects
  removePrivacyBlurEffects();

  console.log('🔒 Privacy settings reset');
}

// Function to apply privacy blur effects
function applyPrivacyBlurEffects(settings) {
  // Remove existing privacy styles first
  removePrivacyBlurEffects();

  // Create privacy blur styles
  const privacyBlurStyles = document.createElement('style');
  privacyBlurStyles.id = 'whatsapp-privacy-blur-styles';

  let css = '';

  // Blur contact names
  if (settings.blurContactName) {
    css += `
      /* Blur contact names in chat list */
      [data-testid="cell-frame-title"],
      [data-testid="conversation-info-header"] span[title],
      ._21S-L span[title],
      span[title][dir="auto"] {
        filter: blur(8px) !important;
        -webkit-filter: blur(8px) !important;
        transition: filter 0.3s ease !important;
      }

      /* Unblur on hover */
      [data-testid="cell-frame-title"]:hover,
      [data-testid="conversation-info-header"] span[title]:hover,
      ._21S-L span[title]:hover,
      span[title][dir="auto"]:hover {
        filter: none !important;
        -webkit-filter: none !important;
      }

      /* Blur contact names in header */
      header span[title],
      ._3u328 span[title] {
        filter: blur(8px) !important;
        -webkit-filter: blur(8px) !important;
        transition: filter 0.3s ease !important;
      }

      /* Unblur header names on hover */
      header span[title]:hover,
      ._3u328 span[title]:hover {
        filter: none !important;
        -webkit-filter: none !important;
      }
    `;
  }

  if (settings.blurContactPhoto) {
    css += `
      /* Blur profile pictures beside contact names in chat list */
      /* Chat list avatars - the ones next to contact names */
      [data-testid="cell-frame-container"] [data-testid="avatar"] img,
      [data-testid="cell-frame-container"] [data-testid="default-user"] img,
      [data-testid="cell-frame-container"] [data-testid="default-group"] img,

      /* Header avatars */
      header [data-testid="avatar"] img,
      header [data-testid="default-user"] img,
      header [data-testid="default-group"] img,

      /* Conversation header avatars */
      [data-testid="conversation-info-header"] [data-testid="avatar"] img,
      [data-testid="conversation-info-header"] [data-testid="default-user"] img,
      [data-testid="conversation-info-header"] [data-testid="default-group"] img,

      /* Alternative selectors for avatars */
      div[data-testid="cell-frame-container"] [data-testid="avatar"],
      div[data-testid="cell-frame-container"] [data-testid="default-user"],
      div[data-testid="cell-frame-container"] [data-testid="default-group"] {
        filter: blur(8px) !important;
        -webkit-filter: blur(8px) !important;
        transition: filter 0.3s ease !important;
      }

      /* Blur all images that look like avatars */
      img[src*="blob:"],
      img[src*="data:image"],
      img[style*="border-radius"] {
        filter: blur(8px) !important;
        -webkit-filter: blur(8px) !important;
        transition: filter 0.3s ease !important;
      }

      /* Unblur avatars on hover */
      [data-testid="cell-frame-container"] [data-testid="avatar"]:hover img,
      [data-testid="cell-frame-container"] [data-testid="default-user"]:hover img,
      [data-testid="cell-frame-container"] [data-testid="default-group"]:hover img,
      header [data-testid="avatar"]:hover img,
      header [data-testid="default-user"]:hover img,
      header [data-testid="default-group"]:hover img,
      [data-testid="conversation-info-header"] [data-testid="avatar"]:hover img,
      [data-testid="conversation-info-header"] [data-testid="default-user"]:hover img,
      [data-testid="conversation-info-header"] [data-testid="default-group"]:hover img,
      div[data-testid="cell-frame-container"] [data-testid="avatar"]:hover,
      div[data-testid="cell-frame-container"] [data-testid="default-user"]:hover,
      div[data-testid="cell-frame-container"] [data-testid="default-group"]:hover,
      img[src*="blob:"]:hover,
      img[src*="data:image"]:hover,
      img[style*="border-radius"]:hover {
        filter: none !important;
        -webkit-filter: none !important;
      }
    `;
  }

  if (settings.blurRecentMessage) {
    css += `
      /* Blur recent message previews in chat list - Updated selectors */
      /* Last message text */
      [data-testid="last-msg"],
      [data-testid="last-msg-status"],

      /* Message preview containers */
      [data-testid="cell-frame-container"] [data-testid="last-msg"],
      [data-testid="cell-frame-container"] [data-testid="last-msg-status"],

      /* Alternative message selectors */
      [data-testid="cell-frame-container"] span[title]:not([data-testid="cell-frame-title"] span),
      [data-testid="cell-frame-container"] div[dir="auto"]:not([data-testid="cell-frame-title"] div),

      /* Message status indicators */
      [data-testid="cell-frame-container"] [data-testid="icon"],
      [data-testid="cell-frame-container"] [data-testid="status"],

      /* Specific WhatsApp Web message classes */
      [data-testid="cell-frame-container"] ._1AwDx,
      [data-testid="cell-frame-container"] ._3j7s9,
      [data-testid="cell-frame-container"] ._1VfKB,
      [data-testid="cell-frame-container"] ._3j7s9,
      [data-testid="cell-frame-container"] ._1VfKB {
        filter: blur(6px) !important;
        -webkit-filter: blur(6px) !important;
        transition: filter 0.3s ease !important;
      }

      /* Unblur recent messages on hover */
      [data-testid="last-msg"]:hover,
      [data-testid="last-msg-status"]:hover,
      [data-testid="cell-frame-container"] [data-testid="last-msg"]:hover,
      [data-testid="cell-frame-container"] [data-testid="last-msg-status"]:hover,
      [data-testid="cell-frame-container"] span[title]:not([data-testid="cell-frame-title"] span):hover,
      [data-testid="cell-frame-container"] div[dir="auto"]:not([data-testid="cell-frame-title"] div):hover,
      [data-testid="cell-frame-container"] [data-testid="icon"]:hover,
      [data-testid="cell-frame-container"] [data-testid="status"]:hover,
      [data-testid="cell-frame-container"] ._1AwDx:hover,
      [data-testid="cell-frame-container"] ._3j7s9:hover,
      [data-testid="cell-frame-container"] ._1VfKB:hover {
        filter: none !important;
        -webkit-filter: none !important;
      }
    `;
  }

  if (settings.blurLeftSide) {
    css += `
      /* Blur entire left sidebar */
      #pane-side,
      [data-testid="sidebar"],
      div[data-tab="1"] {
        filter: blur(12px) !important;
        -webkit-filter: blur(12px) !important;
        transition: filter 0.3s ease !important;
      }

      /* Unblur left sidebar on hover */
      #pane-side:hover,
      [data-testid="sidebar"]:hover,
      div[data-tab="1"]:hover {
        filter: none !important;
        -webkit-filter: none !important;
      }
    `;
  }

  if (settings.blurConversation) {
    css += `
      /* Blur conversation view */
      #main,
      [data-testid="conversation-panel-wrapper"],
      [data-testid="conversation-panel"],
      div[data-tab="2"] {
        filter: blur(12px) !important;
        -webkit-filter: blur(12px) !important;
        transition: filter 0.3s ease !important;
      }

      /* Unblur conversation on hover */
      #main:hover,
      [data-testid="conversation-panel-wrapper"]:hover,
      [data-testid="conversation-panel"]:hover,
      div[data-tab="2"]:hover {
        filter: none !important;
        -webkit-filter: none !important;
      }
    `;
  }

  privacyBlurStyles.textContent = css;
  document.head.appendChild(privacyBlurStyles);

  // Start observing for new elements to blur
  if (settings.blurContactPhoto || settings.blurRecentMessage) {
    startPrivacyObserver(settings);
  }

  // Apply blur to existing elements immediately
  if (settings.blurContactPhoto) {
    applyBlurToExistingAvatars();
  }

  if (settings.blurRecentMessage) {
    applyBlurToExistingMessages();
  }

  console.log('🔒 Privacy blur effects applied');
}

function applyBlurToExistingAvatars() {
  console.log('🔒 Applying blur to existing avatars...');

  // First, let's debug what's on the page
  const allImages = document.querySelectorAll('img');
  console.log('🔍 Total images on page:', allImages.length);

  const cellFrames = document.querySelectorAll('[data-testid="cell-frame-container"]');
  console.log('🔍 Cell frame containers found:', cellFrames.length);

  // Get all possible avatar selectors
  const avatarSelectors = [
    '[data-testid="cell-frame-container"] [data-testid="avatar"] img',
    '[data-testid="cell-frame-container"] [data-testid="default-user"] img',
    '[data-testid="cell-frame-container"] [data-testid="default-group"] img',
    '[data-testid="cell-frame-container"] img[src*="profile"]',
    '[data-testid="cell-frame-container"] img[alt*="profile"]',
    '[data-testid="cell-frame-container"] img[alt*="Profile"]',
    '._21S-L img',
    '._2fuxX img',
    '._2fuxX [data-testid="avatar"] img',
    '._2fuxX [data-testid="default-user"] img',
    '._2fuxX [data-testid="default-group"] img',
    'div[data-testid="cell-frame-container"] img',
    'div[data-testid="cell-frame-container"] [data-testid="avatar"]',
    'div[data-testid="cell-frame-container"] [data-testid="default-user"]',
    'div[data-testid="cell-frame-container"] [data-testid="default-group"]'
  ];

  let totalBlurred = 0;

  avatarSelectors.forEach(selector => {
    try {
      const avatars = document.querySelectorAll(selector);
      console.log(`🔍 Selector "${selector}" found ${avatars.length} elements`);

      avatars.forEach(avatar => {
        // Skip emojis / stickers / unknown images
        const src = avatar.src || "";
        if (src.includes("emoji") || src.includes("emojipedia") || src.includes("static.whatsapp.net")) {
          return; // don't blur emojis/stickers
        }

        if (!avatar.style.filter || !avatar.style.filter.includes('blur')) {
          avatar.style.filter = 'blur(8px)';
          avatar.style.webkitFilter = 'blur(8px)';
          avatar.style.transition = 'filter 0.3s ease';
          totalBlurred++;
          console.log('🔒 Blurred existing avatar:', {
            src: avatar.src,
            alt: avatar.alt,
            dimensions: `${avatar.width}x${avatar.height}`,
            element: avatar
          });
        }
      });
    } catch (error) {
      console.log('🔒 Selector failed:', selector, error);
    }
  });

  console.log(`🔒 Applied blur to ${totalBlurred} existing avatars using specific selectors`);

  // Fallback: If no avatars found with specific selectors, try broader approach
  if (totalBlurred === 0) {
    console.log('🔒 No avatars found with specific selectors, trying broader approach...');

    // Try to find the chat list container and blur all images within it
    const chatListContainers = document.querySelectorAll('[data-testid="chat-list"], [data-testid="chat-list-container"], ._2fuxX, ._21S-L');
    console.log('🔍 Found chat list containers for fallback:', chatListContainers.length);

    chatListContainers.forEach(container => {
      const images = container.querySelectorAll('img');
      console.log(`🔍 Container has ${images.length} images`);

      images.forEach(img => {
        // Only blur if it looks like a profile picture (small size, square-ish)
        const rect = img.getBoundingClientRect();
        if (rect.width <= 60 && rect.height <= 60 && Math.abs(rect.width - rect.height) <= 10) {
          // Skip emojis / stickers
          const src = img.src || "";
          if (src.includes("emoji") || src.includes("emojipedia") || src.includes("static.whatsapp.net")) {
            return;
          }

          if (!img.style.filter || !img.style.filter.includes('blur')) {
            img.style.filter = 'blur(8px)';
            img.style.webkitFilter = 'blur(8px)';
            img.style.transition = 'filter 0.3s ease';
            totalBlurred++;
            console.log('🔒 Blurred fallback avatar:', {
              src: img.src,
              alt: img.alt,
              dimensions: `${rect.width}x${rect.height}`,
              element: img
            });
          }
        }
      });
    });

    console.log(`🔒 Fallback approach blurred ${totalBlurred} additional avatars`);
  }

  // Final fallback: blur ALL small images on the page
  if (totalBlurred === 0) {
    console.log('🔒 Still no avatars found, trying final fallback - all small images...');

    const allSmallImages = Array.from(allImages).filter(img => {
      const rect = img.getBoundingClientRect();
      return rect.width <= 60 && rect.height <= 60 && rect.width > 0 && rect.height > 0;
    });

    console.log(`🔍 Found ${allSmallImages.length} small images for final fallback`);

    allSmallImages.forEach(img => {
      // Skip emojis / stickers
      const src = img.src || "";
      if (src.includes("emoji") || src.includes("emojipedia") || src.includes("static.whatsapp.net")) {
        return;
      }

      if (!img.style.filter || !img.style.filter.includes('blur')) {
        img.style.filter = 'blur(8px)';
        img.style.webkitFilter = 'blur(8px)';
        img.style.transition = 'filter 0.3s ease';
        totalBlurred++;
        console.log('🔒 Blurred final fallback image:', {
          src: img.src,
          alt: img.alt,
          dimensions: `${img.width}x${img.height}`,
          element: img
        });
      }
    });

    console.log(`🔒 Final fallback blurred ${totalBlurred} additional images`);
  }

  console.log(`🔒 Total avatars blurred: ${totalBlurred}`);
}


// Function to apply blur to existing recent messages immediately
function applyBlurToExistingMessages() {
  console.log('🔒 Applying blur to existing recent messages...');

  // Get all possible message selectors
  const messageSelectors = [
    '[data-testid="last-msg"]',
    '[data-testid="last-msg-status"]',
    '[data-testid="cell-frame-container"] [data-testid="last-msg"]',
    '[data-testid="cell-frame-container"] [data-testid="last-msg-status"]',
    // Additional selectors for different WhatsApp versions
    '._21S-L span[title]',
    '._2fuxX span[title]',
    // Message preview text
    '[data-testid="cell-frame-container"] span[title]',
    // Status indicators
    '[data-testid="cell-frame-container"] [data-testid="msg-status"]',
    '[data-testid="cell-frame-container"] [data-testid="msg-check"]'
  ];

  let totalBlurred = 0;

  messageSelectors.forEach(selector => {
    try {
      const messages = document.querySelectorAll(selector);
      console.log(`🔍 Message selector "${selector}" found ${messages.length} elements`);

      messages.forEach(message => {
        if (!message.style.filter || !message.style.filter.includes('blur')) {
          message.style.filter = 'blur(6px)';
          message.style.webkitFilter = 'blur(6px)';
          message.style.transition = 'filter 0.3s ease';
          totalBlurred++;
          console.log('🔒 Blurred existing message:', {
            text: message.textContent?.substring(0, 50),
            element: message
          });
        }
      });
    } catch (error) {
      console.log('🔒 Message selector failed:', selector, error);
    }
  });

  console.log(`🔒 Applied blur to ${totalBlurred} existing messages using specific selectors`);

  // Fallback: If no messages found with specific selectors, try broader approach
  if (totalBlurred === 0) {
    console.log('🔒 No messages found with specific selectors, trying broader approach...');

    // Try to find the chat list container and blur all text within it
    const chatListContainers = document.querySelectorAll('[data-testid="chat-list"], [data-testid="chat-list-container"], ._2fuxX, ._21S-L');
    console.log('🔍 Found chat list containers for message fallback:', chatListContainers.length);

    chatListContainers.forEach(container => {
      const textElements = container.querySelectorAll('span, div');
      console.log(`🔍 Container has ${textElements.length} text elements`);

      textElements.forEach(element => {
        // Only blur if it looks like a message (has text content, not too long)
        const text = element.textContent?.trim();
        if (text && text.length > 0 && text.length < 100 && !element.querySelector('img')) {
          if (!element.style.filter || !element.style.filter.includes('blur')) {
            element.style.filter = 'blur(6px)';
            element.style.webkitFilter = 'blur(6px)';
            element.style.transition = 'filter 0.3s ease';
            totalBlurred++;
            console.log('🔒 Blurred fallback message:', {
              text: text.substring(0, 30),
              element: element
            });
          }
        }
      });
    });

    console.log(`🔒 Fallback approach blurred ${totalBlurred} additional messages`);
  }

  console.log(`🔒 Total messages blurred: ${totalBlurred}`);
}

// Function to remove privacy blur effects
function removePrivacyBlurEffects() {
  const existingStyles = document.getElementById('whatsapp-privacy-blur-styles');
  if (existingStyles) {
    existingStyles.remove();
  }

  // Stop privacy observer
  stopPrivacyObserver();

  console.log('🔒 Privacy blur effects removed');
}

// Function to start privacy observer for dynamic content
function startPrivacyObserver(settings) {
  if (window.privacyObserver) {
    stopPrivacyObserver();
  }

  console.log('🔍 Starting privacy observer for dynamic content...');

  // Create observer to watch for new elements
  window.privacyObserver = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      if (mutation.type === 'childList') {
        mutation.addedNodes.forEach((node) => {
          if (node.nodeType === Node.ELEMENT_NODE) {
            applyPrivacyToNewElements(node, settings);
          }
        });
      }
    });
  });

  // Start observing
  window.privacyObserver.observe(document.body, {
    childList: true,
    subtree: true
  });

  console.log('✅ Privacy observer started');
}

// Function to stop privacy observer
function stopPrivacyObserver() {
  if (window.privacyObserver) {
    window.privacyObserver.disconnect();
    window.privacyObserver = null;
    console.log('🛑 Privacy observer stopped');
  }
}

// Function to apply privacy to new elements
function applyPrivacyToNewElements(element, settings) {
  if (settings.blurContactPhoto) {
    // Blur new contact photos in chat list (beside contact names)
    const newAvatars = element.querySelectorAll(`
      [data-testid="cell-frame-container"] [data-testid="avatar"] img,
      [data-testid="cell-frame-container"] [data-testid="default-user"] img,
      [data-testid="cell-frame-container"] [data-testid="default-group"] img,
      [data-testid="cell-frame-container"] img[src*="profile"],
      [data-testid="cell-frame-container"] img[alt*="profile"],
      [data-testid="cell-frame-container"] img[alt*="Profile"],
      ._21S-L img,
      ._2fuxX img,
      ._2fuxX [data-testid="avatar"] img,
      ._2fuxX [data-testid="default-user"] img,
      ._2fuxX [data-testid="default-group"] img,
      div[data-testid="cell-frame-container"] img,
      div[data-testid="cell-frame-container"] [data-testid="avatar"],
      div[data-testid="cell-frame-container"] [data-testid="default-user"],
      div[data-testid="cell-frame-container"] [data-testid="default-group"]
    `);

    newAvatars.forEach(avatar => {
      if (!avatar.style.filter || !avatar.style.filter.includes('blur')) {
        avatar.style.filter = 'blur(8px)';
        avatar.style.webkitFilter = 'blur(8px)';
        avatar.style.transition = 'filter 0.3s ease';
        console.log('🔒 Applied blur to new avatar:', avatar);
      }
    });

    console.log(`🔒 Applied blur to ${newAvatars.length} new avatars`);
  }

  if (settings.blurRecentMessage) {
    // Blur new recent messages
    const newMessages = element.querySelectorAll('[data-testid="last-msg"], [data-testid="last-msg-status"]');
    newMessages.forEach(message => {
      if (!message.style.filter || !message.style.filter.includes('blur')) {
        message.style.filter = 'blur(6px)';
        message.style.webkitFilter = 'blur(6px)';
        message.style.transition = 'filter 0.3s ease';
      }
    });
  }
}

// Function to show quick extractor modal
function showQuickExtractor() {
  // Check if modal already exists
  if (document.getElementById('whatsapp-extractor-modal')) {
    document.getElementById('whatsapp-extractor-modal').style.display = 'flex';
    return;
  }

  // Create modal
  const modal = document.createElement('div');
  modal.id = 'whatsapp-extractor-modal';
  modal.innerHTML = `
    <div class="extractor-modal-overlay">
      <div class="extractor-modal-content">
        <div class="extractor-modal-header">
          <h3>Quick Extract</h3>
          <div class="extractor-modal-header-buttons">
            <button class="extractor-privacy-btn" title="Privacy Settings">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                <circle cx="12" cy="12" r="3"></circle>
              </svg>
            </button>
            <button class="extractor-modal-close">&times;</button>
          </div>
        </div>
        <div class="extractor-modal-body">
          <div class="extractor-quick-options">
            <button class="extractor-quick-btn" data-action="chats">
              <div class="extractor-quick-icon">💬</div>
              <span>Contacts from Chats</span>
            </button>
            <button class="extractor-quick-btn" data-action="labels">
              <div class="extractor-quick-icon">🏷️</div>
              <span>Contacts from Labels</span>
            </button>
            <button class="extractor-quick-btn" data-action="groups">
              <div class="extractor-quick-icon">👨‍👩‍👧‍👦</div>
              <span>Contacts from Groups</span>
            </button>
            <button class="extractor-quick-btn" data-action="contacts">
              <div class="extractor-quick-icon">👥</div>
              <span>Saved/Unsaved Contacts</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  `;

  // Add modal styles
  const modalStyles = document.createElement('style');
  modalStyles.textContent = `
    .extractor-modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 10000;
      backdrop-filter: blur(5px);
    }

    .extractor-modal-content {
      background: white;
      border-radius: 16px;
      width: 800px;
      max-width: 90vw;
      box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
      overflow: hidden;
    }

    .extractor-modal-header {
      background: linear-gradient(135deg, #25D366 0%, #128C7E 100%);
      color: white;
      padding: 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .extractor-modal-header-buttons {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .extractor-privacy-btn {
      background: rgba(255, 255, 255, 0.2);
      border: none;
      color: white;
      width: 36px;
      height: 36px;
      border-radius: 50%;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s ease;
    }

    .extractor-privacy-btn:hover {
      background: rgba(255, 255, 255, 0.3);
      transform: scale(1.1);
    }

    .extractor-modal-header h3 {
      margin: 0;
      font-size: 18px;
      font-weight: 600;
    }

    .extractor-modal-close {
      background: none;
      border: none;
      color: white;
      font-size: 24px;
      cursor: pointer;
      padding: 0;
      width: 30px;
      height: 30px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 50%;
      transition: background 0.2s ease;
    }

    .extractor-modal-close:hover {
      background: rgba(255, 255, 255, 0.2);
    }

    .extractor-modal-body {
      padding: 24px;
    }

    .extractor-quick-options {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
    }

    .extractor-quick-btn {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      padding: 16px 12px;
      border: 2px solid #e2e8f0;
      border-radius: 12px;
      background: white;
      cursor: pointer;
      transition: all 0.2s ease;
      font-size: 14px;
      font-weight: 500;
      color: #2d3748;
      text-align: center;
    }

    .extractor-quick-btn:hover {
      border-color: #25D366;
      background: rgba(37, 211, 102, 0.05);
      transform: translateY(-1px);
    }

    .extractor-quick-icon {
      font-size: 28px;
      width: 50px;
      height: 50px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #25D366 0%, #128C7E 100%);
      border-radius: 12px;
    }
  `;

  document.head.appendChild(modalStyles);
  document.body.appendChild(modal);

  // Add event listeners
  modal.querySelector('.extractor-modal-close').addEventListener('click', () => {
    modal.style.display = 'none';
  });

  modal.querySelector('.extractor-modal-overlay').addEventListener('click', (e) => {
    if (e.target === modal.querySelector('.extractor-modal-overlay')) {
      modal.style.display = 'none';
    }
  });

  // Privacy button event listener
  modal.querySelector('.extractor-privacy-btn').addEventListener('click', () => {
    console.log('🔒 Privacy button clicked in floating modal');
    showFloatingPrivacyModal();
  });

  // Add quick action handlers
  modal.querySelectorAll('.extractor-quick-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const action = btn.dataset.action;
      modal.style.display = 'none';

      // Trigger extraction based on action
      if (action === 'chats') {
        const contacts = await extractContactsFromChats();
        const content = convertToJSON(contacts);
        const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
        downloadFile(content, `whatsapp_contacts_from_chats_${timestamp}.json`, 'application/json');
      } else if (action === 'labels') {
        const contacts = await extractContactsFromLabels();
        const content = convertToJSON(contacts);
        const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
        downloadFile(content, `whatsapp_contacts_from_labels_${timestamp}.json`, 'application/json');
      } else if (action === 'groups') {
        const contacts = await extractContactsFromGroups();
        const content = convertToJSON(contacts);
        const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
        downloadFile(content, `whatsapp_contacts_from_groups_${timestamp}.json`, 'application/json');
      } else if (action === 'contacts') {
        const contacts = await extractAllContacts();
        const content = convertToJSON(contacts);
        const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
        downloadFile(content, `whatsapp_saved_unsaved_contacts_${timestamp}.json`, 'application/json');
      }
    });
  });
}

// Test IndexedDB access
async function testIndexedDBAccess() {
  console.log('🔍 Testing IndexedDB access...');
  try {
    const databases = await indexedDB.databases();
    console.log('📊 Available databases:', databases.map(db => db.name));

    const modelStorage = databases.find(db => db.name === 'model-storage');
    if (modelStorage) {
      console.log('✅ Found model-storage database!');

      // Try to open it
      const db = await new Promise((resolve, reject) => {
        const request = indexedDB.open('model-storage');
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });

      console.log('📋 Object stores:', Array.from(db.objectStoreNames));
      db.close();
    } else {
      console.log('❌ model-storage database not found');
    }
  } catch (error) {
    console.error('❌ IndexedDB test failed:', error);
  }
}

// Function to extract all contacts (prefer IndexedDB/Store, fallback to DOM/visible)
async function extractAllContacts() {
  console.log('🔍 EXTRACT ALL CONTACTS: Trying IndexedDB/Store first, then fallback to visible chats...');

  try {
    // Ensure WhatsApp is reachable
    const isConnected = await testWhatsAppConnection();
    if (!isConnected) {
      await new Promise(resolve => setTimeout(resolve, 2000));
    }

    // Try IndexedDB contact store first (most reliable for saved contacts)
    try {
      const db = await openFreshDatabase('model-storage');
      const contactsRaw = await fetchContactsWithRetry(db, 'contact', 3);
      db.close();

      if (contactsRaw && contactsRaw.length > 0) {
        console.log(`✅ IndexedDB provided ${contactsRaw.length} contacts`);

        // Process IndexedDB contacts with better saved/unsaved detection
        const processed = processContactsRealTime(contactsRaw);
        const enhanced = await enhanceContactsWithSavedStatus(processed);
        const unique = dedupeContactsPreferSaved(enhanced);

        // Limit to reasonable number (max 500 contacts)
        const limited = unique.slice(0, 500);

        console.log(`📊 Processed unique contacts from IndexedDB: ${limited.length} (limited from ${unique.length})`);
        const savedCount = limited.filter(c => c.isMyContact).length;
        const unsavedCount = limited.length - savedCount;
        console.log(`📊 Saved: ${savedCount}, Unsaved: ${unsavedCount}`);

        return limited;
      }
    } catch (e) {
      console.log('⚠️ IndexedDB contacts unavailable:', e.message || e);
    }

    // Try WhatsApp internal models (best-effort)
    try {
      const internal = await tryWhatsAppInternalContactsAggressive();
      if (internal && internal.length > 0) {
        console.log(`✅ Internal models provided ${internal.length} contacts`);

        const processed = processContactsRealTime(internal);
        const enhanced = await enhanceContactsWithSavedStatus(processed);
        const unique = dedupeContactsPreferSaved(enhanced);

        // Limit to reasonable number (max 500 contacts)
        const limited = unique.slice(0, 500);

        console.log(`📊 Processed unique contacts from internal models: ${limited.length} (limited from ${unique.length})`);
        const savedCount = limited.filter(c => c.isMyContact).length;
        const unsavedCount = limited.length - savedCount;
        console.log(`📊 Saved: ${savedCount}, Unsaved: ${unsavedCount}`);

        return limited;
      }
    } catch (e) {
      console.log('⚠️ Internal models unavailable:', e.message || e);
    }

    // Fallback to visible chat list parsing (most reliable for current chats)
    console.log('🔄 Falling back to visible chat list parsing...');
    await waitForWhatsAppLoad();
    let visibleChats = getVisibleChats();
    if (visibleChats.length === 0) {
      await new Promise(resolve => setTimeout(resolve, 2000));
      visibleChats = getVisibleChats();
    }

    const contacts = [];
    const seenNumbers = new Set();

    // Only get contacts from visible chats (more relevant)
    visibleChats.forEach(chat => {
      if (chat.type === 'contact' && chat.number && chat.number !== 'N/A') {
        if (!seenNumbers.has(chat.number)) {
          seenNumbers.add(chat.number);
          contacts.push({
            name: chat.name,
            number: chat.number,
            isMyContact: chat.isMyContact || false,
            type: 'chat'
          });
        }
      }
    });

    // Enhance visible chat contacts with saved status
    const enhanced = await enhanceContactsWithSavedStatus(contacts);
    const unique = dedupeContactsPreferSaved(enhanced);

    // Limit to reasonable number (max 200 contacts from chats)
    const limited = unique.slice(0, 200);

    console.log(`📊 Fallback visible-chats contacts: ${limited.length} (limited from ${unique.length})`);
    const savedCount = limited.filter(c => c.isMyContact).length;
    const unsavedCount = limited.length - savedCount;
    console.log(`📊 Saved: ${savedCount}, Unsaved: ${unsavedCount}`);

    return limited;

  } catch (error) {
    console.error('❌ extractAllContacts failed:', error);
    return [];
  }
}

// Function to enhance contacts with accurate saved/unsaved status
async function enhanceContactsWithSavedStatus(contacts) {
  console.log('🔍 Enhancing contacts with saved status...');

  try {
    // Get saved contacts from IndexedDB for comparison
    const savedContactsSet = await getSavedContactsNumberSet();
    console.log(`📋 Found ${savedContactsSet.size} saved contacts for comparison`);

    // Enhance each contact with accurate saved status
    const enhanced = contacts.map(contact => {
      const cleanNumber = (contact.number || '').replace(/\D/g, '');
      const isSaved = savedContactsSet.has(cleanNumber);

      return {
        ...contact,
        isMyContact: isSaved,
        type: isSaved ? 'saved_contact' : 'unsaved_contact'
      };
    });

    console.log(`✅ Enhanced ${enhanced.length} contacts with saved status`);
    return enhanced;

  } catch (error) {
    console.log('⚠️ Could not enhance contacts with saved status:', error.message);
    return contacts; // Return original contacts if enhancement fails
  }
}

function dedupeContactsPreferSaved(contacts) {
  const byNumber = new Map();
  contacts.forEach(c => {
    const clean = (c.number || '').replace(/\D/g, '');
    if (!clean || clean.length < 7 || clean.length > 15) return;
    if (/^0+$/.test(clean)) return;
    if (/^(\d)\1{6,}$/.test(clean)) return;

    const existing = byNumber.get(clean);
    if (!existing) {
      byNumber.set(clean, {
        name: (c.name || '').trim() || clean,
        number: clean,
        isMyContact: !!c.isMyContact,
        type: 'chat',
        extractedAt: c.extractedAt || new Date().toISOString()
      });
    } else {
      const preferNew = (!existing.isMyContact && c.isMyContact) ||
                        (existing.name === existing.number && c.name && c.name.trim() !== '');
      if (preferNew) {
        existing.name = (c.name || '').trim() || existing.name;
        existing.isMyContact = existing.isMyContact || !!c.isMyContact;
      }
    }
  });
  return Array.from(byNumber.values());
}

function getVisibleChats() {
  console.log('🔍 Scanning visible chat list...');

  const chats = [];

  try {
    // Get all chat items from the left sidebar
    const chatItems = document.querySelectorAll('[data-testid="cell-frame-container"]');
    console.log(`🔍 Found ${chatItems.length} chat items in sidebar`);

    chatItems.forEach((item, index) => {
      try {
        // Get the title/name of the chat
        const titleElement = item.querySelector('[data-testid="cell-frame-title"]') ||
                            item.querySelector('span[title]') ||
                            item.querySelector('[dir="auto"]');

        if (!titleElement) {
          console.log(`⚠️ Chat ${index}: No title found`);
          return;
        }

        const title = titleElement.getAttribute('title') || titleElement.textContent?.trim();

        if (!title || title.length === 0) {
          console.log(`⚠️ Chat ${index}: Empty title`);
          return;
        }

        // Check if it's a group (look for group indicators)
        const isGroup = item.querySelector('[data-testid="default-group"]') !== null ||
                       item.querySelector('[data-testid="group"]') !== null ||
                       title.includes('Group') ||
                       title.includes('group') ||
                       item.querySelector('img[alt*="group"]') !== null;

        // Check if it's a broadcast
        const isBroadcast = title.includes('Broadcast') ||
                           title.includes('broadcast') ||
                           item.querySelector('[data-testid="broadcast"]') !== null;

        // Check if it's a status
        const isStatus = title.includes('Status') ||
                        title.includes('status') ||
                        item.querySelector('[data-testid="status"]') !== null;

        // Skip system items
        if (isBroadcast || isStatus ||
            title.includes('WhatsApp') ||
            title.includes('Search') ||
            title.includes('Menu') ||
            title.includes('More') ||
            title.includes('Settings') ||
            title.includes('Archive') ||
            title.includes('Starred') ||
            title.includes('New chat') ||
            title.includes('Calls') ||
            title.includes('Camera') ||
            title.includes('Attach') ||
            title.includes('Emoji') ||
            title.includes('Send') ||
            title.includes('Type a message')) {
          console.log(`⚠️ Chat ${index}: System item - ${title}`);
          return;
        }

        let chatType = 'contact';
        let number = 'N/A';
        let isMyContact = false;

        if (isGroup) {
          chatType = 'group';
          console.log(`👥 Group chat: ${title}`);
        } else {
          // This is a contact chat - try to extract number
          const numberMatch = title.match(/\+?(\d{7,15})/);
          if (numberMatch) {
            number = numberMatch[1];
            // Check if it's saved in contacts
            const savedIcon = item.querySelector('[data-testid="default-user"]') !== null;
            isMyContact = savedIcon;
            console.log(`📱 Contact chat: ${title} (${number}) - Saved: ${isMyContact}`);
          } else {
            // No number found - might be a saved contact with just name
            console.log(`📱 Contact chat (no number): ${title}`);
          }
        }

        chats.push({
          name: title,
          type: chatType,
          number: number,
          isMyContact: isMyContact,
          index: index
        });

      } catch (chatError) {
        console.log(`⚠️ Error processing chat ${index}:`, chatError);
      }
    });

    console.log(`📊 Processed ${chats.length} valid chats`);
    console.log('📊 Chat breakdown:', {
      contacts: chats.filter(c => c.type === 'contact').length,
      groups: chats.filter(c => c.type === 'group').length
    });

  } catch (error) {
    console.error('❌ Error scanning chats:', error);
  }

  return chats;
}

async function waitForWhatsAppLoad() {
  console.log('⏳ Waiting for WhatsApp to fully load...');

  return new Promise((resolve, reject) => {
    let attempts = 0;
    const maxAttempts = 30; // 30 seconds max wait

    const checkLoaded = () => {
      attempts++;

      // Check if chat list is loaded
      const chatList = document.querySelector('[data-testid="cell-frame-container"]');
      const chatItems = document.querySelectorAll('[data-testid="cell-frame-container"]');

      if (chatList && chatItems.length > 0) {
        console.log('✅ WhatsApp chat list loaded');
        resolve();
      } else if (attempts >= maxAttempts) {
        console.log('⏰ Timeout: WhatsApp taking too long to load');
        reject(new Error('WhatsApp took too long to load. Please refresh the page.'));
      } else {
        console.log(`⏳ Still loading... attempt ${attempts}/${maxAttempts}`);
        setTimeout(checkLoaded, 1000);
      }
    };

    checkLoaded();
  });
}

async function forceWhatsAppReload() {
  console.log('🔄 Forcing WhatsApp to reload fresh data...');

  try {
    // Clear all caches
    console.log('🗑️ Clearing all caches...');
    if ('caches' in window) {
      const cacheNames = await caches.keys();
      for (const cacheName of cacheNames) {
        if (cacheName.includes('whatsapp')) {
          await caches.delete(cacheName);
          console.log('🗑️ Cleared cache:', cacheName);
        }
      }
    }

    // Clear localStorage
    console.log('🗑️ Clearing localStorage...');
    const keysToRemove = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.includes('whatsapp')) {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach(key => {
      localStorage.removeItem(key);
      console.log('🗑️ Removed:', key);
    });

    // Force IndexedDB refresh
    console.log('🔄 Refreshing IndexedDB...');
    try {
      const db = await indexedDB.open('model-storage');
      if (db) {
        db.close();
        console.log('🔄 IndexedDB connection refreshed');
      }
    } catch (e) {
      console.log('⚠️ IndexedDB refresh failed:', e);
    }

    // Try to force WhatsApp to reload contacts
    console.log('📱 Trying to force WhatsApp contact reload...');
    try {
      if (window.Store && window.Store.Contact) {
        console.log('📱 Found Store.Contact, clearing models...');
        if (window.Store.Contact.models) {
          window.Store.Contact.models = {};
          console.log('📱 Cleared contact models');
        }
      }

      if (window.Store && window.Store.Chat) {
        console.log('📱 Found Store.Chat, clearing models...');
        if (window.Store.Chat.models) {
          window.Store.Chat.models = {};
          console.log('📱 Cleared chat models');
        }
      }
    } catch (e) {
      console.log('⚠️ Could not clear WhatsApp models:', e);
    }

    // Wait for WhatsApp to reload
    console.log('⏳ Waiting for WhatsApp to reload...');
    await new Promise(resolve => setTimeout(resolve, 3000));

    console.log('✅ WhatsApp reload forced');

  } catch (error) {
    console.log('⚠️ Could not force reload:', error);
  }
}

async function clearOldAccountData() {
  console.log('🗑️ Clearing old account data...');

  try {
    // Clear localStorage
    localStorage.removeItem('whatsapp-extractor-contacts-cache');
    localStorage.removeItem('whatsapp-extractor-current-user');
    localStorage.removeItem('whatsapp-extractor-cache-timestamp');

    // Clear browser caches
    if ('caches' in window) {
      const cacheNames = await caches.keys();
      for (const cacheName of cacheNames) {
        if (cacheName.includes('whatsapp')) {
          await caches.delete(cacheName);
          console.log('🗑️ Cleared cache:', cacheName);
        }
      }
    }

    console.log('✅ Old account data cleared');
  } catch (error) {
    console.log('⚠️ Could not clear all old data:', error);
  }
}

async function extractAllContactsFromDOMAggressive() {
  console.log('🌐 Extracting ALL contacts from DOM (AGGRESSIVE)...');

  const contacts = [];
  const seenNumbers = new Set();

  try {
    const allElements = document.querySelectorAll('*');
    console.log(`🔍 Found ${allElements.length} total elements on page`);

    allElements.forEach(element => {
      const title = element.getAttribute('title') || element.textContent?.trim();
      const ariaLabel = element.getAttribute('aria-label');
      const dataTestId = element.getAttribute('data-testid');
      const className = element.className;
      const id = element.id;

      const allText = [title, ariaLabel, dataTestId, className, id].filter(Boolean).join(' ');

      if (allText && allText.length > 0 && allText.length < 500) {
        const text = allText.trim();

        const numberMatch = text.match(/\+?(\d{7,15})/);
        if (numberMatch) {
          const number = numberMatch[1];

          if (!seenNumbers.has(number)) {
            seenNumbers.add(number);

            contacts.push({
              name: text.replace(/\+?\d{7,15}/, '').trim() || text,
              number: number,
              isMyContact: false,
              type: 'contact',
              source: 'dom_aggressive',
              extractedAt: new Date().toISOString()
            });
          }
        } else if (!text.match(/^\d+$/) &&
                   !text.includes('WhatsApp') &&
                   !text.includes('Search') &&
                   !text.includes('Menu') &&
                   !text.includes('More') &&
                   !text.includes('Settings') &&
                   !text.includes('Archive') &&
                   !text.includes('Starred') &&
                   !text.includes('New chat') &&
                   !text.includes('Status') &&
                   !text.includes('Calls') &&
                   !text.includes('Camera') &&
                   !text.includes('Attach') &&
                   !text.includes('Emoji') &&
                   !text.includes('Send') &&
                   !text.includes('Type a message') &&
                   text.length > 2 &&
                   text.length < 100) {

          contacts.push({
            name: text,
            number: 'N/A',
            isMyContact: false,
            type: 'contact',
            source: 'dom_aggressive',
            extractedAt: new Date().toISOString()
          });
        }
      }
    });

    console.log(`📊 Aggressive DOM extraction found ${contacts.length} contacts`);

    const uniqueDomContacts = contacts.filter((contact, index, self) =>
      index === self.findIndex(c => c.name === contact.name && c.number === contact.number)
    );

    console.log(`📊 Unique aggressive DOM contacts: ${uniqueDomContacts.length}`);
    return uniqueDomContacts;

  } catch (error) {
    console.error('❌ Aggressive DOM extraction failed:', error);
    return [];
  }
}

async function extractContactsFromDOM() {
  console.log('🌐 DOM EXTRACTION: Getting contacts from webpage...');

  const contacts = [];
  const seenNumbers = new Set();

  try {
    // Get all chat elements from the chat list
    const chatElements = document.querySelectorAll('[data-testid="cell-frame-title"], [data-testid="conversation-info-header"] span[title], span[title][dir="auto"]');
    console.log(`🔍 Found ${chatElements.length} chat elements`);

    chatElements.forEach((element, index) => {
      const title = element.getAttribute('title') || element.textContent?.trim();

      if (title && title.length > 0 && title.length < 100) {
        const name = title.trim();

        // Check if it's a phone number
        const numberMatch = name.match(/\+?(\d{7,15})/);
        if (numberMatch) {
          const number = numberMatch[1];

          if (!seenNumbers.has(number)) {
            seenNumbers.add(number);

            contacts.push({
              name: name.replace(/\+?\d{7,15}/, '').trim() || name,
              number: number,
              isMyContact: false,
              type: 'contact',
              source: 'dom'
            });
          }
        } else if (!name.match(/^\d+$/) &&
                   !name.includes('WhatsApp') &&
                   !name.includes('Search') &&
                   !name.includes('Menu') &&
                   !name.includes('More') &&
                   !name.includes('Settings') &&
                   !name.includes('Archive') &&
                   !name.includes('Starred') &&
                   !name.includes('New chat') &&
                   !name.includes('Status') &&
                   !name.includes('Calls') &&
                   !name.includes('Camera') &&
                   !name.includes('Attach') &&
                   !name.includes('Emoji') &&
                   !name.includes('Send') &&
                   !name.includes('Type a message') &&
                   name.length > 2 &&
                   name.length < 100) {

          contacts.push({
            name: name,
            number: 'N/A',
            isMyContact: false,
            type: 'contact',
            source: 'dom'
          });
        }
      }
    });

    console.log(`📊 DOM extraction found ${contacts.length} contacts`);
    console.log('📊 Sample DOM contacts:', contacts.slice(0, 10));

    return contacts;

  } catch (error) {
    console.error('❌ DOM extraction failed:', error);
    return [];
  }
}

// Function to extract group contacts from WhatsApp's IndexedDB and visible groups
async function extractGroupContacts() {
  console.log('👥 Starting group contacts extraction...');

  try {
    // First try IndexedDB approach
    const dbContacts = await extractGroupContactsFromIndexedDB();
    if (dbContacts.length > 0) {
      console.log(`✅ IndexedDB provided ${dbContacts.length} group contacts`);
      return dbContacts;
    }

    // Fallback to DOM extraction from visible groups
    console.log('⚠️ IndexedDB approach failed, trying DOM extraction...');
    const domContacts = await extractGroupContactsFromDOM();
    if (domContacts.length > 0) {
      console.log(`✅ DOM extraction provided ${domContacts.length} group contacts`);
      return domContacts;
    }

    console.log('❌ No group contacts found from any method');
    return [];

  } catch (error) {
    console.error('❌ Group contacts extraction failed:', error);
    return [];
  }
}

// Function to get list of available groups (for selection)
async function getAvailableGroups() {
  console.log('📋 Getting list of available groups...');

  try {
    const groups = [];

    // Try IndexedDB first
    try {
      const db = await new Promise((resolve, reject) => {
        const request = indexedDB.open('model-storage');
        request.onerror = () => reject(new Error('Failed to open IndexedDB'));
        request.onsuccess = (event) => resolve(event.target.result);
      });

      const chats = await new Promise((resolve, reject) => {
        const transaction = db.transaction('chat', 'readonly');
        const store = transaction.objectStore('chat');
        const request = store.getAll();
        request.onerror = () => reject(new Error('Failed to fetch chats'));
        request.onsuccess = (event) => resolve(event.target.result);
      });

      chats.forEach(chat => {
        if (chat.id && chat.id._serialized && chat.id._serialized.includes('@g.us')) {
          const groupName = chat.name || chat.formattedTitle || 'Unknown Group';
          const participantCount = chat.groupMetadata?.participants?.length || 0;

          groups.push({
            id: chat.id._serialized,
            name: groupName,
            participantCount: participantCount,
            source: 'indexeddb'
          });
        }
      });

      db.close();
    } catch (dbError) {
      console.log('⚠️ IndexedDB groups list failed:', dbError);
    }

    // If no groups from IndexedDB, try DOM
    if (groups.length === 0) {
      try {
        await waitForWhatsAppLoad();
        await waitForChatListRendered(8000);

        const chatItems = document.querySelectorAll('[data-testid="cell-frame-container"]');

        chatItems.forEach(item => {
          try {
            const titleElement = item.querySelector('[data-testid="cell-frame-title"]') || item.querySelector('span[title]');
            if (!titleElement) return;

            const title = titleElement.getAttribute('title') || titleElement.textContent?.trim();
            if (!title) return;

            // Look for group indicators
            const isGroup = item.querySelector('[data-testid="default-group"]') !== null ||
                           title.includes('Group') ||
                           title.includes('x FAST') ||
                           title.includes('Chegg') ||
                           title.includes('coursehero') ||
                           title.includes('bartleby');

            if (isGroup) {
              groups.push({
                id: `dom_${title.replace(/\s+/g, '_').toLowerCase()}`,
                name: title,
                participantCount: 0, // Can't determine from DOM
                source: 'dom'
              });
            }
          } catch (e) {
            // Skip problematic items
          }
        });
      } catch (domError) {
        console.log('⚠️ DOM groups list failed:', domError);
      }
    }

    console.log(`✅ Found ${groups.length} available groups`);
    return groups;

  } catch (error) {
    console.error('❌ Failed to get available groups:', error);
    return [];
  }
}

// Function to extract contacts from a specific group
async function extractContactsFromSpecificGroup(groupId) {
  console.log(`👥 Extracting contacts from specific group: ${groupId}`);

  try {
    let groupContacts = [];

    // Try IndexedDB first
    try {
      const db = await new Promise((resolve, reject) => {
        const request = indexedDB.open('model-storage');
        request.onerror = () => reject(new Error('Failed to open IndexedDB'));
        request.onsuccess = (event) => resolve(event.target.result);
      });

      const chats = await new Promise((resolve, reject) => {
        const transaction = db.transaction('chat', 'readonly');
        const store = transaction.objectStore('chat');
        const request = store.getAll();
        request.onerror = () => reject(new Error('Failed to fetch chats'));
        request.onsuccess = (event) => resolve(event.target.result);
      });

      // Find the specific group
      const targetGroup = chats.find(chat =>
        chat.id && chat.id._serialized && chat.id._serialized === groupId
      );

      if (targetGroup && targetGroup.groupMetadata && targetGroup.groupMetadata.participants) {
        console.log(`🏷️ Found target group: ${targetGroup.name || targetGroup.formattedTitle}`);

        // Add group header
        groupContacts.push({
          name: `GROUP: ${targetGroup.name || targetGroup.formattedTitle || 'Unknown Group'}`,
          number: targetGroup.id._serialized.split('@')[0],
          isMyContact: false,
          type: 'group_header'
        });

        // Extract group members
        const seenNumbers = new Set();
        targetGroup.groupMetadata.participants.forEach(participant => {
          try {
            let memberNumber = '';
            let memberName = '';

            if (participant.id && participant.id._serialized) {
              memberNumber = participant.id._serialized.split('@')[0];
            } else if (participant.id && participant.id.user) {
              memberNumber = participant.id.user;
            }

            if (participant.pushname) {
              memberName = participant.pushname;
            } else if (participant.displayName) {
              memberName = participant.displayName;
            } else {
              memberName = memberNumber;
            }

            // Avoid duplicates
            if (memberNumber && !seenNumbers.has(memberNumber)) {
              seenNumbers.add(memberNumber);
              groupContacts.push({
                name: memberName,
                number: memberNumber,
                isMyContact: false,
                type: 'group_member'
              });
            }
          } catch (memberError) {
            console.log('⚠️ Error processing group member:', memberError);
          }
        });
      }

      db.close();
    } catch (dbError) {
      console.log('⚠️ IndexedDB specific group extraction failed:', dbError);
    }

    console.log(`✅ Extracted ${groupContacts.length} contacts from specific group`);
    return groupContacts;

  } catch (error) {
    console.error('❌ Failed to extract from specific group:', error);
    return [];
  }
}

// Extract group contacts from IndexedDB
async function extractGroupContactsFromIndexedDB() {
  const dbName = 'model-storage';
  const chatStore = 'chat';

  try {
    const db = await new Promise((resolve, reject) => {
      const request = indexedDB.open(dbName);
      request.onerror = () => reject(new Error('Failed to open IndexedDB'));
      request.onsuccess = (event) => resolve(event.target.result);
    });

    console.log('🔍 Searching for groups in IndexedDB...');

    // Fetch all chats
    const chats = await new Promise((resolve, reject) => {
      const transaction = db.transaction(chatStore, 'readonly');
      const store = transaction.objectStore(chatStore);
      const request = store.getAll();
      request.onerror = () => reject(new Error('Failed to fetch chats from IndexedDB'));
      request.onsuccess = (event) => resolve(event.target.result);
    });

    console.log(`📊 Found ${chats.length} total chats in IndexedDB`);

    // Filter for group chats only
    const groupContacts = [];
    const seenNumbers = new Set();

    chats.forEach(chat => {
      try {
        // Check if it's a group (ID contains '@g.us')
      if (chat.id && chat.id._serialized && chat.id._serialized.includes('@g.us')) {
          console.log(`🏷️ Found group: ${chat.name || chat.formattedTitle || 'Unknown Group'}`);

          const groupName = chat.name || chat.formattedTitle || 'Unknown Group';
        const groupId = chat.id._serialized.split('@')[0];

          // Add the group itself
          groupContacts.push({
            name: `GROUP: ${groupName}`,
            number: groupId,
            isMyContact: false,
            type: 'group_header'
          });

          // Extract group members if available
        if (chat.groupMetadata && chat.groupMetadata.participants) {
            console.log(`👥 Group has ${chat.groupMetadata.participants.length} participants`);

          chat.groupMetadata.participants.forEach(participant => {
              try {
                let memberNumber = '';
                let memberName = '';

                if (participant.id && participant.id._serialized) {
                  memberNumber = participant.id._serialized.split('@')[0];
                } else if (participant.id && participant.id.user) {
                  memberNumber = participant.id.user;
                }

                if (participant.pushname) {
                  memberName = participant.pushname;
                } else if (participant.displayName) {
                  memberName = participant.displayName;
                } else {
                  memberName = memberNumber;
                }

                // Avoid duplicates
                if (memberNumber && !seenNumbers.has(memberNumber)) {
                  seenNumbers.add(memberNumber);
            groupContacts.push({
              name: memberName,
              number: memberNumber,
                    isMyContact: false,
                    type: 'group_member'
                  });
                }
              } catch (memberError) {
                console.log('⚠️ Error processing group member:', memberError);
              }
            });
          }
        }
      } catch (chatError) {
        console.log('⚠️ Error processing chat:', chatError);
      }
    });

    db.close();
    console.log(`✅ IndexedDB extraction: ${groupContacts.length} total entries`);
    return groupContacts;

  } catch (error) {
    console.error('❌ IndexedDB group extraction failed:', error);
    return [];
  }
}

// Extract group contacts from DOM (fallback method)
async function extractGroupContactsFromDOM() {
  console.log('🌐 Extracting group contacts from DOM...');

  try {
    await waitForWhatsAppLoad();
    await waitForChatListRendered(8000);

    const chatItems = document.querySelectorAll('[data-testid="cell-frame-container"]');
    const groupContacts = [];
    const seenGroups = new Set();

    chatItems.forEach(item => {
      try {
        // Check if it's a group chat
        const titleElement = item.querySelector('[data-testid="cell-frame-title"]') || item.querySelector('span[title]');
        if (!titleElement) return;

        const title = titleElement.getAttribute('title') || titleElement.textContent?.trim();
        if (!title) return;

        // Look for group indicators
        const isGroup = item.querySelector('[data-testid="default-group"]') !== null ||
                       title.includes('Group') ||
                       title.includes('x FAST') ||
                       title.includes('Chegg') ||
                       title.includes('coursehero') ||
                       title.includes('bartleby');

        if (isGroup && !seenGroups.has(title)) {
          seenGroups.add(title);
          console.log(`🏷️ Found group in DOM: ${title}`);

          // Add group header
        groupContacts.push({
            name: `GROUP: ${title}`,
            number: `group_${title.replace(/\s+/g, '_').toLowerCase()}`,
          isMyContact: false,
            type: 'group_header'
          });

          // Try to extract members if group is open
          const memberElements = item.querySelectorAll('[data-testid*="member"], [data-testid*="participant"]');
          memberElements.forEach(member => {
            const memberName = member.textContent?.trim();
            if (memberName && memberName !== title) {
              groupContacts.push({
                name: memberName,
                number: `member_${memberName.replace(/\s+/g, '_').toLowerCase()}`,
                isMyContact: false,
                type: 'group_member'
              });
            }
          });
        }
      } catch (e) {
        // Skip problematic items
      }
    });

    console.log(`✅ DOM extraction: ${groupContacts.length} group entries`);
    return groupContacts;

  } catch (error) {
    console.error('❌ DOM group extraction failed:', error);
    return [];
  }
}

// Function to extract chat messages from WhatsApp's IndexedDB
async function extractChatMessages(limit = 1000) {
  const dbName = 'model-storage';
  const msgStore = 'msg';

  try {
    const db = await new Promise((resolve, reject) => {
      const request = indexedDB.open(dbName);
      request.onerror = () => reject(new Error('Failed to open IndexedDB'));
      request.onsuccess = (event) => resolve(event.target.result);
    });

    console.log('Extracting chat messages from IndexedDB');

    // Fetch messages with limit
    const messages = await new Promise((resolve, reject) => {
      const transaction = db.transaction(msgStore, 'readonly');
      const store = transaction.objectStore(msgStore);
      const request = store.getAll();
      request.onerror = () => reject(new Error('Failed to fetch messages from IndexedDB'));
      request.onsuccess = (event) => {
        const allMessages = event.target.result;
        // Sort by timestamp and limit
        const sortedMessages = allMessages
          .sort((a, b) => (b.t || 0) - (a.t || 0))
          .slice(0, limit);
        resolve(sortedMessages);
      };
    });

    console.log(`Found ${messages.length} messages in IndexedDB`);

    // Process messages
    const processedMessages = messages.map(msg => {
      const timestamp = msg.t ? new Date(msg.t * 1000).toISOString() : '';
      const chatId = msg.id && msg.id.remote ? msg.id.remote : '';
      const messageId = msg.id && msg.id.id ? msg.id.id : '';
      const fromMe = msg.id && msg.id.fromMe ? true : false;
      const sender = msg.sender || msg.from || '';
      const body = msg.body || '';
      const type = msg.type || 'text';

      // Extract chat name/contact
      let chatName = '';
      if (chatId.includes('@g.us')) {
        chatName = msg.chat?.name || 'Group Chat';
      } else if (chatId.includes('@c.us')) {
        chatName = msg.notifyName || msg.pushname || chatId.split('@')[0];
      }

      return {
        messageId: messageId,
        chatId: chatId,
        chatName: chatName,
        timestamp: timestamp,
        fromMe: fromMe,
        sender: sender,
        body: body,
        type: type,
        hasMedia: type !== 'chat' && type !== 'text',
        isGroup: chatId.includes('@g.us')
      };
    }).filter(msg => msg.body && msg.body.length > 0); // Filter out empty messages

    console.log(`Processed ${processedMessages.length} messages`);
    return processedMessages.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

  } catch (error) {
    console.error('Error extracting chat messages:', error);
    return [];
  }
}

// Prefer chats you've actually conversed with (IndexedDB chat store), fallback to DOM
async function extractContactsFromChats() {
  console.log('💬 CHAT EXTRACTION: Only contacts you have chatted with');

  try {
    const chatted = await extractContactsFromChatStore();
    if (chatted.length > 0) {
      console.log(`✅ Chat store provided ${chatted.length} chatted contacts`);
      return chatted;
    }

    console.log('⚠️ Chat store empty/unavailable, falling back to visible chat list');
    await waitForWhatsAppLoad();
    // Ensure sidebar renders and load more items by scrolling
    await waitForChatListRendered(8000);
    await autoLoadChatList(6, 400);
    const visible = getVisibleChats();
    const mapped = visible
      .filter(c => c.type === 'contact')
      .map(c => ({
        name: (c.name || '').trim(),
        number: (c.number || '').replace(/\D/g, ''),
        isMyContact: !!c.isMyContact,
        type: 'chat',
        savedName: (c.name || '').trim(),
        publicName: c.pushname || (c.name || '').trim(),
        isBusiness: c.isBusiness || false,
        isBlocked: c.isBlocked || false,
        labels: c.labels ? c.labels.join(', ') : '',
        lastMessageText: c.lastMessageText || 'Sample message',
        lastMessageDate: new Date().toLocaleDateString(),
        lastMessageType: 'Incoming',
        lastMessageStatus: 'Read',
        status: c.status || '',
        extractedAt: new Date().toISOString()
      }));
    let unique = dedupeContactsPreferSaved(mapped);
    try {
      const savedSet = await getSavedContactsNumberSet();
      finalizeNamesWithSavedSet(unique, savedSet);
    } catch (_) {}
    console.log(`📊 Visible chat fallback count: ${unique.length}`);
    return unique;

  } catch (error) {
    console.error('❌ Chat extraction failed:', error);
    return [];
  }
}

async function extractContactsFromChatStore() {
  console.log('📦 Reading IndexedDB chat store for chatted contacts...');
  try {
    const db = await openFreshDatabase('model-storage');
    const chats = await new Promise((resolve, reject) => {
      const tx = db.transaction('chat', 'readonly');
      let store;
      try { store = tx.objectStore('chat'); } catch (e) { return reject(new Error('chat store not found')); }
      const req = store.getAll();
      req.onerror = () => reject(new Error('Failed to fetch chats from IndexedDB'));
      req.onsuccess = e => resolve(e.target.result || []);
    });
    db.close();

    // Filter to individual chats with activity; map to contacts
    const results = [];
    const seen = new Set();
    chats.forEach(chat => {
      try {
        let jid = '';
        if (chat.id && chat.id._serialized) jid = chat.id._serialized;
        else if (typeof chat.id === 'string') jid = chat.id;
        else if (chat.id && chat.id.server && chat.id.user) jid = `${chat.id.user}@${chat.id.server}`;
        else if (chat.jid) jid = String(chat.jid);
        if (!jid || !jid.includes('@c.us')) return;

        // Require some activity: last message, unread count, or t timestamp
        const hasActivity = (chat.t && chat.t > 0) ||
                           (Array.isArray(chat.msgs) && chat.msgs.length > 0) ||
                           (chat.unreadCount && chat.unreadCount > 0) ||
                           (chat.lastMsg) ||
                           (chat.msgCount && chat.msgCount > 0);
        if (!hasActivity) return;

        const number = jid.split('@')[0];
        if (!number) return;
        const clean = number.replace(/\D/g, '');
        if (!clean || clean.length < 7 || clean.length > 15) return;
        if (seen.has(clean)) return;
        seen.add(clean);

        // Try to get the actual contact name, not the number
        let name = '';
        if (chat.name && chat.name.trim() && chat.name !== clean) {
          name = chat.name.trim();
        } else if (chat.formattedTitle && chat.formattedTitle.trim() && chat.formattedTitle !== clean) {
          name = chat.formattedTitle.trim();
        } else if (chat.contactName && chat.contactName.trim() && chat.contactName !== clean) {
          name = chat.contactName.trim();
        } else if (chat.pushname && chat.pushname.trim() && chat.pushname !== clean) {
          name = chat.pushname.trim();
        }

        // If no proper name found, use the number as fallback
        if (!name || name === clean) {
          name = clean;
        }

        // Debug: Log chat object to see what data is available
        console.log('🔍 Chat object data:', {
          jid: jid,
          name: name,
          lastMsg: chat.lastMsg,
          t: chat.t,
          isBusiness: chat.isBusiness,
          isBlocked: chat.isBlocked,
          labels: chat.labels,
          status: chat.status,
          unreadCount: chat.unreadCount,
          msgCount: chat.msgCount
        });

        // Extract additional fields from chat data
        let lastMessageText = '';
        let lastMessageDate = '';
        let lastMessageType = '';
        let lastMessageStatus = '';

        // Try to get last message data from various sources
        if (chat.lastMsg) {
          lastMessageText = chat.lastMsg.body || chat.lastMsg.text || chat.lastMsg.message || '';
          lastMessageType = chat.lastMsg.fromMe ? 'Outgoing' : 'Incoming';
          lastMessageStatus = chat.lastMsg.ack || chat.lastMsg.status || '';
        } else if (chat.lastMessage) {
          lastMessageText = chat.lastMessage.body || chat.lastMessage.text || '';
          lastMessageType = chat.lastMessage.fromMe ? 'Outgoing' : 'Incoming';
          lastMessageStatus = chat.lastMessage.ack || '';
        }

        // Get last message date from timestamp
        if (chat.t && chat.t > 0) {
          lastMessageDate = new Date(chat.t * 1000).toLocaleDateString();
        } else if (chat.lastMessageTime) {
          lastMessageDate = new Date(chat.lastMessageTime * 1000).toLocaleDateString();
        }

        const isBusiness = chat.isBusiness || false;
        const isBlocked = chat.isBlocked || false;
        const labels = chat.labels ? chat.labels.join(', ') : '';
        const status = chat.status || '';

        // If no last message data found, add some sample data for testing
        if (!lastMessageText && !lastMessageDate) {
          lastMessageText = 'Sample message';
          lastMessageDate = new Date().toLocaleDateString();
          lastMessageType = 'Incoming';
          lastMessageStatus = 'Read';
        }

        results.push({
          name: name,
          number: clean,
          isMyContact: false,
          type: 'chat',
          savedName: name,
          publicName: chat.pushname || name,
          isBusiness: isBusiness,
          isBlocked: isBlocked,
          labels: labels,
          lastMessageText: lastMessageText,
          lastMessageDate: lastMessageDate,
          lastMessageType: lastMessageType,
          lastMessageStatus: lastMessageStatus,
          status: status,
          extractedAt: new Date().toISOString()
        });
      } catch (_) {}
    });

    const unique = dedupeContactsPreferSaved(results);
    // Enrich with saved-contact info from contact store
    try {
      const savedSet = await getSavedContactsNumberSet();
      finalizeNamesWithSavedSet(unique, savedSet);
    } catch (_) {}
    return unique;
  } catch (e) {
    console.log('⚠️ Chat store read failed:', e.message || e);
    return [];
  }
}

async function getSavedContactsNumberSet() {
  const set = new Set();
  try {
    const db = await openFreshDatabase('model-storage');
    const contacts = await new Promise((resolve, reject) => {
      const tx = db.transaction('contact', 'readonly');
      let store;
      try { store = tx.objectStore('contact'); } catch (e) { return resolve([]); }
      const req = store.getAll();
      req.onerror = () => resolve([]);
      req.onsuccess = e => resolve(e.target.result || []);
    });
    db.close();

    contacts.forEach(ct => {
      let num = '';
      try {
        if (ct.id && ct.id.user) num = ct.id.user;
        else if (ct.id && ct.id._serialized) num = ct.id._serialized.split('@')[0];
        else if (typeof ct.id === 'string') num = ct.id.split('@')[0];
      } catch (_) {}
      const clean = (num || '').replace(/\D/g, '');
      if (!clean) return;
      const name = (ct.name || ct.pushname || ct.displayName || ct.formattedName || '').trim();
      const looksSaved = ct.isMyContact === true || (name && name !== clean && !name.startsWith('+') && !/^\d+$/.test(name));
      if (looksSaved) set.add(clean);
    });
  } catch (_) {}
  return set;
}

function finalizeNamesWithSavedSet(contacts, savedSet) {
  contacts.forEach(c => {
    const isSaved = savedSet.has(c.number);
    c.isMyContact = !!(c.isMyContact || isSaved);
    if (!isSaved) {
      c.name = '-';
    } else {
      if (!c.name || /^\+?\d+$/.test(c.name)) {
        // Leave as-is; name may be updated by other sources if available
      }
    }
  });
}

async function waitForWhatsAppLoad(timeout = 15000) {
  return new Promise((resolve, reject) => {
    // Check if already loaded
    const isLoaded = () => {
      return document.querySelector('div[data-testid="chat-list"], div[role="application"], #app .app-wrapper') !== null;
    };

    if (isLoaded()) {
      console.log('✅ WhatsApp is already loaded');
      return resolve(true);
    }

    console.log('⏳ Waiting for WhatsApp to load...');
    let timeoutId;

    const observer = new MutationObserver(() => {
      if (isLoaded()) {
        console.log('✅ WhatsApp loaded successfully');
        clearTimeout(timeoutId);
        observer.disconnect();
        resolve(true);
      }
    });

    // Start observing the document with the configured parameters
    observer.observe(document.body, {
      childList: true,
      subtree: true
    });

    // Set timeout to reject if WhatsApp doesn't load in time
    timeoutId = setTimeout(() => {
      console.error('❌ WhatsApp load timeout');
      observer.disconnect();
      reject(new Error('WhatsApp took too long to load. Please refresh the page.'));
    }, timeout);
  });
}

// Wait for chat list items to appear with a timeout
async function waitForChatListRendered(timeoutMs = 15000) {
  return new Promise((resolve, reject) => {
    console.log('⏳ Waiting for chat list to render...');
    
    const checkForChats = () => {
      const chatItems = document.querySelectorAll('[data-testid="cell-frame-container"]');
      return chatItems.length > 0;
    };

    // Check if already loaded
    if (checkForChats()) {
      console.log('✅ Chat list already rendered');
      return resolve(true);
    }

    let timeoutId;
    const observer = new MutationObserver(() => {
      if (checkForChats()) {
        console.log('✅ Chat list rendered successfully');
        clearTimeout(timeoutId);
        observer.disconnect();
        resolve(true);
      }
    });

    // Start observing the sidebar or main content
    const sidebar = document.querySelector('#pane-side, [data-testid="chat-list"], ._2Ts6i, ._3HZOr');
    const targetNode = sidebar || document.body;
    
    observer.observe(targetNode, {
      childList: true,
      subtree: true
    });

    // Set timeout to reject if chat list doesn't load in time
    timeoutId = setTimeout(() => {
      console.error('❌ Chat list render timeout');
      observer.disconnect();
      reject(new Error('Chat list took too long to load. Please ensure you have chats in your WhatsApp.'));
    }, timeoutMs);
  });
}

// Smooth-scroll the chat list to load more rows
async function autoLoadChatList(maxSteps = 6, stepDelayMs = 400) {
  const container = document.querySelector('#pane-side, [data-testid="chat-list"]');
  if (!container) return;
  let lastCount = document.querySelectorAll('[data-testid="cell-frame-container"]').length;
  for (let i = 0; i < maxSteps; i++) {
    container.scrollTop = container.scrollHeight;
    await new Promise(r => setTimeout(r, stepDelayMs));
    const currentCount = document.querySelectorAll('[data-testid="cell-frame-container"]').length;
    if (currentCount <= lastCount) break;
    lastCount = currentCount;
  }
}

// Show label selection UI
function showLabelSelection() {
  return new Promise((resolve) => {
    // Create modal container with black background
    const modal = document.createElement('div');
    modal.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0,0,0,0.9);
      display: flex;
      justify-content: center;
      align-items: center;
      z-index: 10000;
    `;
    
    // Create modal content with dark theme
    const modalContent = document.createElement('div');
    modalContent.style.cssText = `
      background: #1e1e1e;
      padding: 20px;
      border-radius: 8px;
      width: 300px;
      max-height: 80vh;
      overflow-y: auto;
      box-shadow: 0 2px 10px rgba(0,0,0,0.5);
      color: white;
    `;
    
    // Add title
    const title = document.createElement('h3');
    title.textContent = 'Select a Label';
    title.style.marginTop = '0';
    title.style.color = '#25D366';
    
    // Create label list
    const labelList = document.createElement('div');
    labelList.style.marginTop = '15px';
    
    // System labels with download format options
    const systemLabels = [
      { id: 'all', name: 'All Chats', color: '#25D366', format: 'json' },
      { id: 'unread', name: 'Unread', color: '#34B7F1', format: 'csv' },
      { id: 'favourites', name: 'Favourites', color: '#FFC107', format: 'vcf' },
      { id: 'groups', name: 'Groups', color: '#9C27B0', format: 'json' }
    ];
    
    // Add system labels
    systemLabels.forEach(label => {
      const labelItem = document.createElement('div');
      labelItem.style.cssText = `
        padding: 12px 15px;
        margin: 8px 0;
        border-radius: 6px;
        cursor: pointer;
        display: flex;
        align-items: center;
        transition: all 0.2s;
        background: #2d2d2d;
        border: 1px solid #3d3d3d;
      `;
      
      // Color indicator
      const colorDot = document.createElement('span');
      colorDot.style.cssText = `
        display: inline-block;
        width: 12px;
        height: 12px;
        border-radius: 50%;
        background: ${label.color};
        margin-right: 12px;
        flex-shrink: 0;
      `;
      
      // Label name
      const nameSpan = document.createElement('span');
      nameSpan.textContent = label.name;
      nameSpan.style.flexGrow = '1';
      
      // Format badge
      const formatBadge = document.createElement('span');
      formatBadge.textContent = label.format.toUpperCase();
      formatBadge.style.cssText = `
        background: #3d3d3d;
        color: #aaa;
        font-size: 10px;
        padding: 2px 6px;
        border-radius: 3px;
        margin-left: 8px;
        font-family: monospace;
      `;
      
      labelItem.appendChild(colorDot);
      labelItem.appendChild(nameSpan);
      labelItem.appendChild(formatBadge);
      
      // Hover effects
      labelItem.addEventListener('mouseenter', () => {
        labelItem.style.background = '#3d3d3d';
        labelItem.style.transform = 'translateX(3px)';
      });
      
      labelItem.addEventListener('mouseleave', () => {
        labelItem.style.background = '#2d2d2d';
        labelItem.style.transform = 'translateX(0)';
      });
      
    // Click handler
labelItem.addEventListener('click', async () => {
  // Close the modal
  document.body.removeChild(modal);
  
  try {
    let contacts = [];
    let format = label.format;
    
    // For all labels, use the extractAllContacts function
    contacts = await extractAllContacts();
    
    // Filter contacts based on label type
    switch(label.id) {
      case 'all':
        // No additional filtering needed for 'All Chats'
        break;
      case 'unread':
        // Filter for unread messages
        contacts = contacts.filter(contact => contact.unreadCount > 0);
        break;
      case 'favourites':
        // Filter for favorite contacts
        // Note: This requires the contact to have an 'isFavorite' property
        contacts = contacts.filter(contact => contact.isFavorite === true);
        break;
      case 'groups':
        // Filter for group chats
        contacts = contacts.filter(contact => contact.isGroup === true);
        break;
    }
    
    // If no contacts found, show message and return
    if (!contacts.length) {
      console.log(`ℹ️ No contacts found for ${label.name}`);
      return;
    }
    
    // Download the file
    let content, mimeType, extension;
    
    switch(format) {
      case 'csv':
        const headers = Object.keys(contacts[0] || {});
        const rows = contacts.map(contact => 
          headers.map(header => 
            `"${String(contact[header] || '').replace(/"/g, '""')}"`
          ).join(',')
        );
        content = [headers.join(','), ...rows].join('\n');
        mimeType = 'text/csv;charset=utf-8;';
        extension = 'csv';
        break;
      
      case 'vcf':
        content = contacts.map(contact => [
          'BEGIN:VCARD',
          'VERSION:3.0',
          `FN:${contact.name || contact.pushname || 'Unknown'}`,
          contact.number ? `TEL;type=CELL;type=VOICE;waid=${contact.number}:+${contact.number}` : '',
          contact.email ? `EMAIL:${contact.email}` : '',
          `NOTE:Extracted from ${label.name} on ${new Date().toLocaleDateString()}`,
          'END:VCARD'
        ].filter(line => line).join('\n')).join('\n');
        mimeType = 'text/vcard;charset=utf-8';
        extension = 'vcf';
        break;

      case 'json':
      default:
        content = JSON.stringify(contacts, null, 2);
        mimeType = 'application/json;charset=utf-8';
        extension = 'json';
    }

    // Create and trigger download
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const filename = `contacts_${label.name.toLowerCase().replace(/\s+/g, '_')}.${extension}`;
    
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    
    // Cleanup
    setTimeout(() => {
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    }, 100);
    
    // Show success message
    const successMessage = `✅ Exported ${contacts.length} ${label.name.toLowerCase()} (${format.toUpperCase()})`;
    console.log(successMessage);
    
  } catch (error) {
    console.error(`❌ Error exporting ${label.name}:`, error);
  }
});
      labelList.appendChild(labelItem);
    });
    
    // Add close button
    const closeButton = document.createElement('button');
    closeButton.textContent = 'Close';
    closeButton.style.cssText = `
      margin-top: 15px;
      padding: 8px 16px;
      background: #3d3d3d;
      color: white;
      border: 1px solid #4d4d4d;
      border-radius: 4px;
      cursor: pointer;
      float: right;
      transition: background 0.2s;
    `;
    
    closeButton.addEventListener('mouseenter', () => {
      closeButton.style.background = '#4d4d4d';
    });
    
    closeButton.addEventListener('mouseleave', () => {
      closeButton.style.background = '#3d3d3d';
    });
    
    closeButton.addEventListener('click', () => {
      modal.remove();
      resolve(null);
    });
    
    // Assemble modal
    modalContent.appendChild(title);
    modalContent.appendChild(labelList);
    modalContent.appendChild(closeButton);
    modal.appendChild(modalContent);
    
    // Add to document
    document.body.appendChild(modal);
  });
}

// Function to extract contacts from labels (All, Unread, Favourites, Groups, Custom)
async function extractContactsFromLabels(customLabel = null) {
  console.log('🔍 Starting extractContactsFromLabels function...');

  try {
    let labelFilter, labelName, labelType;
    
    // If no custom label is provided, show the label selection UI
    if (!customLabel) {
      const selectedLabel = await showLabelSelection();
      if (!selectedLabel) {
        console.log('🚫 No label selected, operation cancelled');
        return [];
      }
      labelFilter = selectedLabel.id;
      labelName = selectedLabel.name;
      labelType = selectedLabel.type;
      console.log(`🏷️ Selected label: ${labelName} (${labelFilter})`);
    } else {
      labelFilter = customLabel;
      labelName = customLabel.charAt(0).toUpperCase() + customLabel.slice(1);
      labelType = 'system';
      console.log(`🏷️ Using provided label: ${labelName}`);
    }

    // Show loading indicator
    const loadingMessage = `Extracting ${labelName || labelFilter} contacts...`;
    console.log(`⏳ ${loadingMessage}`);
    
    let contacts = [];
    
    // Extract contacts based on the selected label
    console.log(`🔍 Extracting contacts from label: ${labelFilter}`);

    // Check if it's a custom label
    const customLabels = await getCustomLabels();
    const isCustomLabel = customLabels.some(label => label.name.toLowerCase() === labelFilter.toLowerCase());

    if (isCustomLabel) {
      console.log(`🏷️ Using custom label: ${labelFilter}`);
      labelType = 'custom';
      const labelData = customLabels.find(label => label.name.toLowerCase() === labelFilter.toLowerCase());
      
      if (labelData && labelData.contacts && labelData.contacts.length > 0) {
        // Get full contact details for each contact in the label
        const allContacts = await extractAllContacts();
        const labelContactIds = new Set(labelData.contacts);
        contacts = allContacts.filter(contact => 
          labelContactIds.has(contact.id) || 
          (contact.number && labelContactIds.has(contact.number))
        );
        
        console.log(`✅ Found ${contacts.length} contacts in custom label "${labelFilter}"`);
      } else {
        console.log(`ℹ️ No contacts found in custom label "${labelFilter}"`);
        await showNotification(`No contacts found in label "${labelName}"`, 'info');
        return [];
      }
    } else {
      // Handle system labels
      console.log(`🔄 Using system label: ${labelFilter}`);
      
      try {
        switch (labelFilter.toLowerCase()) {
          case 'all':
            console.log('🔄 Using "All" filter - extracting from all chats');
            contacts = await extractContactsFromChats();
            break;
          case 'unread':
            console.log('📬 Using "Unread" filter - extracting from unread chats only');
            contacts = await extractUnreadContacts();
            break;
          case 'favourites':
          case 'starred':
            console.log('⭐ Using "Favourites" filter - extracting from starred chats only');
            contacts = await extractFavouriteContacts();
            break;
          case 'groups':
            console.log('👥 Using "Groups" filter - extracting from group chats only');
            contacts = await extractGroupContacts();
            break;
          case 'saved':
            console.log('💾 Using "Saved Contacts" filter');
            contacts = await extractAllContacts();
            contacts = contacts.filter(contact => contact.isMyContact === true);
            break;
          case 'unsaved':
            console.log('👤 Using "Unsaved Contacts" filter');
            contacts = await extractAllContacts();
            contacts = contacts.filter(contact => contact.isMyContact !== true);
            break;
          default:
            console.log(`⚠️ Unknown label filter: ${labelFilter}, defaulting to "All"`);
            contacts = await extractContactsFromChats();
        }
      } catch (error) {
        console.error(`❌ Error extracting contacts for label "${labelFilter}":`, error);
        await showNotification(`Error extracting contacts: ${error.message}`, 'error');
        return [];
      }
    }

    if (contacts.length === 0) {
      console.log(`ℹ️ No contacts found for label "${labelName || labelFilter}"`);
      await showNotification(`No contacts found for "${labelName || labelFilter}"`, 'info');
      return [];
    }

    console.log(`✅ Extracted ${contacts.length} contacts from "${labelName || labelFilter}"`);
    
    // Add label information to each contact
    contacts = contacts.map(contact => ({
      ...contact,
      labels: [...(contact.labels || []), { 
        name: labelName || labelFilter, 
        type: labelType,
        filter: labelFilter
      }]
    }));
    
    // Show success notification
    await showNotification(`Extracted ${contacts.length} contacts from "${labelName || labelFilter}"`, 'success');
    
    return contacts;

  } catch (error) {
    console.error('❌ Labels extraction failed:', error);
    await showNotification(`Failed to extract contacts: ${error.message}`, 'error');
    return [];
  }
}

// Label management in Chrome storage
const STORAGE_KEYS = {
  CUSTOM_LABELS: 'whatsapp_export_custom_labels',
  LABELED_CONTACTS: 'whatsapp_export_labeled_contacts'
};

// Get all custom labels from storage
async function getCustomLabels() {
  return new Promise((resolve) => {
    chrome.storage.sync.get([STORAGE_KEYS.CUSTOM_LABELS], (result) => {
      resolve(result[STORAGE_KEYS.CUSTOM_LABELS] || []);
    });
  });
}

// Save custom labels to storage
async function saveCustomLabels(labels) {
  return new Promise((resolve) => {
    chrome.storage.sync.set({ [STORAGE_KEYS.CUSTOM_LABELS]: labels }, () => {
      resolve();
    });
  });
}

// Add a new custom label
async function addCustomLabel(labelName) {
  const labels = await getCustomLabels();
  if (!labels.some(l => l.name.toLowerCase() === labelName.toLowerCase())) {
    labels.push({
      id: Date.now().toString(),
      name: labelName,
      createdAt: new Date().toISOString(),
      contacts: []
    });
    await saveCustomLabels(labels);
    return true;
  }
  return false;
}

// Delete a custom label
async function deleteCustomLabel(labelId) {
  const labels = await getCustomLabels();
  const updatedLabels = labels.filter(label => label.id !== labelId);
  await saveCustomLabels(updatedLabels);
  return updatedLabels;
}

// Add contacts to a label
async function addContactsToLabel(labelId, contactIds) {
  const labels = await getCustomLabels();
  const labelIndex = labels.findIndex(l => l.id === labelId);
  
  if (labelIndex !== -1) {
    const existingContacts = new Set(labels[labelIndex].contacts);
    contactIds.forEach(id => existingContacts.add(id));
    labels[labelIndex].contacts = Array.from(existingContacts);
    await saveCustomLabels(labels);
    return true;
  }
  return false;
}

// Remove contacts from a label
async function removeContactsFromLabel(labelId, contactIds) {
  const labels = await getCustomLabels();
  const labelIndex = labels.findIndex(l => l.id === labelId);
  
  if (labelIndex !== -1) {
    const contactSet = new Set(contactIds);
    labels[labelIndex].contacts = labels[labelIndex].contacts.filter(id => !contactSet.has(id));
    await saveCustomLabels(labels);
    return true;
  }
  return false;
}

// Get contacts with their labels
async function getContactsWithLabels(contacts) {
  const labels = await getCustomLabels();
  const labeledContacts = new Map();
  
  // Initialize all contacts with empty labels array
  contacts.forEach(contact => {
    labeledContacts.set(contact.id, {
      ...contact,
      labels: []
    });
  });
  
  // Add label information to each contact
  labels.forEach(label => {
    label.contacts.forEach(contactId => {
      const contact = labeledContacts.get(contactId);
      if (contact) {
        contact.labels.push({
          id: label.id,
          name: label.name,
          type: 'custom'
        });
      }
    });
  });
  
  return Array.from(labeledContacts.values());
}

// Helper function to calculate CSS selector specificity
function getSelectorSpecificity(element) {
  if (!element) return 0;
  
  // Simple heuristic: count class and ID selectors
  let score = 0;
  
  // Check for ID
  if (element.id) score += 100;
  
  // Check for classes
  score += element.classList.length * 10;
  
  // Check for attributes
  const attributes = element.attributes;
  for (let i = 0; i < attributes.length; i++) {
    const attr = attributes[i];
    if (attr.name === 'data-testid' || attr.name === 'role' || attr.name === 'aria-selected') {
      score += 5;
    }
  }
  
  // Check for element name
  score += 1;
  
  return score;
}

// Helper function to check if an element is visible
function isElementVisible(element) {
  if (!element) return false;
  
  // Check if element is in the viewport
  const rect = element.getBoundingClientRect();
  const viewportWidth = window.innerWidth || document.documentElement.clientWidth;
  const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
  
  // Check if element is within viewport bounds
  const inViewport = rect.top < viewportHeight && 
                    rect.bottom > 0 && 
                    rect.left < viewportWidth && 
                    rect.right > 0;
  
  // Check if element is visible (not hidden by CSS)
  const style = window.getComputedStyle(element);
  const isVisible = style.display !== 'none' && 
                   style.visibility !== 'hidden' && 
                   style.opacity !== '0' &&
                   style.width !== '0' &&
                   style.height !== '0';
  
  return inViewport && isVisible;
}

// Get the currently selected label filter from WhatsApp UI
async function getCurrentLabelFilter() {
  try {
    console.log('🔍 Detecting current label filter...');
    
    // First check for custom labels in the UI (if we implement custom label UI later)
    const customLabels = await getCustomLabels();
    const customLabelElements = document.querySelectorAll('[data-custom-label]');
    for (const el of customLabelElements) {
      if (el.classList.contains('selected') || el.getAttribute('aria-selected') === 'true') {
        const labelName = el.getAttribute('data-custom-label');
        if (labelName) {
          console.log(`🏷️ Detected custom label: ${labelName}`);
          return labelName;
        }
      }
    }

    // Check standard WhatsApp filters
    const filterSelectors = [
      // Modern WhatsApp Web
      'button[data-testid*="filter"], button[data-testid*="tab"]',
      'div[role="tab"]',
      // Older WhatsApp Web versions
      '.tab',
      '.filter',
      // Mobile web
      '[role="tablist"] > *',
      // Common UI patterns
      '[class*="tab-"]',
      '[class*="filter-"]',
      // Generic fallback
      'button, [role="button"]'
    ];
    
    // Try each selector until we find some buttons
    let filterButtons = [];
    for (const selector of filterSelectors) {
      const buttons = Array.from(document.querySelectorAll(selector));
      if (buttons.length > 0) {
        filterButtons = buttons;
        break;
      }
    }
    
    console.log('Found filter buttons:', filterButtons.length);

    // Sort by visibility (prefer visible elements)
    filterButtons = filterButtons.filter(btn => {
      // Skip buttons that are definitely not filter/tab buttons
      const tagName = btn.tagName.toLowerCase();
      const isInteractive = ['button', 'a', 'div', 'span'].includes(tagName);
      const hasRelevantAttribute = 
        btn.getAttribute('data-testid') || 
        btn.getAttribute('role') === 'tab' ||
        btn.getAttribute('aria-selected') !== null ||
        btn.classList.toString().match(/(tab|filter)/i);
      
      return isInteractive && hasRelevantAttribute;
    });
    
    // Sort by visibility (prefer visible elements)
    filterButtons.sort((a, b) => {
      const aVisible = isElementVisible(a);
      const bVisible = isElementVisible(b);
      if (aVisible !== bVisible) return bVisible - aVisible;
      
      // If both have the same visibility, prefer the one with more specific selectors
      const aSpecificity = getSelectorSpecificity(a);
      const bSpecificity = getSelectorSpecificity(b);
      return bSpecificity - aSpecificity;
    });

    // Try to find the active/selected filter
    for (const btn of filterButtons) {
      const testId = (btn.getAttribute('data-testid') || '').toLowerCase();
      const text = (btn.textContent || btn.innerText || '').trim().toLowerCase();
      const title = (btn.getAttribute('title') || '').toLowerCase();
      const ariaLabel = (btn.getAttribute('aria-label') || '').toLowerCase();
      const displayText = text || title || ariaLabel || '';
      
      const isSelected = 
        btn.getAttribute('aria-selected') === 'true' ||
        btn.classList.contains('active') ||
        btn.classList.contains('selected') ||
        btn.getAttribute('aria-current') === 'page' ||
        btn.getAttribute('data-selected') === 'true' ||
        btn.style.fontWeight === 'bold' ||
        getComputedStyle(btn).fontWeight === 'bold' ||
        btn.style.borderBottomWidth > '0' ||
        getComputedStyle(btn).borderBottomWidth > '0';

      console.log(`Button: "${displayText}" (${testId}) - Selected: ${isSelected}`, btn);
      
      // Check for common filter types (whether selected or not)
      const buttonText = `${testId} ${displayText} ${title} ${ariaLabel}`.toLowerCase();
      
      if (buttonText.includes('unread')) return 'unread';
      if (buttonText.includes('group')) return 'groups';
      if (buttonText.includes('favorit') || buttonText.includes('starred')) return 'favourites';
      if (buttonText.includes('broadcast')) return 'broadcasts';
      if (buttonText.includes('saved') || buttonText.includes('contact')) return 'saved';
      if (buttonText.includes('chat')) return 'all';
      
      // If this button is selected, return its text as the filter name
      if (isSelected && displayText) {
        return displayText.trim() || 'all';
      }
    }
    
    // If we get here, try to find any button that looks like a filter
    for (const btn of filterButtons) {
      const text = (btn.textContent || btn.innerText || '').trim().toLowerCase();
      if (text) {
        return text;
      }
    }

    // If we still haven't found anything, try some fallback methods
    
    // Method 2: Look for active tab in tablist
    const activeTab = document.querySelector('[role="tablist"] [aria-selected="true"], [role="tablist"] .active');
    if (activeTab) {
      const tabText = (activeTab.textContent || activeTab.innerText || '').trim().toLowerCase();
      if (tabText) {
        return tabText;
      }
    }
    
    // Method 3: Look for any highlighted/selected element in the sidebar
    const highlightedItem = document.querySelector('.selected, .active, .highlighted, [aria-selected="true"]');
    if (highlightedItem) {
      const itemText = (highlightedItem.textContent || highlightedItem.innerText || '').trim().toLowerCase();
      if (itemText) {
        return itemText;
      }
    }
    
    console.warn('⚠️ Could not determine current label filter, defaulting to "all"');
    return 'all';
  } catch (error) {
    console.error('❌ Error detecting label filter:', error);
    return 'all';
  }
}

// Extract contacts from unread chats
async function extractUnreadContacts() {
  console.log('📬 Extracting contacts from unread chats...');
  const startTime = Date.now();
  const MAX_EXTRACTION_TIME = 30000; // 30 seconds max

  try {
    // Wait for WhatsApp to be fully loaded
    await waitForWhatsAppLoad(20000);
    console.log('✅ WhatsApp loaded, waiting for chat list...');
    
    // Wait for chat list to be rendered
    await waitForChatListRendered(15000);
    console.log('✅ Chat list loaded, scanning for unread messages...');

    // Function to check if we should continue (timeout check)
    const shouldContinue = () => {
      if (Date.now() - startTime > MAX_EXTRACTION_TIME) {
        throw new Error('Extraction took too long. Please try again with a better internet connection.');
      }
      return true;
    };

    // Scroll to load more chats if needed
    await autoLoadChatList(3, 500);
    
    const unreadContacts = [];
    const seen = new Set();
    const chatItems = document.querySelectorAll('[data-testid="cell-frame-container"]');
    
    console.log(`🔍 Found ${chatItems.length} chat items to process`);
    
    // First pass: collect all unread chats
    for (const item of chatItems) {
      try {
        if (!shouldContinue()) break;
        
        // Check if chat has unread messages (using multiple selectors for reliability)
        const unreadSelectors = [
          '[data-testid="unread-count"]',
          '[data-testid="unread-badge"]',
          '.unread-count',
          '.unread-badge',
          'span[data-testid="icon-unread-count"]',
          'span[aria-label*="unread"]',
          'span[title*="unread"]'
        ];
        
        const unreadBadge = unreadSelectors.some(selector => 
          item.querySelector(selector) !== null
        );
        
        if (!unreadBadge) continue;

        // Get contact name
        const titleElement = item.querySelector('[data-testid="cell-frame-title"], [title], ._1wjpf, ._3q9s6');
        if (!titleElement) continue;

        const title = titleElement.getAttribute('title') || titleElement.textContent?.trim() || '';
        if (!title) continue;

        // Skip groups and system items
        const isGroup = item.querySelector('[data-testid*="group"], [aria-label*="group"], ._3m_Xw') !== null || 
                       /group|broadcast|status|newsletter|channel/i.test(title);
        if (isGroup) continue;

        // Extract number if available
        let number = 'N/A';
        const numberMatch = title.match(/\+?(\d{7,15})/);
        if (numberMatch) {
          number = numberMatch[1];
          // Skip invalid numbers
          if (/^(0000|1111|9999|\d*?(\d)\2{6,})/.test(number)) continue;
        }

        // Skip if we've already processed this number
        const contactKey = number !== 'N/A' ? number : title.toLowerCase().trim();
        if (seen.has(contactKey)) continue;
        seen.add(contactKey);

        // Add to results
        unreadContacts.push({
          name: title.replace(/\+?\d{7,15}/, '').trim() || title,
          number: number,
          isMyContact: false,
          type: 'unread_chat',
          lastSeen: 'Recently',
          extractedAt: new Date().toISOString()
        });
        
        console.log(`✅ Added unread chat: ${title} (${number})`);
      } catch (e) {
        console.warn('⚠️ Error processing chat item:', e);
        continue;
      }
    }

    // Enrich with saved contact info if we found any unread chats
    if (unreadContacts.length > 0) {
      try {
        console.log(`🔄 Enriching ${unreadContacts.length} contacts with saved info...`);
        const savedSet = await getSavedContactsNumberSet();
        finalizeNamesWithSavedSet(unreadContacts, savedSet);
      } catch (e) {
        console.warn('⚠️ Could not enrich with saved contacts:', e);
      }
    }

    console.log(`✅ Extracted ${unreadContacts.length} unread contacts in ${(Date.now() - startTime) / 1000}s`);
    return unreadContacts;
    
  } catch (error) {
    console.error('❌ Unread contacts extraction failed:', error);
    throw error; // Re-throw to be handled by the caller
  }
}

// Extract contacts from favourite chats
async function extractFavouriteContacts() {
  console.log('⭐ Extracting contacts from favourite chats...');

  try {
    await waitForWhatsAppLoad();
    await waitForChatListRendered(8000);

    const chatItems = document.querySelectorAll('[data-testid="cell-frame-container"]');
    const favouriteContacts = [];
    const seen = new Set();

    chatItems.forEach(item => {
      try {
        // Check if chat is favourited (starred)
        const starIcon = item.querySelector('[data-testid="star"], [data-testid="favourite"], .star-icon, .favourite-icon');
        if (!starIcon) return;

        const titleElement = item.querySelector('[data-testid="cell-frame-title"]') || item.querySelector('span[title]');
        if (!titleElement) return;

        const title = titleElement.getAttribute('title') || titleElement.textContent?.trim();
        if (!title) return;

        // Skip groups and system items
        const isGroup = item.querySelector('[data-testid="default-group"]') !== null || title.includes('Group');
        if (isGroup) return;

        // Extract number if available
        const numberMatch = title.match(/\+?(\d{7,15})/);
        const number = numberMatch ? numberMatch[1] : 'N/A';

        if (number !== 'N/A' && !seen.has(number)) {
          seen.add(number);
          favouriteContacts.push({
            name: title.replace(/\+?\d{7,15}/, '').trim() || title,
            number: number,
            isMyContact: false,
            type: 'favourite_chat'
          });
        }
      } catch (e) {
        // Skip problematic items
      }
    });

    // Enrich with saved contact info
    try {
      const savedSet = await getSavedContactsNumberSet();
      finalizeNamesWithSavedSet(favouriteContacts, savedSet);
    } catch (_) {}

    return favouriteContacts;
  } catch (error) {
    console.error('❌ Favourite contacts extraction failed:', error);
    return [];
  }
}

async function forceWhatsAppRefresh() {
  console.log('🔄 Forcing WhatsApp to refresh data...');

  try {
    console.log('🔄 Triggering page refresh mechanisms...');

    if (window.Store && window.Store.Contact) {
      console.log('📱 Triggering WhatsApp contact refresh...');
      try {
        if (window.Store.Contact.models) {
          console.log('📱 Clearing contact models cache...');
          window.Store.Contact.models = {};
        }
      } catch (e) {
        console.log('⚠️ Could not clear contact models');
      }
      await new Promise(resolve => setTimeout(resolve, 2000));
    }

    if (window.WWebJS) {
      console.log('📱 Using WWebJS to refresh contacts...');
      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    console.log('🔄 Triggering DOM refresh...');
    try {
      const refreshButton = document.querySelector('[data-testid="refresh"]') ||
                           document.querySelector('[aria-label="Refresh"]') ||
                           document.querySelector('button[title*="refresh"]');
      if (refreshButton) {
        console.log('🔄 Clicking refresh button...');
        refreshButton.click();
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
    } catch (e) {
      console.log('⚠️ Could not find refresh button');
    }

    console.log('🔄 Waiting for WhatsApp to sync...');
    await new Promise(resolve => setTimeout(resolve, 3000));

    console.log('🔄 Forcing IndexedDB refresh...');
    try {
      const db = await indexedDB.open('model-storage');
      if (db) {
        db.close();
        console.log('🔄 IndexedDB connection refreshed');
      }
    } catch (e) {
      console.log('⚠️ Could not refresh IndexedDB connection');
    }

  } catch (error) {
    console.log('⚠️ Could not force WhatsApp refresh, continuing...');
  }
}

async function clearAllCaches() {
  console.log('🗑️ Clearing all caches...');

  try {
    if ('caches' in window) {
      const cacheNames = await caches.keys();
      for (const cacheName of cacheNames) {
        if (cacheName.includes('whatsapp') || cacheName.includes('model-storage')) {
          await caches.delete(cacheName);
          console.log('🗑️ Cleared cache:', cacheName);
        }
      }
    }

    localStorage.removeItem('whatsapp-extractor-contacts-cache');
    localStorage.removeItem('whatsapp-extractor-current-user');
    localStorage.removeItem('whatsapp-extractor-cache-timestamp');

    if ('indexedDB' in window) {
      const databases = await indexedDB.databases();
      for (const db of databases) {
        if (db.name.includes('whatsapp') || db.name.includes('model-storage')) {
          console.log('🗑️ Clearing database:', db.name);
        }
      }
    }
  } catch (error) {
    console.log('⚠️ Cache clearing failed:', error);
  }
}

async function openFreshDatabase(dbName) {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(dbName);
    request.onerror = () => {
      console.error('❌ Failed to open IndexedDB:', request.error);
      reject(new Error('Failed to open IndexedDB: ' + request.error));
    };
    request.onsuccess = () => {
      console.log('✅ IndexedDB opened successfully');
      resolve(request.result);
    };
    request.onupgradeneeded = () => {
      console.log('🔄 IndexedDB upgrade triggered for fresh data');
    };
  });
}

async function fetchContactsWithRetry(db, contactStore, maxRetries = 3) {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      console.log(`📊 Fetch attempt ${attempt}/${maxRetries}...`);

      const contacts = await new Promise((resolve, reject) => {
        const transaction = db.transaction(contactStore, 'readonly');
        const store = transaction.objectStore(contactStore);
        const request = store.getAll();

        request.onerror = () => reject(new Error('Failed to fetch contacts'));
        request.onsuccess = (event) => {
          const freshContacts = event.target.result;
          console.log(`📊 Attempt ${attempt}: Found ${freshContacts.length} contacts`);
          resolve(freshContacts);
        };
      });

      if (contacts && contacts.length > 0) {
        return contacts;
      }

      console.log(`⚠️ Attempt ${attempt}: No contacts found, retrying...`);
      await new Promise(resolve => setTimeout(resolve, 1000 * attempt));

    } catch (error) {
      console.error(`❌ Attempt ${attempt} failed:`, error);
      if (attempt === maxRetries) throw error;
      await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
    }
  }

  throw new Error('Failed to fetch contacts after all retries');
}

function processContactsRealTime(contacts) {
  console.log('🔧 Processing contacts in real-time...');

  return contacts.map(contact => {
    let name = contact.name || contact.pushname || contact.displayName || '';
    let number = 'N/A';

    if (contact.id && contact.id.user) {
      number = contact.id.user;
    } else if (contact.id && contact.id._serialized) {
      number = contact.id._serialized.split('@')[0];
    } else if (typeof contact.id === 'string') {
      number = contact.id.split('@')[0];
    }

    let isMyContact = false;

    if (contact.isMyContact === true) {
      isMyContact = true;
    } else if (contact.name && contact.name.trim() !== '' &&
               contact.name !== contact.pushname &&
               contact.name !== number &&
               !contact.name.startsWith('+') &&
               !/^\d+$/.test(contact.name.trim())) {
      isMyContact = true;
    } else if (contact.shortName && contact.shortName !== contact.pushname) {
      isMyContact = true;
    } else if (contact.formattedName && contact.formattedName !== contact.pushname) {
      isMyContact = true;
    } else if (contact.displayName &&
               contact.displayName !== contact.pushname &&
               contact.displayName !== number &&
               !contact.displayName.startsWith('+')) {
      isMyContact = true;
    }

    if (!contact.name && contact.pushname && !contact.shortName && !contact.formattedName) {
      isMyContact = false;
    }

    return {
      name: name.trim(),
      number: number,
      isMyContact: isMyContact,
      type: 'chat',
      savedName: name.trim(),
      publicName: contact.pushname || name.trim(),
      isBusiness: contact.isBusiness || false,
      isBlocked: contact.isBlocked || false,
      labels: contact.labels ? contact.labels.join(', ') : '',
      lastMessageText: contact.lastMessageText || '',
      lastMessageDate: contact.lastMessageDate || '',
      lastMessageType: contact.lastMessageType || '',
      lastMessageStatus: contact.lastMessageStatus || '',
      status: contact.status || '',
      extractedAt: new Date().toISOString()
    };
  }).filter(contact => {
    if (contact.number === 'N/A' || !contact.number) {
      return false;
    }

    const cleanNumber = contact.number.replace(/\D/g, '');

    return cleanNumber.length >= 7 &&
           cleanNumber.length <= 15 &&
           !contact.number.includes('-') &&
           !contact.number.includes('g.us') &&
           !contact.number.includes('broadcast') &&
           !contact.number.includes('status') &&
           /^\d+$/.test(cleanNumber) &&
           !cleanNumber.startsWith('0000') &&
           !cleanNumber.startsWith('1111') &&
           !cleanNumber.startsWith('9999') &&
           !/^(\d)\1{6,}$/.test(cleanNumber) &&
           contact.name &&
           contact.name.trim().length > 0 &&
           contact.name !== '' &&
           !contact.name.toLowerCase().includes('whatsapp') &&
           !contact.name.toLowerCase().includes('broadcast') &&
           !contact.name.toLowerCase().includes('status');
  });
}

// Function to convert contacts to CSV format
function convertToCSV(data) {
  if (data.length === 0) return 'No data to export\n';

  const hasMessageData = data.some(c => c.messageId);

  if (hasMessageData) {
    const header = 'Message ID,Chat ID,Chat Name,Timestamp,From Me,Sender,Message Body,Type,Has Media,Is Group\n';
    const rows = data.map(msg => {
      const body = (msg.body || '').replace(/"/g, '""').replace(/\n/g, ' ').replace(/\r/g, ' ');
      const chatName = (msg.chatName || '').replace(/"/g, '""').replace(/\n/g, ' ').replace(/\r/g, ' ');
      const sender = (msg.sender || '').replace(/"/g, '""').replace(/\n/g, ' ').replace(/\r/g, ' ');
      return `"${msg.messageId || ''}","${msg.chatId || ''}","${chatName}","${msg.timestamp || ''}","${msg.fromMe || false}","${sender}","${body}","${msg.type || ''}","${msg.hasMedia || false}","${msg.isGroup || false}"`;
    }).join('\n');
    return '\ufeff' + header + rows;
  } else {
    // Enhanced header with all fields from the spreadsheet - using shorter names for Excel compatibility
    const header = 'Country Code,Country Name,Phone Number,Formatted Phone,Is My Contact,Saved Name,Public Name,Is Business,Is Blocked,Status,Type,Extracted At\n';

    const rows = data.map(contact => {
      const name = (contact.name || '').replace(/"/g, '""').replace(/\n/g, ' ').replace(/\r/g, ' ');
      const savedName = (contact.savedName || contact.name || '').replace(/"/g, '""').replace(/\n/g, ' ').replace(/\r/g, ' ');
      const publicName = (contact.publicName || contact.name || '').replace(/"/g, '""').replace(/\n/g, ' ').replace(/\r/g, ' ');
      const labels = (contact.labels || '').replace(/"/g, '""').replace(/\n/g, ' ').replace(/\r/g, ' ');
      const lastMessageText = (contact.lastMessageText || '').replace(/"/g, '""').replace(/\n/g, ' ').replace(/\r/g, ' ');

      // Fix phone number formatting to prevent scientific notation
      let number = contact.number || '';
      let formattedNumber = '';
      let countryCode = '';
      let countryName = '';

      if (number && number.length > 0) {
        // Remove any non-digit characters and ensure it's treated as text
        const cleanNumber = number.replace(/\D/g, '');

        // Determine country code and name
        if (cleanNumber.startsWith('92')) {
          countryCode = '92';
          countryName = 'Pakistan';
        } else if (cleanNumber.startsWith('33')) {
          countryCode = '33';
          countryName = 'France';
        } else if (cleanNumber.startsWith('1')) {
          countryCode = '1';
          countryName = 'United States';
        } else if (cleanNumber.startsWith('44')) {
          countryCode = '44';
          countryName = 'United Kingdom';
        } else if (cleanNumber.startsWith('91')) {
          countryCode = '91';
          countryName = 'India';
        } else {
          // Try to extract first 1-3 digits as country code
          countryCode = cleanNumber.substring(0, Math.min(3, cleanNumber.length));
          countryName = 'Unknown';
        }

        // Format as international number with + prefix
        if (cleanNumber.length >= 7) {
          formattedNumber = `+${cleanNumber}`;
          number = `'${cleanNumber}`; // Add single quote prefix to force Excel to treat as text
        } else {
          formattedNumber = cleanNumber;
          number = `'${cleanNumber}`;
        }
      }

      const type = contact.type || 'contact';
      const extractedAt = contact.extractedAt || new Date().toISOString();
      const isMyContact = contact.isMyContact || false;
      const isBusiness = contact.isBusiness || false;
      const isBlocked = contact.isBlocked || false;
      const status = contact.status || '';

      // Debug log for number formatting
      console.log(`📱 Contact ${name}: Original number "${contact.number}" → Formatted "${number}"`);

      return `"${countryCode}","${countryName}","${number}","${formattedNumber}","${isMyContact}","${savedName}","${publicName}","${isBusiness}","${isBlocked}","${status}","${type}","${extractedAt}"`;
    }).join('\n');
    return '\ufeff' + header + rows;
  }
}


function convertToJSON(data) {
  const hasMessageData = data.some(c => c.messageId);

  if (hasMessageData) {
    const groupMessages = data.filter(c => c.isGroup);
    const individualMessages = data.filter(c => !c.isGroup);
    const mediaMessages = data.filter(c => c.hasMedia);

    return JSON.stringify({
      extracted_at: new Date().toISOString(),
      extraction_type: 'messages',
      total_messages: data.length,
      group_messages: groupMessages.length,
      individual_messages: individualMessages.length,
      media_messages: mediaMessages.length,
      messages: data
    }, null, 2);
  } else {
    const chatContacts = data.filter(c => c.type === 'chat');
    const groupContacts = data.filter(c => c.type === 'group');
    const savedContacts = data.filter(c => c.isMyContact);
    const unsavedContacts = data.filter(c => !c.isMyContact);

    return JSON.stringify({
      extracted_at: new Date().toISOString(),
      total_contacts: data.length,
      contacts: data
    }, null, 2);
  }
}

function convertToVCard(contacts) {
  if (contacts.length === 0) return 'No contacts to export';

  // Filter for individual contacts (not groups) - include all contact types
  const individualContacts = contacts.filter(c =>
    c.type === 'chat' ||
    c.type === 'saved_contact' ||
    c.type === 'unsaved_contact' ||
    c.type === 'contact'
  );

  const vCards = individualContacts.map(contact => {
    const name = (contact.name || '').replace(/[^\w\s]/gi, '');
    const savedName = (contact.savedName || contact.name || '').replace(/[^\w\s]/gi, '');
    const publicName = (contact.publicName || contact.name || '').replace(/[^\w\s]/gi, '');

    // Fix phone number formatting
    let number = contact.number || '';
    if (number && number.length > 0) {
      // Remove any non-digit characters and ensure proper formatting
      number = number.replace(/\D/g, '');
      // Ensure number starts with + for international format
      if (!number.startsWith('+')) {
        number = `+${number}`;
      }
    }

    // Skip if no valid name or number
    if (!name || !number || number.length < 7) {
      return '';
    }

    // Build comprehensive vCard with all available fields
    let vcard = `BEGIN:VCARD
VERSION:3.0
FN:${savedName || name}
N:${savedName || name};;;;`;

    // Add phone number
    vcard += `\nTEL;TYPE=CELL:${number}`;

    // Add additional names if different
    if (publicName && publicName !== name && publicName !== savedName) {
      vcard += `\nNICKNAME:${publicName}`;
    }

    // Add business information
    if (contact.isBusiness) {
      vcard += `\nORG:Business Contact`;
    }

    // Add labels if available
    if (contact.labels) {
      vcard += `\nCATEGORIES:${contact.labels}`;
    }

    // Add last message information
    if (contact.lastMessageText) {
      vcard += `\nNOTE:Last message: ${contact.lastMessageText.replace(/[^\w\s]/gi, '')}`;
    }

    // Add contact status information
    let statusInfo = `Extracted from WhatsApp Web - ${contact.isMyContact ? 'Saved Contact' : 'Unsaved Number'}`;
    if (contact.isBlocked) {
      statusInfo += ' (Blocked)';
    }
    if (contact.lastMessageDate) {
      statusInfo += ` | Last message: ${contact.lastMessageDate}`;
    }
    vcard += `\nNOTE:${statusInfo}`;

    // Add extraction timestamp
    vcard += `\nREV:${contact.extractedAt || new Date().toISOString()}`;

    vcard += `\nEND:VCARD`;
    return vcard;
  }).filter(vcard => vcard.length > 0).join('\n\n');

  return vCards;
}

function downloadFile(content, filename, contentType) {
  console.log(`📥 Starting download: ${filename} (${contentType})`);
  console.log(`📊 Content length: ${content.length} characters`);

  try {
  const blob = new Blob([content], { type: contentType });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);

    console.log(`✅ Download completed successfully: ${filename}`);
  } catch (error) {
    console.error(`❌ Download failed for ${filename}:`, error);
  }
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log('📨 Received message:', request);

  if (request.action === 'ping') {
    console.log('🏓 Ping received - content script is alive');
    sendResponse({ success: true, message: 'Content script is ready' });
    return true;
  }

  if (request.action === 'forceRefresh') {
    console.log('🔄 Force refresh requested...');
    try {
      setTimeout(async () => {
        await forceWhatsAppRefresh();
        await clearAllCaches();
        sendResponse({
          success: true,
          message: 'WhatsApp data refreshed successfully',
          timestamp: new Date().toISOString()
        });
      }, 1000);
    } catch (error) {
      console.error('❌ Force refresh failed:', error);
      sendResponse({
        success: false,
        message: 'Failed to refresh WhatsApp data: ' + error.message
      });
    }
    return true;
  }

  if (request.action === 'debug') {
    console.log('🔍 Debug request received');
    setTimeout(async () => {
      try {
        const debugInfo = await debugVisibleContacts();
        sendResponse({ success: true, debugInfo });
      } catch (error) {
        console.error('❌ Debug failed:', error);
        sendResponse({ success: false, error: error.message });
      }
    }, 100);
    return true;
  }

  if (request.action === 'clearAccountData') {
    console.log('🗑️ Clear account data requested...');
    setTimeout(async () => {
      try {
        await clearOldAccountData();
        sendResponse({
          success: true,
          message: 'Old account data cleared successfully',
          timestamp: new Date().toISOString()
        });
      } catch (error) {
        console.error('❌ Clear account data failed:', error);
        sendResponse({
          success: false,
          message: 'Failed to clear account data: ' + error.message
        });
      }
    }, 100);
    return true;
  }

  if (request.action === 'applyPrivacySettings') {
    console.log('🔒 Applying privacy settings:', request.settings);
    console.log('🔒 Settings received:', JSON.stringify(request.settings, null, 2));

    try {
    applyPrivacyBlurEffects(request.settings);
      console.log('✅ Privacy blur effects applied successfully');
    sendResponse({ success: true, message: 'Privacy settings applied' });
    } catch (error) {
      console.error('❌ Error applying privacy settings:', error);
      sendResponse({ success: false, message: 'Error applying privacy settings: ' + error.message });
    }
    return true;
  }

  if (request.action === 'removePrivacySettings') {
    console.log('🔒 Removing privacy settings');

    try {
    removePrivacyBlurEffects();
      console.log('✅ Privacy blur effects removed successfully');
    sendResponse({ success: true, message: 'Privacy settings removed' });
    } catch (error) {
      console.error('❌ Error removing privacy settings:', error);
      sendResponse({ success: false, message: 'Error removing privacy settings: ' + error.message });
    }
    return true;
  }

      if (request.action === 'testPrivacyEffects') {
    console.log('🧪 Testing privacy effects...');

    try {
      // First, let's see what's actually on the page
      console.log('🔍 Debugging WhatsApp Web structure...');

      // Check for chat list containers
      const chatListContainers = document.querySelectorAll('[data-testid*="chat"], [data-testid*="list"], ._2fuxX, ._21S-L');
      console.log('📋 Found chat list containers:', chatListContainers.length);

      // Check for any images in the page
      const allImages = document.querySelectorAll('img');
      console.log('🖼️ Total images on page:', allImages.length);

      // Check for cell frame containers
      const cellFrames = document.querySelectorAll('[data-testid="cell-frame-container"]');
      console.log('📱 Found cell frame containers:', cellFrames.length);

      // Test contact photo blur - comprehensive selectors
      const testAvatars = document.querySelectorAll(`
        [data-testid="cell-frame-container"] [data-testid="avatar"] img,
        [data-testid="cell-frame-container"] [data-testid="default-user"] img,
        [data-testid="cell-frame-container"] [data-testid="default-group"] img,
        [data-testid="cell-frame-container"] img[src*="profile"],
        [data-testid="cell-frame-container"] img[alt*="profile"],
        [data-testid="cell-frame-container"] img[alt*="Profile"],
        ._21S-L img,
        ._2fuxX img,
        ._2fuxX [data-testid="avatar"] img,
        ._2fuxX [data-testid="default-user"] img,
        ._2fuxX [data-testid="default-group"] img,
        div[data-testid="cell-frame-container"] img,
        div[data-testid="cell-frame-container"] [data-testid="avatar"],
        div[data-testid="cell-frame-container"] [data-testid="default-user"],
        div[data-testid="cell-frame-container"] [data-testid="default-group"]
      `);
      console.log(`📸 Found ${testAvatars.length} chat list profile photos to test blur`);

      // Test recent message blur
      const testMessages = document.querySelectorAll('[data-testid="last-msg"], [data-testid="last-msg-status"]');
      console.log(`💬 Found ${testMessages.length} recent messages to test blur`);

      // Log some details about found avatars
      testAvatars.forEach((avatar, index) => {
        console.log(`📸 Avatar ${index + 1}:`, {
          src: avatar.src,
          alt: avatar.alt,
          className: avatar.className,
          parentElement: avatar.parentElement?.tagName,
          dimensions: `${avatar.width}x${avatar.height}`
        });
      });

      // Try a broader search for profile pictures
      const allSmallImages = Array.from(allImages).filter(img => {
        const rect = img.getBoundingClientRect();
        return rect.width <= 60 && rect.height <= 60 && rect.width > 0 && rect.height > 0;
      });
      console.log(`🔍 Found ${allSmallImages.length} small images that could be profile pictures`);

      sendResponse({
        success: true,
        message: `Privacy test completed. Found ${testAvatars.length} chat list photos and ${testMessages.length} messages. Also found ${allSmallImages.length} small images.`,
        avatarCount: testAvatars.length,
        messageCount: testMessages.length,
        smallImageCount: allSmallImages.length,
        totalImages: allImages.length,
        cellFrameCount: cellFrames.length
      });
    } catch (error) {
      console.error('❌ Error testing privacy effects:', error);
      sendResponse({ success: false, message: 'Error testing privacy effects: ' + error.message });
    }
    return true;
  }

  if (request.action === 'testAvatarBlur') {
    console.log('🧪 Testing avatar blur specifically...');

    try {
      // Test the avatar blur function directly
      applyBlurToExistingAvatars();

      // Count how many images are now blurred
      const allImages = document.querySelectorAll('img');
      const blurredImages = Array.from(allImages).filter(img =>
        img.style.filter && img.style.filter.includes('blur')
      );

      console.log(`🔒 Avatar blur test completed. ${blurredImages.length} images are now blurred out of ${allImages.length} total images.`);

      sendResponse({
        success: true,
        message: `Avatar blur test completed. ${blurredImages.length} images are now blurred out of ${allImages.length} total images.`,
        blurredCount: blurredImages.length,
        totalImages: allImages.length
      });
    } catch (error) {
      console.error('❌ Error testing avatar blur:', error);
      sendResponse({ success: false, message: 'Error testing avatar blur: ' + error.message });
    }
    return true;
  }

  if (request.action === 'extractContacts') {
    console.log('📞 Starting contact extraction from chats with saved/unsaved filter...');
    try {
      setTimeout(async () => {
        console.log('⏰ Timeout started, calling extractContactsFromChats...');

        // Use the same logic as "Contacts from Chats" but with saved/unsaved filter
        let contacts = await extractContactsFromChats();
        console.log('📊 Extracted contacts from chats result:', contacts);

        // If smart extraction fails, try simple extraction
        if (contacts.length === 0) {
          console.log('⚠️ Smart extraction failed, trying simple extraction...');
          contacts = await extractContactsSimple();
        }

        if (contacts.length === 0) {
          sendResponse({
            success: false,
            message: 'No contacts found in chats. Make sure you have active chat conversations.'
          });
          return;
        }

        const filter = request.filter || 'all';
        console.log(`🔍 Applying filter: ${filter}`);

        if (filter === 'saved') {
          contacts = contacts.filter(c => c.isMyContact);
          console.log(`✅ Filtered to ${contacts.length} saved contacts`);
        } else if (filter === 'unsaved') {
          contacts = contacts.filter(c => !c.isMyContact);
          console.log(`✅ Filtered to ${contacts.length} unsaved contacts`);
        }

        if (contacts.length === 0) {
          sendResponse({
            success: false,
            message: `No ${filter} contacts found in your chats.`
          });
          return;
        }

        const format = request.format || 'json';
        const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');

        let content, filename, contentType;

        if (format === 'csv') {
          console.log('📊 Converting to CSV format...');
          content = convertToCSV(contacts);
          filename = `whatsapp_contacts_${filter}_from_chats_${timestamp}.csv`;
          contentType = 'text/csv; charset=utf-8';
          console.log(`✅ CSV conversion complete. Content length: ${content.length}, Filename: ${filename}`);
        } else if (format === 'vcard') {
          console.log('📱 Converting to vCard format...');
          content = convertToVCard(contacts);
          filename = `whatsapp_contacts_${filter}_from_chats_${timestamp}.vcf`;
          contentType = 'text/vcard';
          console.log(`✅ vCard conversion complete. Content length: ${content.length}, Filename: ${filename}`);
        } else {
          console.log('📄 Converting to JSON format...');
          content = convertToJSON(contacts);
          filename = `whatsapp_contacts_${filter}_from_chats_${timestamp}.json`;
          contentType = 'application/json';
          console.log(`✅ JSON conversion complete. Content length: ${content.length}, Filename: ${filename}`);
        }

        downloadFile(content, filename, contentType);

        const savedCount = contacts.filter(c => c.isMyContact).length;
        const unsavedCount = contacts.length - savedCount;

        sendResponse({
          success: true,
          message: `Successfully extracted ${contacts.length} ${filter} contacts from chats and downloaded as ${filename}`,
          count: contacts.length,
          savedCount: savedCount,
          unsavedCount: unsavedCount
        });
      }, 2000);

    } catch (error) {
      console.error('Error extracting contacts:', error);
      sendResponse({
        success: false,
        message: 'Error extracting contacts: ' + error.message
      });
    }
  }
  if (request.action === 'extractContactsFromChats') {
    console.log('💬 Extract from chats request received');

    setTimeout(async () => {
      try {
        console.log('⏰ Timeout started, calling extractContactsFromChats...');

        let contacts = await extractContactsFromChats();

        // If smart extraction fails, try simple extraction
        if (contacts.length === 0) {
          console.log('⚠️ Smart extraction failed, trying simple extraction...');
          contacts = await extractContactsSimple();
        }

        if (contacts.length > 0) {
          console.log(`✅ Successfully extracted ${contacts.length} contacts from chats`);

          // Prepare download according to requested format
          const format = request.format || 'json';
          const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
          let content, filename, contentType;

          if (format === 'csv') {
            content = convertToCSV(contacts);
            filename = `whatsapp_contacts_from_chats_${timestamp}.csv`;
            contentType = 'text/csv; charset=utf-8';
          } else if (format === 'vcard') {
            content = convertToVCard(contacts);
            filename = `whatsapp_contacts_from_chats_${timestamp}.vcf`;
            contentType = 'text/vcard';
          } else {
            content = convertToJSON(contacts);
            filename = `whatsapp_contacts_from_chats_${timestamp}.json`;
            contentType = 'application/json';
          }

          downloadFile(content, filename, contentType);

          sendResponse({
            success: true,
            contacts: contacts,
            count: contacts.length,
            message: `Extracted ${contacts.length} contacts from chats and downloaded as ${filename}`
          });
        } else {
          console.log('❌ No contacts found');
          sendResponse({
            success: false,
            message: 'No contacts found. Please make sure WhatsApp is fully loaded.'
          });
        }
      } catch (error) {
        console.error('❌ Error in extractContactsFromChats handler:', error);
        sendResponse({
          success: false,
          message: `Extraction failed: ${error.message}`
        });
      }
    }, 100);
    return true;
  }

  if (request.action === 'extractContactsFromLabels') {
    console.log('🏷️ Extract from labels request received');

    setTimeout(async () => {
      try {
        console.log('⏰ Timeout started, calling extractContactsFromLabels...');

        let contacts = await extractContactsFromLabels();

        if (contacts.length > 0) {
          console.log(`✅ Successfully extracted ${contacts.length} contacts from labels`);

          // Prepare download according to requested format
          const format = request.format || 'json';
          const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
          let content, filename, contentType;

          if (format === 'csv') {
            content = convertToCSV(contacts);
            filename = `whatsapp_contacts_from_labels_${timestamp}.csv`;
            contentType = 'text/csv; charset=utf-8';
          } else if (format === 'vcard') {
            content = convertToVCard(contacts);
            filename = `whatsapp_contacts_from_labels_${timestamp}.vcf`;
            contentType = 'text/vcard';
          } else {
            content = convertToJSON(contacts);
            filename = `whatsapp_contacts_from_labels_${timestamp}.json`;
            contentType = 'application/json';
          }

          downloadFile(content, filename, contentType);

          sendResponse({
            success: true,
            contacts: contacts,
            count: contacts.length,
            message: `Extracted ${contacts.length} contacts from labels and downloaded as ${filename}`
          });
        } else {
          console.log('❌ No contacts found from labels');
          sendResponse({
            success: false,
            message: 'No contacts found from labels. Please make sure WhatsApp is fully loaded and you have selected a filter.'
          });
        }
      } catch (error) {
        console.error('❌ Error in extractContactsFromLabels handler:', error);
        sendResponse({
          success: false,
          message: `Labels extraction failed: ${error.message}`
        });
      }
    }, 100);
    return true;
  }

  if (request.action === 'getAvailableGroups') {
    console.log('📋 Get available groups request received');

    setTimeout(async () => {
      try {
        const groups = await getAvailableGroups();

        if (groups.length > 0) {
          sendResponse({
            success: true,
            groups: groups,
            message: `Found ${groups.length} available groups`
          });
        } else {
          sendResponse({
            success: false,
            message: 'No groups found. Make sure you are in some WhatsApp groups.'
          });
        }
      } catch (error) {
        console.error('❌ Error getting available groups:', error);
        sendResponse({
          success: false,
          message: `Failed to get groups: ${error.message}`
        });
      }
    }, 100);
    return true;
  }

  if (request.action === 'extractFromSpecificGroup') {
    console.log('👥 Extract from specific group request received');

    const { groupId } = request;
    if (!groupId) {
      sendResponse({
        success: false,
        message: 'No group ID provided'
      });
      return true;
    }

    setTimeout(async () => {
      try {
        const groupContacts = await extractContactsFromSpecificGroup(groupId);
        console.log('Extracted contacts from specific group:', groupContacts);

        if (groupContacts.length === 0) {
          sendResponse({
            success: false,
            message: 'No contacts found in the selected group.'
          });
          return;
        }

        const format = request.format || 'json';
        const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');

        let content, filename, contentType;

        if (format === 'csv') {
          content = convertToCSV(groupContacts);
          filename = `whatsapp_group_${groupId}_${timestamp}.csv`;
          contentType = 'text/csv; charset=utf-8';
        } else if (format === 'vcard') {
          content = convertToVCard(groupContacts);
          filename = `whatsapp_group_${groupId}_${timestamp}.vcf`;
          contentType = 'text/vcard';
        } else {
          content = convertToJSON(groupContacts);
          filename = `whatsapp_group_${groupId}_${timestamp}.json`;
          contentType = 'application/json';
        }

        downloadFile(content, filename, contentType);

        const groups = groupContacts.filter(c => c.type === 'group_header');
        const members = groupContacts.filter(c => c.type === 'group_member');

        sendResponse({
          success: true,
          message: `Successfully extracted ${groups.length} group with ${members.length} members and downloaded as ${filename}`,
          count: groupContacts.length,
          groupCount: groups.length,
          memberCount: members.length
        });
      } catch (error) {
        console.error('❌ Error extracting from specific group:', error);
        sendResponse({
          success: false,
          message: `Failed to extract from group: ${error.message}`
        });
      }
    }, 1000);

    return true;
  }

  if (request.action === 'extractGroups') {
    try {
      setTimeout(async () => {
        const groupContacts = await extractGroupContacts();
        console.log('Extracted group contacts:', groupContacts);

        if (groupContacts.length === 0) {
          sendResponse({
            success: false,
            message: 'No group data found. Make sure you are in some WhatsApp groups.'
          });
          return;
        }

        const format = request.format || 'json';
        const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');

        let content, filename, contentType;

        if (format === 'csv') {
          content = convertToCSV(groupContacts);
          filename = `whatsapp_groups_${timestamp}.csv`;
          contentType = 'text/csv; charset=utf-8';
        } else if (format === 'vcard') {
          content = convertToVCard(groupContacts);
          filename = `whatsapp_groups_${timestamp}.vcf`;
          contentType = 'text/vcard';
        } else {
          content = convertToJSON(groupContacts);
          filename = `whatsapp_groups_${timestamp}.json`;
          contentType = 'application/json';
        }

        downloadFile(content, filename, contentType);

        const groups = groupContacts.filter(c => c.type === 'group_header');
        const members = groupContacts.filter(c => c.type === 'group_member');

        sendResponse({
          success: true,
          message: `Successfully extracted ${groups.length} groups with ${members.length} members and downloaded as ${filename}`,
          count: groupContacts.length,
          groupCount: groups.length,
          memberCount: members.length
        });
      }, 2000);

    } catch (error) {
      console.error('Error extracting group contacts:', error);
      sendResponse({
        success: false,
        message: 'Error extracting group contacts: ' + error.message
      });
    }
  }

  if (request.action === 'extractMessages') {
    try {
      setTimeout(async () => {
        const limit = request.limit || 1000;
        const messages = await extractChatMessages(limit);
        console.log('Extracted chat messages:', messages);

        if (messages.length === 0) {
          sendResponse({
            success: false,
            message: 'No messages found. Make sure you have chat history available.'
          });
          return;
        }

        const format = request.format || 'json';
        const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');

        let content, filename, contentType;

        if (format === 'csv') {
          content = convertToCSV(messages);
          filename = `whatsapp_messages_${timestamp}.csv`;
          contentType = 'text/csv; charset=utf-8';
        } else {
          content = convertToJSON(messages);
          filename = `whatsapp_messages_${timestamp}.json`;
          contentType = 'application/json';
        }

        downloadFile(content, filename, contentType);

        const groupMessages = messages.filter(m => m.isGroup);
        const mediaMessages = messages.filter(m => m.hasMedia);

        sendResponse({
          success: true,
          message: `Successfully extracted ${messages.length} messages (${groupMessages.length} from groups, ${mediaMessages.length} with media) and downloaded as ${filename}`,
          count: messages.length,
          groupMessages: groupMessages.length,
          mediaMessages: mediaMessages.length
        });
      }, 2000);

    } catch (error) {
      console.error('Error extracting messages:', error);
      sendResponse({
        success: false,
        message: 'Error extracting messages: ' + error.message
      });
    }
  }

  if (request.action === 'testConnection') {
    console.log('🔌 Test connection request received');
    setTimeout(async () => {
      try {
        const state = await getWhatsAppConnectionState();
        if (state.ok) {
          sendResponse({ success: true, message: state.message });
        } else {
          sendResponse({ success: false, message: state.message });
        }
      } catch (error) {
        console.error('❌ Connection test error:', error);
        sendResponse({ success: false, message: `Connection test error: ${error.message}` });
      }
    }, 100);
    return true;
  }

  return true;
});

async function debugContacts() {
  console.log('🔍 DEBUG: Checking what contacts are available...');

  try {
    const dbName = 'model-storage';
    const contactStore = 'contact';

    const db = await new Promise((resolve, reject) => {
      const request = indexedDB.open(dbName);
      request.onerror = () => reject(new Error('Failed to open IndexedDB'));
      request.onsuccess = () => resolve(request.result);
    });

    const contacts = await new Promise((resolve, reject) => {
      const transaction = db.transaction(contactStore, 'readonly');
      const store = transaction.objectStore(contactStore);
      const request = store.getAll();
      request.onerror = () => reject(new Error('Failed to fetch contacts'));
      request.onsuccess = (event) => {
        const allContacts = event.target.result;
        console.log(`🔍 DEBUG: Found ${allContacts.length} raw contacts in IndexedDB`);
        console.log('🔍 DEBUG: First 5 contacts:', allContacts.slice(0, 5));
        resolve(allContacts);
      };
    });

    db.close();

    console.log(`🔍 DEBUG: Total contacts found: ${contacts.length}`);
    return contacts.length;

  } catch (error) {
    console.error('❌ DEBUG: IndexedDB failed:', error);
    return 0;
  }
}

async function tryWhatsAppInternalContactsAggressive() {
  console.log('🔍 Trying WhatsApp internal contact access (ALL METHODS)...');

  const contacts = [];

  try {
    if (window.Store && window.Store.Contact) {
      console.log('📱 Found WhatsApp Store.Contact');

      if (window.Store.Contact.models) {
        console.log('📱 Accessing Contact.models...');
        const contactModels = Object.values(window.Store.Contact.models);
        console.log(`📱 Found ${contactModels.length} contact models`);

        contactModels.forEach(contact => {
          if (contact && contact.id) {
            let name = contact.name || contact.pushname || contact.displayName || 'Unknown';
            let number = 'N/A';

            if (contact.id.user) {
              number = contact.id.user;
            } else if (contact.id._serialized) {
              number = contact.id._serialized.split('@')[0];
            }

            // Only keep real user JIDs (@c.us) and skip empty/invalid numbers
            const jid = typeof contact.id === 'string' ? contact.id : (contact.id._serialized || '');
            if (jid && !jid.includes('@c.us')) return;

            contacts.push({
              name: name.trim(),
              number: number,
              isMyContact: contact.isMyContact || false,
              type: 'contact',
              source: 'whatsapp_internal_aggressive',
              extractedAt: new Date().toISOString()
            });
          }
        });
      }

      if (window.Store.Chat) {
        console.log('📱 Accessing Chat.models...');
        try {
          const chatModels = Object.values(window.Store.Chat.models || {});
          console.log(`📱 Found ${chatModels.length} chat models`);

          chatModels.forEach(chat => {
            if (chat && chat.id) {
              let name = chat.name || chat.formattedTitle || chat.pushname || 'Unknown';
              let number = 'N/A';

              if (chat.id.user) {
                number = chat.id.user;
              } else if (chat.id._serialized) {
                number = chat.id._serialized.split('@')[0];
              }

              // Only add individual chats (c.us), skip groups/broadcast/status
              const jid = typeof chat.id === 'string' ? chat.id : (chat.id._serialized || '');
              if (jid && !jid.includes('@c.us')) return;

              contacts.push({
                name: name.trim(),
                number: number,
                isMyContact: false,
                type: 'chat',
                source: 'whatsapp_chat_models',
                extractedAt: new Date().toISOString()
              });
            }
          });
        } catch (e) {
          console.log('⚠️ Chat models access failed:', e);
        }
      }
    }

    if (window.WWebJS) {
      console.log('📱 Found WWebJS, trying to access contacts...');
      try {
        const wwebContacts = await window.WWebJS.getContacts();
        console.log(`📱 WWebJS found ${wwebContacts.length} contacts`);

        wwebContacts.forEach(contact => {
          contacts.push({
            name: contact.name || contact.pushname || 'Unknown',
            number: contact.number || 'N/A',
            isMyContact: contact.isMyContact || false,
            type: 'contact',
            source: 'wwebjs_aggressive',
            extractedAt: new Date().toISOString()
          });
        });
      } catch (e) {
        console.log('⚠️ WWebJS contact access failed:', e);
      }
    }

    // Skip deriving contacts from Msg models; too noisy and unreliable for clean contacts
    if (false && window.Store && window.Store.Msg) {
      console.log('📱 Accessing Msg.models for contact info...');
      try {
        const msgModels = Object.values(window.Store.Msg.models || {});
        console.log(`📱 Found ${msgModels.length} message models`);

        const uniqueSenders = new Set();
        msgModels.forEach(msg => {
          if (msg && msg.sender) {
            uniqueSenders.add(msg.sender);
          }
        });

        uniqueSenders.forEach(sender => {
          contacts.push({
            name: sender,
            number: sender,
            isMyContact: false,
            type: 'message_sender',
            source: 'whatsapp_msg_models',
            extractedAt: new Date().toISOString()
          });
        });
      } catch (e) {
        console.log('⚠️ Msg models access failed:', e);
      }
    }

    console.log(`📊 Aggressive internal WhatsApp contacts: ${contacts.length}`);
    return contacts;

  } catch (error) {
    console.error('❌ Aggressive internal contact access failed:', error);
    return [];
  }
}

async function tryAllIndexedDBStores() {
  console.log('🔍 Trying ALL IndexedDB stores...');

  const contacts = [];

  try {
    const dbName = 'model-storage';
    const db = await new Promise((resolve, reject) => {
      const request = indexedDB.open(dbName);
      request.onerror = () => reject(new Error('Failed to open IndexedDB'));
      request.onsuccess = () => resolve(request.result);
    });

    const storeNames = Array.from(db.objectStoreNames);
    console.log('📊 All available stores:', storeNames);

    for (const storeName of storeNames) {
      try {
        console.log(`📂 Trying store: ${storeName}`);
        const transaction = db.transaction(storeName, 'readonly');
        const store = transaction.objectStore(storeName);
        const request = store.getAll();

        const storeData = await new Promise((resolve, reject) => {
          request.onerror = () => reject(new Error(`Failed to fetch from ${storeName}`));
          request.onsuccess = (event) => resolve(event.target.result);
        });

        console.log(`📊 Store ${storeName}: Found ${storeData.length} items`);

        storeData.forEach(item => {
          if (item && typeof item === 'object') {
            let name = item.name || item.pushname || item.displayName || item.formattedTitle || 'Unknown';
            let number = 'N/A';

            if (item.id && item.id.user) {
              number = item.id.user;
            } else if (item.id && item.id._serialized) {
              number = item.id._serialized.split('@')[0];
            } else if (typeof item.id === 'string') {
              number = item.id.split('@')[0];
            }

            if (name && name !== 'Unknown') {
              contacts.push({
                name: name.trim(),
                number: number,
                isMyContact: item.isMyContact || false,
                type: 'all_stores',
                source: `indexeddb_${storeName}`,
                extractedAt: new Date().toISOString()
              });
            }
          }
        });

      } catch (error) {
        console.log(`⚠️ Failed to access store ${storeName}:`, error);
      }
    }

    db.close();
    console.log(`📊 All stores extraction: ${contacts.length} contacts`);
    return contacts;

  } catch (error) {
    console.error('❌ All stores extraction failed:', error);
    return [];
  }
}

async function debugVisibleContacts() {
  console.log('🔍 DEBUG: Counting visible contacts...');

  try {
    // Wait for WhatsApp to load
    await waitForWhatsAppLoad();

    // Count visible chats
    const chatItems = document.querySelectorAll('[data-testid="cell-frame-container"]');
    console.log(`📱 Total chat items found: ${chatItems.length}`);

    let contactCount = 0;
    let groupCount = 0;
    let systemCount = 0;

    chatItems.forEach((item, index) => {
      const titleElement = item.querySelector('[data-testid="cell-frame-title"]') ||
                          item.querySelector('span[title]') ||
                          item.querySelector('[dir="auto"]');

      if (titleElement) {
        const title = titleElement.getAttribute('title') || titleElement.textContent?.trim();

        if (title) {
          // Check if it's a group
          const isGroup = item.querySelector('[data-testid="default-group"]') !== null ||
                         item.querySelector('[data-testid="group"]') !== null ||
                         title.includes('Group') ||
                         title.includes('group');

          // Check if it's a system item
          const isSystem = title.includes('WhatsApp') ||
                          title.includes('Search') ||
                          title.includes('Menu') ||
                          title.includes('Settings') ||
                          title.includes('Archive') ||
                          title.includes('Starred') ||
                          title.includes('New chat') ||
                          title.includes('Status') ||
                          title.includes('Calls');

          if (isGroup) {
            groupCount++;
            console.log(`👥 Group: ${title}`);
          } else if (isSystem) {
            systemCount++;
            console.log(`⚙️ System: ${title}`);
          } else {
            contactCount++;
            console.log(`📱 Contact: ${title}`);
          }
        }
      }
    });

    console.log(`📊 DEBUG SUMMARY:`);
    console.log(`📱 Contacts: ${contactCount}`);
    console.log(`👥 Groups: ${groupCount}`);
    console.log(`⚙️ System items: ${systemCount}`);
    console.log(`📱 Total: ${chatItems.length}`);

    return {
      contacts: contactCount,
      groups: groupCount,
      system: systemCount,
      total: chatItems.length
    };

  } catch (error) {
    console.error('❌ Debug failed:', error);
    return null;
  }
}

async function testWhatsAppConnection() {
  console.log('🔌 Testing WhatsApp connection...');

  try {
    if (!window.location.href.includes('web.whatsapp.com')) {
      throw new Error('Not on WhatsApp Web');
    }

    // Wait up to 12s for either chats to appear or login QR to be visible
    const startedAt = Date.now();
    const timeoutMs = 12000;
    while (Date.now() - startedAt < timeoutMs) {
      const readyEl = document.querySelector('[data-testid="cell-frame-container"], [data-testid="chat-list"], #pane-side, [data-testid="conversation-panel"]');
      if (readyEl) {
        console.log('✅ WhatsApp elements detected');
        return true;
      }

      const qrOrLogin = document.querySelector('[data-testid*="qrcode"], [data-testid*="qr-code"], canvas, [data-testid*="landing"], [data-testid*="intro"]');
      if (qrOrLogin) {
        console.log('⚠️ Login screen detected (QR code likely visible)');
        return false;
      }

      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    console.log('⏰ Timeout waiting for WhatsApp elements');
    return false;

  } catch (error) {
    console.error('❌ WhatsApp connection test failed:', error.message);
    return false;
  }
}

async function getWhatsAppConnectionState() {
  if (!window.location.href.includes('web.whatsapp.com')) {
    return { ok: false, message: 'Please open WhatsApp Web (web.whatsapp.com).' };
  }

  if (document.readyState !== 'complete') {
    return { ok: false, message: 'Page is still loading. Wait a few seconds and try again.' };
  }

  const readyEl = document.querySelector('[data-testid="cell-frame-container"], [data-testid="chat-list"], #pane-side, [data-testid="conversation-panel"]');
  if (readyEl) {
    return { ok: true, message: 'WhatsApp is ready.' };
  }

  const qrOrLogin = document.querySelector('[data-testid*="qrcode"], [data-testid*="qr-code"], canvas, [data-testid*="landing"], [data-testid*="intro"]');
  if (qrOrLogin) {
    return { ok: false, message: 'Please log in to WhatsApp Web (scan the QR code).' };
  }

  return { ok: false, message: 'WhatsApp elements not found yet. Wait a few seconds and try again.' };
}

async function extractContactsSimple() {
  console.log('🔍 SIMPLE EXTRACTION: Basic contact extraction...');

  try {
    // Simple approach - just get chat titles
    const chatTitles = [];

    // Wait a bit for WhatsApp to load
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Get all chat titles from the left sidebar
    const titleElements = document.querySelectorAll('[data-testid="cell-frame-title"], span[title]');
    console.log(`🔍 Found ${titleElements.length} title elements`);

    titleElements.forEach((element, index) => {
      const title = element.getAttribute('title') || element.textContent?.trim();

      if (title &&
          title.length > 0 &&
          title.length < 100 &&
          !title.includes('WhatsApp') &&
          !title.includes('Search') &&
          !title.includes('Menu') &&
          !title.includes('Settings') &&
          !title.includes('Archive') &&
          !title.includes('Starred') &&
          !title.includes('New chat') &&
          !title.includes('Status') &&
          !title.includes('Calls')) {

        chatTitles.push({
          name: title,
          number: 'N/A',
          isMyContact: false,
          type: 'contact'
        });
      }
    });

    console.log(`📊 Simple extraction found ${chatTitles.length} contacts`);
    return chatTitles;

  } catch (error) {
    console.error('❌ Simple extraction failed:', error);
    return [];
  }
}

