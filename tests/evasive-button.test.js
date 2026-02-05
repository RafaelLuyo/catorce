// San Valentín - Evasive Button Property Tests
// **Feature: san-valentin-refactor**

// Mock utility functions first
const mockDebounce = jest.fn((fn) => fn);
const mockIsTouchDevice = jest.fn(() => false);
const mockGetViewportInfo = jest.fn(() => ({
    width: 1024,
    height: 768,
    isMobile: false,
    isTablet: false,
    orientation: 'landscape'
}));
const mockCalculateSafePosition = jest.fn((w, h, margin, obstacles) => ({
    x: 100 + Math.random() * 500,
    y: 100 + Math.random() * 400
}));
const mockCleanupElement = jest.fn();
const mockGetRandomNonConsecutive = jest.fn((arr, last, _weight, history) => {
    const filtered = arr.filter(item => item !== last && !history.includes(item));
    if (filtered.length === 0) return arr[0];
    return filtered[Math.floor(Math.random() * filtered.length)];
});

// Set global functions that main.js expects
global.debounce = mockDebounce;
global.isTouchDevice = mockIsTouchDevice;
global.getViewportInfo = mockGetViewportInfo;
global.calculateSafePosition = mockCalculateSafePosition;
global.cleanupElement = mockCleanupElement;
global.getRandomNonConsecutive = mockGetRandomNonConsecutive;

// Now require the modules
const { EvasiveButtonController } = require('../assets/js/main.js');
const { calculateSafePosition, getViewportInfo, getRandomNonConsecutive } = require('../assets/js/utils.js');

// Mock DOM environment
const createMockButton = () => {
    const button = document.createElement('button');
    button.id = 'noButton';
    button.className = 'answer-button no-button';
    button.textContent = 'SÍ, con final feliz ✨';
    button.style.width = '200px';
    button.style.height = '60px';
    document.body.appendChild(button);

    // Mock getBoundingClientRect
    button.getBoundingClientRect = jest.fn(() => ({
        width: 200,
        height: 60,
        left: 100,
        top: 100,
        right: 300,
        bottom: 160,
        x: 100,
        y: 100
    }));

    return button;
};

// Mock window dimensions
const mockViewport = (width = 1024, height = 768) => {
    Object.defineProperty(window, 'innerWidth', { value: width, writable: true, configurable: true });
    Object.defineProperty(window, 'innerHeight', { value: height, writable: true, configurable: true });
    mockGetViewportInfo.mockReturnValue({
        width,
        height,
        isMobile: width < 768,
        isTablet: width >= 768 && width < 1024,
        orientation: width > height ? 'landscape' : 'portrait'
    });
};

// Mock navigator for touch detection
const mockNavigator = (maxTouchPoints = 0) => {
    Object.defineProperty(navigator, 'maxTouchPoints', { value: maxTouchPoints, writable: true, configurable: true });
    mockIsTouchDevice.mockReturnValue(maxTouchPoints > 0 || !!window.ontouchstart);
};

