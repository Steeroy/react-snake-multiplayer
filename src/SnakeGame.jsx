/* eslint-disable prettier/prettier */
/* eslint-disable no-unused-vars */
import React from 'react'
import './SnakeGame.css'
import GameOver from './GameOver.jsx'

class SnakeGame extends React.Component {
  constructor(props) {
    super(props)

    this.handleKeyDown = this.handleKeyDown.bind(this)

    this.state = {
      width: 0,
      height: 0,
      blockWidth: 0,
      blockHeight: 0,
      gameLoopTimeout: 120,
      timeoutId: 0,
      startSnakeSize: 0,
      snake1: [],
      snake2: [],
      food1: {},
      food2: {},
      direction1: 'right',
      direction2: 'left',
      directionChanged1: false,
      directionChanged2: false,
      isGameOver: false,
      isMultiplayer: true,
      gameStarted: false,
      snake1Color: this.props.snakeColor || '#4CAF50',
      snake2Color: '#FF5722',
      food1Color: this.props.appleColor || '#FF9800',
      food2Color: '#E91E63',
      score1: 0,
      score2: 0,
      singleHighScore:
        Number(localStorage.getItem('snakeSingleHighScore')) || 0,
      multiHighScore: Number(localStorage.getItem('snakeMultiHighScore')) || 0,
      newHighScore: false,
    }
  }

  componentDidMount() {
    window.addEventListener('keydown', this.handleKeyDown)
  }

  initGame() {
    // Game size initialization - fixed large size for two players
    let width = 800
    let height = 600
    let blockWidth = width / 50
    let blockHeight = height / 40

    // snake initialization
    let startSnakeSize = this.props.startSnakeSize || 6

    let snake1 = []
    let snake2 = []

    if (this.state.isMultiplayer) {
      // Snake 1 (left side) - align to grid
      let Xpos1 = Math.floor(width / 4 / blockWidth) * blockWidth
      let Ypos1 = Math.floor(height / 2 / blockHeight) * blockHeight
      let snake1Head = { Xpos: Xpos1, Ypos: Ypos1 }
      snake1.push(snake1Head)
      for (let i = 1; i < startSnakeSize; i++) {
        Xpos1 -= blockWidth
        let snakePart = { Xpos: Xpos1, Ypos: Ypos1 }
        snake1.push(snakePart)
      }

      // Snake 2 (right side) - align to grid
      let Xpos2 = Math.floor((width * 3) / 4 / blockWidth) * blockWidth
      let Ypos2 = Math.floor(height / 2 / blockHeight) * blockHeight
      let snake2Head = { Xpos: Xpos2, Ypos: Ypos2 }
      snake2.push(snake2Head)
      for (let i = 1; i < startSnakeSize; i++) {
        Xpos2 += blockWidth
        let snakePart = { Xpos: Xpos2, Ypos: Ypos2 }
        snake2.push(snakePart)
      }
    } else {
      // Single player - snake in center
      let Xpos1 = Math.floor(width / 2 / blockWidth) * blockWidth
      let Ypos1 = Math.floor(height / 2 / blockHeight) * blockHeight
      let snake1Head = { Xpos: Xpos1, Ypos: Ypos1 }
      snake1.push(snake1Head)
      for (let i = 1; i < startSnakeSize; i++) {
        Xpos1 -= blockWidth
        let snakePart = { Xpos: Xpos1, Ypos: Ypos1 }
        snake1.push(snakePart)
      }
    }

    // food initialization
    let occupiedPositions = this.state.isMultiplayer
      ? [...snake1, ...snake2]
      : [...snake1]
    let food1 = this.generateFood(
      width,
      height,
      blockWidth,
      blockHeight,
      occupiedPositions
    )
    let food2 = this.state.isMultiplayer
      ? this.generateFood(width, height, blockWidth, blockHeight, [
          ...occupiedPositions,
          food1,
        ])
      : {}

    this.setState({
      width,
      height,
      blockWidth,
      blockHeight,
      startSnakeSize,
      snake1,
      snake2,
      food1,
      food2,
      gameStarted: true,
    })

    this.gameLoop()
  }

