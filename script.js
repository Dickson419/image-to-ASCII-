//assign the variables and get them from the html
const r = document.getElementById("r");
const g = document.getElementById("g");
const b = document.getElementById("b");

const rVal = document.getElementById("rValue");
const gVal = document.getElementById("gValue");
const bVal = document.getElementById("bValue");

//get the boxes which will change colour
const colourBox = document.getElementById("colourBox");
const grayscaleBox = document.getElementById("grayscaleBox");
const lightnessValue = document.getElementById("lightnessValue");


function update_boxes(){
    //take a string and convert to an integer
    const red = parseInt(r.value);
    const green = parseInt(g.value);
    const blue = parseInt(b.value);

    // textContent = set or read text i.e add a string to a tag/div
    rVal.textContent = red;
    gVal.textContent = green;
    bVal.textContent = blue;

    //the luminance formula
    const lightness = 0.2126 * red + 0.7152 * green + 0.0722 * blue;
    const asciiChars = "@#S%?*+;:,. ";
    const asciiOutput = document.getElementById("asciiChar");

    colourBox.style.backgroundColor = `rgb(${red}, ${green}, ${blue})`;
    grayscaleBox.style.backgroundColor = `rgb(${lightness}, ${lightness}, ${lightness})`;

    lightnessValue.textContent = lightness.toFixed(2) //to 2dp

    
    // ASCII output
    const charIndex = Math.floor((lightness / 255) * (asciiChars.length - 1));
    asciiOutput.textContent = asciiChars[charIndex];
}

r.addEventListener("input", update_boxes);
g.addEventListener('input', update_boxes);
b.addEventListener("input", update_boxes);

update_boxes();



/* ----- Code to convert an image into ascii art ----- */

const imageInput = document.getElementById("imageInput"); //where the user selects the image to upload
const canvas = document.getElementById("canvas"); //get the canvas where the image will be displayed
const ctx = canvas.getContext("2d"); //gets drawing tools - ctx is a 'paintbrush'
const asciiOutput = document.getElementById("asciiOutput"); //get the div where the image will be displayed
const asciiChar ="@#$%*+;:,. "; //ascii characters ordered from darkest to lightest

imageInput.addEventListener("change", handleImage); //when image is selected run the function

function handleImage(event){
    const img = new Image(); //new image object
    img.src = URL.createObjectURL(event.target.files[0]); //loads the image and stores as a temporary URL

    //only run the code once an image is uploaded...
    img.onload = () => {

        //scale the image
        const maxWidth = 150;
        const maxHeight = 120;
        let scale = 1; // start as 1 (100%)
        let scaleH = 1;

        //if the image is too wide shrink it proportionally
        //if image is 600px wide -> scale = maxWidth/600 = 0.25
        if (img.width > maxWidth) {
            scale = maxWidth / img.width;
        }
        if(img.height > maxHeight){
            scaleH = maxHeight / img.height;
        }

        //calculate new scaled dimensions
        const width = Math.floor(img.width * scale);
        const height = Math.floor(img.height * scaleH);

        // REAL canvas size -> resized from calculations above
        canvas.width = width;
        canvas.height = height;

        ctx.drawImage(img, 0, 0, width, height); //draw the image onto the canvas. Start at xy, 00 coords. Go to width and height


        //THIS IS WHERE THE ASCII CONVERSION OF THE PIXELS HAPPENS
        const imageData = ctx.getImageData(0, 0, width, height); //get all the pixels from the canvas
        const data = imageData.data; //this is an array holding all the pixels [r,g,b,a, r,g,b,a, r,g,b,a ...]

        let ascii = ""; //where the ascii will be built line by line

        //scan the image row by row(y) and pixel by pixel(x)
        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {

                const index = (y * width + x) * 4; //get the pixels RGBA values
                // extract the RGB values of a pixel (between 0-255)
                const r = data[index];
                const g = data[index + 1];
                const b = data[index + 2];

                //convert colour to brightness. Green matters the most, blue least. 
                const brightness = 0.2126*r + 0.7152*g + 0.0722*b; 
                /*Each pixel is a brightness value
                1. brightness / 255 -> number from 0-1
                2. multiply by the number of ASCII characters
                3. round down
                Dark pixel = index near 0 -> @
                Bright pixel = index near end -> space
                */
                const charIndex = Math.floor(
                    (brightness / 255) * (asciiChar.length - 1)
                );

                ascii += asciiChar[charIndex];
            }
            ascii += "\n"; //add char to the string
        }

        asciiOutput.textContent = ascii; //display the ascii art
    };
}
