document.addEventListener('DOMContentLoaded', () => {
    // Parse URL Parameters
    const params = new URLSearchParams(window.location.search);
    const config = {
        surah: parseInt(params.get('surah')) || 1,
        startAyah: parseInt(params.get('startAyah')) || 1,
        endAyah: parseInt(params.get('endAyah')) || 7,
        reciter: params.get('reciter') || 'ar.alafasy',
        theme: params.get('theme') || 'light',
        primaryColor: params.get('primaryColor') || '#1a5e4d',
        secondaryColor: params.get('secondaryColor') || '#2c937a'
    };

    // Apply config
    const widgetEl = document.getElementById('qabas-widget');
    widgetEl.setAttribute('data-theme', config.theme);
    
    // Apply primary color
    document.documentElement.style.setProperty('--primary-color', config.primaryColor);
    document.documentElement.style.setProperty('--secondary-color', config.secondaryColor);
    const hex = config.primaryColor;
    if(hex && hex.length === 7) {
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        document.documentElement.style.setProperty('--primary-rgb', `${r}, ${g}, ${b}`);
    }

    if(config.theme === 'light') {
        widgetEl.style.border = `1px solid ${config.primaryColor}30`;
    }

    const header = document.getElementById('widget-header');
    header.style.background = `linear-gradient(135deg, ${config.primaryColor}, ${config.secondaryColor})`;

    // DOM Elements
    const surahNameEl = document.getElementById('surah-name');
    const ayahRangeEl = document.getElementById('ayah-range');
    const loadingEl = document.getElementById('loading-indicator');
    const errorEl = document.getElementById('error-message');
    const versesContainer = document.getElementById('verses-container');
    const audioEl = document.getElementById('quran-audio');
    const playBtn = document.getElementById('play-btn');
    const playIcon = playBtn.querySelector('i');

    let ayahsData = [];
    let isPlaying = false;
    let currentAyahIndex = 0;

    // Fetch Quran Data
    async function fetchVerses() {
        try {
            loadingEl.style.display = 'block';
            errorEl.style.display = 'none';
            versesContainer.innerHTML = '';

            const response = await fetch(`https://api.alquran.cloud/v1/surah/${config.surah}/${config.reciter}`);
            const data = await response.json();

            if (data.code === 200) {
                const surahData = data.data;
                surahNameEl.textContent = surahData.name;
                
                const start = Math.max(1, config.startAyah) - 1;
                const end = Math.min(surahData.ayahs.length, config.endAyah);

                if (start >= end || start < 0) {
                    throw new Error('نطاق الآيات غير صحيح (Invalid Ayah Range)');
                }

                ayahRangeEl.textContent = `الآيات ${config.startAyah} - ${config.endAyah}`;
                ayahsData = surahData.ayahs.slice(start, end);
                
                renderVerses();
                
                if(ayahsData.length > 0) {
                    audioEl.src = ayahsData[0].audio;
                }
            } else {
                throw new Error(data.status || 'حدث خطأ أثناء جلب البيانات');
            }
        } catch (error) {
            console.error(error);
            errorEl.textContent = error.message;
            errorEl.style.display = 'block';
            surahNameEl.textContent = 'خطأ';
        } finally {
            loadingEl.style.display = 'none';
        }
    }

    function renderVerses() {
        versesContainer.innerHTML = ayahsData.map((ayah, idx) => {
            let text = ayah.text;
            // إزالة البسملة من بداية السورة إذا لم تكن الفاتحة
            if (config.surah !== 1 && ayah.numberInSurah === 1) {
                text = text.replace('بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ ', '');
                text = text.replace('بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ ', '');
            }
            return `
            <span id="ayah-${idx}" class="ayah-text">
                ${text} <span class="ayah-number">${ayah.numberInSurah}</span>
            </span>
            `;
        }).join(' ');
    }

    function updateHighlight() {
        document.querySelectorAll('.ayah-text').forEach((el, idx) => {
            if (idx === currentAyahIndex && isPlaying) {
                el.classList.add('active');
                el.style.color = config.theme === 'dark' ? config.secondaryColor : config.primaryColor;
                // Auto scroll to active verse
                el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            } else {
                el.classList.remove('active');
                el.style.color = '';
            }
        });
    }

    function togglePlay() {
        if (ayahsData.length === 0) return;

        if (isPlaying) {
            audioEl.pause();
            isPlaying = false;
            playIcon.className = 'fa-solid fa-play';
            playIcon.style.marginLeft = '2px';
            playBtn.classList.remove('playing-indicator');
        } else {
            audioEl.play().catch(e => console.error(e));
            isPlaying = true;
            playIcon.className = 'fa-solid fa-pause';
            playIcon.style.marginLeft = '0';
            playBtn.classList.add('playing-indicator');
        }
        updateHighlight();
    }

    // Event Listeners
    playBtn.addEventListener('click', togglePlay);

    audioEl.addEventListener('ended', () => {
        if (currentAyahIndex < ayahsData.length - 1) {
            currentAyahIndex++;
            audioEl.src = ayahsData[currentAyahIndex].audio;
            audioEl.play();
            updateHighlight();
        } else {
            // End of playlist
            isPlaying = false;
            currentAyahIndex = 0;
            audioEl.src = ayahsData[0].audio;
            playIcon.className = 'fa-solid fa-play';
            playIcon.style.marginLeft = '2px';
            playBtn.classList.remove('playing-indicator');
            updateHighlight();
            
            // Scroll back to top
            versesContainer.scrollTop = 0;
        }
    });

    // Initialize
    fetchVerses();
});
