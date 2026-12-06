# AR Business Card

I like building things that work well and are well designed, and I wanted my business card to be one of them. It's also a nice thing to hand out at networking events! :)

<img src="mockup-card.png" alt="My business card, front and back" width="650">

The back of my business card has an AR marker with a QR code inside it. Scanning the QR code opens a web page, and pointing your camera at the card brings up five AR cards floating above it: a greeting in the middle, with my LinkedIn, GitHub, CV and website around it. Tap any of them to open the link.

<img src="mockup-ar.png" alt="The AR cards floating above the marker" width="650">

## Try it without the card

Scan the marker below with your phone camera. Once the page loads, keep the camera pointed at the marker and the cards will appear. You can look around while keeping the marker in view, and tap on each card.

<img src="marker.png" alt="AR marker with QR code" width="250">

## How it works

* AR.js tracks a custom pattern marker, with the QR code inside its border.
* A-Frame anchors the cards to the marker and handles taps.
* The cards are drawn on a canvas in the browser.
* It's a static web page, so it simply runs in any phone browser.
