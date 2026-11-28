/**
   * Renders all cards in `deck` into `#game-board` with 3D front/back faces.
   */
  function renderBoard() {
    const $board = $("#game-board");
    $board.empty();

    for (let i = 0; i < deck.length; i++) {
      const card = deck[i];
      const isFlipped = card.isRevealed || card.isMatched;

      const $front = $("<div></div>").addClass("card-front").text("?");
      const $back = $("<div></div>").addClass("card-back").text(card.symbol);
      const $inner = $("<div></div>").addClass("card-inner").append($front, $back);

      const $cardEl = $("<button></button>")
        .attr("type", "button")
        .attr("data-id", card.id)
        .attr("aria-label", isFlipped ? `Card ${card.symbol}` : "Face-down card")
        .addClass("memory-card")
        .append($inner);

      if (card.isMatched) {
        $cardEl.addClass("matched");
      } else if (card.isRevealed) {
        $cardEl.addClass("revealed");
      }

      if (isChecking || matchedPairs === TOTAL_PAIRS) {
        $cardEl.addClass("locked");
      }

      $board.append($cardEl);
    }
  }
