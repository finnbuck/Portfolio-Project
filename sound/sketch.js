// This sketch improves on a previous sketch by adding sound.
// It makes use of the fact that 840 is divided by all positive 
// integers lower than 8 in order to ensure that the notes are played 
// at the correct times.

let running = false;

let osc, env;
let attackTime = 0.01; // time in seconds
let attackLevel = 0.5; // amplitude 0..1
let decayTime = 1.2;   // time in seconds
let decayLevel = 0.4;  // amplitude 0..1 

function setup() {
  createCanvas(900, 900);
  background(0);
  stroke(255);
  fill(255);
  textAlign(CENTER);
  textSize(20);

  osc = new p5.Oscillator("sine");
  env = new p5.Envelope(attackTime, attackLevel, decayTime, decayLevel);
}

let t = 0;

function draw() {
  background(0, 20);
  strokeWeight(1);
  text("Click to Start", 450, 50);
  strokeWeight(10);

  // A perfect loop is ensured by the fact that the speed of each point is a multiple of the speed of the 1st.
  // Therefore, in the time it takes for the 1st point to have returned to its starting position, the 2nd point will have
  // made the same journey twice, the 3rd point will have made it three times and so on.
  // Once one whole cycle is complete, everything begins again seemlessly.
  for (i = 1; i < 8; i++) {
    // The if statement determines the direction in which the point is currently moving.
    if (int((t * i)/840) % 2 == 0) {
      point((30 + ((t * i) % 840)), 100 * (i + 1));
    } else {
      point((870 - ((t * i) % 840)), 100 * (i + 1));
    }
  }

  // The midi frequencies were chosen based on a pentatonic scale in order to produce a pleasing melody.
  if (t % 120 == 0) {
    osc.freq(midiToFreq(67), 0.01);
    env.play(osc);
  }
  if (t % 140 == 0) {
    osc.freq(midiToFreq(79), 0.01);
    env.play(osc);
  }
  if (t % 168 == 0) {
    osc.freq(midiToFreq(70), 0.01);
    env.play(osc);
  }
  if (t % 210 == 0) {
    osc.freq(midiToFreq(74), 0.01);
    env.play(osc);
  }
  if (t % 280 == 0) {
    osc.freq(midiToFreq(75), 0.01);
    env.play(osc);
  }
  if (t % 420 == 0) {
    osc.freq(midiToFreq(79), 0.01);
    env.play(osc);
  }
  if (t % 840 == 0) {
    osc.freq(midiToFreq(62), 0.01);
    env.play(osc);
  }

  if (t < 1680 && running) {
    t ++;
  } else {
    t = 0;
  }
}

// Clicking the mouse starts the sound system.
// The sketch worked on the firefox and chromium browsers.
function mouseReleased() {
  if (!running) {
    running = true;
    osc.start();
  }
}
