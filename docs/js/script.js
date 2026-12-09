(function($){
  // Search
/*
  var $searchWrap = $('#search-form-wrap'),
    isSearchAnim = false,
    searchAnimDuration = 200;

  var startSearchAnim = function(){
    isSearchAnim = true;
  };

  var stopSearchAnim = function(callback){
    setTimeout(function(){
      isSearchAnim = false;
      callback && callback();
    }, searchAnimDuration);
  };

  $('#nav-search-btn').on('click', function(){
    if (isSearchAnim) return;

    startSearchAnim();
    $searchWrap.addClass('on');
    stopSearchAnim(function(){
      $('.search-form-input').focus();
    });
  });

  $('.search-form-input').on('blur', function(){
    startSearchAnim();
    $searchWrap.removeClass('on');
    stopSearchAnim();
  });
*/
  // Share
  $('body').on('click', function(){
    $('.article-share-box.on').removeClass('on');
  }).on('click', '.article-share-link', function(e){
    e.stopPropagation();

    var $this = $(this),
      url = $this.attr('data-url'),
      encodedUrl = encodeURIComponent(url),
      id = 'article-share-box-' + $this.attr('data-id'),
      offset = $this.offset();

    if ($('#' + id).length){
      var box = $('#' + id);

      if (box.hasClass('on')){
        box.removeClass('on');
        return;
      }
    } else {
      var html = [
        '<div id="' + id + '" class="article-share-box">',
          '<input class="article-share-input" value="' + url + '" readonly>',
          '<div class="article-share-links">',
            '<a href="https://service.weibo.com/share/share.php?url=' + encodedUrl + '&title=' + encodeURIComponent(document.title) + '" class="article-share-weibo" target="_blank" rel="noopener">微博</a>',
            '<a href="https://sns.qzone.qq.com/cgi-bin/qzshare/cgi_qzshare_onekey?url=' + encodedUrl + '&title=' + encodeURIComponent(document.title) + '" class="article-share-qzone" target="_blank" rel="noopener">QQ空间</a>',
            '<span class="article-share-wechat"><img src="https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=' + encodedUrl + '" alt="微信扫码分享"><em>微信扫码</em></span>',
          '</div>',
        '</div>'
      ].join('');

      var box = $(html);

      $('body').append(box);
    }

    $('.article-share-box.on').hide();

    box.css({
      top: offset.top + 25,
      left: offset.left
    }).addClass('on');
  }).on('click', '.article-share-box', function(e){
    e.stopPropagation();
  }).on('click', '.article-share-box-input', function(){
    $(this).select();
  }).on('click', '.article-share-box-link', function(e){
    e.preventDefault();
    e.stopPropagation();

    window.open(this.href, 'article-share-box-window-' + Date.now(), 'width=500,height=450');
  });

  // Caption
  $('.article-entry').each(function(i){
    $(this).find('img').each(function(){
      // Skip images the theme already wrapped (wp-gallery thumbnails): wrapping
      // them again nests an <a href="…-150x150.jpg"> inside the real link, and
      // fancybox then treats every thumbnail as its own gallery item, so paging
      // through a photo post alternates full-size image / 150px thumbnail.
      if ($(this).parent().hasClass('fancybox')) return;

      var alt = this.alt;

      if (alt) $(this).after('<span class="caption">' + alt + '</span>');

      // 老文章插图常直接引用缩略图；data-full 由 themes/blues/scripts/wpfull.js
      // 在生成阶段补上（原图存在才加），弹层用它，页面内联仍显示小图。
      var href = this.getAttribute('data-full') || this.src;
      $(this).wrap('<a href="' + href + '" title="' + alt + '" class="fancybox"></a>');
    });

    $(this).find('.fancybox').each(function(){
      $(this).attr('rel', 'article' + i);
    });
  });

  if ($.fancybox){
    $('.fancybox').fancybox();
  }

  // Mobile nav
  var $container = $('#container'),
    isMobileNavAnim = false,
    mobileNavAnimDuration = 200;

  var startMobileNavAnim = function(){
    isMobileNavAnim = true;
  };

  var stopMobileNavAnim = function(){
    setTimeout(function(){
      isMobileNavAnim = false;
    }, mobileNavAnimDuration);
  }

  $('#main-nav-toggle').on('click', function(){
    if (isMobileNavAnim) return;

    startMobileNavAnim();
    $container.toggleClass('mobile-nav-on');
    stopMobileNavAnim();
  });

  $('#wrap').on('click', function(){
    if (isMobileNavAnim || !$container.hasClass('mobile-nav-on')) return;

    $container.removeClass('mobile-nav-on');
  });

  // Wrap content tables for horizontal scrolling on small screens
  $('.article-entry table').each(function(){
    var $t = $(this);
    if (!$t.parent().hasClass('table-scroll')){
      $t.wrap('<div class="table-scroll"></div>');
    }
  });

  // Site search: hexo's search_form hardwires google — reroute to bing
  var $sf = $('.search-form');
  if ($sf.length){
    $sf.attr('action', 'https://www.bing.com/search').attr('target', '_blank');
    $sf.find('input[name="sitesearch"]').remove();
    $sf.on('submit', function(){
      var $q = $sf.find('input[name="q"]');
      if ($q.val()){
        $q.val($q.val() + ' site:' + window.location.hostname);
      }
    });
  }

  // Sidebar social: tap-to-toggle QR popup (touch devices have no hover)
  $('#social-links').on('click', '.social-wechat', function(e){
    e.preventDefault();
    $(this).toggleClass('on');
  });

  // Random author-photo background on <body>, stable within a browsing session
  var bgs = ['bg1', 'bg2', 'bg3'], pick = null;
  try { pick = sessionStorage.getItem('site-bg'); } catch (e) {}
  if (!pick || bgs.indexOf(pick) < 0){
    pick = bgs[Math.floor(Math.random() * bgs.length)];
    try { sessionStorage.setItem('site-bg', pick); } catch (e) {}
  }
  // 背景图异步加载：页面 load / 浏览器空闲后再挂 class，避免背景图抢占首屏带宽
  function applyBg(){ $('body').addClass(pick); }
  if (window.requestIdleCallback) {
    requestIdleCallback(applyBg, { timeout: 2000 });
  } else if (window.addEventListener) {
    window.addEventListener('load', applyBg);
  } else {
    setTimeout(applyBg, 500);
  }

  // Make #sidebar as tall as #main so the sticky 关注 widget can pin
  // for the whole article (float columns otherwise only span their own content)
  function stretchSidebar(){
    var $m = $('#main'), $s = $('#sidebar');
    if ($m.length && $s.length && window.innerWidth >= 1024){
      $s.css('min-height', $m.outerHeight(true) + 'px');
    } else {
      $s.css('min-height', '');
    }
  }
  stretchSidebar();
  $(window).on('resize', stretchSidebar);

  // Rotating subtitle — pool lives in site config (_config.yml: subtitle_pool),
  // emitted by header.ejs as a JSON script tag; re-picked on every page load.
  // Each item: {line, song, writer} — song credit rendered inline, smaller.
  var $sub = $('#subtitle');
  if ($sub.length){
    var SUBTITLES = [];
    try { SUBTITLES = JSON.parse($('#subtitle-pool').text()); } catch (e) {}
    if (Array.isArray(SUBTITLES) && SUBTITLES.length){
      var item = SUBTITLES[Math.floor(Math.random() * SUBTITLES.length)];
      $sub.text(item.line || '');
      if (item.song || item.credit){
        var credit = item.credit || ('——《' + item.song + '》' + (item.writer ? ' ' + item.writer + ' 词' : ''));
        var $cr = $('<span class="subtitle-credit"></span>');
        $cr.text(credit);
        $sub.append($cr);
      }
    }
  }

  // Subtitle fade-out on scroll (back in when near top); toggles body.scrolled
  var $win = $(window), $body = $('body'), scrolled = false;
  function onScroll(){
    var s = $win.scrollTop() > 80;
    if (s !== scrolled){
      scrolled = s;
      $body.toggleClass('scrolled', s);
    }
  }
  $win.on('scroll', onScroll);
  onScroll();
})(jQuery);