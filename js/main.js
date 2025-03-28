function createMarquee() {
    /* Testo per la topbar da mobile */
    const marqueDiv = document.querySelector('.top-bar .marquee');
    let index = 0;
    
    /* Effetto di translate su mobile */
    setInterval(() => {
        index = (index + 1) % marqueDiv.children.length;
        marqueDiv.style.transform = `translateX(-${(index * 100)/2}%)`;
    }, 2500)
    
    /*Header che si toglie e ricompare con lo scroll*/
    let lastScroll = window.scrollY;
    const headerDiv = document.querySelector('.header');
}

/*Se l'utente scroll verso il basso di tot, l'header scompare*/
function headerTransform(height) {
    let lastScroll = 0;
    const headerDiv = document.querySelector('.header');
    window.addEventListener('scroll', () => {
        if(window.scrollY > height) {
            if(window.scrollY > lastScroll) {
                headerDiv.style.transform = 'translateY(-100%)';
            } else {
                headerDiv.style.transform = 'translateY(0%)';
            }
        }
        lastScroll = window.scrollY;
    });
}

/*Se l'utente è loggato vedrà il dropdown del logout, altrimenti il dropdown con accedi/registrati */
function headerDropdown(data) {
    let toggleDropdown = document.querySelector('.header .bi-person span'); //[0] Offcanvas (Mobile), [1] Desktop 
    let dropdownLogged = document.querySelectorAll('.dropdown-menu .logged');
    let dropdownDefault = document.querySelectorAll('.dropdown-menu .default');

    if(data.getLogged()) {
        if(window.innerWidth >= 992) {
            toggleDropdown.textContent = `Ciao, ${data.getLogged().name.split(' ').shift()}`; /*Si prende il primo nome*/
        }
        dropdownLogged.forEach(elem => elem.style.display = 'block');
        dropdownDefault.forEach(elem => elem.style.display = 'none');
    } else {
        if(window.innerWidth >= 992) {
            toggleDropdown.textContent = ``;
        }
        dropdownLogged.forEach(elem => elem.style.display = 'none');
        dropdownDefault.forEach(elem => elem.style.display = 'block');
    }
}

/*Mostra, qualora ci fossero, il numero di elementi del carrello*/
function badgeCounter(ordersList) {
    const cartIcon = document.querySelectorAll('.bi-basket3');
    cartIcon.forEach(elem => {
        elem.classList.add('position-relative'); 
        if(ordersList.orders.length > 0) {
            /* let spanTag = document. */
            elem.innerHTML = `
            <span class="position-absolute top-30 start-90 translate-middle badge rounded-circle bg-primary fw-normal text-extra-small">
                ${ordersList.getTotalQuantity()}
            </span>`
        } else {
            elem.innerHTML = ``
        }
    });
}

/*Imposta il lo status di false al logged*/ 
function logout(usersList) {
    const logoutBtn = document.querySelectorAll('.logout-button'); 

    logoutBtn.forEach(elem => elem.addEventListener('click', () => {
        usersList.getLogged().logged = false;
        localStorage.setItem('USERS', JSON.stringify(usersList.users));
        location.reload();
    }));
}

/*Crea l'oggetto wishlist*/
function wishlist() {
    return {
        dishes: JSON.parse(localStorage.getItem('FAVORITES')) || [],
        addDish: function(dish) {
            this.dishes.push(dish);
        },
        removeDish: function(dish) {
            this.dishes = this.dishes.filter(elem => elem.id != dish.id);
        },
        isFavorite: function(dish) {
            return this.dishes.some(elem => elem.id === dish.id);
        },
        displayDish: function() {
            let count = document.querySelector('#preferiti .count');
            let container = document.querySelector('#preferiti .favorite-container');
            let fav = JSON.parse(localStorage.getItem('FAVORITES')) || [];

            if(fav.length === 0) {
                count.innerHTML =  `<div class='d-flex flex-column gap-3'>
                    <p class='text-large mb-0 text-center text-lg-start'>Nessun piatto salvato</p>
                    <a href='menu.html' class='text-center text-lg-start'>Consulta il nostro menù</a>
                </div>`;
            } else {
                count.innerHTML = `<div class='d-flex gap-3 justify-content-between'>
                    <p class='mb-0'>Piatti salvati: <span class='fw-semibold'>${fav.length}</span></p>
                    <button class='btn btn-link remove-fav'>Rimuovi tutto</button>
                </div>`;
                const sectionModal = document.querySelector('#preferiti .modal-wrapper') || null;

                fav
                .map(elem => creaCard(elem.id, elem.nome, elem.ingredienti, elem.foto, elem.prezzo, elem.piccante, elem.allergeni, elem.categoria, true))
                .forEach(card => {                    
                    let divTag = document.createElement('div');
                    divTag.classList = 'myCardContainer';
                    container.append(divTag);
                    divTag.innerHTML = card.ritornaCard();

                    if(sectionModal != null) {
                        let modale = document.createElement('div');
                        sectionModal.appendChild(modale);
                        modale.innerHTML = foodModal(card);
    
                        modale.children[0].addEventListener('shown.bs.modal', () => {
                            modale.children[0].removeAttribute('inert');
                            modale.children[0].removeAttribute('aria-hidden');
                        });
    
    
                        modale.children[0].addEventListener('hidden.bs.modal', () => {
                            modale.children[0].setAttribute('inert','');
                            modale.children[0].removeAttribute('aria-hidden');
                        });
    
                        modale = document.createElement('div');
                        sectionModal.appendChild(modale);
                        modale.innerHTML = allergeniModal(card);
    
                        modale.children[0].addEventListener('shown.bs.modal', () => {
                            modale.children[0].removeAttribute('inert');
                            modale.children[0].removeAttribute('aria-hidden');
                        });
    
    
                        modale.children[0].addEventListener('hidden.bs.modal', () => {
                            modale.children[0].setAttribute('inert','');
                            modale.children[0].removeAttribute('aria-hidden');
                        });
                    }
                    });
            }
        }
    };
}

/*Svuota tutta la wishlist*/
function emptyWishlist(myWishlist){
    const removeFav = document.querySelector('.remove-fav');
    removeFav.addEventListener('click', () => {
        myWishlist.dishes = [];
        localStorage.setItem('FAVORITES',JSON.stringify(myWishlist.dishes))
        document.querySelector('#preferiti .count').innerHTML = '';
        document.querySelector('#preferiti .favorite-container').innerHTML = '';
        myWishlist.displayDish();
    }) ;
}

/* Modifica e mostra il toast */
function modifyToast(dish, page) {
    let toast = document.querySelector('.toast');

    toast.querySelector('.toast-body').innerHTML = `<span>${dish.nome}</span> aggiunto ai <a href="${page}.html">${page.charAt(0).toUpperCase() + page.slice(1)}</a>`;

    // Mostra il toast usando Bootstrap
    let bsToast = new bootstrap.Toast(toast);
    bsToast.show();
}


