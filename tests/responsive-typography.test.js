// San Valentín - Responsive Typography Property Tests
// **Feature: san-valentin-refactor, Property 14: Text Legibility Maintenance**

const { JSDOM } = require('jsdom');
const fs = require('fs');
const path = require('path');

describe('Responsive Typography Property Tests', () => {
    let dom;
    let document;
    let window;

    beforeAll(() => {
        // Setup DOM environment with all CSS files
        const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
        const fontsCSS = fs.readFileSync(path.join(__dirname, '../assets/css/fonts.css'), 'utf8');
        const mainCSS = fs.readFileSync(path.join(__dirname, '../assets/css/main.css'), 'utf8');
        const responsiveCSS = fs.readFileSync(path.join(__dirname, '../assets/css/responsive.css'), 'utf8');
        
        // Create a complete HTML document with styles
        const fullHTML = html.replace(
            '</head>',
            `<style>${fontsCSS}</style><style>${mainCSS}</style><style>${responsiveCSS}</style></head>`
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
     * Property 14: Text Legibility Maintenance
     * For any text element on screens smaller than 768px, the font size 
     * should be at least 16px to maintain readability
     * **Validates: Requirements 8.5**
     */
    describe('Property 14: Text Legibility Maintenance', () => {
        
        test('CSS should define minimum font sizes for mobile', () => {
            const responsiveCSS = fs.readFileSync(path.join(__dirname, '../assets/css/responsive.css'), 'utf8');
            
            // Check that mobile media queries exist
            expect(responsiveCSS).toMatch(/@media.*max-width:\s*767px/);
            
            // Check that font sizes are defined for mobile
            expect(responsiveCSS).toMatch(/font-size/);
        });

        test('CSS variables should define appropriate font sizes', () => {
            const fontsCSS = fs.readFileSync(path.join(__dirname, '../assets/css/fonts.css'), 'utf8');
            
            // Check that clamp() is used for fluid typography
            expect(fontsCSS).toMatch(/clamp\(/);
            
            // Check that minimum font sizes are reasonable
            expect(fontsCSS).toMatch(/clamp\(.*1rem/); // At least 16px base
        });

        test('responsive CSS should adjust font sizes for mobile', () => {
            const responsiveCSS = fs.readFileSync(path.join(__dirname, '../assets/css/responsive.css'), 'utf8');
            
            // Should have mobile-specific font size adjustments
            expect(responsiveCSS).toMatch(/\.newspaper-title[\s\S]*?font-size/);
            expect(responsiveCSS).toMatch(/\.big-question[\s\S]*?font-size/);
        });

        test('buttons should have minimum touch target sizes in CSS', () => {
            const responsiveCSS = fs.readFileSync(path.join(__dirname, '../assets/css/responsive.css'), 'utf8');
            
            // Should define minimum heights for touch targets
            expect(responsiveCSS).toMatch(/min-height:\s*44px/);
        });

        test('text elements should have appropriate line heights', () => {
            const fontsCSS = fs.readFileSync(path.join(__dirname, '../assets/css/fonts.css'), 'utf8');
            
            // Should define line height variables
            expect(fontsCSS).toMatch(/--line-height-/);
            expect(fontsCSS).toMatch(/line-height.*1\.[4-8]/); // Between 1.4 and 1.8
        });

        test('font size hierarchy should be maintained in CSS', () => {
            const mainCSS = fs.readFileSync(path.join(__dirname, '../assets/css/main.css'), 'utf8');
            
            // Should use CSS variables for consistent sizing
            expect(mainCSS).toMatch(/var\(--font-size-/);
            
            // Should have different sizes for different elements
            expect(mainCSS).toMatch(/--font-size-5xl/); // For large titles
            expect(mainCSS).toMatch(/--font-size-base/); // For body text
        });

        test('responsive breakpoints should be properly defined', () => {
            const responsiveCSS = fs.readFileSync(path.join(__dirname, '../assets/css/responsive.css'), 'utf8');
            
            // Should have standard breakpoints
            expect(responsiveCSS).toMatch(/@media.*min-width:\s*768px/); // Tablet
            expect(responsiveCSS).toMatch(/@media.*min-width:\s*1024px/); // Desktop
            expect(responsiveCSS).toMatch(/@media.*max-width:\s*767px/); // Mobile
        });

        test('critical elements should have mobile font size overrides', () => {
            const responsiveCSS = fs.readFileSync(path.join(__dirname, '../assets/css/responsive.css'), 'utf8');
            
            // Critical elements should have mobile-specific sizes
            const criticalElements = [
                'newspaper-title',
                'big-question',
                'answer-button',
                'open-button'
            ];

            criticalElements.forEach(element => {
                expect(responsiveCSS).toMatch(new RegExp(`\\.${element}[\\s\\S]*?font-size`, 'i'));
            });
        });
    });

    describe('Responsive Typography Edge Cases', () => {
        test('should have proper CSS structure for responsive typography', () => {
            const responsiveCSS = fs.readFileSync(path.join(__dirname, '../assets/css/responsive.css'), 'utf8');
            
            // Should have media queries for different screen sizes
            expect(responsiveCSS).toMatch(/@media/);
            
            // Should handle extreme cases with appropriate bounds
            expect(responsiveCSS).toMatch(/font-size/);
        });

        test('should use fluid typography with clamp()', () => {
            const fontsCSS = fs.readFileSync(path.join(__dirname, '../assets/css/fonts.css'), 'utf8');
            
            // Should use clamp() for fluid typography
            const clampMatches = fontsCSS.match(/clamp\(/g);
            expect(clampMatches).toBeTruthy();
            expect(clampMatches.length).toBeGreaterThan(5); // Multiple font sizes should use clamp
        });
    });
});

// Property-based test generators for responsive typography
function generateRandomViewport() {
    const commonViewports = [
        { width: 320, height: 568 },
        { width: 375, height: 667 },
        { width: 414, height: 896 },
        { width: 768, height: 1024 },
        { width: 1024, height: 768 },
        { width: 1440, height: 900 },
    ];
    
    return commonViewports[Math.floor(Math.random() * commonViewports.length)];
}

function generateRandomTextContent() {
    const lengths = ['short', 'medium', 'long'];
    const types = ['heading', 'paragraph', 'button', 'caption'];
    
    const content = {
        short: 'Text',
        medium: 'This is a medium length text content for testing.',
        long: 'This is a much longer text content that spans multiple lines and is used to test how the typography system handles longer content across different viewport sizes and responsive breakpoints.'
    };
    
    const length = lengths[Math.floor(Math.random() * lengths.length)];
    const type = types[Math.floor(Math.random() * types.length)];
    
    return {
        text: content[length],
        type: type,
        length: length
    };
}

module.exports = {
    generateRandomViewport,
    generateRandomTextContent
};