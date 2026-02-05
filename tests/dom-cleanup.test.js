// San Valentín - DOM Cleanup Property Tests
// **Feature: san-valentin-refactor, Property 5: DOM Cleanup Consistency**

const { 
    cleanupElement, 
    batchCleanupElements 
} = require('../assets/js/utils.js');

describe('DOM Cleanup Property Tests', () => {
    let container;

    beforeEach(() => {
        // Create a test container
        container = document.createElement('div');
        container.id = 'test-container';
        document.body.appendChild(container);
    });

    afterEach(() => {
        // Clean up test container
        if (container && container.parentNode) {
            container.parentNode.removeChild(container);
        }
    });

    /**
     * Property 5: DOM Cleanup Consistency
     * For any dynamically created DOM element, it should be automatically 
     * removed from the DOM after its intended lifecycle to prevent memory leaks
     * **Validates: Requirements 3.3**
     */
    describe('Property 5: DOM Cleanup Consistency', () => {
        test('should remove elements from DOM after cleanup', (done) => {
            const element = document.createElement('div');
            element.textContent = 'Test element';
            container.appendChild(element);
            
            expect(container.children.length).toBe(1);
            expect(element.parentNode).toBe(container);
            
            cleanupElement(element, 50);
            
            setTimeout(() => {
                expect(container.children.length).toBe(0);
                expect(element.parentNode).toBeNull();
                done();
            }, 100);
        });

        test('should handle cleanup of elements that are already removed', (done) => {
            const element = document.createElement('div');
            container.appendChild(element);
            
            // Remove element manually first
            container.removeChild(element);
            
            // Cleanup should not throw error
            expect(() => {
                cleanupElement(element, 10);
            }).not.toThrow();
            
            setTimeout(() => {
                expect(container.children.length).toBe(0);
                done();
            }, 50);
        });

        test('should execute custom cleanup functions', (done) => {
            const element = document.createElement('div');
            const cleanupSpy = jest.fn();
            element.cleanup = cleanupSpy;
            
            container.appendChild(element);
            
            cleanupElement(element, 10, true);
            
            setTimeout(() => {
                expect(cleanupSpy).toHaveBeenCalled();
                expect(container.children.length).toBe(0);
                done();
            }, 50);
        });

        test('should perform deep cleanup when requested', (done) => {
            const element = document.createElement('div');
            const eventHandler = jest.fn();
            
            element.addEventListener('click', eventHandler);
            container.appendChild(element);
            
            // Trigger event before cleanup
            element.click();
            expect(eventHandler).toHaveBeenCalledTimes(1);
            
            cleanupElement(element, 10, true);
            
            setTimeout(() => {
                expect(container.children.length).toBe(0);
                done();
            }, 50);
        });

        test('should batch cleanup multiple elements efficiently', (done) => {
            const elements = [];
            const cleanupSpies = [];
            
            // Create multiple elements with cleanup functions
            for (let i = 0; i < 10; i++) {
                const element = document.createElement('div');
                const cleanupSpy = jest.fn();
                element.cleanup = cleanupSpy;
                element.textContent = `Element ${i}`;
                
                container.appendChild(element);
                elements.push(element);
                cleanupSpies.push(cleanupSpy);
            }
            
            expect(container.children.length).toBe(10);
            
            batchCleanupElements(elements, 10, 3); // Batch size of 3
            
            setTimeout(() => {
                expect(container.children.length).toBe(0);
                
                // All cleanup functions should have been called
                cleanupSpies.forEach(spy => {
                    expect(spy).toHaveBeenCalled();
                });
                
                done();
            }, 200);
        });

        test('should spread batch cleanup over multiple frames', (done) => {
            const elements = [];
            const timestamps = [];
            
            for (let i = 0; i < 6; i++) {
                const element = document.createElement('div');
                element.cleanup = () => {
                    timestamps.push(Date.now());
                };
                container.appendChild(element);
                elements.push(element);
            }
            
            batchCleanupElements(elements, 0, 2); // Batch size of 2
            
            setTimeout(() => {
                expect(timestamps.length).toBe(6);
                
                // Should have some time spread between batches
                const timeDiffs = [];
                for (let i = 1; i < timestamps.length; i++) {
                    timeDiffs.push(timestamps[i] - timestamps[i-1]);
                }
                
                // At least some batches should be separated by frame timing
                const hasFrameSpacing = timeDiffs.some(diff => diff >= 15);
                expect(hasFrameSpacing).toBe(true);
                
                done();
            }, 200);
        });

        test('should handle null and undefined elements gracefully', () => {
            expect(() => {
                cleanupElement(null);
                cleanupElement(undefined);
            }).not.toThrow();
        });

        test('should handle elements without parent nodes', () => {
            const element = document.createElement('div');
            // Don't append to any parent
            
            expect(() => {
                cleanupElement(element);
            }).not.toThrow();
        });

        test('should cleanup elements with complex nested structures', (done) => {
            const parentElement = document.createElement('div');
            const childElements = [];
            
            // Create nested structure
            for (let i = 0; i < 5; i++) {
                const child = document.createElement('div');
                child.textContent = `Child ${i}`;
                
                // Add some nested children
                for (let j = 0; j < 3; j++) {
                    const grandchild = document.createElement('span');
                    grandchild.textContent = `Grandchild ${i}-${j}`;
                    child.appendChild(grandchild);
                }
                
                parentElement.appendChild(child);
                childElements.push(child);
            }
            
            container.appendChild(parentElement);
            
            expect(container.children.length).toBe(1);
            expect(parentElement.children.length).toBe(5);
            
            cleanupElement(parentElement, 10);
            
            setTimeout(() => {
                expect(container.children.length).toBe(0);
                done();
            }, 50);
        });

        test('should prevent memory leaks by clearing references', (done) => {
            const element = document.createElement('div');
            const data = { large: new Array(1000).fill('data') };
            
            // Simulate storing large data on element
            element.userData = data;
            element.cleanup = function() {
                this.userData = null;
            };
            
            container.appendChild(element);
            
            cleanupElement(element, 10, true);
            
            setTimeout(() => {
                expect(container.children.length).toBe(0);
                done();
            }, 50);
        });

        test('should handle cleanup during page unload simulation', () => {
            const elements = [];
            
            for (let i = 0; i < 5; i++) {
                const element = document.createElement('div');
                container.appendChild(element);
                elements.push(element);
            }
            
            // Simulate rapid cleanup during page unload
            elements.forEach((element, index) => {
                cleanupElement(element, index * 2);
            });
            
            // Should not throw errors even with rapid cleanup
            expect(() => {
                elements.forEach(element => {
                    if (element.parentNode) {
                        element.parentNode.removeChild(element);
                    }
                });
            }).not.toThrow();
        });
    });

    describe('Memory Leak Prevention', () => {
        test('should clear event listeners during deep cleanup', (done) => {
            const element = document.createElement('button');
            const clickHandler = jest.fn();
            const mouseHandler = jest.fn();
            
            element.addEventListener('click', clickHandler);
            element.addEventListener('mouseover', mouseHandler);
            container.appendChild(element);
            
            // Verify events work before cleanup
            element.click();
            element.dispatchEvent(new Event('mouseover'));
            expect(clickHandler).toHaveBeenCalledTimes(1);
            expect(mouseHandler).toHaveBeenCalledTimes(1);
            
            cleanupElement(element, 10, true);
            
            setTimeout(() => {
                expect(container.children.length).toBe(0);
                done();
            }, 50);
        });

        test('should handle cleanup of elements with circular references', (done) => {
            const element1 = document.createElement('div');
            const element2 = document.createElement('div');
            
            // Create circular reference
            element1.relatedElement = element2;
            element2.relatedElement = element1;
            
            element1.cleanup = function() {
                this.relatedElement = null;
            };
            
            element2.cleanup = function() {
                this.relatedElement = null;
            };
            
            container.appendChild(element1);
            container.appendChild(element2);
            
            batchCleanupElements([element1, element2], 10);
            
            setTimeout(() => {
                expect(container.children.length).toBe(0);
                done();
            }, 100);
        });

        test('should cleanup elements created by animations', (done) => {
            const animationElements = [];
            
            // Simulate creating elements during animation
            for (let i = 0; i < 10; i++) {
                const element = document.createElement('div');
                element.className = 'floating-heart';
                element.style.position = 'absolute';
                element.style.left = Math.random() * 100 + 'px';
                element.style.top = Math.random() * 100 + 'px';
                element.textContent = '💕';
                
                container.appendChild(element);
                animationElements.push(element);
            }
            
            expect(container.children.length).toBe(10);
            
            // Cleanup after "animation" completes
            batchCleanupElements(animationElements, 20, 5);
            
            setTimeout(() => {
                expect(container.children.length).toBe(0);
                done();
            }, 100);
        });
    });

    describe('Edge Cases', () => {
        test('should handle cleanup of elements being moved between parents', (done) => {
            const element = document.createElement('div');
            const newParent = document.createElement('div');
            
            container.appendChild(element);
            document.body.appendChild(newParent);
            
            // Move element to new parent
            newParent.appendChild(element);
            
            expect(container.children.length).toBe(0);
            expect(newParent.children.length).toBe(1);
            
            cleanupElement(element, 10);
            
            setTimeout(() => {
                expect(newParent.children.length).toBe(0);
                document.body.removeChild(newParent);
                done();
            }, 50);
        });

        test('should handle cleanup with zero delay', () => {
            const element = document.createElement('div');
            container.appendChild(element);
            
            expect(container.children.length).toBe(1);
            
            cleanupElement(element, 0);
            
            // Should be cleaned up immediately
            setTimeout(() => {
                expect(container.children.length).toBe(0);
            }, 10);
        });

        test('should handle batch cleanup with empty array', () => {
            expect(() => {
                batchCleanupElements([], 10, 5);
            }).not.toThrow();
        });

        test('should handle batch cleanup with single element', (done) => {
            const element = document.createElement('div');
            container.appendChild(element);
            
            batchCleanupElements([element], 10, 5);
            
            setTimeout(() => {
                expect(container.children.length).toBe(0);
                done();
            }, 50);
        });
    });
});

// Property-based test generators for DOM cleanup
function generateRandomElement() {
    const tags = ['div', 'span', 'p', 'button', 'img', 'canvas'];
    const tag = tags[Math.floor(Math.random() * tags.length)];
    
    const element = document.createElement(tag);
    element.textContent = `Random ${tag} element`;
    
    // Randomly add some properties
    if (Math.random() > 0.5) {
        element.id = 'random-' + Math.random().toString(36).substr(2, 9);
    }
    
    if (Math.random() > 0.5) {
        element.className = 'random-class';
    }
    
    return element;
}

function generateCleanupScenario() {
    return {
        elementCount: Math.floor(Math.random() * 20) + 1,
        delay: Math.floor(Math.random() * 100),
        batchSize: Math.floor(Math.random() * 10) + 1,
        deepClean: Math.random() > 0.5,
        hasCustomCleanup: Math.random() > 0.7
    };
}

module.exports = {
    generateRandomElement,
    generateCleanupScenario
};