  gameLoop() {
    let timeoutId = setTimeout(() => {
      if (!this.state.isGameOver) {
        this.moveSnakes()
        this.checkCollisions()
        this.tryToEatFood()
        this.setState({ directionChanged1: false, directionChanged2: false })
      }

      this.gameLoop()
    }, this.state.gameLoopTimeout)

    this.setState({ timeoutId })
  }

  componentWillUnmount() {
    clearTimeout(this.state.timeoutId)
    window.removeEventListener('keydown', this.handleKeyDown)
  }

  resetGame() {
    clearTimeout(this.state.timeoutId)
    this.setState({
      isGameOver: false,
      gameStarted: false,
      score1: 0,
      score2: 0,
      newHighScore: false,
      timeoutId: 0,
      direction1: 'right',
      direction2: 'left',
      directionChanged1: false,
      directionChanged2: false,
      gameLoopTimeout: 120,
    })
  }

  toggleMode() {
    this.setState({
      isMultiplayer: !this.state.isMultiplayer,
      gameStarted: false,
      isGameOver: false,
      score1: 0,
      score2: 0,
    })
  }

  startGame() {
    this.initGame()
  }

  getRandomColor() {
    let hexa = '0123456789ABCDEF'
    let color = '#'
    for (let i = 0; i < 6; i++) color += hexa[Math.floor(Math.random() * 16)]
    return color
  }

  moveSnakes() {
    this.moveSnake(1)
    if (this.state.isMultiplayer) {
      this.moveSnake(2)
    }
  }

  moveSnake(playerNum) {
    let snake =
      playerNum === 1 ? [...this.state.snake1] : [...this.state.snake2]
    let direction =
      playerNum === 1 ? this.state.direction1 : this.state.direction2

    let previousPartX = snake[0].Xpos
    let previousPartY = snake[0].Ypos
    let tmpPartX = previousPartX
    let tmpPartY = previousPartY

    this.moveHead(snake, direction)

    for (let i = 1; i < snake.length; i++) {
      tmpPartX = snake[i].Xpos
      tmpPartY = snake[i].Ypos
      snake[i].Xpos = previousPartX
      snake[i].Ypos = previousPartY
      previousPartX = tmpPartX
      previousPartY = tmpPartY
    }

    if (playerNum === 1) {
      this.setState({ snake1: snake })
    } else {
      this.setState({ snake2: snake })
    }
  }

