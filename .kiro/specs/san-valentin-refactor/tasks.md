# Implementation Plan - San Valentín Refactor

- [x] 1. Set up project structure and extract existing code



  - Create directory structure with assets/css, assets/js, and assets/fonts folders
  - Extract CSS from HTML into separate files (main.css, animations.css, responsive.css)
  - Extract JavaScript from HTML into separate files (main.js, animations.js, utils.js)
  - Update HTML to reference external files
  - _Requirements: 1.1, 1.2, 1.5_

- [x] 1.1 Write unit tests for project structure validation


  - Test that required CSS files exist and are properly linked
  - Test that required JS files exist and are properly linked



  - Test that folder structure matches specification
  - _Requirements: 1.1, 1.2, 1.5_

- [x] 2. Implement improved typography and font loading





  - [x] 2.1 Research and select romantic web fonts with proper fallbacks

    - Choose primary decorative font for titles
    - Choose readable font for body text
    - Define font-display: swap strategy


    - _Requirements: 4.1, 4.3_



  - [x] 2.2 Implement font loading optimization

    - Add font preloading in HTML head
    - Implement font-display: swap
    - Create font fallback stack
    - _Requirements: 4.1, 4.3_

  - [x] 2.3 Write property test for typography consistency

    - **Property 7: Typography Consistency**
    - **Validates: Requirements 4.2**

  - [x] 2.4 Write property test for text legibility on small screens

    - **Property 14: Text Legibility Maintenance**
    - **Validates: Requirements 8.5**

- [x] 3. Create core JavaScript classes and utilities



  - [x] 3.1 Implement AnimationManager class


    - Create animation registration system
    - Implement play/pause/cleanup methods
    - Add performance monitoring
    - _Requirements: 2.3, 3.1, 3.2_

  - [x] 3.2 Implement ResponsiveManager class


    - Add viewport detection and monitoring
    - Implement resize and orientation change handlers
    - Create element position recalculation system
    - _Requirements: 8.1, 8.2, 8.4_

  - [x] 3.3 Implement utility functions


    - Create debounce function for event handling
    - Add DOM cleanup utilities
    - Implement viewport calculation helpers
    - _Requirements: 3.3, 3.4_

  - [x] 3.4 Write property test for animation frame optimization


    - **Property 4: Animation Frame Optimization**
    - **Validates: Requirements 3.2**

  - [x] 3.5 Write property test for DOM cleanup consistency


    - **Property 5: DOM Cleanup Consistency**
    - **Validates: Requirements 3.3**

  - [x] 3.6 Write property test for event debouncing protection


    - **Property 6: Event Debouncing Protection**
    - **Validates: Requirements 3.4**

- [ ] 4. Refactor and improve envelope animation
  - [x] 4.1 Create EnvelopeController class



    - Extract envelope opening logic
    - Implement smooth animation transitions
    - Fix positioning and alignment issues
    - _Requirements: 2.1, 2.4_

  - [ ] 4.2 Optimize envelope animations for performance
    - Use transform and opacity only
    - Add hardware acceleration hints
    - Implement proper cleanup
    - _Requirements: 3.1_

  - [ ] 4.3 Write property test for animation boundary containment
    - **Property 1: Animation Boundary Containment**
    - **Validates: Requirements 2.2**

  - [ ] 4.4 Write property test for smooth animation performance
    - **Property 2: Smooth Animation Performance**
    - **Validates: Requirements 3.1**

- [ ] 5. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 6. Implement improved evasive button functionality
  - [ ] 6.1 Create EvasiveButtonController class


    - Implement safe position calculation
    - Add movement prevention for simultaneous executions
    - Create phrase management system
    - _Requirements: 5.1, 5.2, 5.4_

  - [ ] 6.2 Expand phrase collection and implement smart selection
    - Create list of at least 12 diverse phrases
    - Implement non-consecutive phrase selection
    - Add progressive persuasion logic
    - Create special "almost got me" phrases for 10+ attempts
    - _Requirements: 6.1, 6.2, 6.3, 6.4_

  - [ ] 6.3 Add touch device compatibility
    - Implement touch event handlers
    - Ensure button remains functional on mobile
    - Add haptic feedback where supported
    - _Requirements: 5.5_

  - [ ] 6.4 Write property test for evasive button boundary safety
    - **Property 3: Evasive Button Boundary Safety**
    - **Validates: Requirements 5.2**

  - [ ] 6.5 Write property test for button movement response
    - **Property 8: Evasive Button Movement Response**
    - **Validates: Requirements 5.1**

  - [ ] 6.6 Write property test for phrase variation prevention
    - **Property 9: Phrase Variation Prevention**
    - **Validates: Requirements 6.2**

  - [ ] 6.7 Write property test for progressive phrase escalation
    - **Property 10: Progressive Phrase Escalation**
    - **Validates: Requirements 6.3**

  - [ ] 6.8 Write property test for touch event compatibility
    - **Property 11: Touch Event Compatibility**
    - **Validates: Requirements 5.5**

