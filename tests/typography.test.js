// San Valentín - Typography Property Tests
// **Feature: san-valentin-refactor, Property 7: Typography Consistency**

const { JSDOM } = require('jsdom');
const fs = require('fs');
const path = require('path');

describe('Typography Property Tests', () => {
    let dom;
    let document;
    let window;

    beforeAll(() => {
        // Setup DOM environment with all CSS files
        const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
        const fontsCSS = fs.readFileSync(path.join(__dirname, '../assets/css/fonts.css'), 'utf8');
        const mainCSS = fs.readFileSync(path.join(__dirname, '../assets/css/main.css'), 'utf8');
        
        // Create a complete HTML document with styles
        const fullHTML = html.replace(
            '</head>',
            `<style>${fontsCSS}</style><style>${mainCSS}</style></head>`
        );
        
        dom = new JSDOM(fullHTML, {
            resources: 'usable',
            runScripts: 'dangerously'
        });
        
        document = dom.window.document;
        window = dom.window;
        global.document = document;
        global.window = window;
    });

    /**
     * Property 7: Typography Consistency
     * For any text elements of the same semantic type, they should have 
     * consistent font properties (family, size, weight) across the application
     * **Validates: Requirements 4.2**
     */
    describe('Property 7: Typography Consistency', () => {
        test('all h1 elements should have consistent font properties', () => {
            const h1Elements = document.querySelectorAll('h1');
            
            if (h1Elements.length > 1) {
                const firstH1Style = window.getComputedStyle(h1Elements[0]);
                
                for (let i = 1; i < h1Elements.length; i++) {
                    const currentStyle = window.getComputedStyle(h1Elements[i]);
                    
                    expect(currentStyle.fontFamily).toBe(firstH1Style.fontFamily);
                    expect(currentStyle.fontSize).toBe(firstH1Style.fontSize);
                    expect(currentStyle.fontWeight).toBe(firstH1Style.fontWeight);
                }
            }
        });

        test('all h2 elements should have consistent font properties within same context', () => {
            const h2Elements = document.querySelectorAll('h2');
            const contextGroups = new Map();
            
            // Group h2 elements by their parent context
            h2Elements.forEach(h2 => {
                const parentClass = h2.closest('[class]')?.className || 'default';
                if (!contextGroups.has(parentClass)) {
                    contextGroups.set(parentClass, []);
                }
                contextGroups.get(parentClass).push(h2);
            });
            
            // Check consistency within each context group
            contextGroups.forEach((elements, context) => {
                if (elements.length > 1) {
                    const firstStyle = window.getComputedStyle(elements[0]);
                    
                    elements.slice(1).forEach(element => {
                        const currentStyle = window.getComputedStyle(element);
                        expect(currentStyle.fontFamily).toBe(firstStyle.fontFamily);
                        expect(currentStyle.fontSize).toBe(firstStyle.fontSize);
                        expect(currentStyle.fontWeight).toBe(firstStyle.fontWeight);
                    });
                }
            });
        });

        test('all paragraph elements should have consistent base typography', () => {
            const paragraphs = document.querySelectorAll('p');
            const baseParagraphs = Array.from(paragraphs).filter(p => 
                !p.closest('.modal') && !p.closest('.forecast')
            );
            
            if (baseParagraphs.length > 1) {
                baseParagraphs.slice(1).forEach(p => {
                    const currentStyle = window.getComputedStyle(p);
                    
                    // Font family should use CSS variables or fallback fonts
                    expect(currentStyle.fontFamily).toMatch(/var\(--font-|Lora|serif|Georgia/i);
                    
                    // Line height should be consistent
                    const lineHeight = parseFloat(currentStyle.lineHeight);
                    if (!isNaN(lineHeight)) {
                        expect(lineHeight).toBeGreaterThanOrEqual(1.4);
                    }
                });
            }
        });

        test('all button elements should have consistent typography', () => {
            const buttons = document.querySelectorAll('button');
            const buttonGroups = new Map();
            
            // Group buttons by their class type
            buttons.forEach(button => {
                const buttonType = button.className.split(' ')[0] || 'default';
                if (!buttonGroups.has(buttonType)) {
                    buttonGroups.set(buttonType, []);
                }
                buttonGroups.get(buttonType).push(button);
            });
            
            // Check consistency within each button type
            buttonGroups.forEach((elements, type) => {
                if (elements.length > 1) {
                    const firstStyle = window.getComputedStyle(elements[0]);
                    
                    elements.slice(1).forEach(button => {
                        const currentStyle = window.getComputedStyle(button);
                        expect(currentStyle.fontFamily).toBe(firstStyle.fontFamily);
                        expect(currentStyle.fontSize).toBe(firstStyle.fontSize);
                        expect(currentStyle.fontWeight).toBe(firstStyle.fontWeight);
                    });
                }
            });
        });

        test('list items of same type should have consistent typography', () => {
            const lists = document.querySelectorAll('ul, ol');
            
            lists.forEach(list => {
                const listItems = list.querySelectorAll('li');
                
                if (listItems.length > 1) {
                    const firstStyle = window.getComputedStyle(listItems[0]);
                    
                    listItems.forEach(item => {
                        const currentStyle = window.getComputedStyle(item);
                        expect(currentStyle.fontFamily).toBe(firstStyle.fontFamily);
                        expect(currentStyle.fontSize).toBe(firstStyle.fontSize);
                        expect(currentStyle.lineHeight).toBe(firstStyle.lineHeight);
                    });
                }
            });
        });

        test('semantic elements should use appropriate font families', () => {
            // Test that all elements use CSS variables or appropriate fallbacks
            const allTextElements = document.querySelectorAll('h1, h2, h3, p, li, button');
            allTextElements.forEach(element => {
                const style = window.getComputedStyle(element);
                // Should use CSS variables or appropriate fallback fonts
                expect(style.fontFamily).toMatch(/var\(--font-|serif|cursive|Georgia|Times|Lora|Dancing|Playfair/i);
            });
            
            // Test specific semantic elements
            const romanticTitles = document.querySelectorAll('.newspaper-title, .big-question');
            romanticTitles.forEach(title => {
                const style = window.getComputedStyle(title);
                expect(style.fontFamily).toMatch(/var\(--font-romantic\)|var\(--font-|Dancing Script|cursive/i);
            });
        });

        test('font sizes should follow hierarchical scale', () => {
            const h1 = document.querySelector('h1');
            const h2 = document.querySelector('h2');
            const h3 = document.querySelector('h3');
            const p = document.querySelector('p');
            
            if (h1 && h2) {
                const h1Size = parseFloat(window.getComputedStyle(h1).fontSize);
                const h2Size = parseFloat(window.getComputedStyle(h2).fontSize);
                if (!isNaN(h1Size) && !isNaN(h2Size)) {
                    expect(h1Size).toBeGreaterThan(h2Size);
                }
            }
            
            if (h2 && h3) {
                const h2Size = parseFloat(window.getComputedStyle(h2).fontSize);
                const h3Size = parseFloat(window.getComputedStyle(h3).fontSize);
                if (!isNaN(h2Size) && !isNaN(h3Size)) {
                    expect(h2Size).toBeGreaterThan(h3Size);
                }
            }
            
            if (h3 && p) {
                const h3Size = parseFloat(window.getComputedStyle(h3).fontSize);
                const pSize = parseFloat(window.getComputedStyle(p).fontSize);
                if (!isNaN(h3Size) && !isNaN(pSize)) {
                    expect(h3Size).toBeGreaterThanOrEqual(pSize);
                }
            }
        });

        test('line heights should be appropriate for readability', () => {
            const textElements = document.querySelectorAll('p, li, h1, h2, h3');
            
            textElements.forEach(element => {
                const style = window.getComputedStyle(element);
                const lineHeight = parseFloat(style.lineHeight);
                const fontSize = parseFloat(style.fontSize);
                
                if (!isNaN(lineHeight) && !isNaN(fontSize) && fontSize > 0) {
                    const ratio = lineHeight / fontSize;
                    
                    // Line height should be between 1.2 and 2.0 for good readability
                    expect(ratio).toBeGreaterThanOrEqual(1.2);
                    expect(ratio).toBeLessThanOrEqual(2.0);
                }
            });
        });

        test('font weights should be consistent within element types', () => {
            const headings = document.querySelectorAll('h1, h2, h3');
            const paragraphs = document.querySelectorAll('p');
            const buttons = document.querySelectorAll('button');
            
            // Check heading weights
            const headingWeights = Array.from(headings).map(h => 
                window.getComputedStyle(h).fontWeight
            );
            const uniqueHeadingWeights = [...new Set(headingWeights)];
            expect(uniqueHeadingWeights.length).toBeLessThanOrEqual(3); // Max 3 different weights
            
            // Check paragraph weights
            const paragraphWeights = Array.from(paragraphs).map(p => 
                window.getComputedStyle(p).fontWeight
            );
            const uniqueParagraphWeights = [...new Set(paragraphWeights)];
            expect(uniqueParagraphWeights.length).toBeLessThanOrEqual(2); // Max 2 different weights
        });
    });

    describe('Font Loading and Performance', () => {
        test('should have font-display: swap for web fonts', () => {
            const fontsCSS = fs.readFileSync(path.join(__dirname, '../assets/css/fonts.css'), 'utf8');
            
            // Check that font-display: swap is present
            expect(fontsCSS).toMatch(/font-display:\s*swap/gi);
            
            // Count occurrences to ensure it's used consistently
            const swapMatches = fontsCSS.match(/font-display:\s*swap/gi);
            expect(swapMatches.length).toBeGreaterThan(5); // Should be used for all font faces
        });

        test('should have proper font fallback stacks', () => {
            const fontsCSS = fs.readFileSync(path.join(__dirname, '../assets/css/fonts.css'), 'utf8');
            
            // Check for comprehensive fallback stacks
            expect(fontsCSS).toMatch(/serif/gi);
            expect(fontsCSS).toMatch(/cursive/gi);
            expect(fontsCSS).toMatch(/sans-serif/gi);
        });

        test('should preload critical fonts in HTML', () => {
            const linkTags = document.querySelectorAll('link[rel="preload"]');
            const preloadHrefs = Array.from(linkTags).map(link => link.getAttribute('href'));
            
            // Should preload Google Fonts CSS
            const fontPreloads = preloadHrefs.filter(href => 
                href && href.includes('fonts.googleapis.com')
            );
            expect(fontPreloads.length).toBeGreaterThan(0);
        });
    });
});

// Property-based test generators
function generateRandomTextElement() {
    const elements = ['h1', 'h2', 'h3', 'p', 'span', 'div'];
    const classes = ['title', 'heading', 'body', 'caption'];
    
    return {
        tag: elements[Math.floor(Math.random() * elements.length)],
        class: classes[Math.floor(Math.random() * classes.length)],
        text: 'Sample text content'
    };
}

function generateRandomFontProperties() {
    const families = ['serif', 'sans-serif', 'cursive', 'monospace'];
    const sizes = ['12px', '14px', '16px', '18px', '20px', '24px', '32px'];
    const weights = ['300', '400', '500', '600', '700'];
    
    return {
        fontFamily: families[Math.floor(Math.random() * families.length)],
        fontSize: sizes[Math.floor(Math.random() * sizes.length)],
        fontWeight: weights[Math.floor(Math.random() * weights.length)]
    };
}

module.exports = {
    generateRandomTextElement,
    generateRandomFontProperties
};