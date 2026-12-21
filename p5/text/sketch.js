let state;
let startMillis;
let t;
let lato;
let points;
let bounds;
let s = 400;
let entropy = 0.1;

// This sketch uses a state machine to organize the 3 main phases of the animation.
const State = {
  START: Symbol("START"),
  DROP: Symbol("DROP"),
  DISPERSE: Symbol("DISPERSE"),
  FADE: Symbol("FADE"),
};

const dropDuration = 1000;
const disperseDuration = 10000;
const fadeDuration = 3000;

function setState(newState) {
  state = newState;
  startMillis = millis();
}

function update() {
  if (state == State.START) {
    setState(State.DROP);
  } else if (state == State.DROP) {
    if (t > dropDuration) {
      setState(State.DISPERSE);
    }
  } else if (state == State.DISPERSE) {
    if (t > disperseDuration) {
      setState(State.FADE)
    }
  } else if (state == State.FADE) {
    if (t > fadeDuration) {
      initialisePoints();
      entropy = 0.1;
      stroke(255);
      setState(State.DROP)
    }
  }
  t = millis() - startMillis;
}

// The lato-regular font is a very orderly font which contrasts nicely with the chaos that it dissolves into.
// It was found on https://filesamples.com/formats/woff
function preload() {
  lato = loadFont('./Lato-Regular.woff');
}

// textToPoints gives us the coordinates of the points along the edges of the letters.
function initialisePoints() {
  points = lato.textToPoints('entropy', s/8, s/2, s/5, { sampleFactor:  150/s });
  points = points.map(({x, y, alpha}) => ({
    x:(x),
    y:(y),
    alpha:(alpha)
  }));
}

// Quadratic Easing Function by Robert Penner
// https://creative-programming.netlify.app/assets/js/easing.js
class Quad {
  static easeIn(t, d) {
    if (t <= 0) return 0;
    if (t >= d) return 1;
    t = t/d;
    return t*t;
  }
  
  static easeOut(t, d) {
    if (t <= 0) return 0;
    if (t >= d) return 1;
    t = t/d;
    return (2*t) - (t*t);
  }
}

function setup() {
  createCanvas(s, s);
  background(0);
  stroke(255);
  strokeWeight(3);
  setState(State.START);
  initialisePoints();
}

function draw() {
  update();
  background(0);
  if (state == State.DROP) {
    let h = s/2 * (1 - Quad.easeOut(t, dropDuration));
    for (let p of points) {
      point(p.x, p.y + h);
    }
  } else if (state == State.DISPERSE) {
    for (let p of points) {
      point(p.x, p.y);
      p.y += random(-1, 1) * entropy;
      p.x += random(-1, 1) * entropy;
    }
    entropy *= 1.01;
  } else if (state == State.FADE) {
    stroke(255 * (1 - Quad.easeIn(t, fadeDuration)));
    for (let p of points) {
      point(p.x, p.y);
      p.y += random(-1, 1) * entropy;
      p.x += random(-1, 1) * entropy;
    }
    // The exponential growth of the entropy variable ensures that the chaotic variations are small at first,
    // but then grow to make the text unrecognisable. 
    entropy *= 1.01;
  }
}
