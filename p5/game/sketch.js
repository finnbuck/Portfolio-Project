// This simple game makes you try to hit a target by using a 'cannon' to 
// launch a particle which flies in a parabolic manner.
// The cannon is aimed with the mouse and fired by clicking.
// If you are lucky the target will regenerate in the same place after a hit,
// allowing you to score mutliple hits with the same shot.
// The physics uses verlet integration (probably unecessarily since only gravity
// is involved), implemented using the code from the slides with some slight edits.
// ChatGPT was used for debugging some of the syntax surrounding p5 Vectors.

const forces = [];
const particles = [];
let previousMillis;
let aim, cannonBase, cannonTip;
let targetPos;
let shots = 0;
let hits = 0;

function setup() {
  createCanvas(800, 800);
  textSize(20);
  targetPos = createVector(random(80, 720), 700);
  forces.push(new ConstantForce(particles, createVector(0, 600)));
  previousMillis = millis();
}

function draw() {
  update();
  background(40);
  // The position of the mouse is continually polled.
  if (mouseY < 400) {
    aim = p5.Vector.sub(createVector(mouseX, mouseY), createVector(10, 400)).normalize();
  }
  cannonBase = createVector(10, 400);
  // The vector between the cannonSource to the cannonTip determines
  // the initial velocity.
  cannonSource = cannonBase.copy().add(aim.copy().mult(41));
  cannonTip = cannonBase.copy().add(aim.copy().mult(50));

  // Display Score
  fill('white');
  text("Shots: " + shots, 700, 60);
  text("Hits: " + hits, 700, 120);
  if (hits > 0) {
    text("Shots per hit: " + nf(shots / hits, 0, 2), 40, 60);
  } else {
    text("Shots per hit: --", 40, 60);
  }

  // Draw the target
  stroke('black');
  drawTarget(targetPos);

  // Draw the cannon
  stroke('white');
  strokeCap(SQUARE);
  strokeWeight(10);
  line(10, 400, cannonTip.x, cannonTip.y);

  // Draw the particles
  strokeWeight(1);
  fill('white');
  for (let p of particles) {
    circle(p.position.x, p.position.y, 10);
  }
}

function drawTarget(position) {
  strokeWeight(1);
  for (i = 0; i < 5; i++){
    if (i % 2 == 0) {
      fill('red');
    } else {
      fill('white');
    }
    circle(position.x, position.y, (5 - i) * 20);
  }
}

// The mouse being clicked is the only event that can occur.
function mouseClicked() {
  shots += 1;
  particles.push(new Particle(cannonTip.copy(), cannonSource.copy()));
}

function update() {
  let delta = (millis() - previousMillis) / 1000;
  for (let f of forces) { f.apply(); }
  for (let p of particles) { 
    p.update(delta);
    // Calculate whether the target has been hit.
    if (p5.Vector.dist(p.position, targetPos) < 50) {
      // Randomize the target location.
      targetPos = createVector(random(80, 720), 700);
      hits += 1;
    }
  }

  // Delete particles after they have been around for 3 seconds.
  if (particles.length > 0 && particles[0].lifetime > 3) {
    particles.shift();
  }
  previousMillis = millis();
}

class ConstantForce {
  constructor(particles, force) {
    this.particles = particles;
    this.force = force;
  }

  apply() {
    for (let p of this.particles) {
      p.addForce(this.force);
    }
  }
}

// I added the lifetime variable to this class from slides.
class Particle {
  constructor(position, pposition) {
    this.position = position.copy();  // p5.js requires you to copy the vector
    this.pposition = pposition.copy();
    this.velocity = createVector(0, 0);
    this.acceleration = createVector(0, 0);
    this.force = createVector(0, 0);
    this.lifetime = 0;
    this.mass = 1;
  }

  update(delta) {
    // acceleration = force / mass
    this.acceleration.set(this.force).div(this.mass);
    
    // velocity = position - pposition
    this.velocity.set(this.position).sub(this.pposition);
    
    // pposition = position
    this.pposition.set(this.position);
    
    // position += velocity + acceleration
    this.position.add(this.velocity);
    this.position.add(this.acceleration.mult(delta*delta));
    
    // Clear the force
    this.force.mult(0);

    // Add lifetime
    this.lifetime += delta;
  }

  addForce(force) {
    this.force.add(force);
  }
}
