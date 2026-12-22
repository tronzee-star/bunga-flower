const helloText = "Hello Precious";
const questionText = "do you like Bonnie?";
const landing = document.getElementById("landing");
const helloElement = document.getElementById("hello-text");
const questionElement = document.getElementById("question-text");
const actions = document.getElementById("landing-actions");
const yesButton = document.getElementById("yes-button");
const noButton = document.getElementById("no-button");
const homeMessage = document.getElementById("home-message");
const homeMessageText = "I knew it, here are some lillies and roses for you ml";
let hasEnteredHomepage = false;
let homeMessageTimer = null;
let activeTypingTimer = null;
let finishActiveTyping = null;

function typeText(element, text, speed) {
  return new Promise((resolve) => {
    if (activeTypingTimer !== null) {
      window.clearInterval(activeTypingTimer);
    }

    let index = 0;
    finishActiveTyping = resolve;
    activeTypingTimer = window.setInterval(() => {
      element.textContent += text[index];
      index += 1;

      if (index === text.length) {
        window.clearInterval(activeTypingTimer);
        activeTypingTimer = null;
        finishActiveTyping = null;
        resolve();
      }
    }, speed);
  });
}

function stopTyping() {
  if (activeTypingTimer !== null) {
    window.clearInterval(activeTypingTimer);
    activeTypingTimer = null;
  }

  if (finishActiveTyping !== null) {
    finishActiveTyping();
    finishActiveTyping = null;
  }
}

function speedUpFlowerReveal() {
  const flowers = document.querySelector(".flowers");

  window.requestAnimationFrame(() => {
    flowers.getAnimations({ subtree: true }).forEach((animation) => {
      const timing = animation.effect?.getTiming();

      if (timing && timing.iterations !== Infinity) {
        animation.updatePlaybackRate(1.35);
      }
    });
  });
}

async function playGreeting() {
  await typeText(helloElement, helloText, 60);
  await new Promise((resolve) => window.setTimeout(resolve, 200));
  await typeText(questionElement, questionText, 48);
  await new Promise((resolve) => window.setTimeout(resolve, 160));
  actions.classList.add("landing__actions--visible");
}

function enterHomepage() {
  if (hasEnteredHomepage) {
    return;
  }

  hasEnteredHomepage = true;
  document.body.classList.add("home");
  document.body.classList.remove("container");
  landing.classList.add("landing--leaving");
  speedUpFlowerReveal();

  homeMessageTimer = window.setTimeout(() => {
    homeMessageTimer = null;
    landing.hidden = true;
    homeMessage.classList.add("home-message--visible");
    typeText(homeMessage, homeMessageText, 55);
  }, 550);

  if (window.location.hash !== "#home") {
    window.history.pushState(null, "", "#home");
  }
}

function returnToLanding() {
  hasEnteredHomepage = false;
  stopTyping();
  window.clearTimeout(homeMessageTimer);
  homeMessageTimer = null;
  document.body.classList.remove("home");
  document.body.classList.add("container");
  landing.hidden = false;
  landing.classList.remove("landing--leaving");
  homeMessage.classList.remove("home-message--visible");
  homeMessage.textContent = "";
  helloElement.textContent = "";
  questionElement.textContent = "";
  actions.classList.remove("landing__actions--visible");
  noButton.style.position = "";
  noButton.style.left = "";
  noButton.style.top = "";
  noButtonIsDodging = false;
  playGreeting();
}

window.addEventListener("popstate", () => {
  if (window.location.hash === "#home") {
    enterHomepage();
  } else if (hasEnteredHomepage) {
    returnToLanding();
  }
});

yesButton.addEventListener("click", enterHomepage);

let noButtonIsDodging = false;

function dodgeNoButton(event) {
  if (noButtonIsDodging) {
    return;
  }

  noButtonIsDodging = true;
  const bounds = noButton.getBoundingClientRect();
  const playArea = actions.getBoundingClientRect();
  const yesBounds = yesButton.getBoundingClientRect();
  const padding = 12;
  const maxLeft = Math.max(padding, actions.clientWidth - bounds.width - padding);
  const maxTop = Math.max(padding, actions.clientHeight - bounds.height - padding);
  const yesLeft = yesBounds.left - playArea.left;
  const yesTop = yesBounds.top - playArea.top;
  const pointerX = Number.isFinite(event.clientX)
    ? event.clientX - playArea.left
    : bounds.left + bounds.width / 2 - playArea.left;
  const pointerY = Number.isFinite(event.clientY)
    ? event.clientY - playArea.top
    : bounds.top + bounds.height / 2 - playArea.top;
  const maxTravel = 180;
  const minDestinationLeft = Math.max(
    padding,
    pointerX - maxTravel - bounds.width / 2,
  );
  const maxDestinationLeft = Math.max(
    minDestinationLeft,
    Math.min(maxLeft, pointerX + maxTravel - bounds.width / 2),
  );
  const minDestinationTop = Math.max(
    padding,
    pointerY - maxTravel - bounds.height / 2,
  );
  const maxDestinationTop = Math.max(
    minDestinationTop,
    Math.min(maxTop, pointerY + maxTravel - bounds.height / 2),
  );
  let destination = {
    left: padding,
    top: Math.min(maxTop, yesTop + yesBounds.height + padding),
  };
  let greatestDistance = -1;

  for (let attempt = 0; attempt < 12; attempt += 1) {
    const left = minDestinationLeft
      + Math.random() * (maxDestinationLeft - minDestinationLeft);
    const top = minDestinationTop
      + Math.random() * (maxDestinationTop - minDestinationTop);
    const overlapsYes = left < yesLeft + yesBounds.width + padding
      && left + bounds.width + padding > yesLeft
      && top < yesTop + yesBounds.height + padding
      && top + bounds.height + padding > yesTop;

    if (overlapsYes) {
      continue;
    }

    const distance = Math.hypot(
      left + bounds.width / 2 - pointerX,
      top + bounds.height / 2 - pointerY,
    );

    if (distance > greatestDistance) {
      destination = { left, top };
      greatestDistance = distance;
    }
  }

  noButton.style.position = "absolute";
  noButton.style.left = `${destination.left}px`;
  noButton.style.top = `${destination.top}px`;
  window.setTimeout(() => {
    noButtonIsDodging = false;
  }, 500);
}

noButton.addEventListener("pointerenter", dodgeNoButton);
noButton.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  dodgeNoButton(event);
});
noButton.addEventListener("focus", dodgeNoButton);
noButton.addEventListener("click", (event) => {
  event.preventDefault();
  dodgeNoButton(event);
});

if (window.location.hash === "#home") {
  window.history.replaceState(
    null,
    "",
    `${window.location.pathname}${window.location.search}`,
  );
}

playGreeting();
