'use strict';
// 给所有尚未声明 loading 的 <img> 加原生懒加载（正文内联图、文章头图、社交二维码等）。
// 相册缩略图已在 article.ejs 模板显式写了 loading="lazy"，此处负向断言会跳过，不会重复加。
hexo.extend.filter.register('after_render:html', function (html) {
  return html.replace(/<img(?! [^>]*loading=)/g, '<img loading="lazy"');
});
