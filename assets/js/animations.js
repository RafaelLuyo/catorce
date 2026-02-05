// San Valentín - Animation Controllers

/**
 * Animation Manager - Coordinates all animations with performance monitoring
 */
class AnimationManager {
    constructor() {
        this.animations = new Map();
        this.activeAnimations = new Set();
        this.isPlaying = true;
        this.performanceMonitor = {
            fps: 0,
            lastTime: 0,
            frameCount: 0,
            averageFPS: 0,
            fpsHistory: [],
            maxHistoryLength: 60 // 1 second at 60fps
        };
        this.settings = {
            targetFPS: 60,
            lowPerformanceThreshold: 30,
            enablePerformanceOptimizations: true
        };
        
        this.init();
    }

    /**
     * Initialize the animation manager
     */
    init() {
        // Start performance monitoring
        this.startPerformanceMonitoring();
        
        // Listen for visibility changes to pause animations when tab is hidden
        if (document && document.addEventListener) {
            const self = this;
            document.addEventListener('visibilitychange', function() {
                if (document.hidden) {
                    self.pauseAll();
                } else {
                    self.resumeAll();
                }
            });
        }
        
        // Listen for reduced motion preference
        if (window && window.matchMedia) {
            const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
            prefersReducedMotion.addListener(this.handleReducedMotionChange.bind(this));
            this.handleReducedMotionChange(prefersReducedMotion);
        }
    }

    /**
     * Handle reduced motion preference changes
     * @param {MediaQueryList} mql - Media query list object
     */
    handleReducedMotionChange(mql) {
        if (mql.matches) {
            // User prefers reduced motion
            this.settings.enablePerformanceOptimizations = true;
            this.pauseAll();
        } else {
            this.resumeAll();
        }
    }

    /**
     * Register an animation with performance configuration
     * @param {string} name - Animation name
     * @param {Object} animation - Animation configuration
     */
    registerAnimation(name, animation) {
        const animationConfig = {
            ...animation,
            priority: animation.priority || 'normal', // high, normal, low
            canBeSkipped: animation.canBeSkipped || false,
            performanceImpact: animation.performanceImpact || 'medium' // low, medium, high
        };
        
        this.animations.set(name, animationConfig);
    }

    /**
     * Play an animation using requestAnimationFrame with performance monitoring
     * @param {string} name - Animation name
     * @param {Object} options - Animation options
     * @returns {Promise} Animation completion promise
     */
    playAnimation(name, options = {}) {
        const animation = this.animations.get(name);
        if (!animation) {
            console.warn(`Animation "${name}" not found`);
            return Promise.resolve();
        }

        // Check if we should skip this animation due to performance
        if (this.shouldSkipAnimation(animation)) {
            console.log(`Skipping animation "${name}" due to performance constraints`);
            return Promise.resolve();
        }

        return new Promise((resolve, reject) => {
            let startTime = null;
            let animationId = null;
            
            const animate = (currentTime) => {
                if (!startTime) startTime = currentTime;
                const elapsed = currentTime - startTime;
                const progress = Math.min(elapsed / animation.duration, 1);

                // Update performance monitor
                this.updatePerformanceMonitor(currentTime);

                try {
                    // Apply animation
                    if (animation.update && this.isPlaying) {
                        animation.update(progress, elapsed, currentTime);
                    }

                    if (progress < 1 && this.isPlaying) {
                        animationId = requestAnimationFrame(animate);
                        this.activeAnimations.add(animationId);
                    } else {
                        // Animation complete
                        this.activeAnimations.delete(animationId);
                        
                        if (animation.cleanup) {
                            animation.cleanup();
                        }
                        
                        resolve();
                    }
                } catch (error) {
                    this.activeAnimations.delete(animationId);
                    console.error(`Animation "${name}" error:`, error);
                    reject(error);
                }
            };

            animationId = requestAnimationFrame(animate);
            this.activeAnimations.add(animationId);
        });
    }

    /**
     * Determine if an animation should be skipped for performance
     * @param {Object} animation - Animation configuration
     * @returns {boolean} True if animation should be skipped
     */
    shouldSkipAnimation(animation) {
        if (!this.settings.enablePerformanceOptimizations) {
            return false;
        }

        // Skip low priority animations if performance is poor
        if (this.performanceMonitor.averageFPS < this.settings.lowPerformanceThreshold) {
            if (animation.priority === 'low' || animation.canBeSkipped) {
                return true;
            }
        }

        // Skip high impact animations if we have too many active animations
        if (this.activeAnimations.size > 5 && animation.performanceImpact === 'high') {
            return true;
        }

        return false;
    }

