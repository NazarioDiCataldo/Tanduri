/* Testo per la topbar da mobile */
const marqueDiv = document.querySelector('.top-bar .marquee');
let index = 0;

setInterval(() => {
    index = (index + 1) % marqueDiv.children.length;
    marqueDiv.style.transform = `translateX(-${(index * 100)/2}%)`;
}, 2500)

/*Header che si toglie e ricompare con lo scroll*/
let lastScroll = window.scrollY;
const headerDiv = document.querySelector('.header');

window.addEventListener('scroll', () => {
    if(window.scrollY > window.innerHeight) {
        if(window.scrollY > lastScroll) {
            headerDiv.style.transform = 'translateY(-100%)';
        } else {
            headerDiv.style.transform = 'translateY(0%)';
        }
    }
    lastScroll = window.scrollY;
});