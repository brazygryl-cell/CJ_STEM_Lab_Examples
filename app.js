"use strict";

// Adapted from the original Code Lab warm-up.
const message = document.getElementById("message");
const eventFeedback = document.getElementById("event-feedback");
const runEvent = document.getElementById("run-event");
const eventChoices = Array.from(document.querySelectorAll("[data-predict]"));
let eventPrediction = null;
function changeMessage() {
  document.getElementById("message").textContent = "You built an interaction!";
}
function setChoice(buttons, selected) {
  buttons.forEach(button => button.setAttribute("aria-pressed", String(button === selected)));
}
function feedback(element, content, kind = "") {
  element.textContent = content;
  element.className = "feedback" + (kind ? " " + kind : "");
}
eventChoices.forEach(button => {
  button.addEventListener("click", () => {
    eventPrediction = button.dataset.predict;
    setChoice(eventChoices, button);
    runEvent.disabled = false;
    message.textContent = "Ready to code!";
    feedback(eventFeedback, "Prediction saved. Press Click Me to test your reasoning.");
  });
});
runEvent.addEventListener("click", () => {
  changeMessage();
  const correct = eventPrediction === "message";
  feedback(eventFeedback, correct
    ? "Exactly! The event calls changeMessage(), which finds the paragraph by its ID and replaces its text."
    : "Notice that the button label stayed the same. getElementById(\"message\") targets the paragraph, and textContent changes its contents.",
    correct ? "good" : "learn");
});
document.getElementById("event-reset").addEventListener("click", () => {
  eventPrediction = null;
  setChoice(eventChoices, null);
  runEvent.disabled = true;
  message.textContent = "Ready to code!";
  feedback(eventFeedback, "Choose a prediction to unlock the test.");
});

// Adapted from the original Student Zone category filtering logic.
const filterButtons = Array.from(document.querySelectorAll(".filter-btn[data-filter]"));
const filterCards = Array.from(document.querySelectorAll(".showcase-card"));
filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const selectedFilter = button.dataset.filter;
    filterButtons.forEach((item) => {
      item.classList.remove("active");
      item.setAttribute("aria-pressed", "false");
    });
    button.classList.add("active");
    button.setAttribute("aria-pressed", "true");
    let count = 0;
    filterCards.forEach((card) => {
      const matches = selectedFilter === "all" || selectedFilter === card.dataset.category;
      card.classList.toggle("hide", !matches);
      if (matches) count += 1;
    });
    document.getElementById("filter-status").textContent =
      "Showing " + count + (count === 1 ? " challenge" : " challenges");
  });
});

// Original portfolio example: real breadth-first search over an unweighted graph.
const graph = {
  S: ["A", "B"],
  A: ["S", "C"],
  B: ["S", "D"],
  C: ["A", "E"],
  D: ["B", "G"],
  E: ["C", "G"],
  G: ["D", "E"]
};
const routeChoices = Array.from(document.querySelectorAll("[data-route]"));
const routeStep = document.getElementById("route-step");
const routeFeedback = document.getElementById("route-feedback");
const queueView = document.getElementById("queue");
const solutionLine = document.getElementById("solution-line");
const nodes = Array.from(document.querySelectorAll(".network-node"));
let queue, discovered, explored, predecessor, routePrediction, shortestPath, finished;

function resetRoute() {
  queue = ["S"];
  discovered = new Set(["S"]);
  explored = new Set();
  predecessor = {};
  shortestPath = [];
  finished = false;
  routePrediction = null;
  setChoice(routeChoices, null);
  routeChoices.forEach(button => { button.disabled = false; });
  routeStep.disabled = true;
  routeStep.textContent = "Explore next node";
  solutionLine.setAttribute("visibility", "hidden");
  feedback(routeFeedback, "Choose a route prediction first. Then step through the queue.");
  renderRoute();
}

function renderRoute() {
  nodes.forEach(node => {
    const id = node.dataset.node;
    node.classList.toggle("queued", queue.includes(id));
    node.classList.toggle("explored", explored.has(id));
    node.classList.toggle("route", shortestPath.includes(id));
  });
  queueView.replaceChildren();
  if (!queue.length) {
    queueView.textContent = "Empty";
  } else {
    queue.forEach(id => {
      const chip = document.createElement("span");
      chip.className = "queue-pill";
      chip.textContent = id;
      queueView.appendChild(chip);
    });
  }
  document.getElementById("route-progress").textContent =
    explored.size + (explored.size === 1 ? " node explored" : " nodes explored");
}

routeChoices.forEach(button => {
  button.addEventListener("click", () => {
    if (explored.size || finished) return;
    routePrediction = button.dataset.route;
    setChoice(routeChoices, button);
    routeStep.disabled = false;
    feedback(routeFeedback, "Prediction saved. Start at S and explore each node in first-in, first-out order.");
  });
});

function stepBFS() {
  if (!routePrediction || finished || queue.length === 0) return;
  routeChoices.forEach(button => { button.disabled = true; });
  const current = queue.shift();
  explored.add(current);
  if (current === "G") {
    let cursor = "G";
    while (cursor) {
      shortestPath.unshift(cursor);
      cursor = predecessor[cursor];
    }
    finished = true;
    routeStep.disabled = true;
    routeStep.textContent = "Search complete";
    solutionLine.setAttribute("visibility", "visible");
    const correct = routePrediction === "lower";
    const intro = correct ? "Your prediction was right! " : "Compare the result to your prediction. ";
    feedback(routeFeedback, intro + "BFS found " + shortestPath.join(" → ") + " in " + (shortestPath.length - 1) +
      " hops. It explores every shallower layer first, so the first goal reached has the fewest edges in this unweighted graph.",
      correct ? "good" : "learn");
  } else {
    const added = [];
    for (const next of graph[current]) {
      if (!discovered.has(next)) {
        discovered.add(next);
        predecessor[next] = current;
        queue.push(next);
        added.push(next);
      }
    }
    feedback(routeFeedback,
      "Explored " + current + ". " + (added.length ? "Added " + added.join(" and ") + " to the end of the queue." : "No new neighbors to add.") +
      " The next queued node is explored first.");
  }
  renderRoute();
}
routeStep.addEventListener("click", stepBFS);
document.getElementById("route-reset").addEventListener("click", resetRoute);
resetRoute();