    /**
     * Start performance monitoring loop
     */
    startPerformanceMonitoring() {
        // Only start monitoring in browser environment
        if (typeof requestAnimationFrame === 'undefined' || typeof performance === 'undefined') {
            return;
        }
        
        let lastTime = performance.now();
        
        const monitor = (currentTime) => {
            const deltaTime = currentTime - lastTime;
            
            if (deltaTime >= 16.67) { // ~60fps
                this.updatePerformanceMonitor(currentTime);
                lastTime = currentTime;
            }
            
            requestAnimationFrame(monitor);
        };
        
        requestAnimationFrame(monitor);
    }

    /**
     * Update performance monitoring with advanced metrics
     * @param {number} currentTime - Current timestamp
     */
    updatePerformanceMonitor(currentTime) {
        this.performanceMonitor.frameCount++;
        
        if (currentTime - this.performanceMonitor.lastTime >= 1000) {
            // Calculate FPS
            this.performanceMonitor.fps = this.performanceMonitor.frameCount;
            
            // Update FPS history for average calculation
            this.performanceMonitor.fpsHistory.push(this.performanceMonitor.fps);
            
            // Trim history to prevent memory leaks
            while (this.performanceMonitor.fpsHistory.length > this.performanceMonitor.maxHistoryLength) {
                this.performanceMonitor.fpsHistory.shift();
            }
            
            // Calculate average FPS
            if (this.performanceMonitor.fpsHistory.length > 0) {
                this.performanceMonitor.averageFPS = this.performanceMonitor.fpsHistory.reduce((a, b) => a + b, 0) / this.performanceMonitor.fpsHistory.length;
            }
            
            // Reset counters
            this.performanceMonitor.frameCount = 0;
            this.performanceMonitor.lastTime = currentTime;
            
            // Trigger performance optimization if needed
            this.optimizePerformance();
        }
    }

    /**
     * Optimize performance based on current metrics
     */
    optimizePerformance() {
        const avgFPS = this.performanceMonitor.averageFPS;
        
        if (avgFPS < this.settings.lowPerformanceThreshold) {
            // Enable aggressive optimizations
            this.settings.enablePerformanceOptimizations = true;
            
            // Cancel low priority animations
            this.cancelLowPriorityAnimations();
            
            console.log(`Performance optimization enabled. Average FPS: ${avgFPS.toFixed(1)}`);
        } else if (avgFPS > this.settings.targetFPS * 0.9) {
            // Performance is good, can be less aggressive
            this.settings.enablePerformanceOptimizations = false;
        }
    }

    /**
     * Cancel low priority animations to improve performance
     */
    cancelLowPriorityAnimations() {
        this.activeAnimations.forEach(animationId => {
            // This is a simplified approach - in a real implementation,
            // we'd need to track which animations correspond to which IDs
            cancelAnimationFrame(animationId);
        });
        
        // Clear low priority animations
        this.activeAnimations.clear();
    }

    /**
     * Get current performance metrics
     * @returns {Object} Performance metrics
     */
    getPerformanceMetrics() {
        return {
            currentFPS: this.performanceMonitor.fps,
            averageFPS: this.performanceMonitor.averageFPS,
            activeAnimations: this.activeAnimations.size,
            totalRegisteredAnimations: this.animations.size,
            performanceOptimizationsEnabled: this.settings.enablePerformanceOptimizations
        };
    }

    /**
     * Get current FPS
     * @returns {number} Current FPS
     */
    getFPS() {
        return this.performanceMonitor.fps;
    }

    /**
     * Get average FPS
     * @returns {number} Average FPS
     */
    getAverageFPS() {
        if (this.performanceMonitor.fpsHistory.length === 0) {
            return 0;
        }
        return this.performanceMonitor.fpsHistory.reduce((a, b) => a + b, 0) / this.performanceMonitor.fpsHistory.length;
    }

    /**
     * Pause all animations
     */
    pauseAll() {
        this.isPlaying = false;
    }

    /**
     * Resume all animations
     */
    resumeAll() {
        this.isPlaying = true;
    }

