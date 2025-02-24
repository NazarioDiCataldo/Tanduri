function runSlider(active, leftTransform, width_item, foodSlider, arrayPiattiThumb) {
   arrayPiattiThumb.forEach(elem => elem.classList.remove('active'));
   arrayPiattiThumb[active].classList.add('active');
   switch (true) {
    case (window.innerWidth >= 1200):
        leftTransform = -((width_item + (6.1 * 18)) * active);
        break;
    case (window.innerWidth >= 992):
        leftTransform = -((width_item + (4.1 * 18)) * active);
        break;
    case (window.innerWidth >= 768):
        leftTransform = -((width_item + (4.6 * 18)) * active);
        break;
    case (window.innerWidth >= 481):
        leftTransform = -((width_item + (4.1 * 18)) * active);
        break;
    default:
        leftTransform = -((width_item + (2.1 * 18)) * active);
    }
    foodSlider.style.transform = `translateX(${leftTransform}px)`;
}

function creaPiattoGrande(i) {
    let divTag = document.createElement('div');
    divTag.classList = 'slide';
    divTag.setAttribute('draggable','false')

    let imgDiv = document.createElement('div');
    imgDiv.classList = 'imgDiv';
    divTag.append(imgDiv);

    let imgTag = document.createElement('img');
    imgTag.src = piatti[i].foto;
    imgTag.alt = piatti[i].nome;
    imgDiv.append(imgTag);

    let titleDiv = document.createElement('div');
    titleDiv.style.display = 'flex';
    titleDiv.style.gap = '0.5rem';
    titleDiv.classList = 'titleDiv';
    divTag.append(titleDiv);

    let title = document.createElement('p');
    title.classList = 'fs-4 text-primary text-center mb-0';
    title.textContent = piatti[i].nome;
    titleDiv.append(title);

    let spicySvg = document.createElement('img');
    spicySvg.src = 'img/spicy.svg';
    spicySvg.classList = 'ratio-1x1'
    piatti[i].piccante == 'si' ? titleDiv.append(spicySvg) : null;

    pTag = document.createElement('p');
    pTag.classList = 'fw-medium text-center text-extra-large mb-0';
    pTag.textContent = piatti[i].prezzo;
    divTag.append(pTag);

    let btnTag = document.createElement('button')
    btnTag.type = 'button';
    btnTag.classList = 'btn btn-link bi bi-plus';
    btnTag.textContent = `Aggiungi all'ordine`;
    divTag.append(btnTag);

    return divTag;
}

function creaPiattoPiccolo(i) {
    let divTag = document.createElement('div');
    divTag.setAttribute('data-index', (i / 4));
    divTag.classList = i == 0 ? 'control active' : 'control';

    let imgTag = document.createElement('img');
    imgTag.src = piatti[i].foto;
    imgTag.alt = piatti[i].nome;
    divTag.append(imgTag);

    return divTag;
}

function main() {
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

    /* Creare lo slider con i piatti più amati da mettere nella hero */
    const foodSlider = document.querySelector('.hero .wrapper .food-slider');
    const foodControls = document.querySelector('.hero .wrapper .food-controls');

    /*Ci creaimo dinamicamente i piatti*/
    for(let i = 0; i < 13; i = i + 4) {
        foodSlider.append(creaPiattoGrande(i));
        foodControls.append(creaPiattoPiccolo(i));
    }

    /*Slider piatti*/
    const slider = document.querySelector('.slider-wrapper');
    const prev = document.querySelector('#prev');
    const next = document.querySelector('#next');
    const arrayPiatti = document.querySelectorAll('.slider-wrapper .slide');
    const arrayPiattiThumb = document.querySelectorAll('.slider-wrapper .control');
    const count = arrayPiatti.length;
    let active = 0;
    let leftTransform = 0;
    let width_item = arrayPiatti[active].offsetWidth;
    
    next.onclick = () => {
        active = active >= count - 1 ? 0 : active + 1;
        runSlider(active, leftTransform, width_item, foodSlider, arrayPiattiThumb);
    }

    prev.onclick = () => {
        active = active <= 0 ? count - 1 : active - 1;
        runSlider(active, leftTransform, width_item, foodSlider, arrayPiattiThumb);
    }

    arrayPiattiThumb.forEach(elem => {
        elem.addEventListener('click', () => {
            active = parseInt(elem.getAttribute('data-index'));
            runSlider(active, leftTransform, width_item, foodSlider, arrayPiattiThumb);
        }) 
    });

}

document.addEventListener('DOMContentLoaded', main);