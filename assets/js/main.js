// San Valentín - Main Application Logic

/**
 * Enhanced Evasive Button Controller - Manages the playful "No" button behavior
 * with improved safety, touch support, and phrase management
 */
class EvasiveButtonController {
    constructor(buttonElement) {
        this.button = buttonElement;
        this.state = {
            position: { x: 0, y: 0 },
            moveCount: 0,
            currentPhrase: '',
            isMoving: false,
            lastMoveTime: 0,
            phraseHistory: [],
            isEnabled: true,
            touchStartTime: 0
        };

        // Expanded phrase collection (feminine, minimal emojis)
        this.phrases = [
            'No jaja',
            'No me alcanzas',
            'Casi... pero no',
            'Mejor di que sí',
            'Sigue intentando',
            'Ya di que sí mejor',
            'Imposible presionarme',
            'Vamos, di que sí',
            'No puedes conmigo',
            'Acepta ya',
            'Inténtalo de nuevo'
        ];

        // Progressive persuasion phrases (5+ attempts) - feminine
        this.persuasivePhrases = [
            'Vamos, sabes que quieres',
            'No seas tímida',
            'Di que sí, por favor',
            'Solo una oportunidad',
            'Piénsalo bien...',
            'No te arrepentirás',
            'Será divertido, lo prometo'
        ];

        // Special "almost got me" phrases (10+ attempts) - feminine
        this.almostGotMePhrases = [
            'Casi me alcanzas',
            'Muy cerca, pero no',
            'Por poco',
            'Casi, casi...',
            'Tan cerca y tan lejos',
            'Estuvo cerca',
            'Casi me atrapas',
            'La próxima será'
        ];

        // Configuration
        this.config = {
            moveDelay: 200,
            animationDuration: 150,
            safetyMargin: 80,
            minDistance: 150,
            maxDistance: 350,
            historyLength: 3,
            touchDelay: 100,
            hapticFeedback: true
        };

        this.init();
    }

    /**
     * Initialize the enhanced evasive button
     */
    init() {
        this.setupEventListeners();
        this.state.currentPhrase = this.phrases[0];
        this.button.textContent = this.state.currentPhrase;
        this.updateInitialPosition();
    }

    /**
     * Setup comprehensive event listeners for all interaction types
     */
    setupEventListeners() {
        // Mouse events
        this.button.addEventListener('mouseenter', this.handleMouseEnter.bind(this));
        this.button.addEventListener('mouseleave', this.handleMouseLeave.bind(this));
        this.button.addEventListener('click', this.handleClick.bind(this));

        // Touch events for mobile devices
        if (isTouchDevice()) {
            this.button.addEventListener('touchstart', this.handleTouchStart.bind(this), { passive: false });
            this.button.addEventListener('touchend', this.handleTouchEnd.bind(this), { passive: false });
            this.button.addEventListener('touchmove', this.handleTouchMove.bind(this), { passive: false });
        }

        // Keyboard accessibility
        this.button.addEventListener('keydown', this.handleKeyDown.bind(this));
        this.button.addEventListener('focus', this.handleFocus.bind(this));

        // Viewport changes
        window.addEventListener('resize', debounce(this.handleResize.bind(this), 250));
        window.addEventListener('orientationchange', debounce(this.handleOrientationChange.bind(this), 300));
    }

    /**
     * Handle mouse enter events
     */
    handleMouseEnter() {
        if (!this.state.isEnabled || this.state.isMoving) return;

        // Add hover effect
        this.button.style.transform += ' scale(1.05)';

        // Move on hover for desktop users
        if (!isTouchDevice()) {
            setTimeout(() => {
                this.handleInteraction('hover');
            }, 100);
        }
    }

    /**
     * Handle mouse leave events
     */
    handleMouseLeave() {
        // Remove hover effect
        const currentTransform = this.button.style.transform;
        this.button.style.transform = currentTransform.replace(' scale(1.05)', '');
    }

    /**
     * Handle click events
     */
    handleClick(e) {
        e.preventDefault();
        this.handleInteraction('click');
    }