/*Aggiungi il piatto alla wishtlist*/
function addFavorite(myWishlist, arrayPiatti, usersList) {
    const btnFavorite = document.querySelectorAll('.modal .favorite-btn');
    let modalFavorite = new bootstrap.Modal(document.getElementById("favoriteModal"));
    let count = document.querySelector('#preferiti .count');

    btnFavorite.forEach((elem) => {
        let elemId = elem.getAttribute('data-id').split('-').pop(); /*Si prende l'id del bottone*/
        elem.addEventListener('click', () => {
            if(usersList.getLogged()) {
                if(elem.children[0].classList.contains('bi-heart')) {
                    elem.innerHTML = `Rimuovi dai preferiti <i class="bi bi-heart-fill"></i>`;
                    arrayPiatti
                    .map(dish => {
                        if(dish.id == elemId) {
                            arrayPiatti[parseInt(elemId)-1].favorite = true;
                            myWishlist.addDish(dish);
                            localStorage.setItem('FAVORITES', JSON.stringify(myWishlist.dishes));
                            modifyToast(dish, 'preferiti');
                        }
                    });
    
                    let container = document.querySelector('#preferiti .favorite-container') || null;
                    if(container != null) {
                        container.innerHTML = '';
                        myWishlist.displayDish();
                    }
                } else {
                    let elemId = elem.getAttribute('data-id').split('-').pop(); 
                    elem.innerHTML = `Salva nei preferiti <i class="bi bi-heart"></i>`;
                    arrayPiatti
                    .map(dish => {
                        if(dish.id == elemId) {
                            arrayPiatti[parseInt(elemId) - 1].favorite = false;
                            myWishlist.removeDish(dish);
                            localStorage.setItem('FAVORITES', JSON.stringify(myWishlist.dishes));
                        }
                    });
    
                    let container = document.querySelector('#preferiti .favorite-container') || null;
                    if(container != null) {
                        count.innerHTML = '';
                        container.innerHTML = '';
                        myWishlist.displayDish();
                    }
                }
            } else {
                document.getElementById("favoriteModal").style.backgroundColor = 'rgba(25,25,25,0.3)';
                modalFavorite.show();
            }
        });
    });

}


/*Aggiungi il piatto all'ordine*/
function addOrder(arrayPiatti, ordersList, id = '') {
    const btnList = document.querySelectorAll(`.modal button[type='submit']`);
    btnList.forEach(elem => {
        elem.addEventListener('click', (e) => {
            e.preventDefault();
            let btnId = parseInt(elem.id.split('-').pop());
            let display = document.querySelector(`#Modal${btnId} .display`);
            let allergensActive = document.querySelectorAll(`#Modal${btnId} .allergens-check input:checked`);
            let allergens = [];
            allergensActive.forEach(elem => {
                allergens.push(elem.getAttribute('data-allergene'));
            })

            let newOrder = createOrder(0, arrayPiatti[btnId - 1], parseInt(display.textContent), allergens);
            ordersList.addOrder(newOrder);
            if(id === 'carrello') {
                controllaOrdini(ordersList);
                displayOrder(ordersList);
                document.body.scrollTop = 0; 
                document.documentElement.scrollTop = 0;
                document.querySelector('.header').style.transform = `translateY(0%)`;
            }
            modifyToast(arrayPiatti[btnId - 1], 'carrello');
            badgeCounter(ordersList)
        })
    })
}

/*Fa il render degli ordini e crea degli elementi del DOM*/
function displayOrder(ordersList) {
    const priceText = document.querySelector('.price-container .price');
    const orderWrapper = document.querySelector('.card-wrapper');
    orderWrapper.innerHTML = '';
    ordersList.setId();
    
    ordersList.orders.forEach(elem => {
        let placerholder = document.createElement('div');
        placerholder.classList = 'myOrder';
        orderWrapper.append(placerholder);

        let restoredOrder = createOrder(elem.id, elem.dish, elem.quantity, elem.allergens);
        placerholder.innerHTML += restoredOrder.renderOrder();
    });
    priceText.textContent = ordersList.getTotalPrice();
    quantifierOrder(ordersList)
}

function quantifierOrder(orderList) {
    const orderWrapper = document.querySelector('.card-wrapper');
    let btnListPlus = document.querySelectorAll('.btn-plus');
    const price = document.querySelectorAll('.price-text')
    let displayList = document.querySelectorAll('.display');
    let btnListMinus = document.querySelectorAll('.btn-minus');
    const priceContainer = document.querySelector('.price-container .price');

    btnListPlus.forEach(elem => elem.replaceWith(elem.cloneNode(true)));
    btnListMinus.forEach(elem => elem.replaceWith(elem.cloneNode(true)));

    btnListPlus = orderWrapper.querySelectorAll('.btn-plus');
    btnListMinus = orderWrapper.querySelectorAll('.btn-minus');
    
    btnListPlus.forEach((elem, i) => {
        elem.addEventListener('click', () => {
            let quantity = parseInt(displayList[i].textContent);
            let priceText = parseFloat(orderList.orders[i].dish.prezzo);
            if(quantity < 20) {
                if(quantity === 1) {
                    btnListMinus[i].children[0].classList.add('bi-dash-lg');
                    btnListMinus[i].children[0].classList.remove('bi-trash');  
                } 

                quantity += 1;
                displayList[i].textContent = quantity;
                price[i].textContent = `${(priceText * quantity).toFixed(2)} €`;
                orderList.setQuantity(i, quantity);
                priceContainer.textContent = orderList.getTotalPrice();

                if(quantity === 20) {
                    elem.setAttribute('disabled', '');
                }
            }
            controllaOrdini(orderList)
            badgeCounter(orderList); 
        })
    })

    btnListMinus.forEach((elem, i) => {
        elem.addEventListener('click', () => {
            let quantity = parseInt(displayList[i].textContent);
            let priceText = parseFloat(orderList.orders[i].dish.prezzo);
            if(quantity === 1) {
                orderList.removeOrder(orderList.orders[i]);
                controllaOrdini(orderList);
                displayOrder(orderList);
                priceContainer.textContent = orderList.getTotalPrice();

            } else if(quantity < 20) {
                quantity--;
                displayList[i].textContent = quantity;
                price[i].textContent = `${(priceText * quantity).toFixed(2)} €`;
                elem.removeAttribute('disabled');
                elem.children[0].classList.add('bi-dash-lg');
                elem.children[0].classList.remove('bi-trash');
                orderList.setQuantity(i, quantity);
                priceContainer.textContent = orderList.getTotalPrice();
                if(quantity === 1) {
                    elem.children[0].classList.remove('bi-dash-lg');
                    elem.children[0].classList.add('bi-trash');
                }
            } 
            controllaOrdini(orderList)
            badgeCounter(orderList);
        })
    })
}