    /**
     * Stop and clean up all animations
     */
    cleanup() {
        // Cancel all active animations
        this.activeAnimations.forEach(animationId => {
            cancelAnimationFrame(animationId);
        });
        
        this.activeAnimations.clear();
        this.animations.clear();
        this.isPlaying = false;
        
        // Reset performance monitoring
        this.performanceMonitor = {
            fps: 0,
            lastTime: 0,
            frameCount: 0,
            averageFPS: 0,
            fpsHistory: [],
            maxHistoryLength: 60
        };
    }

    /**
     * Create a simple animation configuration
     * @param {Function} updateFn - Update function
     * @param {number} duration - Animation duration in ms
     * @param {Object} options - Additional options
     * @returns {Object} Animation configuration
     */
    createAnimation(updateFn, duration, options = {}) {
        return {
            duration: duration,
            update: updateFn,
            cleanup: options.cleanup,
            priority: options.priority || 'normal',
            canBeSkipped: options.canBeSkipped || false,
            performanceImpact: options.performanceImpact || 'medium'
        };
    }
}

/**
 * Envelope Controller - Manages envelope opening animation with improved performance and positioning
 */
class EnvelopeController {
    constructor(envelopeElement) {
        this.envelope = envelopeElement;
        this.isOpen = false;
        this.isAnimating = false;
        this.animationManager = new AnimationManager();
        
        // Animation configuration
        this.config = {
            openDuration: 800,
            heartsDuration: 2000,
            transitionDelay: 1500,
            heartsCount: 15,
            heartsSpawnInterval: 100
        };
        
        // Cache DOM elements
        this.elements = {
            flap: this.envelope.querySelector('.envelope-flap'),
            letter: this.envelope.querySelector('.letter'),
            heartsContainer: this.envelope.querySelector('.hearts-animation'),
            openButton: document.getElementById('openButton')
        };
        
        this.init();
    }

    /**
     * Initialize envelope controller
     */
    init() {
        // Ensure proper initial positioning
        this.resetPosition();
        
        // Register performance-optimized animations
        this.registerAnimations();
    }

    /**
     * Reset envelope to initial position with proper alignment
     */
    resetPosition() {
        if (this.elements.flap) {
            this.elements.flap.style.transform = 'rotateX(0deg)';
            this.elements.flap.style.transformOrigin = 'top center';
        }
        
        if (this.elements.letter) {
            this.elements.letter.style.transform = 'translateY(0px)';
            this.elements.letter.style.top = '20px';
        }
        
        // Ensure envelope container is properly centered
        this.envelope.style.transform = 'translateZ(0)'; // Force hardware acceleration
    }

    /**
     * Register optimized animations with AnimationManager
     */
    registerAnimations() {
        // Envelope opening animation
        this.animationManager.registerAnimation('envelopeOpen', {
            duration: this.config.openDuration,
            priority: 'high',
            performanceImpact: 'medium',
            update: (progress) => {
                const easeOutBack = this.easeOutBack(progress);
                
                // Animate flap rotation
                if (this.elements.flap) {
                    const rotation = easeOutBack * 180;
                    this.elements.flap.style.transform = `rotateX(${rotation}deg)`;
                }
                
                // Animate letter emergence
                if (this.elements.letter) {
                    const letterY = easeOutBack * -80;
                    const letterTop = 20 + (easeOutBack * -40);
                    this.elements.letter.style.transform = `translateY(${letterY}px)`;
                    this.elements.letter.style.top = `${letterTop}px`;
                }
            },
            cleanup: () => {
                // Ensure final positions are set
                if (this.elements.flap) {
                    this.elements.flap.style.transform = 'rotateX(180deg)';
                }
                if (this.elements.letter) {
                    this.elements.letter.style.transform = 'translateY(-80px)';
                    this.elements.letter.style.top = '-20px';
                }
            }
        });

        // Floating hearts animation
        this.animationManager.registerAnimation('floatingHeart', {
            duration: this.config.heartsDuration,
            priority: 'normal',
            performanceImpact: 'low',
            canBeSkipped: true,
            update: (progress, elapsed, currentTime, heartElement) => {
                if (!heartElement) return;
                
                const easeOut = 1 - Math.pow(1 - progress, 3);
                const y = easeOut * -200;
                const scale = 0.5 + (easeOut * 1);
                const opacity = progress < 0.1 ? progress * 10 : 
                               progress > 0.9 ? (1 - progress) * 10 : 1;
                const rotation = progress * 360;
                
                heartElement.style.transform = `translateY(${y}px) scale(${scale}) rotate(${rotation}deg)`;
                heartElement.style.opacity = opacity;
            }
        });
    }