- [ ] 7. Implement final section improvements
  - [ ] 7.1 Modify final section to show single acceptance button
    - Remove multiple "yes" options
    - Keep only "OBVIO, me muero de la emoción" button
    - Hide or transform evasive button in final section
    - _Requirements: 7.1, 7.2_

  - [ ] 7.2 Add visual focus and scroll detection
    - Implement scroll-based button highlighting
    - Add visual emphasis when reaching final section
    - Prevent "escape" mechanisms
    - _Requirements: 7.3, 7.5_

  - [ ] 7.3 Ensure immediate modal response
    - Optimize modal showing performance
    - Add celebration animations
    - _Requirements: 7.4_

- [ ] 8. Implement comprehensive responsive design
  - [ ] 8.1 Create responsive animation system
    - Scale animations based on viewport size
    - Adapt timing for different devices
    - Implement orientation change handling
    - _Requirements: 8.1, 8.2_

  - [ ] 8.2 Optimize touch targets and interactions
    - Ensure minimum 44px touch targets on mobile/tablet
    - Optimize button spacing and sizing
    - Add visual feedback for touch interactions
    - _Requirements: 8.3_

  - [ ] 8.3 Implement responsive typography
    - Create fluid typography system
    - Ensure minimum font sizes on small screens
    - Optimize line heights and spacing
    - _Requirements: 8.5_

  - [ ] 8.4 Write property test for responsive animation scaling
    - **Property 12: Responsive Animation Scaling**
    - **Validates: Requirements 8.1, 8.2**

  - [ ] 8.5 Write property test for button size touch optimization
    - **Property 13: Button Size Touch Optimization**
    - **Validates: Requirements 8.3**

- [ ] 9. Implement ModalController and celebration effects
  - [ ] 9.1 Create ModalController class
    - Extract modal logic from inline code
    - Implement show/hide with proper state management
    - Add accessibility features (focus management, ESC key)
    - _Requirements: 7.4_

  - [ ] 9.2 Improve celebration animations
    - Optimize confetti heart animation
    - Add more dynamic celebration effects
    - Ensure cleanup of celebration elements
    - _Requirements: 3.3_

- [ ] 10. Performance optimization and cleanup
  - [ ] 10.1 Implement performance monitoring
    - Add FPS monitoring during animations
    - Implement memory usage tracking
    - Create performance degradation detection
    - _Requirements: 3.1, 3.2_

  - [ ] 10.2 Add error handling and fallbacks
    - Implement animation fallbacks for older browsers
    - Add graceful degradation for low-performance devices
    - Create error logging system
    - _Requirements: 2.3, 3.1_

  - [ ] 10.3 Optimize resource loading
    - Implement lazy loading for non-critical resources
    - Add resource preloading strategies
    - Optimize CSS and JS file sizes
    - _Requirements: 4.3_

- [ ] 11. Final testing and validation
  - [ ] 11.1 Cross-browser compatibility testing
    - Test on Chrome, Firefox, Safari, Edge
    - Verify mobile browser compatibility
    - Test fallback behaviors
    - _Requirements: All_

  - [ ] 11.2 Accessibility improvements
    - Add ARIA labels and semantic HTML
    - Implement keyboard navigation
    - Test with screen readers
    - Add reduced motion support
    - _Requirements: All_

  - [ ] 11.3 Write integration tests for complete user flows
    - Test envelope opening to final acceptance flow
    - Test evasive button interaction sequences
    - Test responsive behavior across devices
    - _Requirements: All_

- [ ] 12. Final Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.