  tryToEatFood() {
    let snake1 = [...this.state.snake1]
    let snake2 = [...this.state.snake2]
    let food1 = { ...this.state.food1 }
    let food2 = { ...this.state.food2 }
    let score1 = this.state.score1
    let score2 = this.state.score2
    let gameLoopTimeout = this.state.gameLoopTimeout

    let occupiedPositions = this.state.isMultiplayer
      ? [...snake1, ...snake2]
      : [...snake1]

    // Snake 1 eating food 1
    if (snake1[0].Xpos === food1.Xpos && snake1[0].Ypos === food1.Ypos) {
      snake1.push({ Xpos: food1.Xpos, Ypos: food1.Ypos })
      food1 = this.generateFood(
        this.state.width,
        this.state.height,
        this.state.blockWidth,
        this.state.blockHeight,
        this.state.isMultiplayer ? [...snake1, ...snake2, food2] : [...snake1]
      )
      score1++
      if (gameLoopTimeout > 80) gameLoopTimeout -= 1
    }

    if (this.state.isMultiplayer) {
      // Snake 1 eating food 2
      if (snake1[0].Xpos === food2.Xpos && snake1[0].Ypos === food2.Ypos) {
        snake1.push({ Xpos: food2.Xpos, Ypos: food2.Ypos })
        food2 = this.generateFood(
          this.state.width,
          this.state.height,
          this.state.blockWidth,
          this.state.blockHeight,
          [...snake1, ...snake2, food1]
        )
        score1++
        if (gameLoopTimeout > 80) gameLoopTimeout -= 1
      }

      // Snake 2 eating food 1
      if (snake2[0].Xpos === food1.Xpos && snake2[0].Ypos === food1.Ypos) {
        snake2.push({ Xpos: food1.Xpos, Ypos: food1.Ypos })
        food1 = this.generateFood(
          this.state.width,
          this.state.height,
          this.state.blockWidth,
          this.state.blockHeight,
          [...snake1, ...snake2, food2]
        )
        score2++
        if (gameLoopTimeout > 80) gameLoopTimeout -= 1
      }

      // Snake 2 eating food 2
      if (snake2[0].Xpos === food2.Xpos && snake2[0].Ypos === food2.Ypos) {
        snake2.push({ Xpos: food2.Xpos, Ypos: food2.Ypos })
        food2 = this.generateFood(
          this.state.width,
          this.state.height,
          this.state.blockWidth,
          this.state.blockHeight,
          [...snake1, ...snake2, food1]
        )
        score2++
        if (gameLoopTimeout > 80) gameLoopTimeout -= 1
      }
    }

    // Update high score
    let currentScore = this.state.isMultiplayer ? score1 + score2 : score1
    let currentHighScore = this.state.isMultiplayer
      ? this.state.multiHighScore
      : this.state.singleHighScore
    let isNewHighScore = this.state.newHighScore

    if (currentScore > currentHighScore) {
      currentHighScore = currentScore
      if (this.state.isMultiplayer) {
        localStorage.setItem('snakeMultiHighScore', currentHighScore)
        this.setState({ multiHighScore: currentHighScore })
      } else {
        localStorage.setItem('snakeSingleHighScore', currentHighScore)
        this.setState({ singleHighScore: currentHighScore })
      }
      isNewHighScore = true
    }

    this.setState({
      snake1,
      snake2,
      food1,
      food2,
      score1,
      score2,
      gameLoopTimeout,
      newHighScore: isNewHighScore,
    })
  }

  checkCollisions() {
    let snake1 = this.state.snake1
    let snake2 = this.state.snake2
    let isGameOver = false

    // Check wall collisions and self collisions for snake1
    if (this.checkWallCollision(snake1[0]) || this.checkSelfCollision(snake1)) {
      isGameOver = true
    }

    // Check multiplayer specific collisions
    if (this.state.isMultiplayer) {
      if (
        this.checkWallCollision(snake2[0]) ||
        this.checkSelfCollision(snake2)
      ) {
        isGameOver = true
      }
      // Check snake-to-snake collisions
      if (
        this.checkSnakeCollision(snake1, snake2) ||
        this.checkSnakeCollision(snake2, snake1)
      ) {
        isGameOver = true
      }
    }

    if (isGameOver) {
      this.setState({ isGameOver: true })
    }
  }

  checkWallCollision(head) {
    return (
      head.Xpos < 0 ||
      head.Xpos >= this.state.width ||
      head.Ypos < 0 ||
      head.Ypos >= this.state.height
    )
  }

  checkSelfCollision(snake) {
    for (let i = 1; i < snake.length; i++) {
      if (snake[0].Xpos === snake[i].Xpos && snake[0].Ypos === snake[i].Ypos) {
        return true
      }
    }
    return false
  }

  checkSnakeCollision(snake1, snake2) {
    for (let i = 0; i < snake2.length; i++) {
      if (
        snake1[0].Xpos === snake2[i].Xpos &&
        snake1[0].Ypos === snake2[i].Ypos
      ) {
        return true
      }
    }
    return false
  }

