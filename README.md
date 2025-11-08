# Asteroids Game

A classic arcade-style Asteroids game built with vanilla JavaScript and HTML5 Canvas. Navigate your spaceship, destroy asteroids, and survive as long as possible!

![Game Screenshot](https://via.placeholder.com/800x600/000000/FFFFFF?text=Asteroids+Game)

## 🎮 Gameplay

Control your triangular spaceship in a field of floating asteroids. Shoot the asteroids to break them into smaller pieces and earn points. Avoid collisions with asteroids or you'll lose a life!

### Features

- **Classic Asteroids Gameplay**: Rotate, thrust, and shoot your way through asteroid fields
- **Progressive Difficulty**: Each level adds more asteroids for increased challenge
- **Lives System**: Start with 3 lives, respawn with temporary invulnerability after being hit
- **Score System**: Earn points for destroying asteroids (100pts for large, 50pts for medium, 20pts for small)
- **Visual Effects**: Animated thrust flames, explosion particles, and invulnerability blinking
- **Screen Wrapping**: Objects that go off-screen reappear on the opposite side
- **Pause Functionality**: Pause the game anytime with the P key

## 🚀 How to Play

### Controls

- **Arrow Keys**: Left/Right to rotate the ship, Up to thrust forward
- **Spacebar**: Shoot bullets
- **P**: Pause/Unpause the game

### Objective

- Destroy all asteroids on screen to advance to the next level
- Survive as long as possible and achieve the highest score
- Each level adds more asteroids for increased difficulty

## 🛠️ Installation & Running

### Method 1: Direct File Opening

1. Download or clone this repository
2. Open `index.html` in your web browser
3. Start playing immediately!

### Method 2: Local Server (Recommended)

For the best experience, serve the files using a local web server:

```bash
# Using Python 3
python -m http.server 8000

# Using Node.js (if you have http-server installed)
npx http-server

# Using PHP
php -S localhost:8000
```

Then open `http://localhost:8000` in your browser.

## 📁 Project Structure

```
asteroid/
├── index.html    # Main HTML file with embedded CSS
└── game.js       # Complete game logic and classes
```

## 🏗️ Technical Details

### Technologies Used

- **HTML5 Canvas**: For rendering the game graphics
- **Vanilla JavaScript**: ES6 classes and modern JavaScript features
- **CSS**: For styling the UI elements

### Game Architecture

#### Core Classes

- **Ship**: Player-controlled spaceship with rotation, thrust, and shooting
- **Bullet**: Projectiles fired by the ship
- **Asteroid**: Destructible space rocks that break into smaller pieces
- **Particle**: Visual effects for explosions

#### Game Systems

- **Collision Detection**: Circle-based collision system
- **Game Loop**: 60 FPS animation using `requestAnimationFrame`
- **Input Handling**: Keyboard event listeners for controls
- **State Management**: Game state tracking (score, lives, level, etc.)

### Performance

- Optimized rendering with efficient canvas operations
- Object pooling for bullets and particles
- Minimal DOM manipulation for UI updates

## 🎨 Customization"~

The game is easily customizable. Here are some things you can modify:

### Game Settings

- Change canvas size in `index.html`
- Adjust ship speed, bullet speed, or asteroid count in `game.js`
- Modify scoring system in the `Asteroid.getPoints()` method

### Visual Styling

- Update colors in the CSS section of `index.html`
- Modify ship appearance in the `Ship.draw()` method
- Change asteroid shapes in the `Asteroid` constructor

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🤝 Contributing

Feel free to submit issues and enhancement requests!

## 🎯 Future Enhancements

Potential features for future versions:

- Sound effects and background music
- High score persistence with localStorage
- Power-ups and special weapons
- Multiple ship types
- UFO enemies
- Mobile touch controls

---

**Enjoy playing Asteroids! 🚀**
