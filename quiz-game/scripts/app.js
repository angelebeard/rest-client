// scripts/app.js
import * as http from './http.js';    // Import http functions
import * as view from './view.js';    // Import view functions

// ---------------------------------------------------------------------
// REST Endpoints
// ---------------------------------------------------------------------
const GET_TRIVIA = `https://opentdb.com/api.php?amount=1&difficulty=easy`;

// TODO: Replace with your own JSONBin.io bin id (see Goal 2-0 in the lab).
// Create a free public bin at https://jsonbin.io/ containing an array like:
// [{"name":"A","score":30},{"name":"B","score":20},{"name":"C","score":10},
//  {"name":"D","score":5},{"name":"E","score":0}]
const BIN_ID = 'REPLACE_WITH_YOUR_BIN_ID';
const GET_LEADERBOARD = `https://api.jsonbin.io/v3/b/${BIN_ID}/latest`;
const PUT_LEADERBOARD = `https://api.jsonbin.io/v3/b/${BIN_ID}`;

// ---------------------------------------------------------------------
// Game State
// ---------------------------------------------------------------------
const state = {
    score: 0,
    timer: 20,
    intervalId: null,
    trivia: null,
    topScores: []
};

// ---------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------

// The Open Trivia DB HTML-encodes punctuation (e.g. &quot; &#039;).
// Decode it once here so both the displayed text AND the values used
// for answer-checking stay in sync (avoids the encoding/quote mismatch
// called out as a known issue in the lab's Concluding Notes).
const decodeHTML = (html) => {
    const txt = document.createElement('textarea');
    txt.innerHTML = html;
    return txt.value;
};

const decodeTrivia = (trivia) => {
    trivia.question = decodeHTML(trivia.question);
    trivia.category = decodeHTML(trivia.category);
    trivia.correct_answer = decodeHTML(trivia.correct_answer);
    trivia.incorrect_answers = trivia.incorrect_answers.map(decodeHTML);
    return trivia;
};

// ---------------------------------------------------------------------
// PLAY - fetch a trivia question & render the Play Scene
// ---------------------------------------------------------------------
window.playGame = async () => {                          // PLAY function
    const json = await http.sendGETRequest(GET_TRIVIA);    // GET Request for trivia data
    [state.trivia] = json.results;                          // Destructure trivia data from array
    decodeTrivia(state.trivia);                              // clean up HTML-encoded text
    view.PlayScene(state);                                    // Pass trivia data to view
};

// ---------------------------------------------------------------------
// COUNTDOWN - runs every second; ends the round when time expires
// ---------------------------------------------------------------------
const countdown = () => {                                 // COUNTDOWN function
    if (state.timer > 0) {                                   // when time remains
        state.timer--;                                          // decrement timer
        view.PlayScene(state);                                  // view render play scene
    } else {                                                  // when timer is 0
        clearInterval(state.intervalId);                        // stop countdown interval
        view.GameoverScene(state);                               // show gameover view
    }
};

// ---------------------------------------------------------------------
// CREATE - starts a fresh round: timer interval + first question
// ---------------------------------------------------------------------
window.createGame = () => {                               // CREATE function
    state.intervalId = setInterval(countdown, 1000);        // set interval id
    playGame();                                               // call PLAY function
};

// ---------------------------------------------------------------------
// CHECK ANSWER - called by answer buttons rendered in Question/Options
// ---------------------------------------------------------------------
window.checkAnswer = (attempt) => {                       // CHECK_ANSWER function
    const answer = state.trivia.correct_answer;              // Dereference answer
    if (attempt == answer) {                                  // When Attempt is correct
        state.score += state.timer;                              // Add to Score based on time
        state.timer += 10;                                        // Add 10 bonus seconds
        playGame();                                               // Play Next Round of Trivia
    } else {                                                  // When Attempt is incorrect
        clearInterval(state.intervalId);                         // stop countdown interval
        view.GameoverScene(state);                                // show gameover view
    }
};

// ---------------------------------------------------------------------
// LEADERBOARD - fetch current top 5, merge in new score, keep best 5
// ---------------------------------------------------------------------
const getTop5 = async (newScore) => {
    let top5 = [];
    try {
        const leaderboardJSON = await http.sendGETRequest(GET_LEADERBOARD);
        top5 = leaderboardJSON.record || [];
    } catch (err) {
        console.warn('Could not fetch leaderboard, starting fresh.', err);
    }
    top5.push(newScore);
    top5.sort((a, b) => b.score - a.score);
    top5.pop();
    return top5;
};

// Called by the LeaderMenu's Submit button
window.updateLeaderboard = async () => {
    const name = document.getElementById('name').value;
    const currentScore = { name: name, score: state.score };
    const top5 = await getTop5(currentScore);
    await http.sendPUTRequest(PUT_LEADERBOARD, top5);
    start();
};

// ---------------------------------------------------------------------
// START - launch/return to the Main Menu, refreshing the leaderboard
// ---------------------------------------------------------------------
window.start = async () => {                              // START function
    try {
        const leaderboardJSON = await http.sendGETRequest(GET_LEADERBOARD); // Fetch LeaderBoard
        state.topScores = leaderboardJSON.record || [];        // data in record prop
    } catch (err) {
        console.warn('Could not fetch leaderboard. Have you set your BIN_ID?', err);
        state.topScores = [];
    }
    state.score = 0;                                          // reset score
    state.timer = 20;                                          // reset timer
    view.StartMenu(state);                                       // render Start Menu
};

window.addEventListener('load', start);                    // When window loads execute start
