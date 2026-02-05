// San Valentín - Project Structure Validation Tests

/**
 * Test suite for validating project structure and file organization
 * Requirements: 1.1, 1.2, 1.5
 */

// Mock DOM environment for testing
const { JSDOM } = require('jsdom');
const fs = require('fs');
const path = require('path');

describe('Project Structure Validation', () => {
    let dom;
    let document;

    beforeAll(() => {
        // Setup DOM environment
        const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
        dom = new JSDOM(html);
        document = dom.window.document;
        global.document = document;
        global.window = dom.window;
    });

    describe('File Structure', () => {
        test('should have required CSS files', () => {
            const requiredCSSFiles = [
                'assets/css/main.css',
                'assets/css/animations.css',
                'assets/css/responsive.css'
            ];

            requiredCSSFiles.forEach(filePath => {
                expect(fs.existsSync(path.join(__dirname, '..', filePath))).toBe(true);
            });
        });

        test('should have required JavaScript files', () => {
            const requiredJSFiles = [
                'assets/js/main.js',
                'assets/js/animations.js',
                'assets/js/utils.js'
            ];

            requiredJSFiles.forEach(filePath => {
                expect(fs.existsSync(path.join(__dirname, '..', filePath))).toBe(true);
            });
        });

        test('should have proper folder structure', () => {
            const requiredFolders = [
                'assets',
                'assets/css',
                'assets/js'
            ];

            requiredFolders.forEach(folderPath => {
                expect(fs.existsSync(path.join(__dirname, '..', folderPath))).toBe(true);
                expect(fs.statSync(path.join(__dirname, '..', folderPath)).isDirectory()).toBe(true);
            });
        });

        test('should have index.html in root', () => {
            expect(fs.existsSync(path.join(__dirname, '../index.html'))).toBe(true);
        });

        test('should have README.md in root', () => {
            expect(fs.existsSync(path.join(__dirname, '../README.md'))).toBe(true);
        });
    });

    describe('HTML File Links', () => {
        test('should properly link CSS files', () => {
            const cssLinks = document.querySelectorAll('link[rel="stylesheet"]');
            const expectedCSSFiles = [
                'assets/css/main.css',
                'assets/css/animations.css',
                'assets/css/responsive.css'
            ];

            expect(cssLinks.length).toBeGreaterThanOrEqual(expectedCSSFiles.length);

            expectedCSSFiles.forEach(expectedFile => {
                const linkExists = Array.from(cssLinks).some(link => 
                    link.getAttribute('href') === expectedFile
                );
                expect(linkExists).toBe(true);
            });
        });

        test('should properly link JavaScript files', () => {
            const scriptTags = document.querySelectorAll('script[src]');
            const expectedJSFiles = [
                'assets/js/utils.js',
                'assets/js/animations.js',
                'assets/js/main.js'
            ];

            expect(scriptTags.length).toBeGreaterThanOrEqual(expectedJSFiles.length);

            expectedJSFiles.forEach(expectedFile => {
                const scriptExists = Array.from(scriptTags).some(script => 
                    script.getAttribute('src') === expectedFile
                );
                expect(scriptExists).toBe(true);
            });
        });

        test('should have preload links for critical resources', () => {
            const preloadLinks = document.querySelectorAll('link[rel="preload"]');
            expect(preloadLinks.length).toBeGreaterThan(0);

            const preloadHrefs = Array.from(preloadLinks).map(link => link.getAttribute('href'));
            expect(preloadHrefs).toContain('assets/css/main.css');
            expect(preloadHrefs).toContain('assets/css/animations.css');
        });
    });

    describe('CSS File Content Validation', () => {
        test('main.css should contain base styles', () => {
            const mainCSS = fs.readFileSync(path.join(__dirname, '../assets/css/main.css'), 'utf8');
            
            // Check for essential selectors
            expect(mainCSS).toMatch(/\.newspaper-title/);
            expect(mainCSS).toMatch(/\.envelope-container/);
            expect(mainCSS).toMatch(/\.answer-button/);
            expect(mainCSS).toMatch(/\.modal/);
        });

        test('animations.css should contain keyframe animations', () => {
            const animationsCSS = fs.readFileSync(path.join(__dirname, '../assets/css/animations.css'), 'utf8');
            
            // Check for keyframe animations
            expect(animationsCSS).toMatch(/@keyframes\s+floatHeart/);
            expect(animationsCSS).toMatch(/@keyframes\s+fadeInUp/);
            expect(animationsCSS).toMatch(/@keyframes\s+pulse/);
            
            // Check for performance optimizations
            expect(animationsCSS).toMatch(/will-change/);
            expect(animationsCSS).toMatch(/translateZ\(0\)/);
        });

        test('responsive.css should contain media queries', () => {
            const responsiveCSS = fs.readFileSync(path.join(__dirname, '../assets/css/responsive.css'), 'utf8');
            
            // Check for responsive breakpoints
            expect(responsiveCSS).toMatch(/@media.*min-width:\s*768px/);
            expect(responsiveCSS).toMatch(/@media.*min-width:\s*1024px/);
            expect(responsiveCSS).toMatch(/@media.*max-width:\s*767px/);
        });
    });

    describe('JavaScript File Content Validation', () => {
        test('utils.js should contain utility functions', () => {
            const utilsJS = fs.readFileSync(path.join(__dirname, '../assets/js/utils.js'), 'utf8');
            
            // Check for essential utility functions
            expect(utilsJS).toMatch(/function\s+debounce/);
            expect(utilsJS).toMatch(/function\s+getViewportInfo/);
            expect(utilsJS).toMatch(/function\s+calculateSafePosition/);
            expect(utilsJS).toMatch(/function\s+cleanupElement/);
        });

        test('animations.js should contain animation classes', () => {
            const animationsJS = fs.readFileSync(path.join(__dirname, '../assets/js/animations.js'), 'utf8');
            
            // Check for essential classes
            expect(animationsJS).toMatch(/class\s+AnimationManager/);
            expect(animationsJS).toMatch(/class\s+EnvelopeController/);
            expect(animationsJS).toMatch(/class\s+ModalController/);
            expect(animationsJS).toMatch(/class\s+ResponsiveManager/);
        });

        test('main.js should contain main application logic', () => {
            const mainJS = fs.readFileSync(path.join(__dirname, '../assets/js/main.js'), 'utf8');
            
            // Check for essential classes and functions
            expect(mainJS).toMatch(/class\s+EvasiveButtonController/);
            expect(mainJS).toMatch(/class\s+SanValentinApp/);
            expect(mainJS).toMatch(/function\s+openEnvelope/);
            expect(mainJS).toMatch(/function\s+handleYesClick/);
        });
    });

    describe('HTML Semantic Structure', () => {
        test('should have proper semantic HTML elements', () => {
            expect(document.querySelector('main')).toBeTruthy();
            expect(document.querySelector('header')).toBeTruthy();
            expect(document.querySelectorAll('section').length).toBeGreaterThan(0);
        });

        test('should have proper ARIA labels', () => {
            const elementsWithAria = document.querySelectorAll('[aria-label], [aria-labelledby], [aria-describedby]');
            expect(elementsWithAria.length).toBeGreaterThan(0);
        });

        test('should have proper heading hierarchy', () => {
            const h1 = document.querySelector('h1');
            const h2s = document.querySelectorAll('h2');
            const h3s = document.querySelectorAll('h3');
            
            expect(h1).toBeTruthy();
            expect(h2s.length).toBeGreaterThan(0);
            expect(h3s.length).toBeGreaterThan(0);
        });
    });

    describe('Performance Optimizations', () => {
        test('should have resource preloading', () => {
            const preloadLinks = document.querySelectorAll('link[rel="preload"]');
            expect(preloadLinks.length).toBeGreaterThan(0);
        });

        test('should have proper script loading order', () => {
            const scripts = Array.from(document.querySelectorAll('script[src]'));
            const scriptSrcs = scripts.map(script => script.getAttribute('src'));
            
            // Utils should load first, then animations, then main
            const utilsIndex = scriptSrcs.indexOf('assets/js/utils.js');
            const animationsIndex = scriptSrcs.indexOf('assets/js/animations.js');
            const mainIndex = scriptSrcs.indexOf('assets/js/main.js');
            
            expect(utilsIndex).toBeLessThan(animationsIndex);
            expect(animationsIndex).toBeLessThan(mainIndex);
        });

        test('CSS files should be properly ordered', () => {
            const cssLinks = Array.from(document.querySelectorAll('link[rel="stylesheet"]'));
            const cssHrefs = cssLinks.map(link => link.getAttribute('href'));
            
            // Main should load first, then animations, then responsive
            const mainIndex = cssHrefs.indexOf('assets/css/main.css');
            const animationsIndex = cssHrefs.indexOf('assets/css/animations.css');
            const responsiveIndex = cssHrefs.indexOf('assets/css/responsive.css');
            
            expect(mainIndex).toBeLessThan(animationsIndex);
            expect(animationsIndex).toBeLessThan(responsiveIndex);
        });
    });
});

// Export for module usage
module.exports = {
    // Test utilities can be exported here if needed
};