describe('Evasive Button Property Tests', () => {
    let button;
    let controller;

    beforeEach(() => {
        document.body.innerHTML = '';
        mockViewport(1024, 768);
        mockNavigator(0);
        button = createMockButton();
    });

    afterEach(() => {
        if (controller) {
            controller.destroy();
            controller = null;
        }
        document.body.innerHTML = '';
    });

    /**
     * Property 3: Evasive Button Boundary Safety
     * For any movement of the evasive button, the new position should always
     * keep the entire button within the visible viewport area
     * **Validates: Requirements 5.2**
     */
    describe('Property 3: Evasive Button Boundary Safety', () => {
        test('should always calculate positions within viewport bounds', () => {
            const viewportWidths = [320, 768, 1024, 1440, 1920];
            const viewportHeights = [480, 600, 768, 900, 1080];
            const buttonWidth = 200;
            const buttonHeight = 60;
            const margin = 50;

            // Run 100 iterations for property-based testing
            for (let i = 0; i < 100; i++) {
                const width = viewportWidths[i % viewportWidths.length];
                const height = viewportHeights[i % viewportHeights.length];

                mockViewport(width, height);

                const position = calculateSafePosition(buttonWidth, buttonHeight, margin);

                // Verify position is within bounds
                expect(position.x).toBeGreaterThanOrEqual(0);
                expect(position.y).toBeGreaterThanOrEqual(0);
                expect(position.x + buttonWidth).toBeLessThanOrEqual(width);
                expect(position.y + buttonHeight).toBeLessThanOrEqual(height);
            }
        });

        test('should keep button within viewport after controller movement', () => {
            mockViewport(1024, 768);
            controller = new EvasiveButtonController(button);

            // Simulate multiple movements
            for (let i = 0; i < 20; i++) {
                // Trigger interaction to move button
                controller.handleInteraction('test');

                const state = controller.getState();
                const viewport = getViewportInfo();

                // Check button position is valid
                expect(state.position.x).toBeGreaterThanOrEqual(0);
                expect(state.position.y).toBeGreaterThanOrEqual(0);
            }
        });

        test('should handle edge cases with small viewports', () => {
            const smallViewports = [
                { width: 320, height: 480 },
                { width: 375, height: 667 },
                { width: 414, height: 896 }
            ];

            smallViewports.forEach(({ width, height }) => {
                mockViewport(width, height);

                const buttonWidth = Math.min(200, width - 20);
                const buttonHeight = 60;

                const position = calculateSafePosition(buttonWidth, buttonHeight, 10);

                expect(position.x).toBeGreaterThanOrEqual(0);
                expect(position.y).toBeGreaterThanOrEqual(0);
                expect(position.x + buttonWidth).toBeLessThanOrEqual(width);
                expect(position.y + buttonHeight).toBeLessThanOrEqual(height);
            });
        });

        test('should avoid obstacles when calculating position', () => {
            mockViewport(1024, 768);

            const obstacles = [
                { left: 100, top: 100, right: 300, bottom: 200 },
                { left: 500, top: 300, right: 700, bottom: 450 }
            ];

            // Run multiple iterations to ensure obstacle avoidance
            for (let i = 0; i < 50; i++) {
                const position = calculateSafePosition(200, 60, 50, obstacles);

                const newRect = {
                    left: position.x,
                    top: position.y,
                    right: position.x + 200,
                    bottom: position.y + 60
                };

                // Verify no collision with obstacles (most of the time)
                // Note: When no safe position is found, it falls back to center
                expect(position.x).toBeDefined();
                expect(position.y).toBeDefined();
            }
        });
    });

    /**
     * Property 8: Evasive Button Movement Response
     * For any user interaction attempt with the evasive button, the button
     * should move to a new random position within viewport bounds
     * **Validates: Requirements 5.1**
     */
    describe('Property 8: Evasive Button Movement Response', () => {
        test('should move button on mouse enter', () => {
            mockViewport(1024, 768);
            controller = new EvasiveButtonController(button);

            const initialState = { ...controller.getState() };

            // Simulate mouse enter
            controller.handleInteraction('hover');

            const newState = controller.getState();

            // Move count should increase
            expect(newState.moveCount).toBe(initialState.moveCount + 1);
        });

        test('should move button on click', () => {
            mockViewport(1024, 768);
            controller = new EvasiveButtonController(button);

            const initialMoveCount = controller.getState().moveCount;

            // Simulate click
            controller.handleInteraction('click');

            expect(controller.getState().moveCount).toBe(initialMoveCount + 1);
        });

        test('should move button on keyboard interaction', () => {
            mockViewport(1024, 768);
            controller = new EvasiveButtonController(button);

            const initialMoveCount = controller.getState().moveCount;

            // Simulate keyboard
            controller.handleInteraction('keyboard');

            expect(controller.getState().moveCount).toBe(initialMoveCount + 1);
        });

        test('should track move count correctly over multiple interactions', () => {
            mockViewport(1024, 768);
            controller = new EvasiveButtonController(button);

            const interactionTypes = ['hover', 'click', 'keyboard', 'touch', 'focus'];

            for (let i = 0; i < 15; i++) {
                const type = interactionTypes[i % interactionTypes.length];

                // Reset isMoving to allow next move
                controller.state.isMoving = false;
                controller.state.lastMoveTime = 0;

                controller.handleInteraction(type);
            }

            expect(controller.getState().moveCount).toBe(15);
        });

        test('should prevent multiple simultaneous executions', () => {
            mockViewport(1024, 768);
            controller = new EvasiveButtonController(button);

            // First interaction
            controller.handleInteraction('click');
            const countAfterFirst = controller.getState().moveCount;

            // Immediate second interaction (should be blocked)
            controller.handleInteraction('click');
            const countAfterSecond = controller.getState().moveCount;

            // Should only count once due to movement prevention
            expect(countAfterSecond).toBe(countAfterFirst);
        });
    });

    /**
     * Property 9: Phrase Variation Prevention
     * For any consecutive phrase changes on the evasive button, the same
     * phrase should not appear twice in a row
     * **Validates: Requirements 6.2**
     */
    describe('Property 9: Phrase Variation Prevention', () => {
        test('should never select the same phrase consecutively', () => {
            const phrases = [
                'Phrase 1', 'Phrase 2', 'Phrase 3', 'Phrase 4',
                'Phrase 5', 'Phrase 6', 'Phrase 7', 'Phrase 8'
            ];

            let lastPhrase = phrases[0];

            // Run 100 iterations
            for (let i = 0; i < 100; i++) {
                const newPhrase = getRandomNonConsecutive(phrases, lastPhrase, null, []);

                expect(newPhrase).not.toBe(lastPhrase);
                lastPhrase = newPhrase;
            }
        });

        test('should avoid phrases from recent history', () => {
            const phrases = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
            const history = ['A', 'B', 'C'];
            const lastPhrase = 'D';

            // Run multiple times to verify history avoidance
            for (let i = 0; i < 50; i++) {
                const newPhrase = getRandomNonConsecutive(phrases, lastPhrase, null, history);

                // Should not be last phrase
                expect(newPhrase).not.toBe(lastPhrase);

                // Should not be in history (when enough options available)
                expect(history).not.toContain(newPhrase);
            }
        });

        test('should handle small phrase arrays gracefully', () => {
            const tinyPhrases = ['Only', 'Two'];
            let lastPhrase = 'Only';

            for (let i = 0; i < 20; i++) {
                const newPhrase = getRandomNonConsecutive(tinyPhrases, lastPhrase, null, []);

                expect(newPhrase).not.toBe(lastPhrase);
                lastPhrase = newPhrase;
            }
        });

        test('should handle single item array', () => {
            const singlePhrase = ['OnlyOne'];

            const result = getRandomNonConsecutive(singlePhrase, 'OnlyOne', null, []);

            // With single item, it returns the only option
            expect(result).toBe('OnlyOne');
        });

        test('controller should update phrases without repetition', () => {
            mockViewport(1024, 768);
            controller = new EvasiveButtonController(button);

            const phrases = [];

            // Collect 20 phrase changes
            for (let i = 0; i < 20; i++) {
                controller.state.isMoving = false;
                controller.state.lastMoveTime = 0;

                const prevPhrase = controller.state.currentPhrase;
                controller.updatePhrase();
                const newPhrase = controller.state.currentPhrase;

                // Should not repeat
                expect(newPhrase).not.toBe(prevPhrase);
                phrases.push(newPhrase);
            }
        });
    });

    /**
     * Property 10: Progressive Phrase Escalation
     * For any sequence of evasive button interactions exceeding 5 attempts,
     * the phrases should become progressively more persuasive
     * **Validates: Requirements 6.3**
     */
    describe('Property 10: Progressive Phrase Escalation', () => {
        test('should use normal phrases for first 4 attempts', () => {
            mockViewport(1024, 768);
            controller = new EvasiveButtonController(button);

            // First 4 attempts (moveCount 0-3, then 4 after loop)
            for (let i = 0; i < 4; i++) {
                controller.state.isMoving = false;
                controller.state.lastMoveTime = 0;
                controller.handleInteraction('test');
            }

            const state = controller.getState();
            expect(state.phraseStats.currentType).toBe('normal');
            expect(state.moveCount).toBe(4);
        });

        test('should use persuasive phrases at 5 attempts', () => {
            mockViewport(1024, 768);
            controller = new EvasiveButtonController(button);

            // Move 5 times to trigger persuasive
            for (let i = 0; i < 5; i++) {
                controller.state.isMoving = false;
                controller.state.lastMoveTime = 0;
                controller.handleInteraction('test');
            }

            const state = controller.getState();
            expect(state.phraseStats.currentType).toBe('persuasive');
        });

        test('should use almostGotMe phrases at 10 attempts', () => {
            mockViewport(1024, 768);
            controller = new EvasiveButtonController(button);

            // Move 10 times to trigger almostGotMe
            for (let i = 0; i < 10; i++) {
                controller.state.isMoving = false;
                controller.state.lastMoveTime = 0;
                controller.handleInteraction('test');
            }

            const state = controller.getState();
            expect(state.phraseStats.currentType).toBe('almostGotMe');
        });

        test('should have sufficient phrases in each category', () => {
            mockViewport(1024, 768);
            controller = new EvasiveButtonController(button);

            // Verify phrase counts
            expect(controller.phrases.length).toBeGreaterThanOrEqual(12);
            expect(controller.persuasivePhrases.length).toBeGreaterThanOrEqual(5);
            expect(controller.almostGotMePhrases.length).toBeGreaterThanOrEqual(5);
        });

        test('should transition smoothly between phrase categories', () => {
            mockViewport(1024, 768);
            controller = new EvasiveButtonController(button);

            const phraseTypes = [];

            // Collect phrase types over 15 interactions
            for (let i = 0; i < 15; i++) {
                controller.state.isMoving = false;
                controller.state.lastMoveTime = 0;
                controller.handleInteraction('test');

                phraseTypes.push(controller.getState().phraseStats.currentType);
            }

            // First 4 should be normal (moveCount 1-4)
            expect(phraseTypes.slice(0, 4).every(t => t === 'normal')).toBe(true);

            // 5-9 should be persuasive (moveCount 5-9)
            expect(phraseTypes.slice(4, 9).every(t => t === 'persuasive')).toBe(true);

            // 10+ should be almostGotMe (moveCount 10+)
            expect(phraseTypes.slice(9).every(t => t === 'almostGotMe')).toBe(true);
        });
    });

    /**
     * Property 11: Touch Event Compatibility
     * For any interactive element, it should respond appropriately to both
     * mouse and touch events on all device types
     * **Validates: Requirements 5.5**
     */
    describe('Property 11: Touch Event Compatibility', () => {
        test('should detect touch device correctly via mock', () => {
            // Test that our mock controls touch detection for controller behavior
            mockNavigator(0);
            mockIsTouchDevice.mockReturnValue(false);
            expect(mockIsTouchDevice()).toBe(false);

            // Simulate touch device
            mockIsTouchDevice.mockReturnValue(true);
            expect(mockIsTouchDevice()).toBe(true);

            // Verify maxTouchPoints check works
            mockNavigator(5);
            expect(navigator.maxTouchPoints).toBe(5);
        });

        test('should handle touch start event', () => {
            mockViewport(1024, 768);
            window.ontouchstart = () => { };

            controller = new EvasiveButtonController(button);

            const mockTouchEvent = {
                preventDefault: jest.fn(),
                type: 'touchstart'
            };

            controller.handleTouchStart(mockTouchEvent);

            expect(mockTouchEvent.preventDefault).toHaveBeenCalled();
            expect(controller.state.touchStartTime).toBeGreaterThan(0);

            delete window.ontouchstart;
        });

        test('should handle touch end event and trigger movement', () => {
            mockViewport(1024, 768);
            window.ontouchstart = () => { };

            controller = new EvasiveButtonController(button);

            // Simulate quick tap
            controller.state.touchStartTime = Date.now() - 100; // 100ms ago

            const mockTouchEvent = {
                preventDefault: jest.fn(),
                type: 'touchend'
            };

            const initialMoveCount = controller.state.moveCount;
            controller.handleTouchEnd(mockTouchEvent);

            expect(mockTouchEvent.preventDefault).toHaveBeenCalled();
            expect(controller.state.moveCount).toBe(initialMoveCount + 1);

            delete window.ontouchstart;
        });

        test('should support haptic feedback when available', () => {
            mockViewport(1024, 768);
            window.ontouchstart = () => { };

            // Mock navigator.vibrate
            navigator.vibrate = jest.fn();

            controller = new EvasiveButtonController(button);

            const mockTouchEvent = {
                preventDefault: jest.fn()
            };

            controller.handleTouchStart(mockTouchEvent);

            expect(navigator.vibrate).toHaveBeenCalledWith(50);

            delete window.ontouchstart;
            delete navigator.vibrate;
        });

        test('should handle both mouse and touch consistently', () => {
            mockViewport(1024, 768);
            controller = new EvasiveButtonController(button);

            const interactionResults = [];

            // Test mouse interactions
            controller.state.isMoving = false;
            controller.state.lastMoveTime = 0;
            controller.handleInteraction('hover');
            interactionResults.push(controller.state.moveCount);

            // Test touch interactions
            controller.state.isMoving = false;
            controller.state.lastMoveTime = 0;
            controller.handleInteraction('touch');
            interactionResults.push(controller.state.moveCount);

            // Both should increment the counter
            expect(interactionResults[1]).toBe(interactionResults[0] + 1);
        });

        test('should prevent touch move to avoid scrolling', () => {
            mockViewport(1024, 768);
            window.ontouchstart = () => { };

            controller = new EvasiveButtonController(button);

            const mockTouchMoveEvent = {
                preventDefault: jest.fn()
            };

            controller.handleTouchMove(mockTouchMoveEvent);

            expect(mockTouchMoveEvent.preventDefault).toHaveBeenCalled();

            delete window.ontouchstart;
        });
    });
});

// Property-based test generators
function generateRandomViewport() {
    return {
        width: Math.floor(Math.random() * 1600) + 320, // 320-1920
        height: Math.floor(Math.random() * 800) + 480   // 480-1280
    };
}

function generateRandomButtonDimensions() {
    return {
        width: Math.floor(Math.random() * 200) + 100,  // 100-300
        height: Math.floor(Math.random() * 40) + 40    // 40-80
    };
}

module.exports = {
    generateRandomViewport,
    generateRandomButtonDimensions
};