    /**
     * Handle touch start events
     */
    handleTouchStart(e) {
        e.preventDefault();
        this.state.touchStartTime = Date.now();

        // Add touch feedback
        this.button.style.transform += ' scale(0.95)';

        // Haptic feedback if supported
        if (this.config.hapticFeedback && navigator.vibrate) {
            navigator.vibrate(50);
        }
    }

    /**
     * Handle touch end events
     */
    handleTouchEnd(e) {
        e.preventDefault();

        // Remove touch feedback
        const currentTransform = this.button.style.transform;
        this.button.style.transform = currentTransform.replace(' scale(0.95)', '');

        // Check if it was a quick tap
        const touchDuration = Date.now() - this.state.touchStartTime;
        if (touchDuration < 500) {
            this.handleInteraction('touch');
        }
    }

    /**
     * Handle touch move events (prevent scrolling)
     */
    handleTouchMove(e) {
        e.preventDefault();
    }

    /**
     * Handle keyboard events for accessibility
     */
    handleKeyDown(e) {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            this.handleInteraction('keyboard');
        }
    }

    /**
     * Handle focus events
     */
    handleFocus() {
        // Move button when focused via keyboard
        setTimeout(() => {
            this.handleInteraction('focus');
        }, 500);
    }

    /**
     * Handle viewport resize
     */
    handleResize() {
        if (this.state.position.x > 0 || this.state.position.y > 0) {
            this.recalculatePosition();
        }
    }

    /**
     * Handle orientation change
     */
    handleOrientationChange() {
        setTimeout(() => {
            this.recalculatePosition();
        }, 100);
    }

    /**
     * Main interaction handler with enhanced safety
     */
    handleInteraction(type = 'unknown') {
        if (!this.state.isEnabled || this.preventMultipleExecution()) return;

        // Log interaction for analytics
        console.log(`Evasive button interaction: ${type}, attempt: ${this.state.moveCount + 1}`);

        this.moveButton();
        this.updatePhrase();
        this.state.moveCount++;
        this.state.lastMoveTime = Date.now();

        // Add interaction-specific effects
        this.addInteractionEffects(type);
    }

    /**
     * Add visual effects based on interaction type
     */
    addInteractionEffects(type) {
        switch (type) {
            case 'touch':
                // Add ripple effect for touch
                this.createRippleEffect();
                break;
            case 'hover':
                // Add subtle glow for hover
                this.button.style.boxShadow = '0 0 20px rgba(255, 107, 157, 0.5)';
                setTimeout(() => {
                    this.button.style.boxShadow = '';
                }, 300);
                break;
            case 'keyboard':
                // Add focus ring for keyboard
                this.button.style.outline = '3px solid #ff6b9d';
                setTimeout(() => {
                    this.button.style.outline = '';
                }, 300);
                break;
        }
    }

    /**
     * Create ripple effect for touch interactions
     */
    createRippleEffect() {
        const ripple = document.createElement('div');
        ripple.style.position = 'absolute';
        ripple.style.borderRadius = '50%';
        ripple.style.background = 'rgba(255, 255, 255, 0.6)';
        ripple.style.transform = 'scale(0)';
        ripple.style.animation = 'ripple 0.6s linear';
        ripple.style.pointerEvents = 'none';

        const rect = this.button.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        ripple.style.width = ripple.style.height = size + 'px';
        ripple.style.left = rect.width / 2 - size / 2 + 'px';
        ripple.style.top = rect.height / 2 - size / 2 + 'px';

        this.button.appendChild(ripple);

        // Clean up ripple
        cleanupElement(ripple, 600);
    }

    /**
     * Enhanced multiple execution prevention
     */
    preventMultipleExecution() {
        if (this.state.isMoving) return true;

        const timeSinceLastMove = Date.now() - this.state.lastMoveTime;
        if (timeSinceLastMove < this.config.moveDelay) return true;

        this.state.isMoving = true;
        setTimeout(() => {
            this.state.isMoving = false;
        }, this.config.animationDuration + 50);

        return false;
    }

    /**
     * Enhanced button movement with improved safety calculations
     */
    moveButton() {
        const buttonRect = this.button.getBoundingClientRect();
        const safePosition = this.calculateSafePosition(buttonRect.width, buttonRect.height);

        // Apply smooth animation
        this.button.style.position = 'fixed';
        this.button.style.transition = `all ${this.config.animationDuration}ms cubic-bezier(0.25, 0.46, 0.45, 0.94)`;
        this.button.style.left = safePosition.x + 'px';
        this.button.style.top = safePosition.y + 'px';

        // Add random rotation for playfulness
        const rotation = (Math.random() - 0.5) * 30; // -15 to +15 degrees
        this.button.style.transform = `rotate(${rotation}deg)`;

        // Update state
        this.state.position = safePosition;

        // Add bounce effect
        setTimeout(() => {
            this.button.style.transform += ' scale(1.1)';
            setTimeout(() => {
                this.button.style.transform = this.button.style.transform.replace(' scale(1.1)', '');
            }, 100);
        }, this.config.animationDuration / 2);
    }

    /**
     * Enhanced safe position calculation with obstacle avoidance
     */
    calculateSafePosition(buttonWidth, buttonHeight) {
        const viewport = getViewportInfo();
        const obstacles = this.getObstacles();

        // Calculate dynamic distance based on attempt count
        const baseDistance = this.config.minDistance;
        const extraDistance = Math.min(this.state.moveCount * 20, this.config.maxDistance - baseDistance);
        const minDistance = baseDistance + extraDistance;

        let attempts = 0;
        const maxAttempts = 50;

        while (attempts < maxAttempts) {
            const newPosition = calculateSafePosition(
                buttonWidth,
                buttonHeight,
                this.config.safetyMargin,
                obstacles
            );

            // Calculate distance from current position
            const distance = Math.sqrt(
                Math.pow(newPosition.x - this.state.position.x, 2) +
                Math.pow(newPosition.y - this.state.position.y, 2)
            );

            // Check if position meets distance requirements
            if (distance >= minDistance || attempts > maxAttempts * 0.8) {
                return newPosition;
            }

            attempts++;
        }

        // Fallback: move to opposite corner
        return this.getFallbackPosition(buttonWidth, buttonHeight, viewport);
    }

    /**
     * Get obstacles to avoid (other buttons, important elements)
     */
    getObstacles() {
        const obstacles = [];

        // Add other buttons as obstacles
        const buttons = document.querySelectorAll('.answer-button:not(#noButton)');
        buttons.forEach(button => {
            const rect = button.getBoundingClientRect();
            obstacles.push({
                left: rect.left - 20,
                top: rect.top - 20,
                right: rect.right + 20,
                bottom: rect.bottom + 20
            });
        });

        // Add important content areas
        const importantElements = document.querySelectorAll('.big-question, .final-question h2');
        importantElements.forEach(element => {
            const rect = element.getBoundingClientRect();
            obstacles.push({
                left: rect.left - 10,
                top: rect.top - 10,
                right: rect.right + 10,
                bottom: rect.bottom + 10
            });
        });

        return obstacles;
    }

    /**
     * Get fallback position when safe calculation fails
     */
    getFallbackPosition(buttonWidth, buttonHeight, viewport) {
        const corners = [
            { x: this.config.safetyMargin, y: this.config.safetyMargin },
            { x: viewport.width - buttonWidth - this.config.safetyMargin, y: this.config.safetyMargin },
            { x: this.config.safetyMargin, y: viewport.height - buttonHeight - this.config.safetyMargin },
            { x: viewport.width - buttonWidth - this.config.safetyMargin, y: viewport.height - buttonHeight - this.config.safetyMargin }
        ];

        // Find corner farthest from current position
        let farthestCorner = corners[0];
        let maxDistance = 0;

        corners.forEach(corner => {
            const distance = Math.sqrt(
                Math.pow(corner.x - this.state.position.x, 2) +
                Math.pow(corner.y - this.state.position.y, 2)
            );

            if (distance > maxDistance) {
                maxDistance = distance;
                farthestCorner = corner;
            }
        });

        return farthestCorner;
    }

    /**
     * Enhanced phrase management with progressive persuasion
     */
    updatePhrase() {
        let availablePhrases;
        let phraseType = 'normal';

        if (this.state.moveCount >= 10) {
            // Special "almost got me" phrases after 10 attempts
            availablePhrases = this.almostGotMePhrases;
            phraseType = 'almostGotMe';
        } else if (this.state.moveCount >= 5) {
            // Progressive persuasion phrases after 5 attempts
            availablePhrases = this.persuasivePhrases;
            phraseType = 'persuasive';
        } else {
            // Regular phrases for first 5 attempts
            availablePhrases = this.phrases;
            phraseType = 'normal';
        }

        // Select phrase avoiding recent history
        const newPhrase = getRandomNonConsecutive(
            availablePhrases,
            this.state.currentPhrase,
            null,
            this.state.phraseHistory
        );

        // Update phrase history
        this.state.phraseHistory.push(this.state.currentPhrase);
        if (this.state.phraseHistory.length > this.config.historyLength) {
            this.state.phraseHistory.shift();
        }

        // Update button text with animation
        this.animateTextChange(newPhrase, phraseType);
        this.state.currentPhrase = newPhrase;
    }

    /**
     * Animate text change with type-specific effects
     */
    animateTextChange(newText, phraseType) {
        // Fade out current text
        this.button.style.opacity = '0.5';

        setTimeout(() => {
            this.button.textContent = newText;

            // Add type-specific styling
            switch (phraseType) {
                case 'persuasive':
                    this.button.style.background = 'linear-gradient(135deg, #ff9a9e, #fad0c4)';
                    this.button.style.borderColor = '#ff6b9d';
                    break;
                case 'almostGotMe':
                    this.button.style.background = 'linear-gradient(135deg, #ffeaa7, #fab1a0)';
                    this.button.style.borderColor = '#e17055';
                    break;
                default:
                    this.button.style.background = 'rgba(255, 240, 245, 0.8)';
                    this.button.style.borderColor = '#ffb3ba';
                    break;
            }

            // Fade in new text
            this.button.style.opacity = '1';
        }, this.config.animationDuration / 2);
    }

    /**
     * Update initial position to avoid conflicts
     */
    updateInitialPosition() {
        const buttonRect = this.button.getBoundingClientRect();
        this.state.position = {
            x: buttonRect.left,
            y: buttonRect.top
        };
    }

    /**
     * Recalculate position after viewport changes
     */
    recalculatePosition() {
        if (!this.state.isEnabled) return;

        const buttonRect = this.button.getBoundingClientRect();
        const viewport = getViewportInfo();

        // Check if current position is still safe
        const isOutOfBounds =
            buttonRect.right > viewport.width ||
            buttonRect.bottom > viewport.height ||
            buttonRect.left < 0 ||
            buttonRect.top < 0;

        if (isOutOfBounds) {
            const safePosition = calculateSafePosition(
                buttonRect.width,
                buttonRect.height,
                this.config.safetyMargin
            );

            this.button.style.left = safePosition.x + 'px';
            this.button.style.top = safePosition.y + 'px';
            this.state.position = safePosition;
        }
    }

    /**
     * Enable/disable the evasive behavior
     */
    setEnabled(enabled) {
        this.state.isEnabled = enabled;

        if (!enabled) {
            // Reset to normal button behavior
            this.button.style.position = '';
            this.button.style.transform = '';
            this.button.style.transition = '';
        }
    }

    /**
     * Transform button to positive response (for final section)
     */
    transformToPositive() {
        this.setEnabled(false);

        // Animate transformation
        this.button.style.transition = 'all 0.5s ease';
        this.button.style.background = 'linear-gradient(135deg, #ff6b9d, #ff9a9e)';
        this.button.style.color = 'white';
        this.button.textContent = 'SÍ, acepto con amor 💕';

        // Add celebration effect
        setTimeout(() => {
            this.button.style.transform = 'scale(1.1)';
            setTimeout(() => {
                this.button.style.transform = 'scale(1)';
            }, 200);
        }, 100);
    }

    /**
     * Get comprehensive button state
     */
    getState() {
        return {
            ...this.state,
            config: { ...this.config },
            phraseStats: {
                totalPhrases: this.phrases.length + this.persuasivePhrases.length + this.almostGotMePhrases.length,
                currentType: this.state.moveCount >= 10 ? 'almostGotMe' :
                    this.state.moveCount >= 5 ? 'persuasive' : 'normal'
            }
        };
    }

    /**
     * Clean up event listeners and reset state
     */
    destroy() {
        this.setEnabled(false);

        // Remove event listeners
        window.removeEventListener('resize', this.handleResize);
        window.removeEventListener('orientationchange', this.handleOrientationChange);

        // Reset button styles
        this.button.style.position = '';
        this.button.style.transform = '';
        this.button.style.transition = '';
        this.button.style.left = '';
        this.button.style.top = '';

        // Reset state
        this.state = {
            position: { x: 0, y: 0 },
            moveCount: 0,
            currentPhrase: '',
            isMoving: false,
            lastMoveTime: 0,
            phraseHistory: [],
            isEnabled: false,
            touchStartTime: 0
        };
    }
}

