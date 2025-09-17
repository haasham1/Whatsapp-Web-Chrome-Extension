// Modern Popup script for WhatsApp Web Chat Extractor

document.addEventListener('DOMContentLoaded', function() {
  const extractBtn = document.getElementById('extractBtn');
  const privacyBtn = document.getElementById('privacyBtn');
  const statusDiv = document.getElementById('status');
  const extractionTypeSelect = document.getElementById('extractionType');
  const exportFormatSelect = document.getElementById('exportFormat');
  const contactFilterDiv = document.getElementById('contactFilterDiv');
  const contactFilterSelect = document.getElementById('contactFilter');
  const messageLimitDiv = document.getElementById('messageLimitDiv');
  const messageLimitInput = document.getElementById('messageLimit');
  const limitValue = document.getElementById('limitValue');

  // New UI elements
  const extractionCards = document.querySelectorAll('.extraction-card');
  const formatBtns = document.querySelectorAll('.format-btn');
  const filterChips = document.querySelectorAll('.filter-chip');
  const buttonContent = document.querySelector('.button-content');
  const loadingSpinner = document.querySelector('.loading-spinner');

  console.log('🔍 Found UI elements:', {
    extractionCards: extractionCards.length,
    formatBtns: formatBtns.length,
    filterChips: filterChips.length,
    buttonContent: !!buttonContent,
    loadingSpinner: !!loadingSpinner
  });

  let currentExtractionType = 'contacts';
  let currentFormat = 'json';
  let currentFilter = 'all';

  // Initialize UI
  function initializeUI() {
    // Set default active states - check if elements exist first
    const contactsCard = document.querySelector('[data-type="contacts"]');
    const jsonFormatBtn = document.querySelector('[data-format="json"]');
    const allFilterChip = document.querySelector('[data-filter="all"]');

    if (contactsCard) contactsCard.classList.add('active');
    if (jsonFormatBtn) jsonFormatBtn.classList.add('active');
    if (allFilterChip) allFilterChip.classList.add('active');

    // Update hidden selects
    if (extractionTypeSelect) extractionTypeSelect.value = currentExtractionType;
    if (exportFormatSelect) exportFormatSelect.value = currentFormat;
    if (contactFilterSelect) contactFilterSelect.value = currentFilter;

    updateButtonText();
  }

  // Privacy button functionality
  function showPrivacySettings() {
    console.log('🔒 Privacy button clicked - opening privacy settings');
    console.log('🔒 Privacy button element:', privacyBtn);
    showPrivacyModal();
  }

  // Create and show privacy modal
  function showPrivacyModal() {
    console.log('🔒 Creating privacy modal...');

    // Check if modal already exists
    if (document.getElementById('privacy-modal')) {
      console.log('🔒 Modal already exists, showing it');
      document.getElementById('privacy-modal').style.display = 'flex';
      return;
    }

    // Create privacy modal
    const privacyModal = document.createElement('div');
    privacyModal.id = 'privacy-modal';
    privacyModal.innerHTML = `
      <div class="privacy-modal-overlay">
        <div class="privacy-modal-content">
          <div class="privacy-modal-header">
            <h3>Privacy Settings</h3>
            <button class="privacy-modal-close">&times;</button>
          </div>
          <div class="privacy-modal-body">
            <p class="privacy-description">Blur sensitive information on WhatsApp Web for privacy protection</p>

            <div class="privacy-options">
              <div class="privacy-option">
                <label class="privacy-toggle">
                  <input type="checkbox" id="blur-contact-name">
                  <span class="privacy-slider"></span>
                </label>
                <div class="privacy-option-info">
                  <h4>Blur Contact Names</h4>
                  <p>Hide contact names in chat list and headers</p>
                </div>
              </div>

              <div class="privacy-option">
                <label class="privacy-toggle">
                  <input type="checkbox" id="blur-contact-photo">
                  <span class="privacy-slider"></span>
                </label>
                <div class="privacy-option-info">
                  <h4>Blur Contact Photos</h4>
                  <p>Hide profile pictures and avatars</p>
                </div>
              </div>

              <div class="privacy-option">
                <label class="privacy-toggle">
                  <input type="checkbox" id="blur-recent-message">
                  <span class="privacy-slider"></span>
                </label>
                <div class="privacy-option-info">
                  <h4>Blur Recent Messages</h4>
                  <p>Hide message previews in chat list</p>
                </div>
              </div>

              <div class="privacy-option">
                <label class="privacy-toggle">
                  <input type="checkbox" id="blur-left-side">
                  <span class="privacy-slider"></span>
                </label>
                <div class="privacy-option-info">
                  <h4>Blur Entire Left Side</h4>
                  <p>Hide the complete chat list panel</p>
                </div>
              </div>

              <div class="privacy-option">
                <label class="privacy-toggle">
                  <input type="checkbox" id="blur-conversation">
                  <span class="privacy-slider"></span>
                </label>
                <div class="privacy-option-info">
                  <h4>Blur Conversation View</h4>
                  <p>Hide the main chat conversation area</p>
                </div>
              </div>
            </div>

            <div class="privacy-actions">
          <button class="privacy-btn-test">Test Effects</button>
              <button class="privacy-btn-apply">Apply Settings</button>
              <button class="privacy-btn-reset">Reset All</button>
            </div>
          </div>
        </div>
      </div>
    `;

    // Add privacy modal styles
    const privacyStyles = document.createElement('style');
    privacyStyles.textContent = `
      .privacy-modal-overlay {
        position: fixed !important;
        top: 0 !important;
        left: 0 !important;
        width: 100% !important;
        height: 100% !important;
        background: rgba(0, 0, 0, 0.6) !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        z-index: 10001 !important;
        backdrop-filter: blur(5px) !important;
      }

      .privacy-modal-content {
        background: white;
        border-radius: 16px;
        width: 450px;
        max-width: 95vw;
        max-height: 90vh;
        overflow-y: auto;
        box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
      }

      .privacy-modal-header {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        padding: 20px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        border-radius: 16px 16px 0 0;
      }

      .privacy-modal-header h3 {
        margin: 0;
        font-size: 18px;
        font-weight: 600;
      }

      .privacy-modal-close {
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

      .privacy-modal-close:hover {
        background: rgba(255, 255, 255, 0.2);
      }

      .privacy-modal-body {
        padding: 24px;
      }

      .privacy-description {
        color: #666;
        margin-bottom: 24px;
        font-size: 14px;
        line-height: 1.5;
      }

      .privacy-options {
        display: flex;
        flex-direction: column;
        gap: 20px;
        margin-bottom: 24px;
      }

      .privacy-option {
        display: flex;
        align-items: center;
        gap: 16px;
        padding: 16px;
        border: 2px solid #f0f0f0;
        border-radius: 12px;
        transition: all 0.2s ease;
      }

      .privacy-option:hover {
        border-color: #667eea;
        background: rgba(102, 126, 234, 0.05);
      }

      .privacy-toggle {
        position: relative;
        display: inline-block;
        width: 50px;
        height: 28px;
        flex-shrink: 0;
      }

      .privacy-toggle input {
        opacity: 0;
        width: 0;
        height: 0;
      }

      .privacy-slider {
        position: absolute;
        cursor: pointer;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background-color: #ccc;
        transition: 0.3s;
        border-radius: 28px;
      }

      .privacy-slider:before {
        position: absolute;
        content: "";
        height: 20px;
        width: 20px;
        left: 4px;
        bottom: 4px;
        background-color: white;
        transition: 0.3s;
        border-radius: 50%;
      }

      input:checked + .privacy-slider {
        background-color: #667eea;
      }

      input:checked + .privacy-slider:before {
        transform: translateX(22px);
      }

      .privacy-option-info h4 {
        margin: 0 0 4px 0;
        font-size: 16px;
        font-weight: 600;
        color: #333;
      }

      .privacy-option-info p {
        margin: 0;
        font-size: 14px;
        color: #666;
        line-height: 1.4;
      }

      .privacy-actions {
        display: flex;
        gap: 12px;
        justify-content: flex-end;
      }

      .privacy-btn-test, .privacy-btn-apply, .privacy-btn-reset {
        padding: 12px 24px;
        border: none;
        border-radius: 8px;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.2s ease;
      }

      .privacy-btn-apply {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
      }

      .privacy-btn-apply:hover {
        transform: translateY(-1px);
        box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
      }

      .privacy-btn-reset {
        background: #f5f5f5;
        color: #666;
      }

      .privacy-btn-reset:hover {
        background: #e0e0e0;
      }

      .privacy-btn-test {
        background: linear-gradient(135deg, #48bb78 0%, #38a169 100%);
        color: white;
      }

      .privacy-btn-test:hover {
        transform: translateY(-1px);
        box-shadow: 0 4px 12px rgba(72, 187, 120, 0.3);
      }
    `;

    document.head.appendChild(privacyStyles);
    document.body.appendChild(privacyModal);

    console.log('🔒 Privacy modal created and appended to DOM');
    console.log('🔒 Privacy modal element:', privacyModal);
    console.log('🔒 Privacy styles element:', privacyStyles);

    // Load saved settings
    loadPrivacySettings();

    // Show the modal
    privacyModal.style.display = 'flex';
    console.log('🔒 Privacy modal should now be visible');

    // Add event listeners
    privacyModal.querySelector('.privacy-modal-close').addEventListener('click', () => {
      privacyModal.style.display = 'none';
    });

    privacyModal.querySelector('.privacy-modal-overlay').addEventListener('click', (e) => {
      if (e.target === privacyModal.querySelector('.privacy-modal-overlay')) {
        privacyModal.style.display = 'none';
      }
    });

    privacyModal.querySelector('.privacy-btn-test').addEventListener('click', testPrivacyEffects);
    privacyModal.querySelector('.privacy-btn-apply').addEventListener('click', applyPrivacySettings);
    privacyModal.querySelector('.privacy-btn-reset').addEventListener('click', resetPrivacySettings);
  }

  // Load privacy settings from localStorage
  function loadPrivacySettings() {
    console.log('🔒 Loading privacy settings from localStorage...');

    const settings = JSON.parse(localStorage.getItem('whatsapp-privacy-settings') || '{}');
    console.log('🔒 Loaded settings:', settings);

    try {
    document.getElementById('blur-contact-name').checked = settings.blurContactName || false;
    document.getElementById('blur-contact-photo').checked = settings.blurContactPhoto || false;
    document.getElementById('blur-recent-message').checked = settings.blurRecentMessage || false;
    document.getElementById('blur-left-side').checked = settings.blurLeftSide || false;
    document.getElementById('blur-conversation').checked = settings.blurConversation || false;

      console.log('✅ Privacy settings loaded successfully');
    } catch (error) {
      console.error('❌ Error loading privacy settings:', error);
    }
  }

  // Apply privacy settings
  function applyPrivacySettings() {
    console.log('🔒 Applying privacy settings...');

    const settings = {
      blurContactName: document.getElementById('blur-contact-name').checked,
      blurContactPhoto: document.getElementById('blur-contact-photo').checked,
      blurRecentMessage: document.getElementById('blur-recent-message').checked,
      blurLeftSide: document.getElementById('blur-left-side').checked,
      blurConversation: document.getElementById('blur-conversation').checked
    };

    console.log('🔒 Privacy settings to apply:', settings);

    // Save to localStorage
    localStorage.setItem('whatsapp-privacy-settings', JSON.stringify(settings));

    // Send message to content script to apply blur effects with retry logic
    chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
      const currentTab = tabs[0];

      if (!currentTab.url || !currentTab.url.includes('web.whatsapp.com')) {
        showStatus('Please open WhatsApp Web (web.whatsapp.com) first.', true);
        return;
      }

      // First try to ping the content script
      chrome.tabs.sendMessage(currentTab.id, {action: 'ping'}, function(pingResponse) {
        if (chrome.runtime.lastError) {
          console.log('❌ Content script not responding, trying to inject manually...');

          // Try to inject content script manually
          chrome.scripting.executeScript({
            target: { tabId: currentTab.id },
            files: ['content.js']
          }, function(injectionResults) {
            if (chrome.runtime.lastError) {
              showStatus(`Failed to inject content script: ${chrome.runtime.lastError.message}`, true);
              return;
            }

            console.log('✅ Content script injected manually, waiting 2 seconds...');
            showStatus('Content script injected, applying privacy settings...');

            // Wait 2 seconds then try to apply privacy settings
            setTimeout(() => {
              chrome.tabs.sendMessage(currentTab.id, {
        action: 'applyPrivacySettings',
        settings: settings
      }, function(response) {
                if (chrome.runtime.lastError) {
                  showStatus(`Still cannot connect: ${chrome.runtime.lastError.message}. Try refreshing WhatsApp Web.`, true);
                  return;
                }

        if (response && response.success) {
          showStatus('Privacy settings applied successfully!');
        } else {
          showStatus('Failed to apply privacy settings. Please refresh WhatsApp Web.', true);
        }
      });
            }, 2000);
          });
          return;
        }

        console.log('✅ Content script already loaded and responding');

        // Content script is ready, apply privacy settings
        chrome.tabs.sendMessage(currentTab.id, {
          action: 'applyPrivacySettings',
          settings: settings
        }, function(response) {
          if (chrome.runtime.lastError) {
            showStatus(`Connection error: ${chrome.runtime.lastError.message}. Try refreshing WhatsApp Web.`, true);
            return;
          }

          if (response && response.success) {
            showStatus('Privacy settings applied successfully!');
          } else {
            showStatus('Failed to apply privacy settings. Please refresh WhatsApp Web.', true);
          }
        });
      });
    });

    document.getElementById('privacy-modal').style.display = 'none';
  }

  // Test privacy effects
  function testPrivacyEffects() {
    console.log('🧪 Testing privacy effects...');
    showStatus('Testing privacy effects...');

    chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
      const currentTab = tabs[0];

      if (!currentTab.url || !currentTab.url.includes('web.whatsapp.com')) {
        showStatus('Please open WhatsApp Web (web.whatsapp.com) first.', true);
        return;
      }

      // First try to ping the content script
      chrome.tabs.sendMessage(currentTab.id, {action: 'ping'}, function(pingResponse) {
        if (chrome.runtime.lastError) {
          console.log('❌ Content script not responding, trying to inject manually...');

          // Try to inject content script manually
          chrome.scripting.executeScript({
            target: { tabId: currentTab.id },
            files: ['content.js']
          }, function(injectionResults) {
            if (chrome.runtime.lastError) {
              showStatus(`Failed to inject content script: ${chrome.runtime.lastError.message}`, true);
              return;
            }

            console.log('✅ Content script injected manually, waiting 2 seconds...');
            showStatus('Content script injected, testing privacy effects...');

            // Wait 2 seconds then try to test privacy effects
            setTimeout(() => {
              chrome.tabs.sendMessage(currentTab.id, {
                action: 'testPrivacyEffects'
              }, function(response) {
                if (chrome.runtime.lastError) {
                  showStatus(`Still cannot connect: ${chrome.runtime.lastError.message}. Try refreshing WhatsApp Web.`, true);
                  return;
                }

                if (response && response.success) {
                  showStatus(`✅ Test completed: Found ${response.avatarCount} profile photos and ${response.messageCount} messages in chat list`);
                  console.log('🧪 Privacy test results:', response);

                  // If no avatars found, suggest enabling the feature
                  if (response.avatarCount === 0) {
                    showStatus('⚠️ No profile photos found. Make sure you have chats open and try enabling "Blur Contact Photos" first.', true);
                  }
                } else {
                  showStatus('❌ Privacy test failed. Please refresh WhatsApp Web.', true);
                }
              });
            }, 2000);
          });
          return;
        }

        console.log('✅ Content script already loaded and responding');

        // Content script is ready, test privacy effects
        chrome.tabs.sendMessage(currentTab.id, {
          action: 'testPrivacyEffects'
        }, function(response) {
          if (chrome.runtime.lastError) {
            showStatus(`Connection error: ${chrome.runtime.lastError.message}. Try refreshing WhatsApp Web.`, true);
            return;
          }

          if (response && response.success) {
            showStatus(`✅ Test completed: Found ${response.avatarCount} profile photos and ${response.messageCount} messages in chat list`);
            console.log('🧪 Privacy test results:', response);

            // If no avatars found, suggest enabling the feature
            if (response.avatarCount === 0) {
              showStatus('⚠️ No profile photos found. Make sure you have chats open and try enabling "Blur Contact Photos" first.', true);
            }
          } else {
            showStatus('❌ Privacy test failed. Please refresh WhatsApp Web.', true);
          }
        });
      });
    });
  }

  // Reset privacy settings
  function resetPrivacySettings() {
    document.getElementById('blur-contact-name').checked = false;
    document.getElementById('blur-contact-photo').checked = false;
    document.getElementById('blur-recent-message').checked = false;
    document.getElementById('blur-left-side').checked = false;
    document.getElementById('blur-conversation').checked = false;

    // Clear from localStorage
    localStorage.removeItem('whatsapp-privacy-settings');

    // Send message to content script to remove blur effects with retry logic
    chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
      const currentTab = tabs[0];

      if (!currentTab.url || !currentTab.url.includes('web.whatsapp.com')) {
        showStatus('Please open WhatsApp Web (web.whatsapp.com) first.', true);
        return;
      }

      // First try to ping the content script
      chrome.tabs.sendMessage(currentTab.id, {action: 'ping'}, function(pingResponse) {
        if (chrome.runtime.lastError) {
          console.log('❌ Content script not responding, trying to inject manually...');

          // Try to inject content script manually
          chrome.scripting.executeScript({
            target: { tabId: currentTab.id },
            files: ['content.js']
          }, function(injectionResults) {
            if (chrome.runtime.lastError) {
              showStatus(`Failed to inject content script: ${chrome.runtime.lastError.message}`, true);
              return;
            }

            console.log('✅ Content script injected manually, waiting 2 seconds...');
            showStatus('Content script injected, resetting privacy settings...');

            // Wait 2 seconds then try to remove privacy settings
            setTimeout(() => {
              chrome.tabs.sendMessage(currentTab.id, {
        action: 'removePrivacySettings'
      }, function(response) {
                if (chrome.runtime.lastError) {
                  showStatus(`Still cannot connect: ${chrome.runtime.lastError.message}. Try refreshing WhatsApp Web.`, true);
                  return;
                }

        if (response && response.success) {
          showStatus('Privacy settings reset successfully!');
                } else {
                  showStatus('Failed to reset privacy settings. Please refresh WhatsApp Web.', true);
                }
              });
            }, 2000);
          });
          return;
        }

        console.log('✅ Content script already loaded and responding');

        // Content script is ready, remove privacy settings
        chrome.tabs.sendMessage(currentTab.id, {
          action: 'removePrivacySettings'
        }, function(response) {
          if (chrome.runtime.lastError) {
            showStatus(`Connection error: ${chrome.runtime.lastError.message}. Try refreshing WhatsApp Web.`, true);
            return;
          }

          if (response && response.success) {
            showStatus('Privacy settings reset successfully!');
          } else {
            showStatus('Failed to reset privacy settings. Please refresh WhatsApp Web.', true);
          }
        });
      });
    });

    showStatus('Privacy settings reset!');
  }

  // Helper functions
  function showStatus(message, isError = false) {
    if (statusDiv) {
    statusDiv.textContent = message;
    statusDiv.className = isError ? 'status-message error' : 'status-message success';
    statusDiv.style.display = 'block';

    // Auto hide after 5 seconds
    setTimeout(() => {
        if (statusDiv) statusDiv.style.display = 'none';
    }, 5000);
    }
  }

  function setLoading(loading) {
    if (extractBtn) extractBtn.disabled = loading;
    if (loading) {
      if (buttonContent) buttonContent.style.display = 'none';
      if (loadingSpinner) loadingSpinner.style.display = 'flex';
    } else {
      if (buttonContent) buttonContent.style.display = 'flex';
      if (loadingSpinner) loadingSpinner.style.display = 'none';
    }
  }

  function updateButtonText() {
    const buttonText = document.querySelector('.button-text');
    if (buttonText) {
    const buttonTexts = {
        'contacts': `Extract from Chats (${currentFormat.toUpperCase()})`,
        'chats': `Extract All Chat Contacts (${currentFormat.toUpperCase()})`,
        'labels': `Extract Labeled Contacts (${currentFormat.toUpperCase()})`,
        'groups': `Extract Groups (${currentFormat.toUpperCase()})`,
        'messages': `Extract Messages (${currentFormat.toUpperCase()})`
      };
      buttonText.textContent = buttonTexts[currentExtractionType] || `Extract Data (${currentFormat.toUpperCase()})`;

      console.log('🔄 Button text updated:', buttonText.textContent);
    }
  }

  // Event listeners for new UI
  extractionCards.forEach(card => {
    console.log('🔗 Adding click listener to card:', card.dataset.type);

    card.addEventListener('click', function() {
      console.log('🖱️ Card clicked:', this.dataset.type);

      // Remove active from all cards
      extractionCards.forEach(c => c.classList.remove('active'));
      // Add active to clicked card
      this.classList.add('active');

      currentExtractionType = this.dataset.type;
      if (extractionTypeSelect) extractionTypeSelect.value = currentExtractionType;

      // Show/hide options
      if (contactFilterDiv) {
      contactFilterDiv.style.display = currentExtractionType === 'contacts' ? 'block' : 'none';
      }
      if (messageLimitDiv) {
      messageLimitDiv.style.display = currentExtractionType === 'messages' ? 'block' : 'none';
      }

      // Remove group selection section if switching away from groups
      if (currentExtractionType !== 'groups') {
        const existingGroupSection = document.getElementById('groupSelectionSection');
        if (existingGroupSection) {
          existingGroupSection.remove();
        }
      }

      // Show saved/unsaved options when contacts is selected
      if (currentExtractionType === 'contacts') {
        showSavedUnsavedOptions();
      } else {
        hideSavedUnsavedOptions();
      }

      updateButtonText();
    });
  });

  console.log('🔗 Setting up format button listeners for', formatBtns.length, 'buttons');

  formatBtns.forEach((btn, index) => {
    console.log(`🔗 Format button ${index}:`, btn.dataset.format, btn);

        btn.addEventListener('click', function(e) {
      e.preventDefault();
      e.stopPropagation();

      console.log('🖱️ Format button clicked:', this.dataset.format);
      console.log('🖱️ Event details:', e);

      formatBtns.forEach(b => b.classList.remove('active'));
      this.classList.add('active');

      currentFormat = this.dataset.format;
      if (exportFormatSelect) exportFormatSelect.value = currentFormat;

      console.log('✅ Format updated to:', currentFormat);
      console.log('✅ Hidden select value:', exportFormatSelect ? exportFormatSelect.value : 'N/A');

      // Update button text to reflect the new format
      updateButtonText();

      // Test alert to confirm click is working
      alert(`Format changed to: ${currentFormat.toUpperCase()}`);
    });
  });

  filterChips.forEach(chip => {
    chip.addEventListener('click', function() {
      filterChips.forEach(c => c.classList.remove('active'));
      this.classList.add('active');

      currentFilter = this.dataset.filter;
      if (contactFilterSelect) contactFilterSelect.value = currentFilter;
    });
  });

  // Slider value update
  if (messageLimitInput && limitValue) {
  messageLimitInput.addEventListener('input', function() {
    limitValue.textContent = this.value;
  });
  }

  // Show/hide options based on extraction type
  if (extractionTypeSelect) {
  extractionTypeSelect.addEventListener('change', function() {
    const extractionType = this.value;

    // Show/hide contact filter
      if (contactFilterDiv) {
    contactFilterDiv.style.display = extractionType === 'contacts' ? 'block' : 'none';
      }

    // Show/hide message limit
      if (messageLimitDiv) {
    messageLimitDiv.style.display = extractionType === 'messages' ? 'block' : 'none';
      }

    // Update button text
    updateButtonText();
  });
  }

        // Function to show group selection UI
  function showGroupSelection(groups, format) {
    console.log('🏷️ Showing group selection for:', groups.length, 'groups');

    // Remove existing group section if any
    const existingGroupSection = document.getElementById('groupSelectionSection');
    if (existingGroupSection) {
      existingGroupSection.remove();
    }

    // Create group selection section below the cards
    const groupSection = document.createElement('div');
    groupSection.id = 'groupSelectionSection';
    groupSection.className = 'group-selection-section';
    groupSection.innerHTML = `
      <div class="section-title">
        <h3>Select Group to Extract</h3>
      </div>
      <div class="group-filter-section">
        <label>Filter by groups:</label>
        <div class="group-select-container">
          <select id="groupSelect" class="group-select">
            <option value="">Select a group</option>
            ${groups.map(group => `
              <option value="${group.id}" data-participants="${group.participantCount}">
                ${group.name} (${group.participantCount > 0 ? group.participantCount : '?'} participants)
              </option>
            `).join('')}
          </select>
          <div class="selected-group-info" id="selectedGroupInfo" style="display: none;">
            <span id="participantCount"></span>
          </div>
        </div>
      </div>
      <div class="group-options">
        <label class="checkbox-container">
          <input type="checkbox" id="includeAdmin" checked>
          <span class="checkmark"></span>
          Include Admin
        </label>
      </div>
      <div class="group-actions">
        <button id="startExportBtn" class="start-export-btn" disabled>
          <span class="btn-icon">→</span>
          START EXPORTING
        </button>
      </div>
    `;

    // Insert after the card grid
    const cardGrid = document.querySelector('.card-grid');
    cardGrid.parentNode.insertBefore(groupSection, cardGrid.nextSibling);

    // Handle group selection
    const groupSelect = groupSection.querySelector('#groupSelect');
    const selectedGroupInfo = groupSection.querySelector('#selectedGroupInfo');
    const participantCount = groupSection.querySelector('#participantCount');
    const startExportBtn = groupSection.querySelector('#startExportBtn');

    groupSelect.addEventListener('change', function() {
      const selectedOption = this.options[this.selectedIndex];
      const participantCountValue = selectedOption.dataset.participants;

      if (this.value) {
        selectedGroupInfo.style.display = 'block';
        participantCount.textContent = `(${participantCountValue > 0 ? participantCountValue : '?'} participants)`;
        startExportBtn.disabled = false;
      } else {
        selectedGroupInfo.style.display = 'none';
        startExportBtn.disabled = true;
      }
    });

    // Handle export button
    startExportBtn.addEventListener('click', async () => {
      const selectedGroupId = groupSelect.value;
      const includeAdmin = groupSection.querySelector('#includeAdmin').checked;

      if (!selectedGroupId) {
        showStatus('❌ Please select a group first', true);
        return;
      }

      console.log('🖱️ Export button clicked for group:', selectedGroupId, 'includeAdmin:', includeAdmin);

      // Show loading
      startExportBtn.innerHTML = '<span class="btn-icon">⏳</span> EXPORTING...';
      startExportBtn.disabled = true;

      try {
        // Extract from specific group
        const response = await new Promise((resolve, reject) => {
          chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
            const currentTab = tabs[0];
            chrome.tabs.sendMessage(currentTab.id, {
              action: 'extractFromSpecificGroup',
              groupId: selectedGroupId,
              format: format,
              includeAdmin: includeAdmin
            }, function(response) {
              if (chrome.runtime.lastError) {
                reject(new Error(chrome.runtime.lastError.message));
              } else {
                resolve(response);
              }
            });
          });
        });

        if (response && response.success) {
          showStatus(`✅ Successfully extracted ${response.memberCount} members from group! File downloaded.`);
          // Remove the group section after successful extraction
          groupSection.remove();
        } else {
          showStatus(`❌ Failed to extract from group: ${response?.message || 'Unknown error'}`, true);
          startExportBtn.innerHTML = '<span class="btn-icon">→</span> START EXPORTING';
          startExportBtn.disabled = false;
        }
      } catch (error) {
        console.error('❌ Error extracting from group:', error);
        showStatus(`❌ Error: ${error.message}`, true);
        startExportBtn.innerHTML = '<span class="btn-icon">→</span> START EXPORTING';
        startExportBtn.disabled = false;
      }
    });
  }

      // Function to show saved/unsaved options
  function showSavedUnsavedOptions() {
    console.log('🏷️ Creating saved/unsaved options...');

    // Remove existing options if any
    const existingOptions = document.getElementById('savedUnsavedOptions');
    if (existingOptions) {
      existingOptions.remove();
    }

    // Create saved/unsaved options section
    const optionsSection = document.createElement('div');
    optionsSection.id = 'savedUnsavedOptions';
    optionsSection.className = 'saved-unsaved-options';
    optionsSection.innerHTML = `
      <div class="section-title">
        <h3>Choose Contact Type</h3>
      </div>
      <div class="contact-type-buttons">
        <button class="contact-type-btn saved-btn" data-type="saved" type="button">
          <span class="btn-icon">👤</span>
          <span class="btn-text">Saved Contacts from Chats</span>
          <span class="btn-description">Extract saved contacts from chat conversations</span>
        </button>
        <button class="contact-type-btn unsaved-btn" data-type="unsaved" type="button">
          <span class="btn-icon">📱</span>
          <span class="btn-text">Unsaved Numbers from Chats</span>
          <span class="btn-description">Extract unsaved numbers from chat conversations</span>
        </button>
      </div>
    `;

    // Insert after the card grid
    const cardGrid = document.querySelector('.card-grid');
    cardGrid.parentNode.insertBefore(optionsSection, cardGrid.nextSibling);

    console.log('✅ Options section inserted into DOM');
    console.log('✅ Options section element:', optionsSection);
    console.log('✅ Card grid element:', cardGrid);

    // Add event listeners - now they work like the main extract button
    const savedBtn = optionsSection.querySelector('.saved-btn');
    const unsavedBtn = optionsSection.querySelector('.unsaved-btn');

    console.log('🔗 Adding click listeners to saved/unsaved buttons');

    savedBtn.addEventListener('click', function() {
      console.log('🖱️ Saved button clicked!');
      // Set the filter and trigger main extraction
      currentFilter = 'saved';
      if (contactFilterSelect) contactFilterSelect.value = 'saved';
      performExtraction();
    });

    unsavedBtn.addEventListener('click', function() {
      console.log('🖱️ Unsaved button clicked!');
      // Set the filter and trigger main extraction
      currentFilter = 'unsaved';
      if (contactFilterSelect) contactFilterSelect.value = 'unsaved';
      performExtraction();
    });

    // Test if buttons are properly created
    console.log('✅ Saved button created:', savedBtn);
    console.log('✅ Unsaved button created:', unsavedBtn);
  }

  // Function to hide saved/unsaved options
  function hideSavedUnsavedOptions() {
    const existingOptions = document.getElementById('savedUnsavedOptions');
    if (existingOptions) {
      existingOptions.remove();
    }
  }



  // Main extraction handler
  function performExtraction() {
    console.log('Extract button clicked');
    const extractionType = extractionTypeSelect ? extractionTypeSelect.value : currentExtractionType;
    const exportFormat = exportFormatSelect ? exportFormatSelect.value : currentFormat;
    const contactFilter = contactFilterSelect ? contactFilterSelect.value : currentFilter;
    const messageLimit = messageLimitInput ? parseInt(messageLimitInput.value) || 1000 : 1000;

    console.log('🔍 Extraction params:', {extractionType, exportFormat, contactFilter, messageLimit});
    console.log('🔍 Current format variable:', currentFormat);
    console.log('🔍 Export format select value:', exportFormatSelect ? exportFormatSelect.value : 'N/A');

    setLoading(true);
    showStatus('Connecting to WhatsApp Web...');

    // Check if we're on the right page
    chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
      const currentTab = tabs[0];

      if (!currentTab.url || !currentTab.url.includes('web.whatsapp.com')) {
        showStatus('Please open WhatsApp Web (web.whatsapp.com) first.', true);
        setLoading(false);
        return;
      }

      // Determine action
      const actionMap = {
        'contacts': 'extractContacts',
        'chats': 'extractContactsFromChats',
        'labels': 'extractContactsFromLabels', // Now properly calls labels extraction
        'groups': 'getAvailableGroups', // First get list of groups
        'messages': 'extractMessages'
      };
      const action = actionMap[extractionType];

      // First ping the content script to check if it's loaded
      chrome.tabs.sendMessage(currentTab.id, {action: 'ping'}, function(pingResponse) {
        if (chrome.runtime.lastError) {
          console.log('❌ Content script not responding, trying to inject manually...');

          // Try to inject content script manually
          chrome.scripting.executeScript({
            target: { tabId: currentTab.id },
            files: ['content.js']
          }, function(injectionResults) {
            if (chrome.runtime.lastError) {
              showStatus(`Failed to inject content script: ${chrome.runtime.lastError.message}`, true);
              setLoading(false);
              return;
            }

            console.log('✅ Content script injected manually, waiting 3 seconds...');
            showStatus('Content script injected, waiting for initialization...');

            // Wait 3 seconds then try ping again
            setTimeout(() => {
              chrome.tabs.sendMessage(currentTab.id, {action: 'ping'}, function(retryPingResponse) {
                if (chrome.runtime.lastError) {
                  showStatus(`Still cannot connect: ${chrome.runtime.lastError.message}. Try refreshing WhatsApp Web.`, true);
                  setLoading(false);
                  return;
                }

                console.log('✅ Content script now responding after manual injection');
                proceedWithExtraction();
              });
            }, 3000);
          });
          return;
        }

        console.log('✅ Content script already loaded and responding');
        proceedWithExtraction();
      });

      function proceedWithExtraction() {

        const statusMessages = {
          'contacts': 'Extracting saved/unsaved contacts...',
          'chats': 'Extracting all contacts from chats...',
          'labels': 'Extracting contacts from labels...',
          'groups': 'Extracting group contacts...',
          'messages': 'Extracting chat messages...'
        };
        showStatus(statusMessages[extractionType] || `Extracting ${extractionType}...`);

        // Send message to content script with timeout
        const messageTimeout = setTimeout(() => {
          showStatus('Connection timeout. Please refresh WhatsApp Web and try again.', true);
          setLoading(false);
        }, 15000);

        console.log('📤 Sending message to content script:', {
          action: action,
          format: exportFormat,
          filter: contactFilter,
          limit: messageLimit
        });

        chrome.tabs.sendMessage(currentTab.id, {
          action: action,
          format: exportFormat,
          filter: contactFilter,
          limit: messageLimit
        }, function(response) {
          clearTimeout(messageTimeout);
          setLoading(false);

          console.log('📨 Received response:', response);

          if (chrome.runtime.lastError) {
            console.error('Runtime error:', chrome.runtime.lastError.message || chrome.runtime.lastError);
            showStatus(`Error: ${chrome.runtime.lastError.message || 'Could not connect to WhatsApp Web. Please refresh the page and try again.'}`, true);
            return;
          }

          if (response && response.success) {
            console.log('✅ Success response received:', response);

            // Handle groups selection flow
            if (action === 'getAvailableGroups' && response.groups) {
              showGroupSelection(response.groups, exportFormat);
              return;
            }

            const successMessages = {
              'contacts': `Success! Extracted ${response.count} ${contactFilter} contacts from chats. File downloaded.`,
              'chats': `Success! Extracted ALL ${response.count} contacts from chats. File downloaded.`,
              'labels': `Success! Extracted ALL ${response.count} contacts from labels. File downloaded.`,
              'groups': `Success! Extracted ALL ${response.count} group contacts. File downloaded.`,
              'messages': `Success! Extracted ALL ${response.count} messages. File downloaded.`
            };
            showStatus(successMessages[extractionType] || `Success! Extracted ${response.count} ${extractionType}. File downloaded.`);
          } else {
            console.error('❌ Error response received:', response);
            let errorMsg = 'Unknown error occurred';

            if (response) {
              if (response.message) {
                errorMsg = response.message;
              } else if (response.error) {
                errorMsg = response.error;
              } else if (typeof response === 'string') {
                errorMsg = response;
              } else if (response.toString && response.toString() !== '[object Object]') {
                errorMsg = response.toString();
              }
            }

            showStatus(`Error: ${errorMsg}`, true);
          }
        });
      }
    });
  }

  // Ensure content script is ready in the active WhatsApp tab
  async function ensureContentScriptReady(tab) {
    if (!tab || !tab.id) throw new Error('No active tab found');

    try {
      const ping = await chrome.tabs.sendMessage(tab.id, { action: 'ping' });
      if (ping && ping.success) return true;
    } catch (e) {
      // fall through to injection
    }

    // Inject content script if ping failed
              await chrome.scripting.executeScript({
                  target: { tabId: tab.id },
                  files: ['content.js']
              });

    // Wait briefly for initialization
              await new Promise(resolve => setTimeout(resolve, 2000));

              // Try ping again
    const retry = await chrome.tabs.sendMessage(tab.id, { action: 'ping' });
    if (retry && retry.success) return true;
    throw new Error('Content script not responding after injection');
  }

  // Privacy button event listener
  if (privacyBtn) {
    console.log('🔒 Privacy button found, adding event listener');
    privacyBtn.addEventListener('click', showPrivacySettings);
      } else {
    console.error('❌ Privacy button not found!');
  }

  // Extract button event listener
  if (extractBtn) {
    extractBtn.addEventListener('click', performExtraction);
  }

  // Add connection test function
  function testConnection() {
    console.log('🔌 Testing connection to WhatsApp Web...');
    showStatus('Testing connection...');

    chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
      const currentTab = tabs[0];

      if (!currentTab.url || !currentTab.url.includes('web.whatsapp.com')) {
        showStatus('❌ Please open WhatsApp Web (web.whatsapp.com) first.', true);
        return;
      }

      // Try to ping the content script
      chrome.tabs.sendMessage(currentTab.id, {action: 'ping'}, function(pingResponse) {
        if (chrome.runtime.lastError) {
          console.log('❌ Content script not responding, trying to inject manually...');

          // Try to inject content script manually
          chrome.scripting.executeScript({
            target: { tabId: currentTab.id },
            files: ['content.js']
          }, function(injectionResults) {
            if (chrome.runtime.lastError) {
              showStatus(`❌ Connection failed: ${chrome.runtime.lastError.message}`, true);
              return;
            }

            console.log('✅ Content script injected manually, waiting 2 seconds...');
            showStatus('Content script injected, testing connection...');

            // Wait 2 seconds then try ping again
      setTimeout(() => {
              chrome.tabs.sendMessage(currentTab.id, {action: 'ping'}, function(retryPingResponse) {
                if (chrome.runtime.lastError) {
                  showStatus(`❌ Still cannot connect: ${chrome.runtime.lastError.message}. Try refreshing WhatsApp Web.`, true);
                  return;
                }

                console.log('✅ Content script now responding after manual injection');
                showStatus('✅ Connection successful! Extension is ready to use.');
              });
            }, 2000);
          });
          return;
        }

        console.log('✅ Content script already loaded and responding');
        showStatus('✅ Connection successful! Extension is ready to use.');
      });
    });
  }

  // Add connection test button to the UI (for debugging)
  const connectionTestBtn = document.createElement('button');
  connectionTestBtn.textContent = 'Test Connection';
  connectionTestBtn.style.cssText = `
    position: fixed;
    top: 10px;
    right: 10px;
    background: #007bff;
    color: white;
    border: none;
    padding: 5px 10px;
    border-radius: 4px;
    font-size: 12px;
    cursor: pointer;
    z-index: 1000;
  `;
  connectionTestBtn.addEventListener('click', testConnection);
  document.body.appendChild(connectionTestBtn);

  // Add avatar blur test button
  const avatarBlurTestBtn = document.createElement('button');
  avatarBlurTestBtn.textContent = 'Test Avatar Blur';
  avatarBlurTestBtn.style.cssText = `
    position: fixed;
    top: 40px;
    right: 10px;
    background: #28a745;
    color: white;
    border: none;
    padding: 5px 10px;
    border-radius: 4px;
    font-size: 12px;
    cursor: pointer;
    z-index: 1000;
  `;
  avatarBlurTestBtn.addEventListener('click', function() {
    console.log('🧪 Testing avatar blur...');
    showStatus('Testing avatar blur...');

    chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
      const currentTab = tabs[0];

      if (!currentTab.url || !currentTab.url.includes('web.whatsapp.com')) {
        showStatus('❌ Please open WhatsApp Web (web.whatsapp.com) first.', true);
        return;
      }

      // Try to ping the content script first
      chrome.tabs.sendMessage(currentTab.id, {action: 'ping'}, function(pingResponse) {
        if (chrome.runtime.lastError) {
          console.log('❌ Content script not responding, trying to inject manually...');

          // Try to inject content script manually
          chrome.scripting.executeScript({
            target: { tabId: currentTab.id },
            files: ['content.js']
          }, function(injectionResults) {
            if (chrome.runtime.lastError) {
              showStatus(`Failed to inject content script: ${chrome.runtime.lastError.message}`, true);
              return;
            }

            console.log('✅ Content script injected manually, waiting 2 seconds...');
            showStatus('Content script injected, testing avatar blur...');

            // Wait 2 seconds then try to test avatar blur
            setTimeout(() => {
              chrome.tabs.sendMessage(currentTab.id, {
                action: 'testAvatarBlur'
              }, function(response) {
                if (chrome.runtime.lastError) {
                  showStatus(`Still cannot connect: ${chrome.runtime.lastError.message}. Try refreshing WhatsApp Web.`, true);
                  return;
          }

          if (response && response.success) {
                  showStatus(`✅ Avatar blur test completed: ${response.blurredCount} images blurred out of ${response.totalImages} total images`);
                  console.log('🧪 Avatar blur test results:', response);
          } else {
                  showStatus('❌ Avatar blur test failed. Please refresh WhatsApp Web.', true);
                }
              });
            }, 2000);
          });
          return;
        }

        console.log('✅ Content script already loaded and responding');

        // Content script is ready, test avatar blur
        chrome.tabs.sendMessage(currentTab.id, {
          action: 'testAvatarBlur'
        }, function(response) {
          if (chrome.runtime.lastError) {
            showStatus(`Connection error: ${chrome.runtime.lastError.message}. Try refreshing WhatsApp Web.`, true);
            return;
          }

          if (response && response.success) {
            showStatus(`✅ Avatar blur test completed: ${response.blurredCount} images blurred out of ${response.totalImages} total images`);
            console.log('🧪 Avatar blur test results:', response);
          } else {
            showStatus('❌ Avatar blur test failed. Please refresh WhatsApp Web.', true);
          }
        });
      });
    });
  });
  document.body.appendChild(avatarBlurTestBtn);

  // Initialize UI
  initializeUI();
  showStatus('Ready to extract data');

  console.log('🚀 WhatsApp Extractor Popup loaded');

  // Removed maintenance/debug buttons to keep UI minimal
});