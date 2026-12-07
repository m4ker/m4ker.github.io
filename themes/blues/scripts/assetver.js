/* global hexo */
'use strict';

// assetVer() -> 主题样式/脚本/模板源码树中最新的修改时间戳（毫秒）
// 取源码而非编译产物：生成 HTML 时 docs/css/style.css 写盘时序不可靠；
// 任何 .styl / script.js / .ejs 一改，URL 即变，根治浏览器吃旧缓存。
const fs = require('fs');
const path = require('path');

function latestMtime(dir, exts) {
  let m = 0;
  let entries;
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch (e) {
    return m;
  }
  for (const ent of entries) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      m = Math.max(m, latestMtime(p, exts));
    } else if (exts.some(e => ent.name.endsWith(e))) {
      try { m = Math.max(m, Math.floor(fs.statSync(p).mtimeMs)); } catch (e) { /* ignore */ }
    }
  }
  return m;
}

hexo.extend.helper.register('assetVer', function() {
  const base = hexo.theme.base;
  let m = latestMtime(path.join(base, 'source/css'), ['.styl', '.css']);
  m = Math.max(m, latestMtime(path.join(base, 'source/js'), ['.js']));
  m = Math.max(m, latestMtime(path.join(base, 'layout'), ['.ejs']));
  return m || Date.now();
});