    /**
     * Ease out back function for smooth animations
     * @param {number} t - Progress (0-1)
     * @returns {number} Eased value
     */
    easeOutBack(t) {
        const c1 = 1.70158;
        const c3 = c1 + 1;
        return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
    }

    /**
     * Open the envelope with smooth animation and improved positioning
     * @returns {Promise} Animation completion promise
     */
    async open() {
        if (this.isOpen || this.isAnimating) return;
        
        this.isAnimating = true;
        
        try {
            // Disable button to prevent multiple clicks
            if (this.elements.openButton) {
                this.elements.openButton.disabled = true;
                this.elements.openButton.style.opacity = '0.5';
                this.elements.openButton.style.transform = 'scale(0.95)';
            }
            
            // Add open class for CSS fallback
            this.envelope.classList.add('open');
            
            // Start envelope opening animation
            await this.animationManager.playAnimation('envelopeOpen');
            
            // Create floating hearts effect
            this.createFloatingHearts();
            
            this.isOpen = true;
            
        } catch (error) {
            console.error('Envelope opening animation failed:', error);
            // Fallback to CSS animation
            this.envelope.classList.add('open');
        } finally {
            this.isAnimating = false;
        }
    }

    /**
     * Create floating hearts effect with improved performance and positioning
     */
    createFloatingHearts() {
        if (!this.elements.heartsContainer) return;

        const hearts = ['💕', '❤️', '💖', '💗', '💝', '💓'];
        const viewport = getViewportInfo();
        
        // Calculate safe spawn area within envelope bounds
        const envelopeRect = this.envelope.getBoundingClientRect();
        const spawnArea = {
            left: Math.max(0, envelopeRect.left),
            right: Math.min(viewport.width, envelopeRect.right),
            top: envelopeRect.top + (envelopeRect.height * 0.3),
            bottom: envelopeRect.bottom
        };
        
        for (let i = 0; i < this.config.heartsCount; i++) {
            setTimeout(() => {
                this.createSingleHeart(hearts, spawnArea, i);
            }, i * this.config.heartsSpawnInterval);
        }
    }

    /**
     * Create a single floating heart with optimized positioning
     * @param {Array} hearts - Array of heart emojis
     * @param {Object} spawnArea - Safe spawn area coordinates
     * @param {number} index - Heart index for variation
     */
    createSingleHeart(hearts, spawnArea, index) {
        const heart = document.createElement('div');
        heart.className = 'floating-heart optimized-animation';
        heart.innerHTML = hearts[Math.floor(Math.random() * hearts.length)];
        
        // Calculate position within safe bounds
        const xPercent = (Math.random() * 80) + 10; // 10-90% to avoid edges
        const yStart = spawnArea.top + (Math.random() * (spawnArea.bottom - spawnArea.top));
        
        // Set initial styles for hardware acceleration
        heart.style.position = 'absolute';
        heart.style.left = xPercent + '%';
        heart.style.top = yStart + 'px';
        heart.style.fontSize = (20 + Math.random() * 20) + 'px';
        heart.style.pointerEvents = 'none';
        heart.style.zIndex = '10';
        heart.style.willChange = 'transform, opacity';
        heart.style.transform = 'translateZ(0) translateY(0px) scale(0.5) rotate(0deg)';
        heart.style.opacity = '0';
        
        // Add staggered animation delay for natural effect
        const delay = (index * 50) + (Math.random() * 200);
        heart.style.animationDelay = delay + 'ms';
        
        this.elements.heartsContainer.appendChild(heart);
        
        // Use AnimationManager for performance-optimized animation
        setTimeout(() => {
            this.animateHeart(heart);
        }, delay);
        
        // Clean up after animation with proper timing
        cleanupElement(heart, this.config.heartsDuration + delay + 100);
    }

