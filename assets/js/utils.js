// San Valentín - Enhanced Utility Functions

/**
 * Advanced debounce function with immediate execution option
 * @param {Function} func - Function to debounce
 * @param {number} wait - Wait time in milliseconds
 * @param {boolean} immediate - Execute immediately on first call
 * @returns {Function} Debounced function
 */
function debounce(func, wait, immediate = false) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            timeout = null;
            if (!immediate) func.apply(this, args);
        };

        const callNow = immediate && !timeout;
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);

        if (callNow) func.apply(this, args);
    };
}

/**
 * Throttle function to limit execution rate
 * @param {Function} func - Function to throttle
 * @param {number} limit - Time limit in milliseconds
 * @returns {Function} Throttled function
 */
function throttle(func, limit) {
    let inThrottle;
    return function (...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

/**
 * Get comprehensive viewport information
 * @returns {Object} Detailed viewport info object
 */
function getViewportInfo() {
    const width = window.innerWidth;
    const height = window.innerHeight;

    return {
        width,
        height,
        isMobile: width <= 767,
        isTablet: width >= 768 && width <= 1023,
        isDesktop: width >= 1024,
        orientation: width > height ? 'landscape' : 'portrait',
        aspectRatio: width / height,
        pixelRatio: window.devicePixelRatio || 1,
        isRetina: (window.devicePixelRatio || 1) > 1,
        isTouch: isTouchDevice(),
        scrollbarWidth: getScrollbarWidth()
    };
}

/**
 * Calculate scrollbar width for layout adjustments
 * @returns {number} Scrollbar width in pixels
 */
function getScrollbarWidth() {
    // Create temporary elements to measure scrollbar
    const outer = document.createElement('div');
    outer.style.visibility = 'hidden';
    outer.style.overflow = 'scroll';
    outer.style.msOverflowStyle = 'scrollbar';
    document.body.appendChild(outer);

    const inner = document.createElement('div');
    outer.appendChild(inner);

    const scrollbarWidth = outer.offsetWidth - inner.offsetWidth;
    outer.parentNode.removeChild(outer);

    return scrollbarWidth;
}

/**
 * Enhanced safe position calculation with collision detection
 * @param {number} elementWidth - Width of element
 * @param {number} elementHeight - Height of element
 * @param {number} margin - Safety margin from edges
 * @param {Array} obstacles - Array of obstacle rectangles to avoid
 * @returns {Object} Safe position coordinates
 */
function calculateSafePosition(elementWidth, elementHeight, margin = 80, obstacles = []) {
    const viewport = getViewportInfo();
    const maxAttempts = 50;
    let attempts = 0;

    // Calculate safe bounds with larger margin
    const safeMargin = Math.max(margin, 60);
    const minX = safeMargin;
    const maxX = Math.max(safeMargin, viewport.width - elementWidth - safeMargin);
    const minY = safeMargin;
    const maxY = Math.max(safeMargin, viewport.height - elementHeight - safeMargin);

    while (attempts < maxAttempts) {
        // Generate random position within safe bounds
        const x = Math.min(maxX, Math.max(minX, Math.random() * (maxX - minX) + minX));
        const y = Math.min(maxY, Math.max(minY, Math.random() * (maxY - minY) + minY));

        const elementRect = {
            left: x,
            top: y,
            right: x + elementWidth,
            bottom: y + elementHeight
        };

        // Check collision with obstacles
        const hasCollision = obstacles.some(obstacle =>
            rectanglesOverlap(elementRect, obstacle)
        );

        if (!hasCollision) {
            return { x, y };
        }

        attempts++;
    }

    // Fallback to center if no safe position found
    return {
        x: Math.min(maxX, Math.max(minX, (viewport.width - elementWidth) / 2)),
        y: Math.min(maxY, Math.max(minY, (viewport.height - elementHeight) / 2))
    };
}

/**
 * Check if two rectangles overlap
 * @param {Object} rect1 - First rectangle
 * @param {Object} rect2 - Second rectangle
 * @returns {boolean} True if rectangles overlap
 */
function rectanglesOverlap(rect1, rect2) {
    return !(rect1.right < rect2.left ||
        rect2.right < rect1.left ||
        rect1.bottom < rect2.top ||
        rect2.bottom < rect1.top);
}

/**
 * Enhanced DOM cleanup with memory leak prevention
 * @param {HTMLElement} element - Element to clean up
 * @param {number} delay - Delay before cleanup in milliseconds
 * @param {boolean} deepClean - Whether to perform deep cleanup
 */
function cleanupElement(element, delay = 0, deepClean = false) {
    setTimeout(() => {
        if (element && element.parentNode) {
            // Remove event listeners if deep cleaning
            if (deepClean) {
                const clone = element.cloneNode(true);
                element.parentNode.replaceChild(clone, element);
                element = clone; // Update reference to the new element
            }

            // Execute custom cleanup function before removing from DOM
            if (element.cleanup && typeof element.cleanup === 'function') {
                try {
                    element.cleanup();
                } catch (error) {
                    console.warn('Error during element cleanup:', error);
                }
            }

            // Remove from DOM only if still has parent
            if (element.parentNode) {
                element.parentNode.removeChild(element);
            }
        }
    }, delay);
}

/**
 * Batch DOM cleanup for multiple elements
 * @param {Array} elements - Array of elements to clean up
 * @param {number} delay - Delay before cleanup
 * @param {number} batchSize - Number of elements to clean per batch
 */
function batchCleanupElements(elements, delay = 0, batchSize = 10) {
    const batches = [];
    for (let i = 0; i < elements.length; i += batchSize) {
        batches.push(elements.slice(i, i + batchSize));
    }

    batches.forEach((batch, index) => {
        setTimeout(() => {
            batch.forEach(element => cleanupElement(element, 0, true));
        }, delay + (index * 16)); // Spread cleanup over frames
    });
}

/**
 * Enhanced touch device detection
 * @returns {boolean} True if touch is supported
 */
function isTouchDevice() {
    return 'ontouchstart' in window ||
        navigator.maxTouchPoints > 0 ||
        navigator.msMaxTouchPoints > 0 ||
        (window.DocumentTouch && document instanceof DocumentTouch);
}

/**
 * Detect device capabilities
 * @returns {Object} Device capabilities object
 */
function getDeviceCapabilities() {
    return {
        touch: isTouchDevice(),
        hover: window.matchMedia('(hover: hover)').matches,
        reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
        highContrast: window.matchMedia('(prefers-contrast: high)').matches,
        darkMode: window.matchMedia('(prefers-color-scheme: dark)').matches,
        webGL: !!window.WebGLRenderingContext,
        localStorage: typeof Storage !== 'undefined',
        sessionStorage: typeof sessionStorage !== 'undefined',
        indexedDB: !!window.indexedDB,
        serviceWorker: 'serviceWorker' in navigator,
        intersectionObserver: 'IntersectionObserver' in window,
        resizeObserver: 'ResizeObserver' in window
    };
}

/**
 * Enhanced random selection with weighted options and history
 * @param {Array} array - Array to select from
 * @param {*} lastItem - Last selected item to avoid
 * @param {Array} weights - Optional weights for each item
 * @param {Array} history - History of recent selections to avoid
 * @returns {*} Random item from array
 */
function getRandomNonConsecutive(array, lastItem, weights = null, history = []) {
    if (array.length <= 1) return array[0];

    // Filter out recent items from history
    let availableItems = array.filter(item =>
        item !== lastItem && !history.includes(item)
    );

    // If no items available after filtering, use all except last
    if (availableItems.length === 0) {
        availableItems = array.filter(item => item !== lastItem);
    }

    // If still no items, use all
    if (availableItems.length === 0) {
        availableItems = array;
    }

    // Apply weights if provided
    if (weights && weights.length === array.length) {
        return weightedRandomSelect(availableItems, weights, array);
    }

    return availableItems[Math.floor(Math.random() * availableItems.length)];
}

/**
 * Weighted random selection
 * @param {Array} items - Available items
 * @param {Array} weights - Weights for original array
 * @param {Array} originalArray - Original array for weight mapping
 * @returns {*} Weighted random selection
 */
function weightedRandomSelect(items, weights, originalArray) {
    const itemWeights = items.map(item => {
        const index = originalArray.indexOf(item);
        return weights[index] || 1;
    });

    const totalWeight = itemWeights.reduce((sum, weight) => sum + weight, 0);
    let random = Math.random() * totalWeight;

    for (let i = 0; i < items.length; i++) {
        random -= itemWeights[i];
        if (random <= 0) {
            return items[i];
        }
    }

    return items[items.length - 1];
}

/**
 * Enhanced smooth scroll with easing and callbacks
 * @param {HTMLElement} element - Element to scroll to
 * @param {number} offset - Offset from element top
 * @param {string} behavior - Scroll behavior
 * @param {Function} callback - Callback when scroll completes
 */
function smoothScrollTo(element, offset = 0, behavior = 'smooth', callback = null) {
    if (!element) return;

    const elementTop = element.offsetTop - offset;
    const startPosition = window.pageYOffset;
    const distance = elementTop - startPosition;
    const duration = Math.min(Math.abs(distance) / 2, 1000); // Max 1 second

    if (behavior === 'smooth' && 'requestAnimationFrame' in window) {
        // Custom smooth scroll with easing
        let startTime = null;

        function animation(currentTime) {
            if (startTime === null) startTime = currentTime;
            const timeElapsed = currentTime - startTime;
            const progress = Math.min(timeElapsed / duration, 1);

            // Ease-in-out function
            const ease = progress < 0.5
                ? 2 * progress * progress
                : -1 + (4 - 2 * progress) * progress;

            window.scrollTo(0, startPosition + (distance * ease));

            if (progress < 1) {
                requestAnimationFrame(animation);
            } else if (callback) {
                callback();
            }
        }

        requestAnimationFrame(animation);
    } else {
        // Fallback to native smooth scroll
        window.scrollTo({
            top: elementTop,
            behavior: behavior
        });

        if (callback) {
            setTimeout(callback, 500); // Approximate callback timing
        }
    }
}

/**
 * Enhanced element visibility check with partial visibility
 * @param {HTMLElement} element - Element to check
 * @param {number} threshold - Visibility threshold (0-1)
 * @returns {Object} Visibility information
 */
function isElementInViewport(element, threshold = 0) {
    const rect = element.getBoundingClientRect();
    const viewport = getViewportInfo();

    const elementArea = rect.width * rect.height;
    const visibleArea = Math.max(0, Math.min(rect.right, viewport.width) - Math.max(rect.left, 0)) *
        Math.max(0, Math.min(rect.bottom, viewport.height) - Math.max(rect.top, 0));

    const visibilityRatio = elementArea > 0 ? visibleArea / elementArea : 0;

    return {
        isVisible: visibilityRatio > threshold,
        visibilityRatio: visibilityRatio,
        isFullyVisible: rect.top >= 0 && rect.left >= 0 &&
            rect.bottom <= viewport.height && rect.right <= viewport.width,
        isPartiallyVisible: visibilityRatio > 0,
        rect: rect
    };
}

/**
 * Performance-aware animation frame scheduler
 * @param {Function} callback - Callback to execute
 * @param {number} priority - Priority level (1-5, 5 being highest)
 * @returns {number} Animation frame ID
 */
function scheduleAnimationFrame(callback, priority = 3) {
    const scheduler = window.requestAnimationFrame || window.setTimeout;

    // Simple priority queue implementation
    if (!window._animationQueue) {
        window._animationQueue = [];
        window._processingQueue = false;
    }

    window._animationQueue.push({ callback, priority });
    window._animationQueue.sort((a, b) => b.priority - a.priority);

    if (!window._processingQueue) {
        window._processingQueue = true;

        return scheduler(() => {
            const queue = window._animationQueue.splice(0);
            window._processingQueue = false;

            queue.forEach(({ callback }) => {
                try {
                    callback();
                } catch (error) {
                    console.error('Animation frame callback error:', error);
                }
            });
        });
    }
}

/**
 * Memory usage monitoring utility
 * @returns {Object} Memory usage information
 */
function getMemoryUsage() {
    if (performance.memory) {
        return {
            used: Math.round(performance.memory.usedJSHeapSize / 1048576), // MB
            total: Math.round(performance.memory.totalJSHeapSize / 1048576), // MB
            limit: Math.round(performance.memory.jsHeapSizeLimit / 1048576), // MB
            percentage: Math.round((performance.memory.usedJSHeapSize / performance.memory.jsHeapSizeLimit) * 100)
        };
    }

    return null;
}

/**
 * Create a performance-optimized event listener
 * @param {HTMLElement} element - Element to attach listener to
 * @param {string} event - Event type
 * @param {Function} handler - Event handler
 * @param {Object} options - Event listener options
 * @returns {Function} Cleanup function
 */
function createOptimizedEventListener(element, event, handler, options = {}) {
    const optimizedHandler = options.debounce
        ? debounce(handler, options.debounce)
        : options.throttle
            ? throttle(handler, options.throttle)
            : handler;

    const listenerOptions = {
        passive: options.passive !== false, // Default to passive
        capture: options.capture || false,
        once: options.once || false
    };

    element.addEventListener(event, optimizedHandler, listenerOptions);

    // Return cleanup function
    return () => {
        element.removeEventListener(event, optimizedHandler, listenerOptions);
    };
}

// Export functions for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        debounce,
        throttle,
        getViewportInfo,
        getScrollbarWidth,
        calculateSafePosition,
        rectanglesOverlap,
        cleanupElement,
        batchCleanupElements,
        isTouchDevice,
        getDeviceCapabilities,
        getRandomNonConsecutive,
        weightedRandomSelect,
        smoothScrollTo,
        isElementInViewport,
        scheduleAnimationFrame,
        getMemoryUsage,
        createOptimizedEventListener
    };
}