function allergeniModal(i) {
    let checkList = '';

            i.allergeni.forEach(p => {
                checkList += `<div class="d-flex justify-content-between gap-2 align-items-center">
                                <img src='${p.icona}' alt='${p.nome}' class='icona'>
                                <div class='d-flex gap-1 flex-column'>
                                    <p class='mb-0 fw-medium'>${p.nome}</p>
                                    <p class='mb-0 text-small'>${p.descrizione}</p>
                                </div>
                            </div>`;
            });
            return `
            
            <div class="modal fade" id="Allergeni${i.id}" data-bs-backdrop="static" data-bs-keyboard="false" tabindex="-1" aria-labelledby="Allergeni${i.id}">
                <div class="modal-dialog rounded-3 ">
                    <div class="modal-content rounded-3">
                        <div class="modal-header border-0">
                            <p class="mb-0 text-primary fs-5">Allergeni</p>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body d-flex flex-column gap-3">
                            ${i.allergeni.length > 0 ? `${checkList}` : `<div></div>`}
                        </div>
                        <div class="modal-footer border-0 bg-secondary d-flex gap-3">
                            <button type="button" class="btn btn-primary flex-grow-1" data-bs-target="#Modal${i.id}" data-bs-toggle="modal">
                                Torna all'ordine
                            </button>
                        </div>
                    </div>
                </div>
            </div>
            `;
}

function foodModal(i) {
    let checkList = '';

    i.allergeni.forEach(p => {
        checkList += `<div class="check-div d-flex justify-content-between allergens-check">
                        <label for="${p.id + i.id}">${p.nome}</label>
                        <input type="checkbox" value="" id="${p.id + '-'+ i.id}" data-allergene='${p.nome}'>
                    </div>`;
    });

    return `
    <div class="modal fade" id="Modal${i.id}" data-bs-backdrop="static" data-bs-keyboard="false" tabindex="-1" aria-labelledby="Modal${this.id}">
        <div class="modal-dialog rounded-3 modal-dialog-scrollable">
        <form method="get" action="#" class="modal-content rounded-3">
            <div class="modal-header border-0">
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <div class="modal-body d-flex flex-column gap-3">
                <div class="w-100">
                    <img src="${i.foto}" class="object-fit-cover w-100" alt="${i.nome}">
                </div>
                <div class="d-flex justify-content-between align-items-center">
                    <p class="fs-4 text-primary mb-0 pt-1">${i.nome}</p>
                    <p class="text-extra-large text-black fw-medium mb-0">${i.prezzo}</p>
                </div>
                <div>
                    <p class="mb-0">${i.ingredienti}</p>
                </div>
                ${i.allergeni.length > 0 ? `<div class="allergeni-check d-flex flex-column gap-3">` : `<div class="allergeni-check d-flex flex-column">`}
                    ${i.allergeni.length > 0 ? `<p class="fs-5 text-primary mb-0">Rimuovi allergeni</p>` : `<div></div>`}
                    ${i.allergeni.length > 0 
                        ? `<button type='button' class="btn btn-link px-0 border-0 text-extra-small" data-bs-target="#Allergeni${i.id}" data-bs-toggle="modal">Visualizza allergeni</button>` 
                        : `<div></div>`}
                    ${i.allergeni.length > 0 ? `${checkList}` : `<div></div>`}
                </div>
            </div>
            <div class="modal-footer border-0 bg-secondary d-flex flex-column gap-3">
                <div class="range-quantity d-flex gap-3 align-items-center">
                    <button type='button' class="btn btn-outline-primary rounded-circle btn-minus" disabled><i class="bi bi-dash-lg"></i></button>
                    <span class="text-large fw-medium display">1</span>
                    <button type='button' class="btn btn-outline-primary rounded-circle btn-plus"><i class="bi bi-plus-lg"></i></button>
                </div>
            <div class="d-flex gap-3 m-0 justify-content-between w-100 flex-column flex-md-row">
                ${!i.favorite 
                ? `<button type="button" class="favorite-btn btn btn-outline-primary flex-grow-1 d-flex gap-1 justify-content-center order-1 order-md-0" data-id="Favorite-${i.id}">Salva nei preferiti<i class="bi bi-heart"></i></button>` 
                : `<button type="button" class="favorite-btn btn btn-outline-primary flex-grow-1 d-flex gap-1 justify-content-center order-1 order-md-0" data-id="Favorite-${i.id}">Rimuovi dai preferiti<i class="bi bi-heart-fill"></i></button>`}
                <button type="submit" class="btn btn-primary flex-grow-1 order-0 order-md-1" data-bs-dismiss="modal" id='Add-${i.id}'>Aggiungi all'ordine <span>${i.prezzo}</span></button>
            </div>
            </d>
        </div>
    </div>
  </div>
    `;
}

function quantifier() {
    let btnMinus = document.querySelectorAll('.modal .range-quantity .btn-minus');
    let btnPlus = document.querySelectorAll('.modal .range-quantity .btn-plus');
    let display = document.querySelectorAll('.modal .range-quantity .display');
    const btnPrimary = document.querySelectorAll(".modal button[type='submit'] span");
    const allClose = document.querySelectorAll('.modal .btn-close');
    
    btnPlus.forEach(elem => elem.replaceWith(elem.cloneNode(true)));
    btnMinus.forEach(elem => elem.replaceWith(elem.cloneNode(true)));

    btnMinus = document.querySelectorAll('.modal .range-quantity .btn-minus');
    btnPlus = document.querySelectorAll('.modal .range-quantity .btn-plus');

    btnPlus.forEach((btn, i) => {
        const basePrice = parseFloat(btnPrimary[i].textContent.split(' ').shift()); 
        
        btn.addEventListener('click', () => {
            let currentValue = parseInt(display[i].textContent);
    
            if (currentValue < 20) {  
                currentValue++;
                display[i].textContent = currentValue;
    
                btnPrimary[i].textContent = `${(basePrice * currentValue).toFixed(2)} €`;
    
                btnMinus[i].removeAttribute('disabled'); // Riattiva il pulsante "-"
    
                if (currentValue === 20) {
                    btn.setAttribute('disabled', '');  // Disabilita "+" a 20
                }
            }
        });
    });
    
    btnMinus.forEach((btn, i) => {
        const basePrice = parseFloat(btnPrimary[i].textContent.split(' ').shift()); // Valore fisso
        
        btn.addEventListener('click', () => {
            let currentValue = parseInt(display[i].textContent);
    
            if (currentValue > 1) { 
                currentValue--;
                display[i].textContent = currentValue;
    
                btnPrimary[i].textContent = `${(basePrice * currentValue).toFixed(2)} €`;
    
                btnPlus[i].removeAttribute('disabled'); // Riattiva "+"
    
                if (currentValue === 1) {
                    btn.setAttribute('disabled', '');  // Disabilita "-" a 1
                }
            }
        });
    });
    

    allClose.forEach((btn) => {
        btn.addEventListener('click', () => {
            display.forEach((el, i) => {
                el.textContent = '1';
                btnMinus[i].setAttribute('disabled', '');
                btnPlus[i].removeAttribute('disabled');
            });
        });
    });

}

