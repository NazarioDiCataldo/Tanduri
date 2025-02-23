const marqueDiv = document.querySelector('.top-bar .marquee');
let index = 0;

setInterval(() => {
    index = (index + 1) % marqueDiv.children.length;
    marqueDiv.style.transform = `translateX(-${(index * 100)/2}%)`;
}, 2500)