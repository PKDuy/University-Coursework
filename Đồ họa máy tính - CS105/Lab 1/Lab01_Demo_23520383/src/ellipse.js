var canvas = document.getElementById("canvas");
var context = canvas.getContext("2d");
var width = 800, height = 600;
var bgRgba = [255, 184, 224, 255], pointRgba = [0, 0, 255, 255], lineRgba = [0, 0, 0, 255], vlineRgba = [255, 0, 0, 255];
canvas.setAttribute("width", width); canvas.setAttribute("height", height);

function Painter(context, width, height) {
    this.context = context; this.imageData = context.createImageData(width, height);
    this.points = []; this.now = [-1, -1]; this.width = width; this.height = height;
    
    this.getPixelIndex = function(x, y) {
        if (x < 0 || y < 0 || x >= this.width || y >= this.height) return -1;
        return (x + y * width) << 2;
    }
    this.setPixel = function(x, y, rgba) {
        var pIndex = this.getPixelIndex(x, y);
        if (pIndex == -1) return;
        for (var i = 0; i < 4; i++) this.imageData.data[pIndex + i] = rgba[i];
    }
    this.drawPoint = function(p, rgba){
        for (var i = -1; i <= 1; i++) for (var j = -1; j <= 1; j++) this.setPixel(p[0] + i, p[1] + j, rgba);
    }
    this.drawLine = function(p0, p1, rgba) {
        var xc = p0[0], yc = p0[1];
        var a = Math.abs(p1[0] - xc), b = Math.abs(p1[1] - yc);
        if (a === 0 || b === 0) return;
        var x = 0, y = b, a2 = a * a, b2 = b * b;
        var draw4 = (x, y) => {
            this.setPixel(xc + x, yc + y, rgba); this.setPixel(xc - x, yc + y, rgba);
            this.setPixel(xc + x, yc - y, rgba); this.setPixel(xc - x, yc - y, rgba);
        };
        var f = Math.round(b2 - (a2 * b) + (0.25 * a2));
        var dx = 2 * b2 * x, dy = 2 * a2 * y;
        while (dx < dy) {
            draw4(x, y); x++; dx += 2 * b2;
            if (f < 0) f += dx + b2; else { y--; dy -= 2 * a2; f += dx - dy + b2; }
        }
        var f2 = Math.round(b2 * (x + 0.5)**2 + a2 * (y - 1)**2 - a2 * b2);
        while (y >= 0) {
            draw4(x, y); y--; dy -= 2 * a2;
            if (f2 > 0) f2 += a2 - dy; else { x++; dx += 2 * b2; f2 += dx - dy + a2; }
        }
    }
    this.drawBkg = function(rgba) {
        for (var i = 0; i < this.width; i++) for (var j = 0; j < this.height; j++) this.setPixel(i, j, rgba);
    }   
    this.clear = function() {
        this.points.length = 0; this.drawBkg(bgRgba); this.context.putImageData(this.imageData, 0, 0);
    }
    this.addPoint = function(p) { this.points.push(p); }
    this.draw = function(p) {
        var n = this.points.length; this.drawBkg(bgRgba);
        for (var i = 0; i < n; i++) this.drawPoint(this.points[i], pointRgba);
        for (var i = 0; i < n - 1; i++) this.drawLine(this.points[i], this.points[i + 1], lineRgba);
        if (n > 0 && (this.points[n - 1][0] != p[0] || this.points[n - 1][1] != p[1])) this.drawLine(this.points[n - 1], p, vlineRgba);
        this.context.putImageData(this.imageData, 0, 0);
    }
    this.clear(); this.draw();
}

var state = 0; var clickPos = [-1, -1]; var painter = new Painter(context, width, height);
var getPosOnCanvas = function(x, y) {
    var bbox = canvas.getBoundingClientRect();
    return [Math.floor(x - bbox.left * (canvas.width / bbox.width) + 0.5), Math.floor(y - bbox.top * (canvas.height / bbox.height) + 0.5)];
}
var doMouseMove = function(e) { if (state == 0 || state == 2) return; painter.draw(getPosOnCanvas(e.clientX, e.clientY)); }
var doMouseDown = function(e) {
    if (state == 2 || e.button != 0) return;
    var p = getPosOnCanvas(e.clientX, e.clientY); painter.addPoint(p); painter.draw(p);
    if (state == 0) state = 1;
}
var doKeyDown = function(e) {
    if (state == 2) return;
    var keyId = e.keyCode ? e.keyCode : e.which;
    if (keyId == 27 && state == 1) { state = 2; painter.draw(painter.points[painter.points.length - 1]); }
}
var doReset = function() { if (state == 0) return; state = 0; painter.clear(); }
canvas.addEventListener("mousedown", doMouseDown, false); canvas.addEventListener("mousemove", doMouseMove, false);
window.addEventListener("keydown", doKeyDown, false); document.getElementById("reset").addEventListener("click", doReset, false);