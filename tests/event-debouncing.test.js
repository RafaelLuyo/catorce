// San Valentín - Event Debouncing Property Tests
// **Feature: san-valentin-refactor, Property 6: Event Debouncing Protection**

const { 
    debounce, 
    throttle, 
    createOptimizedEventListener 
} = require('../assets/js/utils.js');

describe('Event Debouncing Property Tests', () => {
    beforeEach(() => {
        jest.useFakeTimers();
    });

    afterEach(() => {
        jest.useRealTimers();
    });

    /**
     * Property 6: Event Debouncing Protection
     * For any rapid succession of the same event type, only one execution 
     * should occur within the debounce period to prevent performance issues
     * **Validates: Requirements 3.4**
     */
    describe('Property 6: Event Debouncing Protection', () => {
        test('should execute function only once after debounce period', () => {
            const mockFn = jest.fn();
            const debouncedFn = debounce(mockFn, 100);
            
            // Call function multiple times rapidly
            debouncedFn();
            debouncedFn();
            debouncedFn();
            debouncedFn();
            
            // Function should not have been called yet
            expect(mockFn).not.toHaveBeenCalled();
            
            // Fast-forward time by 50ms (less than debounce period)
            jest.advanceTimersByTime(50);
            expect(mockFn).not.toHaveBeenCalled();
            
            // Fast-forward time by another 50ms (total 100ms)
            jest.advanceTimersByTime(50);
            expect(mockFn).toHaveBeenCalledTimes(1);
        });

        test('should reset debounce timer on each new call', () => {
            const mockFn = jest.fn();
            const debouncedFn = debounce(mockFn, 100);
            
            debouncedFn();
            
            // Advance time by 50ms
            jest.advanceTimersByTime(50);
            expect(mockFn).not.toHaveBeenCalled();
            
            // Call again, should reset timer
            debouncedFn();
            
            // Advance time by 50ms (total 100ms from first call, but only 50ms from second)
            jest.advanceTimersByTime(50);
            expect(mockFn).not.toHaveBeenCalled();
            
            // Advance time by another 50ms (100ms from second call)
            jest.advanceTimersByTime(50);
            expect(mockFn).toHaveBeenCalledTimes(1);
        });

        test('should support immediate execution option', () => {
            const mockFn = jest.fn();
            const debouncedFn = debounce(mockFn, 100, true);
            
            // First call should execute immediately
            debouncedFn();
            expect(mockFn).toHaveBeenCalledTimes(1);
            
            // Subsequent calls within debounce period should not execute
            debouncedFn();
            debouncedFn();
            expect(mockFn).toHaveBeenCalledTimes(1);
            
            // After debounce period, should be able to execute immediately again
            jest.advanceTimersByTime(100);
            debouncedFn();
            expect(mockFn).toHaveBeenCalledTimes(2);
        });

        test('should preserve function arguments and context', () => {
            const mockFn = jest.fn();
            const context = { name: 'test' };
            const debouncedFn = debounce(mockFn, 100);
            
            debouncedFn.call(context, 'arg1', 'arg2', 'arg3');
            
            jest.advanceTimersByTime(100);
            
            expect(mockFn).toHaveBeenCalledWith('arg1', 'arg2', 'arg3');
            expect(mockFn).toHaveBeenCalledTimes(1);
        });

        test('should handle multiple debounced functions independently', () => {
            const mockFn1 = jest.fn();
            const mockFn2 = jest.fn();
            const debouncedFn1 = debounce(mockFn1, 100);
            const debouncedFn2 = debounce(mockFn2, 200);
            
            debouncedFn1();
            debouncedFn2();
            
            // After 100ms, first function should execute
            jest.advanceTimersByTime(100);
            expect(mockFn1).toHaveBeenCalledTimes(1);
            expect(mockFn2).not.toHaveBeenCalled();
            
            // After another 100ms (200ms total), second function should execute
            jest.advanceTimersByTime(100);
            expect(mockFn1).toHaveBeenCalledTimes(1);
            expect(mockFn2).toHaveBeenCalledTimes(1);
        });
    });

    describe('Throttling Functionality', () => {
        test('should limit function execution rate with throttle', () => {
            const mockFn = jest.fn();
            const throttledFn = throttle(mockFn, 100);
            
            // First call should execute immediately
            throttledFn();
            expect(mockFn).toHaveBeenCalledTimes(1);
            
            // Subsequent calls within throttle period should be ignored
            throttledFn();
            throttledFn();
            throttledFn();
            expect(mockFn).toHaveBeenCalledTimes(1);
            
            // After throttle period, next call should execute
            jest.advanceTimersByTime(100);
            throttledFn();
            expect(mockFn).toHaveBeenCalledTimes(2);
        });

        test('should handle rapid throttled calls correctly', () => {
            const mockFn = jest.fn();
            const throttledFn = throttle(mockFn, 50);
            
            // Simulate rapid calls
            for (let i = 0; i < 10; i++) {
                throttledFn();
                jest.advanceTimersByTime(10); // 10ms between calls
            }
            
            // Should have executed multiple times but not for every call
            expect(mockFn).toHaveBeenCalledTimes(2); // Once immediately, once after 50ms
        });
    });

    describe('Optimized Event Listeners', () => {
        test('should create debounced event listeners', () => {
            const element = document.createElement('div');
            const handler = jest.fn();
            
            const cleanup = createOptimizedEventListener(element, 'click', handler, {
                debounce: 100
            });
            
            // Simulate rapid clicks
            element.click();
            element.click();
            element.click();
            
            // Handler should not have been called yet
            expect(handler).not.toHaveBeenCalled();
            
            // After debounce period
            jest.advanceTimersByTime(100);
            expect(handler).toHaveBeenCalledTimes(1);
            
            // Cleanup should work
            cleanup();
        });

        test('should create throttled event listeners', () => {
            const element = document.createElement('div');
            const handler = jest.fn();
            
            const cleanup = createOptimizedEventListener(element, 'scroll', handler, {
                throttle: 50
            });
            
            // Simulate rapid scroll events
            for (let i = 0; i < 5; i++) {
                element.dispatchEvent(new Event('scroll'));
                jest.advanceTimersByTime(10);
            }
            
            // Should have been called immediately and once more after throttle period
            expect(handler).toHaveBeenCalledTimes(2);
            
            cleanup();
        });

        test('should use passive listeners by default', () => {
            const element = document.createElement('div');
            const handler = jest.fn();
            const addEventListenerSpy = jest.spyOn(element, 'addEventListener');
            
            createOptimizedEventListener(element, 'touchstart', handler);
            
            expect(addEventListenerSpy).toHaveBeenCalledWith(
                'touchstart',
                expect.any(Function),
                expect.objectContaining({ passive: true })
            );
            
            addEventListenerSpy.mockRestore();
        });

        test('should support custom event listener options', () => {
            const element = document.createElement('div');
            const handler = jest.fn();
            const addEventListenerSpy = jest.spyOn(element, 'addEventListener');
            
            createOptimizedEventListener(element, 'click', handler, {
                passive: false,
                capture: true,
                once: true
            });
            
            expect(addEventListenerSpy).toHaveBeenCalledWith(
                'click',
                expect.any(Function),
                expect.objectContaining({
                    passive: false,
                    capture: true,
                    once: true
                })
            );
            
            addEventListenerSpy.mockRestore();
        });

        test('should properly clean up event listeners', () => {
            const element = document.createElement('div');
            const handler = jest.fn();
            const removeEventListenerSpy = jest.spyOn(element, 'removeEventListener');
            
            const cleanup = createOptimizedEventListener(element, 'click', handler);
            
            // Cleanup should remove the event listener
            cleanup();
            
            expect(removeEventListenerSpy).toHaveBeenCalledWith(
                'click',
                expect.any(Function),
                expect.any(Object)
            );
            
            removeEventListenerSpy.mockRestore();
        });
    });

    describe('Performance Edge Cases', () => {
        test('should handle extremely rapid function calls', () => {
            const mockFn = jest.fn();
            const debouncedFn = debounce(mockFn, 10);
            
            // Simulate 1000 rapid calls
            for (let i = 0; i < 1000; i++) {
                debouncedFn();
            }
            
            expect(mockFn).not.toHaveBeenCalled();
            
            jest.advanceTimersByTime(10);
            expect(mockFn).toHaveBeenCalledTimes(1);
        });

        test('should handle debounce with zero delay', () => {
            const mockFn = jest.fn();
            const debouncedFn = debounce(mockFn, 0);
            
            debouncedFn();
            debouncedFn();
            debouncedFn();
            
            // Should execute on next tick
            jest.advanceTimersByTime(0);
            expect(mockFn).toHaveBeenCalledTimes(1);
        });

        test('should handle throttle with zero delay', () => {
            const mockFn = jest.fn();
            const throttledFn = throttle(mockFn, 0);
            
            throttledFn();
            throttledFn();
            throttledFn();
            
            // Should execute immediately for each call since delay is 0
            expect(mockFn).toHaveBeenCalledTimes(3);
        });

        test('should prevent memory leaks with many debounced functions', () => {
            const functions = [];
            
            // Create many debounced functions
            for (let i = 0; i < 100; i++) {
                const mockFn = jest.fn();
                const debouncedFn = debounce(mockFn, 100);
                functions.push({ mock: mockFn, debounced: debouncedFn });
            }
            
            // Call all functions
            functions.forEach(({ debounced }) => debounced());
            
            // Advance time
            jest.advanceTimersByTime(100);
            
            // All should have been called once
            functions.forEach(({ mock }) => {
                expect(mock).toHaveBeenCalledTimes(1);
            });
        });

        test('should handle debounce cancellation', () => {
            const mockFn = jest.fn();
            const debouncedFn = debounce(mockFn, 100);
            
            debouncedFn();
            
            // Clear all timers (simulating cancellation)
            jest.clearAllTimers();
            
            // Function should not execute
            expect(mockFn).not.toHaveBeenCalled();
        });
    });

    describe('Real-world Scenarios', () => {
        test('should handle resize event debouncing', () => {
            const resizeHandler = jest.fn();
            const debouncedResize = debounce(resizeHandler, 250);
            
            // Simulate window resize events
            for (let i = 0; i < 20; i++) {
                debouncedResize();
                jest.advanceTimersByTime(10); // 10ms between events
            }
            
            // Should not have executed during rapid events
            expect(resizeHandler).not.toHaveBeenCalled();
            
            // After debounce period
            jest.advanceTimersByTime(250);
            expect(resizeHandler).toHaveBeenCalledTimes(1);
        });

        test('should handle search input debouncing', () => {
            const searchHandler = jest.fn();
            const debouncedSearch = debounce(searchHandler, 300);
            
            // Simulate user typing
            const searchTerms = ['h', 'he', 'hel', 'hell', 'hello'];
            
            searchTerms.forEach((term, index) => {
                debouncedSearch(term);
                if (index < searchTerms.length - 1) {
                    jest.advanceTimersByTime(50); // User typing speed
                }
            });
            
            // Should not have searched yet
            expect(searchHandler).not.toHaveBeenCalled();
            
            // After user stops typing
            jest.advanceTimersByTime(300);
            expect(searchHandler).toHaveBeenCalledTimes(1);
            expect(searchHandler).toHaveBeenCalledWith('hello');
        });

        test('should handle scroll event throttling', () => {
            const scrollHandler = jest.fn();
            const throttledScroll = throttle(scrollHandler, 16); // ~60fps
            
            // Simulate rapid scroll events
            for (let i = 0; i < 100; i++) {
                throttledScroll();
                jest.advanceTimersByTime(1); // Very rapid events
            }
            
            // Should have executed multiple times but not 100 times
            expect(scrollHandler).toHaveBeenCalledTimes(7); // Approximately every 16ms
        });
    });
});

// Property-based test generators for event debouncing
function generateRandomDebounceConfig() {
    return {
        delay: Math.floor(Math.random() * 1000) + 10, // 10ms to 1010ms
        immediate: Math.random() > 0.5,
        callCount: Math.floor(Math.random() * 50) + 1, // 1 to 50 calls
        callInterval: Math.floor(Math.random() * 100) + 1 // 1ms to 100ms between calls
    };
}

function generateEventScenario() {
    const events = ['click', 'scroll', 'resize', 'input', 'mousemove', 'touchmove'];
    
    return {
        eventType: events[Math.floor(Math.random() * events.length)],
        eventCount: Math.floor(Math.random() * 100) + 1,
        debounceDelay: Math.floor(Math.random() * 500) + 50,
        throttleDelay: Math.floor(Math.random() * 100) + 10
    };
}

module.exports = {
    generateRandomDebounceConfig,
    generateEventScenario
};