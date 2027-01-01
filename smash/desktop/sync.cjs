// 웹 게임 파일을 그대로 가져온다. 설치 버전만의 게임 코드는 없다.
const fs = require('fs'), path = require('path'), src = path.join(__dirname, '..'), dst = path.join(__dirname, 'web');
fs.rmSync(dst, { recursive: true, force: true }); fs.mkdirSync(dst);
for (const f of ['index.html', 'style.css', 'manifest.webmanifest', 'js', 'vendor', 'fonts', 'icons']) fs.cpSync(path.join(src, f), path.join(dst, f), { recursive: true });
fs.mkdirSync(path.join(__dirname, 'res'), { recursive: true }); fs.copyFileSync(path.join(src, 'icons/icon-512.png'), path.join(__dirname, 'res/icon.png'));
