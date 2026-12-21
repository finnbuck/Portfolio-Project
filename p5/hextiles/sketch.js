// The math behind making hexagons tessellate was based on the code on the website
// https://www.gorillasun.de/blog/a-guide-to-hexagonal-grids-in-p5js/ (accessed 21 September 2024).

function hexTile() {

  // Uncomment the section below to see the hexagonal grid in the background.

  // stroke('grey');
  // beginShape()
  // for (i = 0; i < 6; i++) {
  //   let x = 0.5 * cos(i * TAU/6)
  //   let y = 0.5 * sin(i * TAU/6)
  //   vertex(x, y);
  // }
  // endShape(CLOSE);
  // stroke('black');

  // A line is drawn between two opposing corners for each hex tile.
  let rand = int(random(3));
  line(0.5 * cos(rand * TAU/6),
       0.5 * sin(rand * TAU/6),
       0.5 * cos((rand + 3) * TAU/6),
       0.5 * sin((rand + 3) * TAU/6)
      );
}

// HEX_RADIUS is used to set the size of the hex tiles.
const HEX_RADIUS = 40;
let rows, cols;

function setup(){
  createCanvas(400, 400);
  rows = int(height/(HEX_RADIUS*(1/2.3)));
  cols = int(width/(HEX_RADIUS*1.5));
}

function draw(){
  frameRate(0.5);
  background(255);
  
  // The drawing position is transformed for each hex tile in order to form a hexagonal grid.
  let count = 0;
  for (let j = 1; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      push();
      translate(HEX_RADIUS*(i*1.5 + 0.5 + (count%2==0)*0.75), j*HEX_RADIUS/2.3);
      scale(HEX_RADIUS);
      strokeWeight(1/HEX_RADIUS);
      hexTile();
      pop();
    } 
    count ++;
  }
}

