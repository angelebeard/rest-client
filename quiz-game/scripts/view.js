// scripts/view.js
import Question from './components/Question.js';       // Import Question function
import HUD from './components/HUD.js';                  // Import HUD function
import Skip from './components/Skip.js';                // Import Skip function
import Leaderboard from './components/Leaderboard.js';  // Import Leaderboard function
import LeaderMenu from './components/LeaderMenu.js';    // Import LeaderMenu function

// Set HTML in the view element
const renderDOM = (html) => document.getElementById('view').innerHTML = html;

// Helper: does the current score beat any of the current top 5?
const isTop5 = (score, top5) => top5.some(item => item.score < score);

// Main Menu Scene: HUD + Leaderboard + Play button
export const StartMenu = (props) => {                    // Function for HTML view
    const { timer, score, topScores } = props;             // Destructure properties
    renderDOM(                                              // render the Scene's HTML to DOM
        `${HUD(timer, score)}
        ${Leaderboard(topScores)}
        <hr>
        <button onclick='createGame()'>Play</button>`
    );
};

// Play Scene: HUD + Question + Skip button
export const PlayScene = (props) => {                     // Function for HTML view
    const { trivia, timer, score } = props;                 // Destructure properties
    renderDOM(                                               // render the Scene's HTML to DOM
        `${HUD(timer, score)}
        ${Question(trivia)}
        ${Skip()}`
    );
};

// Gameover Scene: HUD + (LeaderMenu if top-5) + Game Over message
export const GameoverScene = (props) => {                 // Function for HTML view
    const { timer, score, topScores } = props;               // Destructure properties
    renderDOM(                                                // render the Gameover HTML to DOM
        `${HUD(timer, score)}
        ${isTop5(score, topScores) ? LeaderMenu() : ''}
        <h1>Game Over!</h1>
        <button onclick='start()'>Start Menu</button>`
    );
};