  generateFood(width, height, blockWidth, blockHeight, occupiedPositions) {
    let foodXpos, foodYpos
    do {
      foodXpos = Math.floor(Math.random() * (width / blockWidth)) * blockWidth
      foodYpos =
        Math.floor(Math.random() * (height / blockHeight)) * blockHeight
    } while (
      this.isFoodOnOccupiedPosition(foodXpos, foodYpos, occupiedPositions)
    )

    return { Xpos: foodXpos, Ypos: foodYpos }
  }

  isFoodOnOccupiedPosition(foodXpos, foodYpos, occupiedPositions) {
    for (let i = 0; i < occupiedPositions.length; i++) {
      if (
        foodXpos === occupiedPositions[i].Xpos &&
        foodYpos === occupiedPositions[i].Ypos
      ) {
        return true
      }
    }
    return false
  }

  moveHead(snake, direction) {
    switch (direction) {
      case 'left':
        snake[0].Xpos -= this.state.blockWidth
        break
      case 'up':
        snake[0].Ypos -= this.state.blockHeight
        break
      case 'right':
        snake[0].Xpos += this.state.blockWidth
        break
      case 'down':
        snake[0].Ypos += this.state.blockHeight
        break
    }
  }

  handleKeyDown(event) {
    // if spacebar is pressed to run a new game
    if (this.state.isGameOver && event.keyCode === 32) {
      this.resetGame()
      return
    }

    if (!this.state.gameStarted) return

    // Player 1 controls (WASD or Arrow keys in single player)
    if (!this.state.directionChanged1) {
      if (this.state.isMultiplayer) {
        // Multiplayer: Player 1 uses WASD
        switch (event.keyCode) {
          case 65: // A
            this.goLeft(1)
            break
          case 87: // W
            this.goUp(1)
            break
          case 68: // D
            this.goRight(1)
            break
          case 83: // S
            this.goDown(1)
            break
        }
      } else {
        // Single player: Use both WASD and Arrow keys
        switch (event.keyCode) {
          case 37: // Left arrow
          case 65: // A
            this.goLeft(1)
            break
          case 38: // Up arrow
          case 87: // W
            this.goUp(1)
            break
          case 39: // Right arrow
          case 68: // D
            this.goRight(1)
            break
          case 40: // Down arrow
          case 83: // S
            this.goDown(1)
            break
        }
      }
    }

    // Player 2 controls (Arrow keys) - only in multiplayer
    if (this.state.isMultiplayer && !this.state.directionChanged2) {
      switch (event.keyCode) {
        case 37: // Left arrow
          this.goLeft(2)
          break
        case 38: // Up arrow
          this.goUp(2)
          break
        case 39: // Right arrow
          this.goRight(2)
          break
        case 40: // Down arrow
          this.goDown(2)
          break
      }
    }
  }

  goLeft(playerNum) {
    let currentDirection =
      playerNum === 1 ? this.state.direction1 : this.state.direction2
    if (currentDirection !== 'right') {
      if (playerNum === 1) {
        this.setState({ direction1: 'left', directionChanged1: true })
      } else {
        this.setState({ direction2: 'left', directionChanged2: true })
      }
    }
  }

  goUp(playerNum) {
    let currentDirection =
      playerNum === 1 ? this.state.direction1 : this.state.direction2
    if (currentDirection !== 'down') {
      if (playerNum === 1) {
        this.setState({ direction1: 'up', directionChanged1: true })
      } else {
        this.setState({ direction2: 'up', directionChanged2: true })
      }
    }
  }

  goRight(playerNum) {
    let currentDirection =
      playerNum === 1 ? this.state.direction1 : this.state.direction2
    if (currentDirection !== 'left') {
      if (playerNum === 1) {
        this.setState({ direction1: 'right', directionChanged1: true })
      } else {
        this.setState({ direction2: 'right', directionChanged2: true })
      }
    }
  }

  goDown(playerNum) {
    let currentDirection =
      playerNum === 1 ? this.state.direction1 : this.state.direction2
    if (currentDirection !== 'up') {
      if (playerNum === 1) {
        this.setState({ direction1: 'down', directionChanged1: true })
      } else {
        this.setState({ direction2: 'down', directionChanged2: true })
      }
    }
  }