function runSlider(active, leftTransform, foodSlider, arrayPiattiThumb) {
    arrayPiattiThumb.forEach(elem => elem.classList.remove('active'));
    arrayPiattiThumb[active].classList.add('active');
    leftTransform = -(25 * active);
    foodSlider.style.transform = `translateX(${leftTransform}%)`;
 }
 
 function creaPiattoGrande(arrayPiatti, i) {
     let divTag = document.createElement('div');
     divTag.classList = 'slide';
     divTag.setAttribute('draggable','false')
 
     let imgDiv = document.createElement('div');
     imgDiv.classList = 'imgDiv';
     divTag.append(imgDiv);
 
     let imgTag = document.createElement('img');
     imgTag.src = arrayPiatti[i].foto;
     imgTag.alt = arrayPiatti[i].nome;
     imgDiv.append(imgTag);
 
     let titleDiv = document.createElement('div');
     titleDiv.style.display = 'flex';
     titleDiv.style.gap = '0.5rem';
     titleDiv.classList = 'titleDiv';
     divTag.append(titleDiv);
 
     let title = document.createElement('p');
     title.classList = 'fs-4 text-primary text-center mb-0';
     title.textContent = arrayPiatti[i].nome;
     titleDiv.append(title);
 
     let spicySvg = document.createElement('img');
     spicySvg.src = arrayPiatti[i].piccante;
     spicySvg.classList = 'ratio-1x1';
     titleDiv.append(spicySvg);
 
     pTag = document.createElement('p');
     pTag.classList = 'fw-medium text-center text-extra-large mb-0';
     pTag.textContent = arrayPiatti[i].prezzo;
     divTag.append(pTag);
 
     let btnTag = document.createElement('button')
     btnTag.type = 'button';
     btnTag.classList = 'btn btn-link bi bi-plus';
     btnTag.textContent = `Aggiungi all'ordine`;
     btnTag.setAttribute('data-bs-toggle','modal');
     btnTag.setAttribute('data-bs-target',`#Modal${arrayPiatti[i].id}`);
     divTag.append(btnTag);
 
     return divTag;
 }
 
 function creaPiattoPiccolo(arrayPiatti,i) {
     let divTag = document.createElement('div');
     divTag.setAttribute('data-index', (i / 4));
     divTag.classList = i == 0 ? 'control active' : 'control';
 
     let imgTag = document.createElement('img');
     imgTag.src = arrayPiatti[i].foto;
     imgTag.alt = arrayPiatti[i].nome;
     divTag.append(imgTag);
 
     return divTag;
 }

function heroFoodSlider(arrayPiatti, homeModalWrapper) {
    /* Creare lo slider con i piatti più amati da mettere nella hero */
    const foodSlider = document.querySelector('.hero .wrapper .food-slider');
    const foodControls = document.querySelector('.hero .wrapper .food-controls');
    
    /*Ci creaimo dinamicamente i piatti*/
    for(let i = 0; i < 13; i = i + 4) {
        foodSlider.append(creaPiattoGrande(arrayPiatti, i));
        foodControls.append(creaPiattoPiccolo(arrayPiatti, i));
        let modale = document.createElement('div');
        homeModalWrapper.appendChild(modale);
        modale.innerHTML = foodModal(arrayPiatti[i]);

        modale.children[0].addEventListener('shown.bs.modal', () => {
            modale.children[0].removeAttribute('inert');
            modale.children[0].removeAttribute('aria-hidden');
        });


        modale.children[0].addEventListener('hidden.bs.modal', () => {
            modale.children[0].setAttribute('inert','');
            modale.children[0].removeAttribute('aria-hidden');
        });

        modale = document.createElement('div');
        homeModalWrapper.appendChild(modale);
        modale.innerHTML = allergeniModal(arrayPiatti[i]);

        modale.children[0].addEventListener('shown.bs.modal', () => {
            modale.children[0].removeAttribute('inert');
            modale.children[0].removeAttribute('aria-hidden');
        });


        modale.children[0].addEventListener('hidden.bs.modal', () => {
            modale.children[0].setAttribute('inert','');
            modale.children[0].removeAttribute('aria-hidden');
        });
    }
    
    /*Slider piatti*/
    const slider = document.querySelector('.slider-wrapper');
    const prev = document.querySelector('#prev');
    const next = document.querySelector('#next');
    const arrayPiattiSlide = document.querySelectorAll('#home .slider-wrapper .slide');
    const arrayPiattiThumb = document.querySelectorAll('#home .slider-wrapper .control');
    const count = arrayPiattiSlide.length;
    let active = 0;
    let leftTransform = 0;
    let width_item = arrayPiattiSlide[active].offsetWidth;
    const nextClick = () => {
        active = active >= count - 1 ? 0 : active + 1;
        runSlider(active, leftTransform, foodSlider, arrayPiattiThumb);
    }
    
    next.onclick = nextClick;

    prev.onclick = () => {
        active = active <= 0 ? count - 1 : active - 1;
        runSlider(active, leftTransform, foodSlider, arrayPiattiThumb);
    }

    setInterval(nextClick,3000);
    
    arrayPiattiThumb.forEach(elem => {
        elem.addEventListener('click', () => {
            active = parseInt(elem.getAttribute('data-index'));
            runSlider(active, leftTransform, foodSlider, arrayPiattiThumb);
        }) 
    });
}

function generateControl(controlDiv) {
    let index = document.querySelector('.control:is(.active)') == null ? 0 : parseInt(document.querySelector('.control:is(.active)').getAttribute('data-target'));
    controlDiv.innerHTML = ''; 
    if(window.innerWidth >= 1200) {
        for(let i = 0; i < 3; i++) {
            index = index > 2 ? 2 : index;
            controlDiv.innerHTML += `
                ${i === index ? `<div class="control active" data-target='${i}'></div>` : `<div class='control' data-target='${i}'></div>`}
                `;
        }
    } else if(window.innerWidth >= 992) {
        for(let i = 0; i < 4; i++) {
            index = index > 3 ? 3 : index;
            controlDiv.innerHTML += `
                ${i === index ? `<div class="control active" data-target='${i}'></div>` : `<div class='control' data-target='${i}'></div>`}
                `;
        }
    } else if(window.innerWidth >= 768) {
        for(let i = 0; i < 5; i++) {
            index = index > 4 ? 4 : index;
            controlDiv.innerHTML += `
                ${i === index ? `<div class="control active" data-target='${i}'></div>` : `<div class='control' data-target='${i}'></div>`}
                `;
        }
    } else {
        for(let i = 0; i < 6; i++) {
            index = index > 5 ? 5 : index;
            controlDiv.innerHTML += `
                ${i === index ? `<div class="control active" data-target='${i}'></div>` : `<div class='control' data-target='${i}'></div>`}
                `;
        }
    }
}

