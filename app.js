document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('builder-form');
    const embedCodeEl = document.getElementById('embedCode');
    const previewIframe = document.getElementById('previewIframe');
    const primaryColorInput = document.getElementById('primaryColor');
    const secondaryColorInput = document.getElementById('secondaryColor');

    function updateWidget() {
        const formData = new FormData(form);
        const params = new URLSearchParams();
        
        // Build query params
        for (let [key, value] of formData.entries()) {
            params.append(key, value);
        }
        
        // Update primary color globally for the builder preview sidebar
        document.documentElement.style.setProperty('--primary-color', primaryColorInput.value);
        if (secondaryColorInput) {
            document.documentElement.style.setProperty('--secondary-color', secondaryColorInput.value);
        }

        // Calculate RGB for pulse animation
        const hex = primaryColorInput.value;
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        document.documentElement.style.setProperty('--primary-rgb', `${r}, ${g}, ${b}`);

        // Extract dimensions
        const width = formData.get('width') || '100%';
        const height = formData.get('height') || '500px';
        const maxWidth = width.includes('%') ? '500px' : width;

        // Construct Embed URL
        const baseUrl = window.location.origin + window.location.pathname.replace('index.html', '').replace(/\/$/, '');
        const embedUrl = `${baseUrl}/embed.html?${params.toString()}`;
        
        // Update Iframe Preview Size
        const iframeWrapper = document.querySelector('.iframe-wrapper');
        if(iframeWrapper) {
            iframeWrapper.style.width = width;
            iframeWrapper.style.height = height;
            iframeWrapper.style.maxWidth = maxWidth;
        }
        
        // Update Iframe
        previewIframe.src = embedUrl;
        
        // Update Embed Code
        const iframeCode = `<iframe src="${embedUrl}" width="${width}" height="${height}" frameborder="0" allow="autoplay" style="border-radius: 16px; overflow: hidden; background: transparent; max-width: ${maxWidth};"></iframe>`;
        embedCodeEl.value = iframeCode;
    }

    // Listen to form changes
    form.addEventListener('input', () => {
        // Debounce update slightly to avoid rapid reloading on number input
        clearTimeout(window.updateTimeout);
        window.updateTimeout = setTimeout(updateWidget, 300);
    });

    // Select text on click for easy copy
    embedCodeEl.addEventListener('click', function() {
        this.select();
        try {
            document.execCommand('copy');
            
            // Show brief feedback
            const originalText = this.value;
            this.value = 'تم النسخ بنجاح! / Copied!';
            setTimeout(() => {
                this.value = originalText;
            }, 1500);
        } catch (err) {
            console.error('Failed to copy text: ', err);
        }
    });

    // Initial render
    updateWidget();
});
