// San Valentín - Animation Performance Property Tests
// **Feature: san-valentin-refactor, Property 4: Animation Frame Optimization**

const { AnimationManager } = require('../assets/js/animations.js');

// Mock requestAnimationFrame for testing
global.requestAnimationFrame = jest.fn((callback) => {
    return setTimeout(callback, 16);
});

global.cancelAnimationFrame = jest.fn((id) => {
    clearTimeout(id);
});

// Mock performance API
global.performance = {
    now: jest.fn(() => Date.now())
};

// Mock document for visibility API
global.document = {
    ...global.document,
    hidden: false,
    addEventListener: jest.fn(),
    visibilityState: 'visible'
};

// Mock window.matchMedia
global.window = {
    ...global.window,
    matchMedia: jest.fn(() => ({
        matches: false,
        addListener: jest.fn(),
        removeListener: jest.fn()
    }))
};

describe('Animation Performance Property Tests', () => {
    let animationManager;

    beforeEach(() => {
        jest.clearAllMocks();
        
        // Reconfigure document mock after clearAllMocks
        global.document.addEventListener = jest.fn();
        
        animationManager = new AnimationManager();
    });

    afterEach(() => {
        if (animationManager) {
            animationManager.cleanup();
        }
    });

    /**
     * Property 4: Animation Frame Optimization
     * For any JavaScript-driven animation, it should use requestAnimationFrame 
     * for optimal performance and smooth rendering
     * **Validates: Requirements 3.2**
     */
    describe('Property 4: Animation Frame Optimization', () => {
        test('should use requestAnimationFrame for all animations', async () => {
            const mockUpdate = jest.fn();
            const animation = {
                duration: 100,
                update: mockUpdate,
                priority: 'normal'
            };

            animationManager.registerAnimation('test-animation', animation);
            
            // Start animation
            const animationPromise = animationManager.playAnimation('test-animation');
            
            // Verify requestAnimationFrame was called
            expect(global.requestAnimationFrame).toHaveBeenCalled();
            
            // Wait for animation to complete
            await animationPromise;
            
            // Verify update function was called
            expect(mockUpdate).toHaveBeenCalled();
        });

        test('should optimize animation scheduling based on performance', () => {
            // Simulate poor performance
            animationManager.performanceMonitor.averageFPS = 20;
            animationManager.settings.lowPerformanceThreshold = 30;
            
            const lowPriorityAnimation = {
                duration: 100,
                update: jest.fn(),
                priority: 'low',
                canBeSkipped: true
            };
            
            const highPriorityAnimation = {
                duration: 100,
                update: jest.fn(),
                priority: 'high',
                canBeSkipped: false
            };

            animationManager.registerAnimation('low-priority', lowPriorityAnimation);
            animationManager.registerAnimation('high-priority', highPriorityAnimation);
            
            // Low priority animation should be skipped
            expect(animationManager.shouldSkipAnimation(lowPriorityAnimation)).toBe(true);
            
            // High priority animation should not be skipped
            expect(animationManager.shouldSkipAnimation(highPriorityAnimation)).toBe(false);
        });

        test('should track active animations for performance monitoring', async () => {
            const animation1 = {
                duration: 50,
                update: jest.fn(),
                priority: 'normal'
            };
            
            const animation2 = {
                duration: 50,
                update: jest.fn(),
                priority: 'normal'
            };

            animationManager.registerAnimation('anim1', animation1);
            animationManager.registerAnimation('anim2', animation2);
            
            // Start both animations
            const promise1 = animationManager.playAnimation('anim1');
            const promise2 = animationManager.playAnimation('anim2');
            
            // Should track active animations
            expect(animationManager.activeAnimations.size).toBeGreaterThan(0);
            
            // Wait for animations to complete
            await Promise.all([promise1, promise2]);
            
            // Active animations should be cleaned up
            expect(animationManager.activeAnimations.size).toBe(0);
        });

        test('should provide performance metrics', () => {
            const metrics = animationManager.getPerformanceMetrics();
            
            expect(metrics).toHaveProperty('currentFPS');
            expect(metrics).toHaveProperty('averageFPS');
            expect(metrics).toHaveProperty('activeAnimations');
            expect(metrics).toHaveProperty('totalRegisteredAnimations');
            expect(metrics).toHaveProperty('performanceOptimizationsEnabled');
            
            expect(typeof metrics.currentFPS).toBe('number');
            expect(typeof metrics.averageFPS).toBe('number');
            expect(typeof metrics.activeAnimations).toBe('number');
            expect(typeof metrics.totalRegisteredAnimations).toBe('number');
            expect(typeof metrics.performanceOptimizationsEnabled).toBe('boolean');
        });

        test('should handle animation errors gracefully', async () => {
            const errorAnimation = {
                duration: 100,
                update: jest.fn(() => {
                    throw new Error('Animation error');
                }),
                priority: 'normal'
            };

            animationManager.registerAnimation('error-animation', errorAnimation);
            
            // Animation should reject with error
            await expect(animationManager.playAnimation('error-animation')).rejects.toThrow('Animation error');
            
            // Should clean up after error
            expect(animationManager.activeAnimations.size).toBe(0);
        });

        test('should pause animations when document is hidden', () => {
            const pauseSpy = jest.spyOn(animationManager, 'pauseAll');
            const resumeSpy = jest.spyOn(animationManager, 'resumeAll');
            
            // Manually trigger the visibility change logic
            global.document.hidden = true;
            
            // Find and call the visibility change callback
            const calls = global.document.addEventListener.mock.calls;
            const visibilityCall = calls.find(call => call[0] === 'visibilitychange');
            
            if (visibilityCall && visibilityCall[1]) {
                visibilityCall[1](); // Call the callback
            }
            
            expect(pauseSpy).toHaveBeenCalled();
            
            // Test resume
            global.document.hidden = false;
            if (visibilityCall && visibilityCall[1]) {
                visibilityCall[1](); // Call the callback again
            }
            
            expect(resumeSpy).toHaveBeenCalled();
        });

        test('should respect reduced motion preferences', () => {
            // Mock reduced motion preference
            const mockMediaQuery = {
                matches: true,
                addListener: jest.fn()
            };
            
            global.window.matchMedia = jest.fn(() => mockMediaQuery);
            
            const newManager = new AnimationManager();
            const pauseSpy = jest.spyOn(newManager, 'pauseAll');
            
            // Simulate reduced motion change
            const callback = mockMediaQuery.addListener.mock.calls[0][0];
            callback(mockMediaQuery);
            
            expect(pauseSpy).toHaveBeenCalled();
            
            newManager.cleanup();
        });

        test('should create animation configurations correctly', () => {
            const updateFn = jest.fn();
            const cleanupFn = jest.fn();
            
            const animation = animationManager.createAnimation(updateFn, 1000, {
                cleanup: cleanupFn,
                priority: 'high',
                canBeSkipped: false,
                performanceImpact: 'low'
            });
            
            expect(animation.duration).toBe(1000);
            expect(animation.update).toBe(updateFn);
            expect(animation.cleanup).toBe(cleanupFn);
            expect(animation.priority).toBe('high');
            expect(animation.canBeSkipped).toBe(false);
            expect(animation.performanceImpact).toBe('low');
        });

        test('should maintain FPS history for performance analysis', () => {
            // Simulate multiple FPS measurements
            for (let i = 0; i < 10; i++) {
                animationManager.performanceMonitor.fps = 30 + i;
                animationManager.performanceMonitor.fpsHistory.push(30 + i);
            }
            
            const averageFPS = animationManager.getAverageFPS();
            expect(averageFPS).toBeGreaterThan(30);
            expect(averageFPS).toBeLessThan(40);
        });

        test('should limit FPS history length to prevent memory leaks', () => {
            const maxLength = animationManager.performanceMonitor.maxHistoryLength;
            
            // Add more entries than max length
            for (let i = 0; i < maxLength + 10; i++) {
                animationManager.performanceMonitor.fpsHistory.push(60);
            }
            
            // Simulate FPS update that should trim history
            animationManager.performanceMonitor.fps = 60;
            animationManager.performanceMonitor.frameCount = 60;
            animationManager.performanceMonitor.lastTime = 0;
            animationManager.updatePerformanceMonitor(1000);
            
            expect(animationManager.performanceMonitor.fpsHistory.length).toBeLessThanOrEqual(maxLength);
        });
    });

    describe('Animation Frame Scheduling', () => {
        test('should prioritize high-priority animations', () => {
            const highPriorityAnim = {
                duration: 100,
                update: jest.fn(),
                priority: 'high',
                performanceImpact: 'low'
            };
            
            const lowPriorityAnim = {
                duration: 100,
                update: jest.fn(),
                priority: 'low',
                performanceImpact: 'high'
            };
            
            // Simulate many active animations
            for (let i = 0; i < 10; i++) {
                animationManager.activeAnimations.add(i);
            }
            
            expect(animationManager.shouldSkipAnimation(highPriorityAnim)).toBe(false);
            expect(animationManager.shouldSkipAnimation(lowPriorityAnim)).toBe(true);
        });

        test('should handle cleanup callbacks properly', async () => {
            const cleanupSpy = jest.fn();
            const animation = {
                duration: 50,
                update: jest.fn(),
                cleanup: cleanupSpy,
                priority: 'normal'
            };

            animationManager.registerAnimation('cleanup-test', animation);
            
            await animationManager.playAnimation('cleanup-test');
            
            expect(cleanupSpy).toHaveBeenCalled();
        });

        test('should cancel low priority animations during optimization', () => {
            // Add some mock active animations
            animationManager.activeAnimations.add(1);
            animationManager.activeAnimations.add(2);
            animationManager.activeAnimations.add(3);
            
            expect(animationManager.activeAnimations.size).toBe(3);
            
            animationManager.cancelLowPriorityAnimations();
            
            expect(animationManager.activeAnimations.size).toBe(0);
            expect(global.cancelAnimationFrame).toHaveBeenCalledTimes(3);
        });
    });
});

// Property-based test generators for animation performance
function generateRandomAnimationConfig() {
    const priorities = ['low', 'normal', 'high'];
    const impacts = ['low', 'medium', 'high'];
    
    return {
        duration: Math.random() * 2000 + 100, // 100ms to 2100ms
        priority: priorities[Math.floor(Math.random() * priorities.length)],
        performanceImpact: impacts[Math.floor(Math.random() * impacts.length)],
        canBeSkipped: Math.random() > 0.5,
        update: jest.fn()
    };
}

function generatePerformanceScenario() {
    return {
        fps: Math.random() * 60 + 10, // 10-70 FPS
        activeAnimations: Math.floor(Math.random() * 20), // 0-19 active animations
        memoryPressure: Math.random() > 0.8, // 20% chance of memory pressure
        reducedMotion: Math.random() > 0.9 // 10% chance of reduced motion
    };
}

module.exports = {
    generateRandomAnimationConfig,
    generatePerformanceScenario
};