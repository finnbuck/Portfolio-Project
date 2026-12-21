let r = 0;

function setup() {
  createCanvas(400, 400);
  stroke(255);
  angleMode(degrees);
}

function draw() {
  background(0);
  translate(5*width/7, height/9);
  rotate(90);
  fractal(150, 10, r);
  r += 0.01;
}

// The fractal function draws branching lines in a recursive manner to generate a fractal pattern.
// The rotation variable is used in this case to generate a series of different patterns.
function fractal(length, depth, rotation) {
  if (depth == 0) { return; }

  push();
  line(0, 0, length, 0);
  // Each line has 3 branches coming out of it at different angles.
  translate(length, 0);
  rotate(-120 + rotation);
  fractal(0.5 * length, depth-1, rotation);
  rotate(90 + rotation);
  fractal(0.6 * length, depth-1, rotation);
  rotate(90 + rotation);
  fractal(0.5 * length, depth-1, rotation);
  pop();
}