    /**
     * Animate individual heart with performance optimization
     * @param {HTMLElement} heartElement - Heart element to animate
     */
    async animateHeart(heartElement) {
        try {
            // Create custom animation for this heart
            const heartAnimation = {
                duration: this.config.heartsDuration,
                priority: 'normal',
                performanceImpact: 'low',
                canBeSkipped: true,
                update: (progress) => {
                    const easeOut = 1 - Math.pow(1 - progress, 3);
                    const y = easeOut * -200;
                    const scale = 0.5 + (easeOut * 1);
                    const opacity = progress < 0.1 ? progress * 10 : 
                                   progress > 0.9 ? (1 - progress) * 10 : 1;
                    const rotation = progress * 360;
                    
                    heartElement.style.transform = `translateZ(0) translateY(${y}px) scale(${scale}) rotate(${rotation}deg)`;
                    heartElement.style.opacity = opacity;
                }
            };
            
            await this.animationManager.playAnimation('floatingHeart', heartAnimation);
        } catch (error) {
            // Fallback to CSS animation
            heartElement.style.animation = 'floatUp 2s ease-out forwards';
        }
    }

    /**
     * Transition to main content with smooth performance
     * @param {HTMLElement} initialView - Initial view element
     * @param {HTMLElement} mainContent - Main content element
     */
    transitionToMainContent(initialView, mainContent) {
        setTimeout(() => {
            // Use transform for better performance
            initialView.style.transform = 'translateY(-100vh)';
            initialView.style.opacity = '0';
            initialView.style.pointerEvents = 'none';
            
            // Show main content
            mainContent.style.display = 'block';
            mainContent.style.opacity = '0';
            mainContent.style.transform = 'translateY(50px)';
            
            // Animate main content in
            requestAnimationFrame(() => {
                mainContent.style.transition = 'all 0.8s ease-out';
                mainContent.style.opacity = '1';
                mainContent.style.transform = 'translateY(0)';
                
                // Add visible class after transition starts
                setTimeout(() => {
                    mainContent.classList.add('visible');
                }, 50);
            });
            
            // Smooth scroll to top
            window.scrollTo({ top: 0, behavior: 'smooth' });
            
            // Clean up initial view after transition
            setTimeout(() => {
                initialView.style.display = 'none';
                initialView.classList.add('hidden');
            }, 800);
            
        }, this.config.transitionDelay);
    }

    /**
     * Get current envelope state
     * @returns {Object} Current state information
     */
    getState() {
        return {
            isOpen: this.isOpen,
            isAnimating: this.isAnimating,
            hasElements: {
                flap: !!this.elements.flap,
                letter: !!this.elements.letter,
                heartsContainer: !!this.elements.heartsContainer,
                openButton: !!this.elements.openButton
            }
        };
    }

    /**
     * Clean up envelope controller
     */
    destroy() {
        // Cancel any ongoing animations
        if (this.animationManager) {
            this.animationManager.cleanup();
        }
        
        // Reset button state
        if (this.elements.openButton) {
            this.elements.openButton.disabled = false;
            this.elements.openButton.style.opacity = '';
            this.elements.openButton.style.transform = '';
        }
        
        // Clear hearts container
        if (this.elements.heartsContainer) {
            this.elements.heartsContainer.innerHTML = '';
        }
        
        // Reset state
        this.isOpen = false;
        this.isAnimating = false;
    }
}

/**
 * Modal Controller - Manages modal display and animations
 */
class ModalController {
    constructor(modalElement) {
        this.modal = modalElement;
        this.isVisible = false;
    }

    /**
     * Show the modal
     */
    show() {
        if (this.isVisible) return;
        
        this.isVisible = true;
        this.modal.classList.add('active');
        this.createConfetti();
        
        // Focus management for accessibility
        const closeButton = this.modal.querySelector('.close-modal');
        if (closeButton) {
            closeButton.focus();
        }
    }

    /**
     * Hide the modal
     */
    hide() {
        if (!this.isVisible) return;
        
        this.isVisible = false;
        this.modal.classList.remove('active');
    }

    /**
     * Create heart confetti animation
     */
    createConfetti() {
        const hearts = ['💖', '💕', '💗', '💝', '💓', '❤️'];
        const container = document.body;
        
        for (let i = 0; i < 30; i++) {
            setTimeout(() => {
                const heart = document.createElement('div');
                heart.style.position = 'fixed';
                heart.style.left = Math.random() * 100 + 'vw';
                heart.style.top = '-50px';
                heart.style.fontSize = (Math.random() * 30 + 20) + 'px';
                heart.style.zIndex = '9999';
                heart.innerHTML = hearts[Math.floor(Math.random() * hearts.length)];
                heart.style.transition = 'all 3s ease-in';
                heart.style.pointerEvents = 'none';
                
                container.appendChild(heart);
                
                // Animate the heart falling
                requestAnimationFrame(() => {
                    heart.style.top = '100vh';
                    heart.style.transform = 'rotate(' + (Math.random() * 360) + 'deg)';
                    heart.style.opacity = '0';
                });
                
                // Clean up after animation
                cleanupElement(heart, 3100);
            }, i * 100);
        }
    }
}