/**
 * Main Application Class
 */
class SanValentinApp {
    constructor() {
        this.components = {};
        this.isInitialized = false;
    }

    /**
     * Initialize the application
     */
    init() {
        if (this.isInitialized) return;

        this.setupComponents();
        this.setupEventListeners();
        this.isInitialized = true;

        console.log('San Valentín App initialized');
    }

    /**
     * Setup all application components
     */
    setupComponents() {
        // Initialize envelope controller
        const envelopeContainer = document.getElementById('envelopeContainer');
        if (envelopeContainer) {
            this.components.envelope = new EnvelopeController(envelopeContainer);
        }

        // Initialize evasive button controller
        const noButton = document.getElementById('noButton');
        if (noButton) {
            this.components.evasiveButton = new EvasiveButtonController(noButton);
        }

        // Initialize modal controller
        const modal = document.getElementById('successModal');
        if (modal) {
            this.components.modal = new ModalController(modal);
        }

        // Initialize responsive manager
        this.components.responsive = new ResponsiveManager();

        // Setup final section scroll observer
        this.setupFinalSectionObserver();
    }

    /**
     * Setup IntersectionObserver for final section scroll detection
     */
    setupFinalSectionObserver() {
        const finalSection = document.getElementById('finalSection');
        const emphasis = document.getElementById('finalEmphasis');

        if (!finalSection) return;

        // Create observer with threshold for gradual detection
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    // Add in-view class for scroll-triggered animation
                    finalSection.classList.add('in-view');

                    // Show emphasis heart
                    if (emphasis) {
                        emphasis.classList.add('visible');
                    }

                    // Focus enhancement - disable after first view
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.5,  // Trigger when 50% visible
            rootMargin: '0px 0px -10% 0px'  // Slight offset for better timing
        });

        observer.observe(finalSection);
    }

    /**
     * Setup global event listeners
     */
    setupEventListeners() {
        // Modal close events
        const modal = document.getElementById('successModal');
        if (modal) {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.components.modal.hide();
                }
            });
        }

        // ESC key to close modal
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.components.modal.isVisible) {
                this.components.modal.hide();
            }
        });
    }

    /**
     * Open envelope animation
     */
    async openEnvelope() {
        const button = document.getElementById('openButton');
        const initialView = document.getElementById('initialView');
        const mainContent = document.getElementById('mainContent');

        if (!this.components.envelope) return;

        // Disable button
        button.disabled = true;
        button.style.opacity = '0.5';

        // Open envelope
        await this.components.envelope.open();

        // Transition to main content
        this.components.envelope.transitionToMainContent(initialView, mainContent);
    }

    /**
     * Handle "Yes" button clicks
     */
    handleYesClick() {
        if (this.components.modal) {
            this.components.modal.show();
        }
    }

    /**
     * Close modal
     */
    closeModal() {
        if (this.components.modal) {
            this.components.modal.hide();
        }
    }
}

// Global application instance
let app;

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    app = new SanValentinApp();
    app.init();
});

// Global functions for HTML onclick handlers (backward compatibility)
function openEnvelope() {
    if (app) {
        app.openEnvelope();
    }
}

function handleYesClick() {
    if (app) {
        app.handleYesClick();
    }
}

function closeModal() {
    if (app) {
        app.closeModal();
    }
}

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        EvasiveButtonController,
        SanValentinApp
    };
}