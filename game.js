$(document).ready(function () {
  // Base symbols for 6 pairs (12 cards total)
  const CARD_SYMBOLS = ["★", "◆", "▲", "●", "■", "✦"];
  const TOTAL_PAIRS = CARD_SYMBOLS.length;
  const FLIP_DELAY_MS = 850;

  // Game state & DSA structures
  let deck = [];          // Array of card objects: { id, symbol, isRevealed, isMatched }
  let selectedCards = []; // Array holding up to 2 currently revealed card objects
  let attempts = 0;       // Number of pair comparison attempts
  let matchedPairs = 0;   // Count of matched pairs
  let isChecking = false; // Guards against selecting while cards are being evaluated

  /**
   * Builds a 12-card array containing two copies of each symbol.
   * @returns {Array<Object>}
   */
  function createDeck() {
    const pairs = [];
    for (let i = 0; i < CARD_SYMBOLS.length; i++) {
      const symbol = CARD_SYMBOLS[i];
      pairs.push({ id: i * 2, symbol: symbol, isRevealed: false, isMatched: false });
      pairs.push({ id: i * 2 + 1, symbol: symbol, isRevealed: false, isMatched: false });
    }
    return pairs;
  }

  /**
   * Unbiased Fisher-Yates shuffle algorithm on an array in place.
   * @param {Array} array
   * @returns {Array}
   */
  function fisherYatesShuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const temp = array[i];
      array[i] = array[j];
      array[j] = temp;
    }
    return array;
  }

  /**
   * Linear search (array traversal) to find a card object by its unique ID.
   * @param {Array<Object>} cards
   * @param {number} cardId
   * @returns {Object|null}
   */
  function findCardById(cards, cardId) {
    for (let i = 0; i < cards.length; i++) {
      if (cards[i].id === cardId) {
        return cards[i];
      }
    }
    return null;
  }

  /**
   * Counts how many cards in the deck are currently marked as matched using a loop.
   * @param {Array<Object>} cards
   * @returns {number}
   */
  function countMatchedPairs(cards) {
    let matchedCount = 0;
    for (let i = 0; i < cards.length; i++) {
      if (cards[i].isMatched) {
        matchedCount++;
      }
    }
    return Math.floor(matchedCount / 2);
  }

  /**
   * Updates score counters and status banner in the DOM.
   */
  function updateStats(message, alertClass = "alert-info") {
    $("#attempts-count").text(attempts);
    $("#pairs-count").text(`${matchedPairs} / ${TOTAL_PAIRS}`);

    if (message) {
      $("#status-banner")
        .removeClass("alert-info alert-success alert-warning alert-danger")
        .addClass(alertClass)
        .text(message);
    }
  }

  /**
   * Creates the 12 card elements in `#game-board` once per game.
   */
  function renderBoard() {
    const $board = $("#game-board");
    $board.empty();

    for (let i = 0; i < deck.length; i++) {
      const card = deck[i];

      const $front = $("<div></div>").addClass("card-front").text("?");
      const $back = $("<div></div>").addClass("card-back").text(card.symbol);
      const $inner = $("<div></div>").addClass("card-inner").append($front, $back);

      const $cardEl = $("<button></button>")
        .attr("type", "button")
        .attr("data-id", card.id)
        .attr("aria-label", "Face-down card")
        .addClass("memory-card")
        .append($inner);

      $board.append($cardEl);
    }

    updateBoardUI();
  }

  /**
   * Toggles card state classes without recreating DOM elements so the 180deg flip animates.
   */
  function updateBoardUI() {
    for (let i = 0; i < deck.length; i++) {
      const card = deck[i];
      const $cardEl = $(`#game-board .memory-card[data-id="${card.id}"]`);
      const isFlipped = card.isRevealed || card.isMatched;

      $cardEl
        .toggleClass("matched", card.isMatched)
        .toggleClass("revealed", card.isRevealed && !card.isMatched)
        .toggleClass("locked", isChecking || matchedPairs === TOTAL_PAIRS)
        .attr("aria-label", isFlipped ? `Card ${card.symbol}` : "Face-down card");
    }
  }

  /**
   * Evaluates the two selected cards for equality.
   */
  function evaluateSelection() {
    const [firstCard, secondCard] = selectedCards;
    attempts++;

    if (firstCard.symbol === secondCard.symbol) {
      firstCard.isMatched = true;
      secondCard.isMatched = true;
      firstCard.isRevealed = false;
      secondCard.isRevealed = false;

      matchedPairs = countMatchedPairs(deck);
      selectedCards = [];

      if (matchedPairs === TOTAL_PAIRS) {
        updateStats(
          `Victory! You matched all ${TOTAL_PAIRS} pairs in ${attempts} attempts.`,
          "alert-success"
        );
      } else {
        updateStats(
          `Match found (${firstCard.symbol})! Keep going.`,
          "alert-success"
        );
      }
      updateBoardUI();
    } else {
      isChecking = true;
      updateStats("Not a match. Cards will flip back shortly...", "alert-warning");
      updateBoardUI();

      setTimeout(function () {
        firstCard.isRevealed = false;
        secondCard.isRevealed = false;
        selectedCards = [];
        isChecking = false;

        updateStats("Try another pair.", "alert-info");
        updateBoardUI();
      }, FLIP_DELAY_MS);
    }
  }

  /**
   * Handles player clicking a card while enforcing all input guards.
   */
  $("#game-board").on("click", ".memory-card", function () {
    if (isChecking || matchedPairs === TOTAL_PAIRS) {
      return;
    }

    if (selectedCards.length >= 2) {
      return;
    }

    const cardId = Number($(this).attr("data-id"));
    const clickedCard = findCardById(deck, cardId);

    if (!clickedCard || clickedCard.isMatched || clickedCard.isRevealed) {
      return;
    }

    clickedCard.isRevealed = true;
    selectedCards.push(clickedCard);
    updateBoardUI();

    if (selectedCards.length === 2) {
      evaluateSelection();
    }
  });

  /**
   * Initializes or resets the game with a freshly shuffled deck.
   */
  function initGame() {
    deck = fisherYatesShuffle(createDeck());
    selectedCards = [];
    attempts = 0;
    matchedPairs = 0;
    isChecking = false;

    updateStats("Select two cards to find a matching pair.", "alert-info");
    renderBoard();
  }

  // Restart button handler
  $("#restart-btn").on("click", function () {
    initGame();
  });

  // Start initial game
  initGame();
});