/**
 * Responsive Manager - Handles viewport changes and responsive behavior with advanced features
 */
class ResponsiveManager {
    constructor() {
        this.viewport = getViewportInfo();
        this.previousViewport = { ...this.viewport };
        this.breakpoints = {
            mobile: 767,
            tablet: 1023,
            desktop: 1440
        };
        this.resizeHandler = debounce(this.onResize.bind(this), 250);
        this.orientationHandler = debounce(this.onOrientationChange.bind(this), 300);
        this.scrollHandler = debounce(this.onScroll.bind(this), 100);
        
        // Track elements that need responsive updates
        this.responsiveElements = new Map();
        this.observers = new Map();
        
        this.init();
    }

    /**
     * Initialize responsive manager with advanced features
     */
    init() {
        // Add event listeners
        window.addEventListener('resize', this.resizeHandler);
        window.addEventListener('orientationchange', this.orientationHandler);
        window.addEventListener('scroll', this.scrollHandler);
        
        // Initialize Intersection Observer for viewport-based optimizations
        this.initIntersectionObserver();
        
        // Initialize Resize Observer for element-specific responsive behavior
        this.initResizeObserver();
        
        // Set initial CSS custom properties
        this.updateCSSCustomProperties();
        
        // Initial responsive check
        this.checkResponsiveBreakpoints();
    }

