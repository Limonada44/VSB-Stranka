document.addEventListener('DOMContentLoaded', () => {

    // --- 1. AUDIO SYSTÉM (Globálny) ---
    let bgMusic = null;
    let isMusicPlaying = false;
    const musicBtn = document.getElementById('music-floating-btn');

    // Inicializácia hudby
    try {
        bgMusic = new Audio('audio/station-ambience.wav'); // Cesta k súboru
        bgMusic.loop = true;
        bgMusic.volume = 0.3;
    } catch (e) {
        console.warn("Audio error:", e);
    }

    // Funkcia na prepnutie hudby
    const toggleMusic = () => {
        if (!bgMusic) return;

        if (isMusicPlaying) {
            bgMusic.pause();
            isMusicPlaying = false;
            if (musicBtn) {
                musicBtn.classList.remove('playing');
                musicBtn.innerText = "🔇";
            }
        } else {
            bgMusic.play().then(() => {
                isMusicPlaying = true;
                if (musicBtn) {
                    musicBtn.classList.add('playing');
                    musicBtn.innerText = "🔊";
                }
            }).catch(e => console.log("Prehliadač zablokoval autoplay:", e));
        }
    };

    // Kliknutie na plávajúce tlačidlo
    if (musicBtn) {
        musicBtn.addEventListener('click', toggleMusic);
    }

    // Pomocná funkcia na zvuky
    const playSound = (name) => {
        const files = {
            brake: 'audio/train-brake.wav',
            doorOpen: 'audio/door-open.mp3',
            click: 'audio/click.mp3'
        };
        if (files[name]) new Audio(files[name]).play().catch(() => {});
    };

    // --- 2. INTRO LOGIKA (Index.html) ---
    const introContainer = document.getElementById('cinematic-intro');
    const mainContainer = document.getElementById('main-container');
    const boardBtn = document.getElementById('board-train-btn');
    const introSeen = sessionStorage.getItem('trainIntroSeen');

    if (introContainer) {
        if (introSeen === 'true') {
            // Už sme videli intro -> skryť
            introContainer.style.display = 'none';
            if (mainContainer) mainContainer.classList.remove('container-hidden');
            // Hudba nehrá automaticky (browser policy), užívateľ musí kliknúť na ikonku
        } else {
            // Prvá návšteva -> Spustiť intro
            introContainer.style.display = 'flex';
            setTimeout(() => {
                introContainer.classList.add('train-arrived');
                playSound('brake');
            }, 100);

            if (boardBtn) {
                boardBtn.addEventListener('click', () => {
                    playSound('doorOpen');
                    
                    // SPUSTENIE HUDBY TU (Pretože užívateľ klikol!)
                    if (bgMusic) {
                        bgMusic.play().then(() => {
                            isMusicPlaying = true;
                            if (musicBtn) {
                                musicBtn.classList.add('playing');
                                musicBtn.innerText = "🔊";
                            }
                        }).catch(() => {});
                    }

                    introContainer.classList.add('doors-open');
                    if (mainContainer) mainContainer.classList.remove('container-hidden');
                    
                    sessionStorage.setItem('trainIntroSeen', 'true');
                    
                    setTimeout(() => {
                        introContainer.style.display = 'none';
                        introContainer.classList.add('finished');
                    }, 1500);
                    setTimeout(showConductor, 4000);
                });
            }
        }
    } else {
        // Podstránky
        if (mainContainer) mainContainer.classList.remove('container-hidden');
    }

    // --- 3. ZVYŠOK FUNKCIONALITY ---
    // Hodiny
    const updateBoard = () => {
        const now = new Date();
        const clock = document.getElementById('board-clock');
        if (clock) clock.innerText = now.toLocaleTimeString('cs-CZ', {hour:'2-digit', minute:'2-digit'});
        
        const getDelayTime = (m) => new Date(now.getTime() + m * 60000).toLocaleTimeString('cs-CZ', {hour:'2-digit', minute:'2-digit'});
        const r1 = document.getElementById('time-1'), r2 = document.getElementById('time-2'), r3 = document.getElementById('time-3');
        if (r1) r1.innerText = getDelayTime(2);
        if (r2) r2.innerText = getDelayTime(8);
        if (r3) r3.innerText = getDelayTime(120);
    };
    setInterval(updateBoard, 1000);
    updateBoard();

    // Sprievodca
    const conductor = document.getElementById('conductor-container');
    const bubbleText = document.getElementById('conductor-text');
    const jokes = ["Jízdenky, prosím!", "Pozor, blížíme se do stanice 'Stack Overflow'.", "Koleje jsou vlastně jen nekonečný <hr> tag.", "Nezapomeňte commitovat!"];
    
    function showConductor() {
        if (!conductor) return;
        bubbleText.innerText = jokes[Math.floor(Math.random() * jokes.length)];
        conductor.classList.add('show-conductor');
        setTimeout(() => conductor.classList.remove('show-conductor'), 6000);
    };
    setInterval(() => { if (Math.random() > 0.7) showConductor(); }, 20000);

    // Modal (Projekty)
    const projectsData = {
        "c-prog": { title: "Programovanie v C", desc: "Algoritmy, smerníky a pamäť.", images: ["obrazky/prog1.png", "obrazky/progr2.png", "obrazky/progr3.png"], link: "#" },
        "eduroam": { title: "Eduroam", desc: "Pripojenie na školskú sieť nie je samozrejmosť, ale úspešne odomknutý 'achievement'. Tento manuál sprevádza študenta tŕnistou cestou inštalácie certifikátov cez nástroj Eduroam CAT a vysvetľuje, prečo Windows pri každom pokuse o pripojenie protestuje.Kľúčom k víťazstvu je správne zadanie magického zaklínadla v tvare login@vsb.cz. Cieľom je dosiahnuť stabilné pripojenie skôr, než začne prednáška, alebo než študent stratí nervy a prejde na hotspot.", images: ["obrazky/2.png", "obrazky/4new.png", "obrazky/5.png"], link: "#" }
    };
    // ... (Logika modalu ostáva rovnaká, ak ju používate) ...
    // Pre stručnosť tu uvádzam len inicializáciu tlačidiel modalu
    const modal = document.getElementById('project-modal');
    if (modal) {
        const modalImg = document.getElementById('modal-img');
        const modalTitle = document.getElementById('modal-title');
        const modalDesc = document.getElementById('modal-desc');
        const modalLink = document.getElementById('modal-link');
        let currentImages = [], currentIdx = 0;

        document.querySelectorAll('.open-modal-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const data = projectsData[btn.dataset.id];
                if (data) {
                    modalTitle.innerText = data.title;
                    modalDesc.innerText = data.desc;
                    modalLink.href = data.link;
                    currentImages = data.images;
                    currentIdx = 0;
                    modalImg.src = currentImages[0];
                    modal.style.display = 'flex';
                    playSound('click');
                }
            });
        });

        // Ovládanie galérie v modale
        const updateImg = () => { modalImg.src = currentImages[currentIdx]; };
        const nextBtn = document.querySelector('.next-btn');
        const prevBtn = document.querySelector('.prev-btn');
        const closeBtn = document.querySelector('.close-modal');

        if(nextBtn) nextBtn.addEventListener('click', () => { currentIdx = (currentIdx + 1) % currentImages.length; updateImg(); playSound('click'); });
        if(prevBtn) prevBtn.addEventListener('click', () => { currentIdx = (currentIdx - 1 + currentImages.length) % currentImages.length; updateImg(); playSound('click'); });
        if(closeBtn) closeBtn.addEventListener('click', () => { modal.style.display = 'none'; playSound('click'); });
        window.addEventListener('click', (e) => { if (e.target === modal) modal.style.display = 'none'; });
    }
    
    // Auto-scroll pre projekty
    setInterval(() => {
        const windows = document.querySelectorAll('.window-glass-project');
        windows.forEach(win => {
            const width = win.offsetWidth;
            const currentScroll = win.scrollLeft;
            const maxScroll = win.scrollWidth - width;
            let nextScroll = currentScroll + width;
            if (nextScroll > maxScroll + 10) nextScroll = 0;
            win.scrollTo({ left: nextScroll, behavior: 'smooth' });
        });
    }, 5000);
});