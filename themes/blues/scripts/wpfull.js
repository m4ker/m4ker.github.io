/* global hexo */
'use strict';

// 老文章（WordPress 时代）里插图直接引用了 150×150 / .thumbnail 这类缩略图，
// fancybox 打开后左右翻页看到的全是 150px 小图。这里在生成阶段给这类 <img>
// 补一个 data-full 属性，指向同名的原图（确认文件确实存在才加），
// 由 themes/blues/source/js/script.js 用它作为弹层的 href，页面内联尺寸不变。
const fs = require('fs');
const path = require('path');

const IMG_TAG = /<img\b[^>]*>/gi;
const SRC_ATTR = /\ssrc="([^"]+)"/i;
const THUMB = /-(?:\d+x\d+)(\.(?:jpe?g|png|gif|webp))$/i;
const OLD_THUMB = /\.thumbnail(\.(?:jpe?g|png|gif|webp))$/i;

function fullSize(src) {
  if (THUMB.test(src)) return src.replace(THUMB, '$1');
  if (OLD_THUMB.test(src)) return src.replace(OLD_THUMB, '$1');
  return null;
}

hexo.extend.filter.register('after_render:html', function (str) {
  if (str.indexOf('/wp-content/uploads/') === -1) return str;

  return str.replace(IMG_TAG, function (tag) {
    if (/data-full=/i.test(tag)) return tag;
    const m = tag.match(SRC_ATTR);
    if (!m) return tag;
    const src = m[1];
    if (src.indexOf('/wp-content/uploads/') === -1) return tag;
    const full = fullSize(src);
    if (!full) return tag;

    let rel;
    try {
      rel = decodeURI(full.replace(/^\/+/, ''));
    } catch (e) {
      rel = full.replace(/^\/+/, '');
    }
    const abs = path.join(hexo.source_dir, rel);
    if (!fs.existsSync(abs)) return tag;

    return tag.replace(/^<img\b/i, '<img data-full="' + full + '"');
  });
});