  render() {
    // Game over
    if (this.state.isGameOver) {
      return (
        <GameOver
          width={this.state.width}
          height={this.state.height}
          highScore={
            this.state.isMultiplayer
              ? this.state.multiHighScore
              : this.state.singleHighScore
          }
          newHighScore={this.state.newHighScore}
          isMultiplayer={this.state.isMultiplayer}
          score1={this.state.score1}
          score2={this.state.score2}
          totalScore={this.state.score1 + this.state.score2}
        />
      )
    }

    // Mode selection screen
    if (!this.state.gameStarted) {
      return (
        <div
          id='GameBoard'
          style={{
            width: 800,
            height: 600,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            borderWidth: 16,
          }}>
          <h2>Snake Game</h2>
          <div style={{ marginBottom: '20px' }}>
            <button
              onClick={() => this.toggleMode()}
              style={{
                padding: '10px 20px',
                fontSize: '16px',
                marginRight: '10px',
                backgroundColor: this.state.isMultiplayer ? '#4CAF50' : '#ccc',
              }}>
              Multiplayer
            </button>
            <button
              onClick={() => this.toggleMode()}
              style={{
                padding: '10px 20px',
                fontSize: '16px',
                backgroundColor: !this.state.isMultiplayer ? '#4CAF50' : '#ccc',
              }}>
              Single Player
            </button>
          </div>
          <p>
            {this.state.isMultiplayer
              ? 'Player 1: WASD | Player 2: Arrow Keys'
              : 'Use WASD or Arrow Keys'}
          </p>
          <button
            onClick={() => this.startGame()}
            style={{
              padding: '15px 30px',
              fontSize: '18px',
              backgroundColor: '#2196F3',
              color: 'white',
              border: 'none',
              borderRadius: '5px',
              cursor: 'pointer',
            }}>
            Start Game
          </button>
        </div>
      )
    }

    return (
      <div
        id='GameBoard'
        style={{
          width: this.state.width,
          height: this.state.height,
          borderWidth: this.state.width / 50,
        }}>
        {this.state.snake1.map((snakePart, index) => {
          return (
            <div
              key={`snake1-${index}`}
              className='Block'
              style={{
                width: this.state.blockWidth,
                height: this.state.blockHeight,
                left: snakePart.Xpos,
                top: snakePart.Ypos,
                background: this.state.snake1Color,
              }}
            />
          )
        })}
        {this.state.isMultiplayer &&
          this.state.snake2.map((snakePart, index) => {
            return (
              <div
                key={`snake2-${index}`}
                className='Block'
                style={{
                  width: this.state.blockWidth,
                  height: this.state.blockHeight,
                  left: snakePart.Xpos,
                  top: snakePart.Ypos,
                  background: this.state.snake2Color,
                }}
              />
            )
          })}
        <div
          className='Block'
          style={{
            width: this.state.blockWidth,
            height: this.state.blockHeight,
            left: this.state.food1.Xpos,
            top: this.state.food1.Ypos,
            background: this.state.food1Color,
          }}
        />
        {this.state.isMultiplayer && this.state.food2.Xpos !== undefined && (
          <div
            className='Block'
            style={{
              width: this.state.blockWidth,
              height: this.state.blockHeight,
              left: this.state.food2.Xpos,
              top: this.state.food2.Ypos,
              background: this.state.food2Color,
            }}
          />
        )}
        <div id='Score' style={{ fontSize: this.state.width / 25 }}>
          {this.state.isMultiplayer
            ? `P1: ${this.state.score1}  P2: ${this.state.score2}  HIGH: ${this.state.multiHighScore}`
            : `SCORE: ${this.state.score1}  HIGH: ${this.state.singleHighScore}`}
        </div>
      </div>
    )
  }
}

export default SnakeGame