    /**
     * Initialize Intersection Observer for performance optimizations
     */
    initIntersectionObserver() {
        if ('IntersectionObserver' in window) {
            this.intersectionObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    const element = entry.target;
                    const isVisible = entry.isIntersecting;
                    
                    // Pause animations for non-visible elements
                    if (element.classList.contains('animated-element')) {
                        if (isVisible) {
                            element.style.animationPlayState = 'running';
                        } else {
                            element.style.animationPlayState = 'paused';
                        }
                    }
                });
            }, {
                rootMargin: '50px',
                threshold: 0.1
            });
        }
    }

    /**
     * Initialize Resize Observer for element-specific responsive behavior
     */
    initResizeObserver() {
        if ('ResizeObserver' in window) {
            this.resizeObserver = new ResizeObserver((entries) => {
                entries.forEach(entry => {
                    const element = entry.target;
                    const { width, height } = entry.contentRect;
                    
                    // Trigger custom resize event for the element
                    element.dispatchEvent(new CustomEvent('elementResize', {
                        detail: { width, height }
                    }));
                });
            });
        }
    }

    /**
     * Register an element for responsive monitoring
     * @param {HTMLElement} element - Element to monitor
     * @param {Object} options - Monitoring options
     */
    registerElement(element, options = {}) {
        const elementId = this.generateElementId(element);
        
        this.responsiveElements.set(elementId, {
            element,
            options: {
                watchIntersection: options.watchIntersection || false,
                watchResize: options.watchResize || false,
                breakpointCallbacks: options.breakpointCallbacks || {},
                ...options
            }
        });

        // Add to observers if requested
        if (options.watchIntersection && this.intersectionObserver) {
            this.intersectionObserver.observe(element);
        }
        
        if (options.watchResize && this.resizeObserver) {
            this.resizeObserver.observe(element);
        }
    }

    /**
     * Generate unique ID for element tracking
     * @param {HTMLElement} element - Element to generate ID for
     * @returns {string} Unique element ID
     */
    generateElementId(element) {
        if (!element.dataset.responsiveId) {
            element.dataset.responsiveId = 'resp_' + Math.random().toString(36).substr(2, 9);
        }
        return element.dataset.responsiveId;
    }

    /**
     * Handle window resize with advanced viewport detection
     */
    onResize() {
        this.previousViewport = { ...this.viewport };
        this.viewport = getViewportInfo();
        
        // Check if breakpoint changed
        const previousBreakpoint = this.getBreakpoint(this.previousViewport.width);
        const currentBreakpoint = this.getBreakpoint(this.viewport.width);
        
        // Update CSS custom properties
        this.updateCSSCustomProperties();
        
        // Trigger custom event with detailed information
        window.dispatchEvent(new CustomEvent('viewportChange', {
            detail: { 
                oldViewport: this.previousViewport, 
                newViewport: this.viewport,
                breakpointChanged: previousBreakpoint !== currentBreakpoint,
                previousBreakpoint,
                currentBreakpoint
            }
        }));
        
        // Update element positions and recalculate animations
        this.updateElementPositions();
        this.recalculateAnimations();
        
        // Execute breakpoint-specific callbacks
        if (previousBreakpoint !== currentBreakpoint) {
            this.executeBreakpointCallbacks(currentBreakpoint, previousBreakpoint);
        }
    }

    /**
     * Handle orientation change with device-specific optimizations
     */
    onOrientationChange() {
        // Small delay to ensure orientation change is complete
        setTimeout(() => {
            this.onResize();
            
            // Trigger orientation-specific optimizations
            this.optimizeForOrientation();
        }, 100);
    }

    /**
     * Handle scroll events for scroll-based responsive behavior
     */
    onScroll() {
        const scrollY = window.scrollY;
        const scrollPercent = scrollY / (document.documentElement.scrollHeight - window.innerHeight);
        
        // Update scroll-based CSS custom properties
        document.documentElement.style.setProperty('--scroll-y', scrollY + 'px');
        document.documentElement.style.setProperty('--scroll-percent', scrollPercent);
        
        // Trigger scroll-based responsive updates
        this.responsiveElements.forEach(({ element, options }) => {
            if (options.scrollCallbacks) {
                options.scrollCallbacks.forEach(callback => {
                    callback(scrollY, scrollPercent, element);
                });
            }
        });
    }

    /**
     * Get current breakpoint name
     * @param {number} width - Viewport width
     * @returns {string} Breakpoint name
     */
    getBreakpoint(width) {
        if (width <= this.breakpoints.mobile) return 'mobile';
        if (width <= this.breakpoints.tablet) return 'tablet';
        if (width <= this.breakpoints.desktop) return 'desktop';
        return 'large';
    }

    /**
     * Check and update responsive breakpoints
     */
    checkResponsiveBreakpoints() {
        const currentBreakpoint = this.getBreakpoint(this.viewport.width);
        document.documentElement.setAttribute('data-breakpoint', currentBreakpoint);
        
        // Add breakpoint classes to body
        document.body.className = document.body.className.replace(/\bis-\w+\b/g, '');
        document.body.classList.add(`is-${currentBreakpoint}`);
    }

    /**
     * Execute breakpoint-specific callbacks
     * @param {string} currentBreakpoint - Current breakpoint
     * @param {string} previousBreakpoint - Previous breakpoint
     */
    executeBreakpointCallbacks(currentBreakpoint, previousBreakpoint) {
        this.responsiveElements.forEach(({ element, options }) => {
            const callbacks = options.breakpointCallbacks;
            
            if (callbacks[currentBreakpoint]) {
                callbacks[currentBreakpoint](element, previousBreakpoint);
            }
            
            // Execute transition callbacks
            const transitionKey = `${previousBreakpoint}-to-${currentBreakpoint}`;
            if (callbacks[transitionKey]) {
                callbacks[transitionKey](element);
            }
        });
    }

    /**
     * Update CSS custom properties with viewport information
     */
    updateCSSCustomProperties() {
        const root = document.documentElement;
        
        // Viewport dimensions
        root.style.setProperty('--viewport-width', this.viewport.width + 'px');
        root.style.setProperty('--viewport-height', this.viewport.height + 'px');
        
        // Viewport units (for better mobile support)
        root.style.setProperty('--vh', (this.viewport.height * 0.01) + 'px');
        root.style.setProperty('--vw', (this.viewport.width * 0.01) + 'px');
        
        // Breakpoint information
        root.style.setProperty('--is-mobile', this.viewport.isMobile ? '1' : '0');
        root.style.setProperty('--is-tablet', this.viewport.isTablet ? '1' : '0');
        
        // Orientation
        root.style.setProperty('--orientation', this.viewport.orientation);
        
        // Safe areas (for devices with notches)
        if (CSS.supports('padding: env(safe-area-inset-top)')) {
            root.style.setProperty('--safe-area-top', 'env(safe-area-inset-top)');
            root.style.setProperty('--safe-area-bottom', 'env(safe-area-inset-bottom)');
            root.style.setProperty('--safe-area-left', 'env(safe-area-inset-left)');
            root.style.setProperty('--safe-area-right', 'env(safe-area-inset-right)');
        }
    }

    /**
     * Optimize for current orientation
     */
    optimizeForOrientation() {
        const isLandscape = this.viewport.orientation === 'landscape';
        
        // Add orientation-specific optimizations
        if (this.viewport.isMobile && isLandscape) {
            // Mobile landscape optimizations
            document.body.classList.add('mobile-landscape');
            
            // Reduce animation complexity on mobile landscape
            document.documentElement.style.setProperty('--animation-complexity', '0.5');
        } else {
            document.body.classList.remove('mobile-landscape');
            document.documentElement.style.setProperty('--animation-complexity', '1');
        }
    }

    /**
     * Update positions of dynamic elements with advanced calculations
     */
    updateElementPositions() {
        // Update evasive button position if it exists and is out of bounds
        const evasiveButton = document.getElementById('noButton');
        if (evasiveButton && evasiveButton.style.position === 'fixed') {
            const rect = evasiveButton.getBoundingClientRect();
            
            // Check if button is outside viewport
            if (rect.right > this.viewport.width || 
                rect.bottom > this.viewport.height ||
                rect.left < 0 || 
                rect.top < 0) {
                
                const safePos = calculateSafePosition(rect.width, rect.height);
                evasiveButton.style.left = safePos.x + 'px';
                evasiveButton.style.top = safePos.y + 'px';
            }
        }

        // Update other registered elements
        this.responsiveElements.forEach(({ element, options }) => {
            if (options.positionCallback) {
                options.positionCallback(element, this.viewport);
            }
        });
    }

    /**
     * Recalculate animations for new viewport with performance considerations
     */
    recalculateAnimations() {
        // Update animation scale based on viewport size
        const baseWidth = 1024;
        const scale = Math.min(this.viewport.width / baseWidth, 1);
        document.documentElement.style.setProperty('--animation-scale', scale);
        
        // Adjust animation duration based on device performance
        const performanceScale = this.viewport.isMobile ? 0.8 : 1;
        document.documentElement.style.setProperty('--animation-duration-scale', performanceScale);
        
        // Update animation complexity based on viewport
        const complexityScale = this.viewport.width < 768 ? 0.7 : 1;
        document.documentElement.style.setProperty('--animation-complexity-scale', complexityScale);
    }

    /**
     * Get detailed viewport information
     * @returns {Object} Extended viewport information
     */
    getDetailedViewportInfo() {
        return {
            ...this.viewport,
            breakpoint: this.getBreakpoint(this.viewport.width),
            aspectRatio: this.viewport.width / this.viewport.height,
            isSquare: Math.abs(this.viewport.width - this.viewport.height) < 100,
            isUltrawide: this.viewport.width / this.viewport.height > 2,
            pixelDensity: window.devicePixelRatio || 1
        };
    }

    /**
     * Add a custom breakpoint
     * @param {string} name - Breakpoint name
     * @param {number} width - Breakpoint width
     */
    addBreakpoint(name, width) {
        this.breakpoints[name] = width;
        this.checkResponsiveBreakpoints();
    }

    /**
     * Remove responsive element monitoring
     * @param {HTMLElement} element - Element to stop monitoring
     */
    unregisterElement(element) {
        const elementId = element.dataset.responsiveId;
        if (elementId && this.responsiveElements.has(elementId)) {
            // Remove from observers
            if (this.intersectionObserver) {
                this.intersectionObserver.unobserve(element);
            }
            if (this.resizeObserver) {
                this.resizeObserver.unobserve(element);
            }
            
            this.responsiveElements.delete(elementId);
        }
    }

    /**
     * Destroy responsive manager and clean up
     */
    destroy() {
        // Remove event listeners
        window.removeEventListener('resize', this.resizeHandler);
        window.removeEventListener('orientationchange', this.orientationHandler);
        window.removeEventListener('scroll', this.scrollHandler);
        
        // Disconnect observers
        if (this.intersectionObserver) {
            this.intersectionObserver.disconnect();
        }
        if (this.resizeObserver) {
            this.resizeObserver.disconnect();
        }
        
        // Clear registered elements
        this.responsiveElements.clear();
    }
}

// Export classes for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        AnimationManager,
        EnvelopeController,
        ModalController,
        ResponsiveManager
    };
}