function slider(arrayPiatti,menuWrapper, modalWrapper) {
    const next = document.querySelector('#next');
    const prev = document.querySelector('#prev');
    const controlDiv = document.querySelector('.control-div');
    let active = 0;
    let leftTransform = 0;
    
    for(let i = 4; i < 28; i = i + 4) {
        let placerholder = document.createElement('div');
            placerholder.classList = 'myCardContainer';
            placerholder.setAttribute('data-target', i / 4 -1 )
            let modale = document.createElement('div');
            let alle = document.createElement('div');
            menuWrapper.appendChild(placerholder);
            modalWrapper.appendChild(alle);
            modalWrapper.appendChild(modale);

            placerholder.innerHTML = arrayPiatti[i].ritornaCard();
            alle.innerHTML = arrayPiatti[i].modalAllergeni();
            modale.innerHTML = arrayPiatti[i].creaModal();

            modale.children[0].addEventListener('shown.bs.modal', () => {
                modale.children[0].removeAttribute('inert');
                modale.children[0].removeAttribute('aria-hidden');
            });

            alle.children[0].addEventListener('shown.bs.modal', () => {
                alle.children[0].removeAttribute('inert');
                alle.children[0].removeAttribute('aria-hidden');
            });

            modale.children[0].addEventListener('hidden.bs.modal', () => {
                modale.children[0].setAttribute('inert','');
                modale.children[0].removeAttribute('aria-hidden');
            });

            alle.children[0].addEventListener('hidden.bs.modal', () => {
                alle.children[0].setAttribute('inert','');
                alle.children[0].removeAttribute('aria-hidden');
            });
    }

    
    generateControl(controlDiv);
    let allControls = document.querySelectorAll('.control-div .control');

    Array.from(allControls).map(elem => elem.addEventListener('click', () => {
        active = parseInt(elem.getAttribute('data-target'));
        allControls.forEach(elem => elem.classList.remove('active'));
        allControls[active].classList.add('active');
        leftTransform = -(((16 * 18) * 1) * active);
        menuWrapper.style.transform = `translateX(${leftTransform}px)`;
    }))

    window.addEventListener('resize', () => {
            generateControl(controlDiv)
            allControls = document.querySelectorAll('.control-div .control');
            Array.from(allControls).map(elem => elem.addEventListener('click', () => {
            active = parseInt(elem.getAttribute('data-target'));
            allControls.forEach(elem => elem.classList.remove('active'));
            allControls[active].classList.add('active');
            leftTransform = -(((16 * 18) * 1) * active);
            menuWrapper.style.transform = `translateX(${leftTransform}px)`;
        }))
    })
    /* const count = document.querySelectorAll('.slider-container .myCardContainer'); */

    next.addEventListener('click', () => {
        allControls = document.querySelectorAll('.control-div .control');
        active = active > allControls.length - 2 ? 0 : active + 1;
        allControls.forEach(elem => elem.classList.remove('active'));
        allControls[active].classList.add('active');
        leftTransform = -(((16 * 18) * 1) * active);
        menuWrapper.style.transform = `translateX(${leftTransform}px)`;
    });
    
    prev.addEventListener('click', () => {
        allControls = document.querySelectorAll('.control-div .control');
        active = active > allControls.length ? allControls.length - 1 : active;
        active = active <= 0 ? allControls.length - 1 : active - 1;
        allControls.forEach(elem => elem.classList.remove('active'));
        allControls[active].classList.add('active');
        leftTransform = -(((16 * 18) * 1) * active);
        menuWrapper.style.transform = `translateX(${leftTransform}px)`;
    });
}

function createOrder(id = 0, dish, quantity, allergens = []) {
    return {
        id,
        dish,
        quantity,
        allergens,
        get price() {
            return (parseFloat(this.dish.prezzo.split(' ').shift()) * this.quantity).toFixed(2);
        },
        get basePrice() {
            return parseFloat(this.dish.prezzo.split(' ').shift());
        },
        renderOrder: function() {
            return `
                            <div class="d-flex gap-3 card-order align-items-center">
                                <img src="${this.dish.foto}" class="rounded-circle" alt="${this.dish.nome}">
                                <div class="d-flex flex-column gap-2 w-100">
                                    <div class="d-flex justify-content-between align-items-center">
                                        <span class="fs-6 text-primary">${this.dish.nome}</span>
                                        <span class="text-black fw-medium price-text">${this.price} €</span>
                                    </div>
                                    <div class=" text-small">
                                        ${this.allergens.length > 0 ? `<span class="text-black fw-medium">Allergeni rimossi: </span>
                                        <span class="text-black opacity-75 fst-italic">${this.allergens}</span>` : `<span></span>`}
                                    </div>
                                    <div class="range-quantity d-flex gap-2 align-items-center">
                                        ${this.quantity > 1 ? `<button type='button' class="btn btn-outline-primary rounded-circle btn-minus py-0 px-1"><i class="bi bi-dash-lg"></i></button>`: `<button type='button' class="btn btn-outline-primary rounded-circle btn-minus py-0 px-1"><i class="bi bi-trash"></i></button>`}
                                        <span class="fw-medium text-small display">${this.quantity}</span>
                                        <button type='button' class="btn btn-outline-primary rounded-circle btn-plus py-0 px-1"><i class="bi bi-plus-lg"></i></button>
                                    </div>
                                </div>
                            </div>
            `; 
        }
    }
}

function ordersDatabase() {
    return {
        orders: JSON.parse(localStorage.getItem('ORDERS')) || [],
        removeOrder: function(order) {
            this.orders = this.orders.filter(o => o != order)
            localStorage.setItem('ORDERS', JSON.stringify(this.orders))
        },
        getOrder: function(order) {
            return this.orders.find(o => o === order);
        },
        getTotalPrice: function() {
            let price = 0; 
            this.orders.forEach(order => {
                price += order.basePrice * order.quantity
            });
            return `${parseFloat(price).toFixed(2)} €`;
        },
        setAllergens: function(order, al) {
            this.orders = this.orders.map(o => {
            if(o === order) {
                o.allergens = al;
            }
            });
            localStorage.setItem('ORDERS', JSON.stringify(this.orders))
        },
        setId: function() {
            this.orders.forEach((elem, i) => {
                elem.id = i;
            })
            localStorage.setItem('ORDERS', JSON.stringify(this.orders))
        },
        addOrder: function(order) {
            let existingOrder = this.orders.find(o => {
                return order.dish.id === o.dish.id && JSON.stringify(order.allergens) === JSON.stringify(o.allergens)});

                console.log(existingOrder, order)
            if(existingOrder) {
                existingOrder.quantity += order.quantity;
            } else {
                this.orders.push(order);
            }
            localStorage.setItem('ORDERS', JSON.stringify(this.orders))
        },
        setQuantity: function(index, newQuantity) {
            this.orders.forEach((order) => {
                if(order.id === index) {
                    order.quantity = newQuantity;
                    return;
                }
            })
            localStorage.setItem('ORDERS', JSON.stringify(this.orders))
        },
        getTotalQuantity: function() {
            let sum = 0;
            this.orders.forEach(order => {
                sum += order.quantity;
            });
            return sum;
        }
        
    }

}

