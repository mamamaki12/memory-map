// Say why the current location failed and what the user can do about it.
export function locationMessage(code) {
  if (code === 1)
    return '位置情報が許可されていません。ブラウザやスマホの設定で、このサイトの位置情報を「許可」にしてください。';
  if (code === 3)
    return '現在地の取得に時間がかかっています。少し待ってから、もう一度お試しください。';
  return '現在地が分かりませんでした。屋外など電波の良い場所で、もう一度お試しください。';
}
export function position() {
  return new Promise((resolve, reject) => {
    if (!window.isSecureContext) return reject(new Error('HTTPSで開いてください。'));
    if (!navigator.geolocation) return reject(new Error('位置情報に対応していません。'));
    navigator.geolocation.getCurrentPosition(
      (p) =>
        resolve({ lat: p.coords.latitude, lng: p.coords.longitude, accuracy: p.coords.accuracy }),
      (error) =>
        reject(Object.assign(new Error(locationMessage(error.code)), { code: error.code })),
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 },
    );
  });
}
export async function compress(file) {
  if (!file.type.startsWith('image/')) throw new Error('画像ファイルを選んでください。');
  if (file.size > 40 * 1024 * 1024) throw new Error('40MB以下の写真を選んでください。');
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const scale = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(img.naturalWidth * scale);
    canvas.height = Math.round(img.naturalHeight * scale);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return await new Promise((resolve, reject) =>
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error('写真を変換できませんでした。'))),
        'image/jpeg',
        0.84,
      ),
    );
  } finally {
    URL.revokeObjectURL(url);
  }
}
export function date(value) {
  return new Date(value).toLocaleString('ja-JP', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
// Just the day, for short rows.
export function day(value) {
  return new Date(value).toLocaleDateString('ja-JP', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}
export function download(blob, name) {
  const a = document.createElement('a');
  const url = URL.createObjectURL(blob);
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
