// nPoints is where you can increase the number of points in each curve.
let nPoints = 32;
let pointList = [];

function setup() {
  createCanvas(500, 500);
  strokeWeight(1.5);
  noFill();
  frameRate(1);
}

function draw() {
  background(255, 180);

  // The points list contains all the points that the curve must pass through
  let start = [random(50, 450), random(50, 450)];
  pointList = start;
  for (i = 0; i < nPoints - 2; i++) {
    pointList.push(random(50, 450))
    pointList.push(random(50, 450))
  }

  // The last point in pointList must be equal to the second point 
  // and the penultimate point must be equal to the first.
  pointList = pointList.concat(start);
  pointList.push(pointList[2])
  pointList.push(pointList[3])
  for (i = 0; i < 2; i ++) {
    pointList.unshift(pointList[2 * nPoints - 3])
  }

  // Catmul-Rom splines are generated from the points list.
  for (i = 0; i < 2 * nPoints - 2; i += 2) {
    print(pointList.slice(i, i + 8))
    curve(...pointList.slice(i, i + 8));
  }
}