function creaCard(id, nome, ingredienti, foto, prezzo, piccante, allergeni, categoria, favorite) {
    return {
        id,
        nome,
        ingredienti,
        foto,
        prezzo,
        piccante,
        allergeni,
        categoria,
        favorite,
        ritornaCard: function() {
            return  `
                <div class="bg-secondary-subtle position-relative mycard" data-categoria=${this.categoria}>
                                <div class="img-container">
                                    <img src="${this.foto}" class="w-100" alt="${this.nome}">
                                </div>
                                <div class="body-card gap-3 d-flex flex-column">
                                    <div class="title-card d-flex align-items-center gap-1">
                                        <p class="fs-5 text-primary mb-0">${this.nome}</p>
                                        ${this.piccante ? `<img src="${this.piccante}" alt="Immagine del peperoncino">` : ''}
                                    </div>
                                        ${this.ingredienti.length > 20 ? `<div class="text-card overtext">` :  `<div class="text-card">`}
                                        <p class="position-relative">${this.ingredienti}</p>
                                        <p class="text-large fw-medium text-black mb-0">${this.prezzo}</p>
                                    </div>
                                    <div class="cta-card d-flex gap-3">
                                    ${this.allergeni.length === 0 
                                        ? `<button type='button' class="btn btn-outline-primary flex-grow-1" disabled>Allergeni</button>` 
                                        : `<button type='button' class="btn btn-outline-primary flex-grow-1" data-bs-toggle="modal" data-bs-target="#Allergeni${this.id}">Allergeni</button>`}
                                        <button type='button' class="btn btn-primary flex-grow-1" data-bs-toggle="modal" data-bs-target="#Modal${this.id}">Aggiungi</button>
                                    </div>
                                </div>
                            </div>
            `;
        },
        creaModal: function() { return foodModal(this, this.favorite)},
        modalAllergeni: function() { return allergeniModal(this)},
    }
}

function generaCard(arrayPiatti, menuWrapper, modalWrapper) {

        arrayPiatti
        .forEach(piatto => {
            let placerholder = document.createElement('div');
            placerholder.classList = 'myCardContainer';
            let modale = document.createElement('div');
            let alle = document.createElement('div');
            menuWrapper.appendChild(placerholder);
            modalWrapper.appendChild(alle);
            modalWrapper.appendChild(modale);

            placerholder.innerHTML = piatto.ritornaCard();
            alle.innerHTML = piatto.modalAllergeni();
            modale.innerHTML = piatto.creaModal();

            modale.children[0].addEventListener('shown.bs.modal', () => {
                modale.children[0].removeAttribute('inert');
                modale.children[0].removeAttribute('aria-hidden');
            });

            alle.children[0].addEventListener('shown.bs.modal', () => {
                alle.children[0].removeAttribute('inert');
                alle.children[0].removeAttribute('aria-hidden');
            });

            modale.children[0].addEventListener('hidden.bs.modal', () => {
                modale.children[0].setAttribute('inert','');
                modale.children[0].removeAttribute('aria-hidden');
            });

            alle.children[0].addEventListener('hidden.bs.modal', () => {
                alle.children[0].setAttribute('inert','');
                alle.children[0].removeAttribute('aria-hidden');
            });

        });
}

function filtraCard(categoria) {
    let allCards = document.querySelectorAll('.myCardContainer');
    let allFilters = document.querySelectorAll('.allFilters > *');

    categoria = categoria == '' ? 'tutte' : categoria;
    allFilters.forEach(filter => {
        if(filter.getAttribute('data-filtro') === categoria) {
            filter.classList.add('filtrando');
        }
        
    })
    if(categoria == 'tutte') {
        allCards.forEach(card => card.classList.remove('d-none'));
    } else {
        allCards.forEach(card => {
            card.classList.remove('d-none')
            if(card.children[0].getAttribute('data-categoria') != categoria) {
                card.classList.add('d-none');
            }
        });
    }
};

function eventoFiltro() {

    let allFilters = document.querySelectorAll('.allFilters > *');
    allFilters.forEach(elem => 
        {
            elem.addEventListener('click', () => { 
                if(elem.classList.contains('filtrando')) {
                    filtraCard('tutte')
                    elem.classList.remove('filtrando');
                } else {
                    filtraCard(elem.getAttribute('data-filtro').split('-').pop())
                    elem.classList.add('filtrando');
                    allFilters.forEach(btn => {
                        if(btn.getAttribute('data-filtro') !== elem.getAttribute('data-filtro')) {

                            btn.classList.remove('filtrando');
                        } else {
                            btn.classList.add('filtrando');
                        }
                    });
                }
            })
        });
}

function createUser(name, phone, email, password, logged = false) {
    return {
        name,
        phone,
        email,
        password,
        logged,
        isLogged: function() {
            this.logged = true;
        },
        logOut: function() {
            this.logged = false;
        }
    }
}

function databaseUsers() {
    return {
        users: JSON.parse(localStorage.getItem('USERS')) || [],
        addUser: function(user) {
            this.users.push(user);
            localStorage.setItem('USERS', JSON.stringify(this.users));
        },
        removeUser: function(user) {
            this.users = this.users.filter(elem => elem.email != user.email);
            localStorage.setItem('USERS', JSON.stringify(this.users));
        },
        getLogged: function() {
            /* return this.users.find(user => user.email === email && user.logged === true ); */
            return this.users.find(user => user.logged === true );
        }
    }
}

function showPassword(id) {
    const inputPassword = document.querySelector(`#${id}-password + i`);
    const pwd = document.querySelector(`#${id}-password`);
    inputPassword.addEventListener('click', () => {
        if(inputPassword.classList.contains('bi-eye')) {
            inputPassword.classList.remove('bi-eye');
            inputPassword.classList.add('bi-eye-slash');
            pwd.type = 'text';
        } else {
            inputPassword.classList.add('bi-eye');
            inputPassword.classList.remove('bi-eye-slash');
            pwd.type = 'password';
        }
    })
}

function checkNome(id) {
    let nomeInputDiv = document.querySelector(`#${id}-nome-div`);
    let nomeInput = document.querySelector(`#${id}-nome`);
    const pErrore = document.querySelector(`#${id}-nome-div p`)
    let nomeFlag = false;
    let nomeRegex = /^[A-Za-zÀ-ÖØ-öø-ÿ'’-]+(?: [A-Za-zÀ-ÖØ-öø-ÿ'’-]+)*$/

    if(nomeInput.value.trim() == '') {
        pErrore.textContent = 'Il campo non può essere vuoto';
        nomeInputDiv.classList.add('input-errato')
    } else {
        if(nomeRegex.test(nomeInput.value.trim())) {
            nomeFlag = true;
            nomeInputDiv.classList.remove('input-errato')
            pErrore.textContent = '';
        } else {
            pErrore.textContent = 'Nominativi non validi';
            nomeInputDiv.classList.add('input-errato')
        }
    }
    return {
        flag: nomeFlag,
        value: nomeInput.value,
    };
}

function checkTelefono(id) {
    let telefonoInputDiv = document.querySelector(`#${id}-telefono-div`);
    let telefonoInput = document.querySelector(`#${id}-telefono`);
    const pErrore = document.querySelector(`#${id}-telefono-div p`)
    let telefonoFlag = false;
    let telefonoRegex = /^[0-9]{1}[0-9]{13}$/

    if(telefonoInput.value.trim() == '') {
        pErrore.textContent = 'Il campo non può essere vuoto';
        telefonoInputDiv.classList.add('input-errato')
    } else {
        if(telefonoRegex.test(telefonoInput.value.trim())) {
            telefonoFlag = true;
            telefonoInputDiv.classList.remove('input-errato')
            pErrore.textContent = '';
        } else {
            pErrore.textContent = 'Numero di telefono non valido';
            telefonoInputDiv.classList.add('input-errato')
        }
    }
    return {
        flag: telefonoFlag,
        value: telefonoInput.value,
    };
}

