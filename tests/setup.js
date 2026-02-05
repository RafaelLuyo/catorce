// Jest setup file for San Valentín tests

// Polyfills for Node.js environment
const { TextEncoder, TextDecoder } = require('util');
global.TextEncoder = TextEncoder;
global.TextDecoder = TextDecoder;

// Mock DOM APIs that might not be available in test environment
global.requestAnimationFrame = (callback) => {
    return setTimeout(callback, 16);
};

global.cancelAnimationFrame = (id) => {
    clearTimeout(id);
};

// Mock console methods to avoid noise in tests
global.console = {
    ...console,
    log: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
};

// Mock window.scrollTo
global.scrollTo = jest.fn();

// Mock IntersectionObserver
global.IntersectionObserver = class IntersectionObserver {
    constructor() {}
    observe() { return null; }
    disconnect() { return null; }
    unobserve() { return null; }
};

// Setup custom matchers if needed
expect.extend({
    toBeWithinViewport(received, viewport) {
        const { x, y } = received;
        const { width, height } = viewport;
        
        const pass = x >= 0 && y >= 0 && x <= width && y <= height;
        
        if (pass) {
            return {
                message: () => `expected position (${x}, ${y}) not to be within viewport (${width}x${height})`,
                pass: true,
            };
        } else {
            return {
                message: () => `expected position (${x}, ${y}) to be within viewport (${width}x${height})`,
                pass: false,
            };
        }
    },
});

// Global test utilities
global.createMockElement = (tag = 'div', attributes = {}) => {
    const element = document.createElement(tag);
    Object.keys(attributes).forEach(key => {
        element.setAttribute(key, attributes[key]);
    });
    return element;
};

global.createMockViewport = (width = 1024, height = 768) => {
    return { width, height };
};