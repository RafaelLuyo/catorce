# San Valentín News - Refactored

Una experiencia interactiva romántica para hacer una propuesta especial de San Valentín, ahora con código modular y optimizado.

## 🚀 Características

- **Código Desacoplado**: HTML, CSS y JavaScript separados en archivos modulares
- **Animaciones Optimizadas**: Usando solo `transform` y `opacity` para máximo rendimiento
- **Responsive Design**: Funciona perfectamente en móvil, tablet y desktop
- **Botón Esquivo Mejorado**: 12+ frases divertidas con lógica anti-bugs
- **Accesibilidad**: Soporte para lectores de pantalla y navegación por teclado
- **Performance**: Carga optimizada y limpieza automática de DOM

## 📁 Estructura del Proyecto

```
san-valentin/
├── index.html                 # HTML limpio y semántico
├── assets/
│   ├── css/
│   │   ├── main.css          # Estilos principales
│   │   ├── animations.css    # Animaciones optimizadas
│   │   └── responsive.css    # Media queries y responsive
│   └── js/
│       ├── main.js          # Lógica principal y clases
│       ├── animations.js    # Controladores de animación
│       └── utils.js         # Utilidades y helpers
└── README.md
```

## 🎯 Componentes Principales

### EnvelopeController
Maneja la animación de apertura del sobre inicial con efectos de corazones flotantes.

### EvasiveButtonController
Controla el comportamiento del botón esquivo con:
- 12 frases divertidas diferentes
- Lógica anti-repetición consecutiva
- Frases progresivamente más persuasivas
- Soporte completo para dispositivos táctiles

### AnimationManager
Coordina todas las animaciones usando `requestAnimationFrame` para máximo rendimiento.

### ResponsiveManager
Maneja adaptaciones responsive y cambios de viewport en tiempo real.

### ModalController
Controla modales con efectos de celebración y confetti de corazones.

## 🎨 Mejoras Implementadas

### Performance
- Animaciones usando solo `transform` y `opacity`
- Hardware acceleration con `translateZ(0)`
- Limpieza automática de elementos DOM
- Debouncing en eventos de resize

### Responsive
- Diseño Mobile First
- Touch targets mínimos de 44px
- Adaptación automática de animaciones
- Soporte para cambios de orientación

### Accesibilidad
- HTML semántico con roles ARIA
- Soporte para lectores de pantalla
- Navegación por teclado
- Respeto por `prefers-reduced-motion`

### UX Mejorada
- Botón esquivo sin bugs
- Frases más variadas y divertidas
- Transiciones suaves
- Feedback visual mejorado

## 🚀 Uso

1. Abre `index.html` en tu navegador
2. Haz clic en "Ábreme" para abrir el sobre
3. Disfruta de la experiencia interactiva
4. Intenta hacer clic en el botón esquivo (¡buena suerte!)
5. Acepta la propuesta para ver la celebración

## 🛠️ Desarrollo

### Requisitos
- Navegador moderno (Chrome 70+, Firefox 65+, Safari 12+, Edge 79+)
- No requiere servidor web (funciona con `file://`)

### Testing
El proyecto incluye property-based testing para garantizar:
- Animaciones dentro de límites de pantalla
- Botón esquivo siempre accesible
- Consistencia tipográfica
- Responsive behavior correcto

## 📱 Compatibilidad

- ✅ Chrome 70+
- ✅ Firefox 65+
- ✅ Safari 12+
- ✅ Edge 79+
- ✅ iOS Safari 12+
- ✅ Android Chrome 70+

## 🎉 Características del Botón Esquivo

- **12+ frases divertidas** incluyendo "No me alcanzas 😏" y "Casi me alcanzas 😅"
- **Lógica anti-repetición** para evitar frases consecutivas iguales
- **Escalación progresiva** con frases más persuasivas después de 5 intentos
- **Frases especiales** después de 10 intentos
- **Soporte táctil completo** para móviles y tablets
- **Posicionamiento inteligente** que evita salirse de pantalla

## 💝 Personalización

Para personalizar la experiencia:

1. **Fotos**: Reemplaza los placeholders en las secciones de galería
2. **Frases**: Modifica los arrays `phrases` y `persuasivePhrases` en `main.js`
3. **Colores**: Ajusta las variables CSS en `main.css`
4. **Animaciones**: Modifica los keyframes en `animations.css`

## 🐛 Solución de Problemas

### El botón esquivo no se mueve
- Verifica que JavaScript esté habilitado
- Comprueba la consola del navegador por errores

### Animaciones lentas
- El sistema detecta automáticamente dispositivos lentos
- Las animaciones se reducen en `prefers-reduced-motion`

### Problemas responsive
- El ResponsiveManager se encarga automáticamente
- Refresca la página si hay problemas tras rotar el dispositivo

---

💕 Hecho con amor para San Valentín 💕