function checkEmail(id) {
    let emailInputDiv = document.querySelector(`#${id}-email-div`);
    let emailInput = document.querySelector(`#${id}-email`);
    const pErrore = document.querySelector(`#${id}-email-div p`)
    let emailFlag = false;
    let emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/

    if(emailInput.value.trim() == '') {
        pErrore.textContent = 'Il campo non può essere vuoto';
        emailInputDiv.classList.add('input-errato')
    } else {
        if(emailRegex.test(emailInput.value.trim())) {
            emailFlag = true;
            emailInputDiv.classList.remove('input-errato')
            pErrore.textContent = '';
        } else {
            pErrore.textContent = 'Email non valida';
            emailInputDiv.classList.add('input-errato')
        }
    }
    return {
        flag: emailFlag,
        value: emailInput.value,
    };
}

function checkPassword(id) {
    const passwordInputDiv = document.querySelector(`#${id}-password-div`);
    const passwordInput = document.querySelector(`#${id}-password`);
    const pErrore = document.querySelector(`#${id}-password-div p`)
    let passwordFlag = false;
    let passwordRegex = /^[a-zA-Z][a-zA-Z0-9]{1,}[a-zA-Z0-9]$/

    if(passwordInput.value.trim() == '') {
        pErrore.textContent = 'Il campo non può essere vuoto';
        passwordInputDiv.classList.add('input-errato')
    } else {
        if(passwordRegex.test(passwordInput.value.trim())) {
            passwordFlag = true;
            pErrore.textContent = '';
            passwordInputDiv.classList.remove('input-errato')
        } else {
            pErrore.textContent = 'Password non valida';
            passwordInputDiv.classList.add('input-errato')
        }
    }

    return {
        flag: passwordFlag,
        value: passwordInput.value,
    };
}

function checkPrivacy(id) {
    const checkInputDiv = document.querySelector(`#${id}-check-div`)
    const checkedInput = document.querySelectorAll(`#${id}-check:checked`);
    const pErrore = document.querySelector(`#${id}-check-div p`)
    let checkFlag = false;

    if(checkedInput.length > 0) {
        checkFlag = true;
        pErrore.textContent = '';
        checkInputDiv.classList.remove('input-errato')
    } else {
        pErrore.textContent = 'Il campo è obbligatorio';
        checkInputDiv.classList.add('input-errato')
    }
    
    return checkFlag;
}

function controllaLogin(id, data) {
    const myModal = new bootstrap.Modal(document.getElementById("infoModal"));
    if(id === 'accedi') {
        if(checkEmail(id).flag && checkPassword(id).flag && checkPrivacy(id)) {
            if(data.users.some(u => u.email === checkEmail(id).value && u.password === checkPassword(id).value)) {
                data.users.forEach(elem => {
                    if(elem.email === checkEmail(id).value) {
                        elem.logged = true;
                        document.querySelector('.modal-title').textContent = `Accesso effettuato`;
                        document.querySelector('.modal-body p').textContent = `Che piacere rivederti, ${elem.name}.`
                        document.querySelector('.modal-footer').style.display = 'flex';
                        myModal.show();
                        localStorage.setItem('USERS', JSON.stringify(data.users));
                        return;
                    }
                });

            } else {
                document.querySelector('.modal-title').textContent = `Dati errati`;
                document.querySelector('.modal-body p').textContent = `Email e/o password non valida/e.`
                document.querySelector('.modal-footer').style.display = 'none';
                myModal.show();
                return;
            }
        } else {
            checkEmail(id);
            checkPassword(id);
            checkPrivacy(id);
        }
    } else if(id === 'registrati') {
        if(checkNome(id).flag && checkTelefono(id).flag && checkEmail(id).flag && checkPassword(id).flag && checkPrivacy(id)) {
            if(!data.users.some(user => user.email === checkEmail(id).value)) {
                data.addUser({ 
                    name: checkNome(id).value,
                    phone: checkTelefono(id).value,
                    email: checkEmail(id).value,
                    password: checkPassword(id).value,
                    logged: true,
                 });
                document.querySelector('.modal-title').textContent = `Registrazione effettuata`;
                document.querySelector('.modal-body p').textContent = `Che piacere averi tra noi, ${checkNome(id).value}.`
                document.querySelector('.modal-footer').style.display = 'flex';
                myModal.show();
                return;
            } else {
                document.querySelector('.modal-title').textContent = `Account esistente`;
                document.querySelector('.modal-body p').textContent = `Esiste già un account con questi dati.`
                document.querySelector('.modal-footer').style.display = 'none';
                myModal.show();
                return;
            }
        } else {
            checkNome(id);
            checkTelefono(id);
            checkEmail(id);
            checkPassword(id);
            checkPrivacy(id);
        }
    } else if(id === 'recupera') {
        if(checkEmail(id).flag && checkPrivacy(id).flag) {
            data.users.forEach(user => {
                if(checkEmail(id).value === user.email) {
                    document.querySelector('.modal-title').textContent = `Codice inviato`;
                    document.querySelector('.modal-body p').textContent = `E' stato inviato un codice alla tua email.`
                    myModal.show();
                    return;
                } else {
                    document.querySelector('.modal-title').textContent = `Email sconosciuta`;
                    document.querySelector('.modal-body p').textContent = `Account non trovato.`
                    myModal.show();
                    return;
                }
            });
        } else {
            checkEmail(id);
            checkPrivacy(id);
        }
    }
}

function checkDate(name) {
    const checkDiv = document.querySelector(`#select-${name}-div`)
    let pErrore = document.querySelector(`#select-${name}-div p`)
    
    const dateInput = document.querySelector("#select-date-div input[type='datetime-local']");
    let dateTime = dateInput.value.split('T') || '';
    console.log(dateTime)
    let dateUser = dateTime[0].split('-') || '';
    let timeUser = dateTime[1].split(':') || '';
    let myDate = new Date(dateUser[0], dateUser[1] -1, dateUser[2], timeUser[0], timeUser[1]);
    let currentDate = new Date;
    
    // Verifica che l'anno dell'utente non sia superiore all'anno corrente
        if (myDate.getFullYear() > currentDate.getFullYear()) {
            checkFlag = false;
            pErrore.textContent = 'Anno non valido';
            checkDiv.classList.add('input-errato');
        }
        // Verifica che la data non sia più di una settimana in avanti
        else if (myDate.getTime() > currentDate.getTime() + 7 * 24 * 60 * 60 * 1000) {
            checkFlag = false;
            pErrore.textContent = 'Il ritiro non può essere oltre una settimana';
            checkDiv.classList.add('input-errato');
        }
        // Verifica che l'orario sia tra le 08:00 e le 23:00
        else if (myDate.getHours() < 8 || myDate.getHours() >= 23) {
            checkFlag = false;
            pErrore.textContent = 'Il ritiro deve essere tra le 08:00 e le 23:00';
            checkDiv.classList.add('input-errato');
        }
        // Se tutte le condizioni sono verificate, la prenotazione è valida
        else if (currentDate.getTime() < myDate.getTime()) {
            checkFlag = true;
            pErrore.textContent = '';
            checkDiv.classList.remove('input-errato');
        } else {
            checkFlag = false;
            pErrore.textContent = 'Data non valida';
            checkDiv.classList.add('input-errato');
        }
        
        return checkFlag;
}

