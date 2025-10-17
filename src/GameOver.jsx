/* eslint-disable prettier/prettier */
import React from 'react'

function GameOver(props) {
  return (
    <div
      id='GameBoard'
      style={{
        width: props.width,
        height: props.height,
        borderWidth: props.width / 50,
      }}>
      <div id='GameOver' style={{ fontSize: props.width / 15 }}>
        <div id='GameOverText'>GAME OVER</div>
        {props.isMultiplayer ? (
          <div>
            <div>
              Player 1: {props.score1} | Player 2: {props.score2}
            </div>
            <div>Total Score: {props.totalScore}</div>
            <div>
              Winner:{' '}
              {props.score1 > props.score2
                ? 'Player 1'
                : props.score2 > props.score1
                ? 'Player 2'
                : 'Tie'}
            </div>
          </div>
        ) : (
          <div>Your score: {props.score1}</div>
        )}
        <div>
          {props.newHighScore ? 'New local ' : 'Local '}high score:{' '}
          {props.highScore}
        </div>
        <div id='PressSpaceText'>Press Space to restart</div>
      </div>
    </div>
  )
}

export default GameOver
