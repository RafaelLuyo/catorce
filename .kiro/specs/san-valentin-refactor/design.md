# Design Document - San Valentín Refactor

## Overview

Este documento describe el diseño técnico para refactorizar la aplicación "San Valentín News", transformándola de un archivo HTML monolítico a una aplicación web modular, optimizada y mantenible. El objetivo principal es mejorar la separación de responsabilidades, optimizar el rendimiento, corregir problemas de animación y mejorar la experiencia del usuario.

## Architecture

### Estructura de Archivos Propuesta

```
san-valentin/
├── index.html                 # HTML limpio y semántico
├── assets/
│   ├── css/
│   │   ├── main.css          # Estilos principales
│   │   ├── animations.css    # Animaciones y transiciones
│   │   └── responsive.css    # Media queries y responsive
│   ├── js/
│   │   ├── main.js          # Lógica principal
│   │   ├── animations.js    # Controlador de animaciones
│   │   └── utils.js         # Utilidades y helpers
│   └── fonts/
│       └── [archivos de fuentes]
└── README.md
```

### Principios de Diseño

1. **Separación de Responsabilidades**: HTML para estructura, CSS para presentación, JS para comportamiento
2. **Modularidad**: Código organizado en módulos reutilizables
3. **Performance First**: Optimizaciones de rendimiento desde el diseño
4. **Progressive Enhancement**: Funcionalidad básica sin JavaScript, mejorada con JS
5. **Mobile First**: Diseño responsive que inicia desde móvil

## Components and Interfaces

### 1. EnvelopeController
**Responsabilidad**: Maneja la animación de apertura del sobre inicial
```javascript
class EnvelopeController {
  constructor(envelopeElement)
  open(): Promise<void>
  createFloatingHearts(): void
  transitionToMainContent(): void
}
```

### 2. EvasiveButtonController  
**Responsabilidad**: Controla el comportamiento del botón esquivo
```javascript
class EvasiveButtonController {
  constructor(buttonElement, phrases)
  moveButton(): void
  updatePhrase(): void
  preventMultipleExecution(): void
  calculateSafePosition(): {x: number, y: number}
}
```

### 3. AnimationManager
**Responsabilidad**: Coordina todas las animaciones de la aplicación
```javascript
class AnimationManager {
  registerAnimation(name: string, animation: Animation): void
  playAnimation(name: string): Promise<void>
  pauseAll(): void
  resumeAll(): void
  cleanup(): void
}
```

### 4. ResponsiveManager
**Responsabilidad**: Maneja adaptaciones responsive y cambios de viewport
```javascript
class ResponsiveManager {
  constructor()
  onResize(): void
  onOrientationChange(): void
  updateElementPositions(): void
  recalculateAnimations(): void
}
```

### 5. ModalController
**Responsabilidad**: Controla modales y overlays
```javascript
class ModalController {
  constructor(modalElement)
  show(): void
  hide(): void
  createConfetti(): void
}
```

## Data Models

### AnimationConfig
```javascript
interface AnimationConfig {
  name: string;
  duration: number;
  easing: string;
  properties: CSSProperties;
  cleanup?: boolean;
}
```

### ButtonState
```javascript
interface ButtonState {
  position: {x: number, y: number};
  moveCount: number;
  currentPhrase: string;
  isMoving: boolean;
  lastMoveTime: number;
}
```

