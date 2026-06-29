$(function() {
    var $filters = $('#filters');
    var $gallery = $('#gallery');
    var $lbImg = $('#lightboxImg');
    var $lbCount = $('#lbCount');
    var $lbTitle = $('#lbTitle');
    var $lbCat = $('#lbCat');
    var $modal = $('#lightboxModal');

    // every frame already exists in the HTML — JS just reads it, it doesn't build it
    var allFrames = $gallery.find('.frame').toArray();
    var currentList = allFrames.slice();
    var lbIndex = 0;

    // ---------- filter tabs (also already in the HTML) ----------
    $filters.find('.tab').on('click', function() {
        var cat = $(this).data('cat');
        $filters.find('.tab').toggleClass('active', false);
        $(this).addClass('active');
        setFilter(cat);
    });

    function setFilter(cat) {
        currentList = cat === 'All' ?
            allFrames.slice() :
            allFrames.filter(function(f) {
                return $(f).data('cat') === cat;
            });

        $gallery.find('.frame-col').each(function() {
            var $col = $(this);
            var match = cat === 'All' || $col.data('cat') === cat;

            if (match) {
                // bring it back into the grid, then fade it in
                $col.css('display', '');
                requestAnimationFrame(function() {
                    $col.removeClass('hidden');
                });
            } else {
                // fade it out first, then pull it out of the grid so the
                // remaining cards reflow into a tidy block instead of leaving gaps
                $col.addClass('hidden');
                setTimeout(function() {
                    if ($col.hasClass('hidden')) $col.css('display', 'none');
                }, 350); // matches the .frame-col transition duration in style.css
            }
        });
    }

    // ---------- open the lightbox when a frame is clicked or activated by keyboard ----------
    allFrames.forEach(function(frameEl) {
        var $frame = $(frameEl);

        function openThis() {
            var idx = currentList.indexOf(frameEl);
            openLightbox(idx >= 0 ? idx : 0);
        }
        $frame.on('click', openThis);
        $frame.on('keydown', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openThis();
            }
        });
    });

    // ---------- lightbox ----------
    function renderLightboxImage() {
        var frameEl = currentList[lbIndex];
        var $frame = $(frameEl);
        var fullSrc = $frame.data('full') || $frame.find('img').attr('src') || '';
        var title = $frame.find('.caption .t').text();
        var cat = $frame.data('cat');
        var frameNo = $frame.data('frame');

        $lbImg.removeClass('show');
        var img = new Image();
        img.onload = function() {
            $lbImg.attr('src', fullSrc);
            requestAnimationFrame(function() {
                $lbImg.addClass('show');
            });
        };
        img.src = fullSrc;
        $lbImg.attr('alt', title + ' — ' + cat);
        $lbCount.text('FRAME ' + frameNo + ' / ' + allFrames.length);
        $lbTitle.text(title);
        $lbCat.text(cat);
    }

    function openLightbox(idx) {
        if (!currentList.length) return;
        lbIndex = idx;
        renderLightboxImage();
        $modal.modal('show');
    }

    function next() {
        lbIndex = (lbIndex + 1) % currentList.length;
        renderLightboxImage();
    }

    function prev() {
        lbIndex = (lbIndex - 1 + currentList.length) % currentList.length;
        renderLightboxImage();
    }

    $('#lbNext').on('click', next);
    $('#lbPrev').on('click', prev);

    // arrow-key navigation only while the modal is actually open
    $modal.on('shown.bs.modal', function() {
        $(document).on('keydown.lightbox', onKeydown);
    });
    $modal.on('hidden.bs.modal', function() {
        $(document).off('keydown.lightbox');
    });

    function onKeydown(e) {
        if (e.key === 'ArrowRight') next();
        if (e.key === 'ArrowLeft') prev();
        // Escape is already handled by Bootstrap's modal
    }

    // basic swipe support for touch devices
    var touchStartX = null;
    $modal.find('.modal-body').on('touchstart', function(e) {
        touchStartX = e.originalEvent.changedTouches[0].clientX;
    });
    $modal.find('.modal-body').on('touchend', function(e) {
        if (touchStartX === null) return;
        var dx = e.originalEvent.changedTouches[0].clientX - touchStartX;
        if (Math.abs(dx) > 50) {
            dx < 0 ? next() : prev();
        }
        touchStartX = null;
    });
});