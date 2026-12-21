// This sketch uses the verlet integration functions from slides in order
// to draw a stretchy stick figure that can be dragged across the screen
// with the mouse.

const forces = [];
const constraints = [];
const particles = [];
let previousMillis;

function setup() {
  createCanvas(400, 400);

  // The particles list is populated with particles that start out in a stick figure position.
  particles.push(new Particle(createVector(100, 50)));
  for (let i = 0; i < 5; i ++) {
    particles.push(new Particle(createVector(50 + 25 * i, 75)));
  }
  particles.push(new Particle(createVector(100, 100)));
  particles.push(new Particle(createVector(75, 125)));
  particles.push(new Particle(createVector(125, 125)));
  particles.push(new Particle(createVector(50, 150)));
  particles.push(new Particle(createVector(150, 150)));

  // Spring forces are added between particles to make a stick figure.
  forces.push(new Spring(particles[0], particles[3], 25, 100, 100));
  for (let i = 1; i < 5; i ++) {
    forces.push(new Spring(particles[i], particles[i + 1], 25, 100, 100));
  }
  forces.push(new Spring(particles[6], particles[3], 25, 100, 100));
  forces.push(new Spring(particles[7], particles[6], 35, 100, 100));
  forces.push(new Spring(particles[8], particles[6], 35, 100, 100));
  forces.push(new Spring(particles[9], particles[7], 35, 100, 100));
  forces.push(new Spring(particles[10], particles[8], 35, 100, 100));

  forces.push(new BoundingBox(particles,
    createVector(10, 10),
    createVector(width - 10, height - 10))); 

  // Drag helps the stick figure keep its shape over time.
  forces.push(new Drag(particles, 50));

  // Similarly, strongly negative attractive (read: repulsive) forces
  // keep the stick figure's limbs from getting tangled.
  for (let i = 0; i < particles.length; i++) {
    for (let j = i; j < particles.length; j++) {
	  forces.push(
    	new Attraction(particles[i], particles[j], -10000, 0.3)
      );
    }
  }
  previousMillis = millis();
}

function update() {
  let delta = (millis() - previousMillis) / 1000;
  if (mouseIsPressed) {
    // Find the closest particle
    let closest = particles[0];
    let distance = dist(mouseX, mouseY, closest.position.x, closest.position.y);
	  for (let p of particles) {
      let d = dist(mouseX, mouseY, p.position.x, p.position.y);
      if (d < distance) {
        distance = d;
        closest = p;
      }
    }
    // Apply the mouse constraint
    let m = new Mouse(closest);
    m.apply();
  }
  for (let f of forces) { f.apply(); }
  for (let p of particles) { p.update(delta); }
  previousMillis = millis();
}

function draw() {
  update();
  background(0);
  fill(255);
  stroke(0);
  // The head particle is made bigger than the joints.
  let head = true;
  for (let p of particles) {
    if (head) {
      circle(p.position.x, p.position.y, 20);
      head = false;
    } else {
      circle(p.position.x, p.position.y, 3);
    }
  }
  for (let f of forces) {
    push();
    if (f instanceof Spring) {
      strokeWeight(5);
      stroke(255);
      line(f.a.position.x, f.a.position.y, f.b.position.x, f.b.position.y);
    }
    pop();
  }
}

// Existing Classes taken from slides

class Mouse {
  constructor(particle) {
    this.particle = particle;
  }

  apply() {
    this.particle.position.set(mouseX, mouseY);
  }
}

class BoundingBox {
  constructor(particles, lower, upper) {
    this.particles = particles;
    this.lower = lower;
    this.upper = upper;
  }

  apply() {
    for (let p of this.particles) {
      p.position.x = constrain(p.position.x, this.lower.x, this.upper.x);
      p.position.y = constrain(p.position.y, this.lower.y, this.upper.y);
    }
  }
}

class Drag {
  constructor(particles, strength) {
    this.particles = particles;
    this.strength = strength;
  }

  apply() {
    for (let p of this.particles) {
      let force = p5.Vector.mult(p.velocity, -this.strength);
      p.addForce(force);
    }
  }
}

class Spring {
  constructor(a, b, length, strength, damping) {
    this.a = a;
    this.b = b;
    this.length = length;
    this.strength = strength;
    this.damping = damping;
  }

  apply() {
    let v1 = p5.Vector.sub(this.a.position, this.b.position);
    let v2 = p5.Vector.sub(this.a.velocity, this.b.velocity);
    // Add a tiny value to avoid division by zero
    let distance = v1.mag() + Number.EPSILON;
    v1.div(distance);
    let springForce = -(distance - this.length) * this.strength;
    let dampingForce = -this.damping * v1.dot(v2);
    v1.mult(springForce + dampingForce);
    this.a.addForce(v1);
    v1.mult(-1);
    this.b.addForce(v1);
  }
}

class Attraction {
  constructor(a, b, strength, minimumDistance) {
    this.a = a;
    this.b = b;
    this.strength = strength;
    this.minimumDistance = minimumDistance;
  }

  apply() {
    let delta = p5.Vector.sub(this.a.position, this.b.position);
    let distance = delta.mag() + Number.EPSILON;
    delta.div(distance);
    if (distance < this.minimumDistance) {
      distance = this.minimumDistance;
    }
    let sqdistance = distance * distance;
    delta.mult(this.strength * this.a.mass * this.b.mass / sqdistance);
    this.b.addForce(delta);
    delta.mult(-1);
    this.a.addForce(delta);
  }
}

class Particle {
  constructor(position) {
    this.position = position.copy();  // p5.js requires you to copy the vector
    this.pposition = position.copy();
    this.velocity = createVector(0, 0);
    this.acceleration = createVector(0, 0);
    this.force = createVector(0, 0);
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
  }

  addForce(force) {
    this.force.add(force);
  }
}