function controllaRadio(name) {
    const checkDiv = document.querySelector(`#select-${name}-div`)
    const checked = document.querySelectorAll(`#select-${name}-div input[type='radio']:checked`)
    const pErrore = document.querySelector(`#select-${name}-div p`)
    let checkFlag = false;

    if(checked.length > 0) {
        if(checked[0].id === 'later'){
            checkFlag = checkDate(name);
        } else {
            checkFlag = true;
            pErrore.textContent = '';
            checkDiv.classList.remove('input-errato');
        }
    } else {
        pErrore.textContent = 'Il campo è obbligatorio';
        checkDiv.classList.add('input-errato')
    }
    return checkFlag;
}

function controllaPagamento(ordersList) {
    const myModal = new bootstrap.Modal(document.getElementById("infoModal"));
    console.log(controllaRadio('date'))

    if(checkTelefono('carrello').flag && controllaRadio('pay') && controllaRadio('date') && checkPrivacy('carrello')) {
        myModal.show();
        ordersList.orders = [];
        localStorage.setItem('ORDERS', JSON.stringify(ordersList.orders));
        controllaOrdini(ordersList);
        badgeCounter(ordersList);
        document.querySelector('.card-wrapper').innerHTML = '';
        document.body.scrollTop = 0; 
        document.documentElement.scrollTop = 0;
        document.querySelector('.header').style.transform = `translateY(0%)`;
    } else {
        checkTelefono('carrello');
        controllaRadio('pay');
        controllaRadio('date');
        checkPrivacy('carrello');
    }

}

function controllaOrdini(ordersList) {
    const cartFull = document.querySelector('.cart-full');
    const cartEmpty = document.querySelector('.cart-empty') 
    if(ordersList.orders.length > 0) {
        cartEmpty.style.display = 'none';
        cartFull.style.display = 'block';
        document.querySelector('.cart-full h1').textContent = `Il tuo carrello (${ordersList.getTotalQuantity()})`
    } else {
        cartEmpty.style.display = 'block';
        cartFull.style.display = 'none';
    }
}

function main() {
    let pointer =  document.body.id;
    const homeModalWrapper = document.querySelector('#home .modal-wrapper');
    const menuWrapper = document.querySelector('#menu .menu-wrapper');
    const modalWrapper = document.querySelector('#menu .modal-wrapper');
    let urlCategoria = window.location.search.split('category=').pop() || '';
    
    let myWishlist = wishlist();
    let usersList = databaseUsers();
    let ordersList = ordersDatabase();
    
    let arrayPiatti = piatti
        .map(piatto => {
            return creaCard(piatto.id, piatto.nome, piatto.ingredienti, piatto.foto, piatto.prezzo, piatto.piccante, piatto.allergeni, piatto.categoria, myWishlist.isFavorite(piatto))
        });

    switch (pointer) {
        case 'home': 
            createMarquee();
            headerTransform(window.innerHeight);
            headerDropdown(usersList);
            badgeCounter(ordersList);
            logout(usersList);
            heroFoodSlider(arrayPiatti, homeModalWrapper);
            quantifier();
            addFavorite(myWishlist, arrayPiatti, usersList);
            addOrder(arrayPiatti, ordersList);
            break;
        
        case 'menu': 
            headerTransform(50);
            headerDropdown(usersList);
            badgeCounter(ordersList);
            logout(usersList);
            generaCard(arrayPiatti,menuWrapper,modalWrapper);
            filtraCard(urlCategoria);
            eventoFiltro();
            quantifier();
            addFavorite(myWishlist, arrayPiatti, usersList);
            addOrder(arrayPiatti, ordersList);
            break;

        case 'preferiti': 
            headerTransform(100);
            headerDropdown(usersList);
            badgeCounter(ordersList);
            logout(usersList);
            myWishlist.displayDish();
            quantifier();
            addFavorite(myWishlist, arrayPiatti, usersList);
            emptyWishlist(myWishlist);
            addOrder(arrayPiatti, ordersList);
            break;

        case 'accedi': 
            showPassword('accedi');
            document.querySelector(`#accedi-email`).addEventListener('input', () => checkEmail('accedi'));
            document.querySelector(`#accedi-password`).addEventListener('input', () => checkPassword('accedi'));
            document.querySelector(`#accedi-check`).addEventListener('change', () => checkPrivacy('accedi'));
            document.querySelector('#accedi-button').addEventListener('click', () => controllaLogin('accedi', usersList));
            break;

        case 'registrati': 
            showPassword('registrati');
            document.querySelector(`#registrati-nome`).addEventListener('input', () => checkNome('registrati'));
            document.querySelector(`#registrati-telefono`).addEventListener('input', () => checkTelefono('registrati'));
            document.querySelector(`#registrati-email`).addEventListener('input', () => checkEmail('registrati'));
            document.querySelector(`#registrati-password`).addEventListener('input', () => checkPassword('registrati'));
            document.querySelector(`#registrati-check`).addEventListener('change', () => checkPrivacy('registrati'));
            document.querySelector('#registrati-button').addEventListener('click', () => controllaLogin('registrati', usersList));
            break;

        case 'recupera': 
            document.querySelector(`#recupera-email`).addEventListener('input', () => checkEmail('recupera'));
            document.querySelector(`#recupera-check`).addEventListener('change', () => checkPrivacy('recupera'));
            document.querySelector('#recupera-button').addEventListener('click', () => controllaLogin('recupera', usersList));
            break;

        case 'carrello': 
            headerTransform(100);
            headerDropdown(usersList);
            badgeCounter(ordersList);
            logout(usersList);
            slider(arrayPiatti, document.querySelector('.slider-container'), document.querySelector('.modal-wrapper'))
            addFavorite(myWishlist, arrayPiatti, usersList);
            addOrder(arrayPiatti, ordersList, 'carrello');
            displayOrder(ordersList);
            quantifierOrder(ordersList);
            quantifier();
            document.querySelectorAll(`#select-date-div input[type='radio']`).forEach(elem => elem.addEventListener('change', () => controllaRadio('date')));
            document.querySelectorAll(`#select-pay-div input[type='radio']`).forEach(elem => elem.addEventListener('change', () => controllaRadio('pay')));
            document.querySelector(`#carrello-telefono`).addEventListener('input', () => checkTelefono('carrello'));
            document.querySelector("#select-date-div input[type='datetime-local']").addEventListener('change', () => {checkDate('date')})
            document.querySelector(`#carrello-check`).addEventListener('change', () => checkPrivacy('carrello'));
            controllaOrdini(ordersList)
            document.querySelector(`.cart-full button[type='submit']`).addEventListener('click', (e) => {
                e.preventDefault();
                controllaPagamento(ordersList)});
            break;

        default:
            break;
    }

}

document.addEventListener('DOMContentLoaded', main);