### ViewportInfo
```javascript
interface ViewportInfo {
  width: number;
  height: number;
  isMobile: boolean;
  isTablet: boolean;
  orientation: 'portrait' | 'landscape';
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Animation Boundary Containment
*For any* floating heart animation, all heart elements should remain within the visible viewport boundaries throughout their animation lifecycle
**Validates: Requirements 2.2**

### Property 2: Smooth Animation Performance  
*For any* CSS animation in the system, it should use only transform and opacity properties to ensure hardware acceleration and smooth performance
**Validates: Requirements 3.1**

### Property 3: Evasive Button Boundary Safety
*For any* movement of the evasive button, the new position should always keep the entire button within the visible viewport area
**Validates: Requirements 5.2**

### Property 4: Animation Frame Optimization
*For any* JavaScript-driven animation, it should use requestAnimationFrame for optimal performance and smooth rendering
**Validates: Requirements 3.2**

### Property 5: DOM Cleanup Consistency
*For any* dynamically created DOM element, it should be automatically removed from the DOM after its intended lifecycle to prevent memory leaks
**Validates: Requirements 3.3**

### Property 6: Event Debouncing Protection
*For any* rapid succession of the same event type, only one execution should occur within the debounce period to prevent performance issues
**Validates: Requirements 3.4**

### Property 7: Typography Consistency
*For any* text elements of the same semantic type, they should have consistent font properties (family, size, weight) across the application
**Validates: Requirements 4.2**

### Property 8: Evasive Button Movement Response
*For any* user interaction attempt with the evasive button, the button should move to a new random position within viewport bounds
**Validates: Requirements 5.1**

### Property 9: Phrase Variation Prevention
*For any* consecutive phrase changes on the evasive button, the same phrase should not appear twice in a row
**Validates: Requirements 6.2**

### Property 10: Progressive Phrase Escalation
*For any* sequence of evasive button interactions exceeding 5 attempts, the phrases should become progressively more persuasive
**Validates: Requirements 6.3**

### Property 11: Touch Event Compatibility
*For any* interactive element, it should respond appropriately to both mouse and touch events on all device types
**Validates: Requirements 5.5**

### Property 12: Responsive Animation Scaling
*For any* viewport size change, all animations should scale proportionally to maintain visual consistency
**Validates: Requirements 8.1, 8.2**

### Property 13: Button Size Touch Optimization
*For any* interactive button on tablet or mobile devices, it should have a minimum touch target size of 44px to ensure usability
**Validates: Requirements 8.3**

### Property 14: Text Legibility Maintenance
*For any* text element on screens smaller than 768px, the font size should be at least 16px to maintain readability
**Validates: Requirements 8.5**

## Error Handling

### Animation Errors
- **Fallback Animations**: Si una animación CSS3 no es soportada, usar transiciones básicas
- **Performance Degradation**: Detectar dispositivos de bajo rendimiento y reducir efectos
- **Animation Conflicts**: Sistema de prioridades para evitar animaciones simultáneas conflictivas

### Responsive Errors
- **Viewport Detection**: Fallbacks para APIs de viewport no soportadas
- **Touch Detection**: Detección robusta de capacidades táctiles
- **Orientation Handling**: Manejo graceful de cambios de orientación

### User Interaction Errors
- **Button Position Calculation**: Validación de posiciones para evitar elementos fuera de pantalla
- **Event Handler Failures**: Try-catch en todos los event handlers con logging
- **Modal State Management**: Prevención de estados inconsistentes de modales

## Testing Strategy

### Unit Testing
Se utilizará **Jest** como framework de testing para JavaScript. Los unit tests cubrirán:

- Funciones de cálculo de posiciones del botón esquivo
- Lógica de selección de frases
- Validación de configuraciones de animación
- Utilidades de detección de viewport
- Funciones de limpieza de DOM

### Property-Based Testing
Se utilizará **fast-check** para JavaScript como biblioteca de property-based testing. Cada test de propiedades debe ejecutar un mínimo de 100 iteraciones para asegurar cobertura robusta.

Los property-based tests implementarán las propiedades de corrección definidas en este documento, cada uno etiquetado con el formato: **Feature: san-valentin-refactor, Property {number}: {property_text}**

### Integration Testing
- Tests de interacción entre componentes
- Verificación de flujos completos de usuario
- Tests de compatibilidad cross-browser básica

### Performance Testing
- Medición de FPS durante animaciones
- Tiempo de carga de recursos
- Métricas de memoria durante uso prolongado

### Responsive Testing
- Tests automatizados en múltiples resoluciones
- Verificación de breakpoints
- Tests de orientación en dispositivos móviles

## Implementation Notes

### Font Loading Strategy
```css
@font-face {
  font-family: 'RomanticFont';
  src: url('fonts/romantic.woff2') format('woff2');
  font-display: swap; /* Evita FOIT */
}
```

### Animation Performance Optimization
```css
.optimized-animation {
  will-change: transform, opacity;
  transform: translateZ(0); /* Fuerza hardware acceleration */
}
```

### Debouncing Implementation
```javascript
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}
```

### Responsive Breakpoints
```css
/* Mobile First Approach */
@media (min-width: 768px) { /* Tablet */ }
@media (min-width: 1024px) { /* Desktop */ }
@media (min-width: 1440px) { /* Large Desktop */ }
```

## Security Considerations

- **XSS Prevention**: Sanitización de cualquier contenido dinámico
- **CSP Headers**: Content Security Policy para prevenir inyección de scripts
- **Input Validation**: Validación de parámetros de URL si se implementan
- **Resource Integrity**: Subresource Integrity para recursos externos

## Accessibility Improvements

- **Semantic HTML**: Uso de elementos semánticamente correctos
- **ARIA Labels**: Etiquetas apropiadas para elementos interactivos
- **Keyboard Navigation**: Soporte completo de navegación por teclado
- **Screen Reader Support**: Texto alternativo y descripciones apropiadas
- **Reduced Motion**: Respeto por prefers-reduced-motion
- **Color Contrast**: Verificación de ratios de contraste WCAG AA

## Browser Compatibility

### Soporte Mínimo
- Chrome 70+
- Firefox 65+
- Safari 12+
- Edge 79+
- iOS Safari 12+
- Android Chrome 70+

### Fallbacks
- CSS Grid → Flexbox → Float
- CSS Custom Properties → Sass variables
- Intersection Observer → Scroll events
- Web Fonts → System fonts